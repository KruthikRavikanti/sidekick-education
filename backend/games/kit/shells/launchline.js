/* Sidekick game shell: launchline. Launch Line, a night drone show over the city (grades 6 and 7). It sits on core.js, look.js, pieces.js.
   The launch pad is at (0, 0). Every pair of numbers is a drone in the sky. When a relationship is proportional, ONE straight laser
   from the pad hits every drone. A straight row of drones that misses the pad is not proportional, and the laser shows it.
   Six jobs, picked by the keys of the round:
     fly: [[2, 3], [4, 6], [6, 9]], hide: 1       fly each drone to its pair. The last `hide` rows show "?".     trap: 7 (the last drone at (6, 7))
     mixes: [[2, 3], [3, 5]], top: 'A'            [glow, water] in one batch of A and B. Same water, then crown the brighter mix.   trap: crowns B
     drones: [[1, 3], [2, 5], [3, 7]], line       aim the laser (k); tap every drone it cannot reach. line: true hides the numbers. trap: [k, [tags]]
     shot: [6, 15]                                a trick shot: set the mirror above 1, fire, hit the far drone. trap: 0.4 (across ÷ up)
     rule: 7, out: 't', by: 'n'                   build t = 7 x n from tiles; the drones fly the rule.            trap: t = n + 7
     point: [1, 2.5], hand: 'shop' or 'sky'       shop: act the point out at the stand. sky: fly to the point.    trap: [2.5, 1]
   Round keys: the job, grid [x max, y max, x step, y step], step (of the laser, the number or the stand), axes [x name, y name], heads,
               pic, trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), shows (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice;
  var T = K.look('launchline', { sound: 'pluck|2', fx: 'zing', host: '🛰', sleek: { bg: ['#04121d', '#0c3a45'], acc: '#c9ff3b', acc2: '#ff4f7b', pattern: 'none', crew: { style: 'locs', gear: 'visor', skin: '#8d5a3b', top: '#ff4f7b' } }, art: function (p) {
    var T0 = p.T, y = p.top + 100, g = P.grad(['#04121d', '#0a2c3a', '#1f5a5c', '#ff7a5c']), s = g.def + '<rect width="100" height="' + T0 + '" fill="' + g.url + '" opacity=".75"/>', i, x = 0, w, h;
    s += '<g opacity=".05" font-family="Lexend,Fredoka,sans-serif" font-weight="700" fill="#ffffff"><text x="-2" y="' + (p.top + 62) + '" font-size="46" letter-spacing="-3">0,0</text></g>';
    s += '<text x="50" y="' + (p.top - 3.4) + '" font-size="13.2" font-weight="700" letter-spacing="-.7" text-anchor="middle" fill="#ffffff" opacity=".94" font-family="Lexend,Fredoka,sans-serif">LAUNCH LINE</text>';
    for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (p.top + 25), 0.12 + p.rnd() * 0.3, '#ffffff', 'opacity="' + (0.3 + p.rnd() * 0.6).toFixed(2) + '"');
    for (i = 0; x < 100; i++) { w = 6 + p.rnd() * 7; h = 5 + p.rnd() * 12; s += D.rect(x, y - h, w + 0.4, T0, '#12404c', 0.4); x += w; }
    x = -2; for (i = 0; x < 100; i++) { w = 7 + p.rnd() * 8; h = 1 + p.rnd() * 7; s += D.rect(x, y - h + 5, w + 0.3, T0, '#061a24', 0.4); for (var r = 0; r < 9; r++) for (var c = 0; c < Math.floor(w / 2.6); c++) if (p.rnd() < 0.3) s += D.rect(x + 1 + c * 2.5, y - h + 7 + r * 4, 1.1, 1.6, p.rnd() < 0.2 ? '#ff4f7b' : '#ffd98a', 0.2, 'opacity=".55"'); x += w; }
    return s;
  } });
  var GLOW = [['#c9ff3b', '#5fd0ff', '#ff4f7b'], ['#ff9f43', '#ffe45e', '#ff5d73'], ['#5fd0ff', '#b7f5ff', '#7c9bff'], ['#ff7ad9', '#ffd1f3', '#a78bfa'], ['#4dffc3', '#d5ff7a', '#4dc3ff'], ['#ffffff', '#ffe45e', '#c9d6e8']];
  var NAVY = '#04121d', fmt = function (v) { return String(nice(v)); }, num = function (v) { return typeof v === 'number' && isFinite(v); };
  // a little drone, 9 wide, its light on or off
  var drone = function (x, y, s, c, on, more) {
    return '<g ' + (more || '') + '>' + P.at(x, y, s, (on ? D.circ(0, 0.4, 5.4, c, 'opacity=".22"') : '') + D.line(-3.4, -1, 3.4, -1, '#dfe8ee', 0.7) + D.oval(-3.4, -1.9, 2.1, 0.45, 'rgba(255,255,255,.65)') + D.oval(3.4, -1.9, 2.1, 0.45, 'rgba(255,255,255,.65)') + D.rect(-3.75, -2, 0.7, 1.4, '#9fb3bf', 0.3) + D.rect(3.05, -2, 0.7, 1.4, '#9fb3bf', 0.3) + D.rect(-1.9, -1.9, 3.8, 3, '#f4f8fa', 1.3) + D.circ(0, 0.5, 1.5, on ? c : '#41606c') + (on ? D.circ(0, 0.5, 0.65, '#ffffff') : '')) + '</g>';
  };
  // a pigeon who thinks the show is about him
  var pigeon = function (x, y, s, cool) { return P.at(x, y, s, '<path d="M-4.6 -1.4q1.2 -4.4 5 -4.2 .4 -3 2.6 -3 2.2 .2 2.2 2.6 .4 6 -4.6 6 -3 0 -7.6 1.4 .6 -2 2.4 -2.8z" fill="#8fa3b8"/><path d="M-3.4 -1.6q3 -2.6 5.4 -.4 -2.2 2.6 -5.4 .4z" fill="#5f7389"/><path d="M1 -5q2 1.400 4 .2l-.4 1.600q-1.800 .8 -3.600 -.4z" fill="#4dbf9f"/><path d="M5.1 -7l1.900 .7 -1.900 .6z" fill="#ffb347"/><path d="M0 0v1.600M1.600 0v1.600" stroke="#ff7a5c" stroke-width=".5" stroke-linecap="round"/>' + (cool ? D.rect(2.2, -7.9, 2.8, 1.3, '#14181f', 0.4) + D.line(2.2, -7.500, 1.2, -7.300, '#14181f', 0.4) : D.circ(3.900, -7.100, 0.42, '#14181f'))); };
  // the sky as a coordinate plane. g: [x max, y max, x step, y step]
  var plane = function (x, y, w, h, g, axes) {
    var px = function (v) { return x + v / g[0] * w; }, py = function (v) { return y - v / g[1] * h; }, a = P.grad(['#06202e', '#0d3f4b', '#1c5f5f']), s = a.def + D.rect(x, y - h, w, h, a.url, 1.4, 'opacity=".86"'), i, c = 'rgba(255,255,255,.15)';
    for (i = 1; i <= Math.round(g[0] / g[2]); i++) s += D.line(px(i * g[2]), y, px(i * g[2]), y - h, c, 0.25) + K.txt(px(i * g[2]), y + 4.4, fmt(i * g[2]), 3.5, T.soft);
    for (i = 1; i <= Math.round(g[1] / g[3]); i++) s += D.line(x, py(i * g[3]), x + w, py(i * g[3]), c, 0.25) + K.txt(x - 1.4, py(i * g[3]) + 1.2, fmt(i * g[3]), 3.5, T.soft, 'end');
    s += D.line(x, y, x + w, y, '#e9f3f6', 0.6) + D.line(x, y, x, y - h, '#e9f3f6', 0.6);
    if (axes) s += D.text(x + w - 1, y - 1.5, axes[0], 3.7, '#ffffff', 'end', '#04121d') + D.text(x + 1.4, y - h + 4, axes[1], 3.7, '#ffffff', 'start', '#04121d');
    return { px: px, py: py, svg: s, g: g, x: x, y: y, w: w, h: h, at: function (qx, qy, sx, sy) { return [Math.max(0, Math.min(g[0], nice(Math.round((qx - x) / w * g[0] / sx) * sx))), Math.max(0, Math.min(g[1], nice(Math.round((y - qy) / h * g[1] / sy) * sy)))]; } };
  };
  var pad = function (q, c) { return D.oval(q.x, q.y, 4.6, 1.7, 'rgba(0,0,0,.5)') + D.oval(q.x, q.y - 0.3, 3.9, 1.35, '#dfe8ee') + D.oval(q.x, q.y - 0.5, 2.7, 0.85, c, 'class="k-glow"'); };
  // the laser from the pad, as far as the sky goes. e: where it starts on the up axis (0, the pad)
  var laser = function (q, k, c, more, e) { e = e || 0; var ex = Math.min(q.g[0], k > 0 ? (q.g[1] - e) / k : q.g[0]), a = [q.px(0), q.py(e), q.px(ex), q.py(e + k * ex)]; return '<g ' + (more || '') + '>' + D.line(a[0], a[1], a[2], a[3], c, 2.6, 'opacity=".25"') + D.line(a[0], a[1], a[2], a[3], c, 1.1) + D.line(a[0], a[1], a[2], a[3], '#ffffff', 0.4) + '</g>'; };
  // the big ending: seventy drones leave the pad and draw the pigeon in the sky
  var swarm = function (X, colors) {
    var st = X.stage; if (fx.calm || !st.el.animate) return; var doc = document, NS = 'http://www.w3.org/2000/svg', path = doc.createElementNS(NS, 'path'), n = 84, i, box = doc.createElement('div'), u = st.el.getBoundingClientRect().width / 100;
    path.setAttribute('d', 'M14 74Q22 50 46 50Q47 32 62 32Q76 33 76 48L86 51L76 55Q78 84 48 84Q32 84 10 92Q12 80 22 76ZM60 42A2 2 0 1 0 64 42A2 2 0 1 0 60 42M30 72Q46 58 60 70Q46 84 30 72'); if (!path.getTotalLength) return; var len = path.getTotalLength();
    box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'left:0;right:0;bottom:0;top:24cqw;z-index:37;pointer-events:none;background:rgba(4,18,29,.86);border-radius:inherit'; st.el.appendChild(box); box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
    for (i = 0; i < n; i++) { var p = path.getPointAtLength(len * i / n), e = doc.createElement('i'), c = colors[i % colors.length]; e.style.cssText = 'position:absolute;left:0;top:0;width:2cqw;height:2cqw;margin:-1cqw;border-radius:50%;background:#fff;box-shadow:0 0 1.4cqw .7cqw ' + c + ';transform:translate(' + p.x * u + 'px,' + (p.y - 28) * u + 'px)'; box.appendChild(e); e.animate([{ transform: 'translate(' + 50 * u + 'px,' + 88 * u + 'px)', opacity: 0 }, { transform: 'translate(' + (50 + (i % 9 - 4) * 9) * u + 'px,' + 8 * u + 'px)', opacity: 1, offset: 0.5 }, { transform: 'translate(' + p.x * u + 'px,' + (p.y - 28) * u + 'px)', opacity: 1 }], { duration: 1500 + i * 7, easing: 'ease-in-out', fill: 'backwards' }); }
  };

  S.shell.add('launchline', function (spec) {
    return K.build('launchline', spec, {
      picks: ['🍏', '🍊', '💎', '🌸', '🍀', '🤍'], pickKey: 'shows', pickLabel: 'Pick these show lights', lines: ['Pick your show lights.', 'Power up the drone. Tap 3 times.'], intro: 'Pick your show lights. Then power up the drone.', host: '🛰', hostLabel: 'The show director', emoji: '🛰', done: 'What a show.', last: 'Final act. No help this time.', askSize: 4, cheerAt: [50, 60],
      read: function (o, name) {
        if (o.ask) o.ask = o.ask.replace(/\(([^ ()]+), ([^ ()]+)\)/g, '($1,\u00a0$2)'); var bad = function (m) { fail('launchline', name + ' ' + m); }, r = { kind: '', step: o.step || 1, axes: o.axes || ['x', 'y'], heads: o.heads || o.axes || ['x', 'y'], pic: o.pic || '🎟', pic2: o.pic2 || '🏙' }, i, mx = 1, my = 1, pts = o.fly || o.drones;
        if (pts) { if (!Array.isArray(pts) || pts.length < 2 || pts.length > 4 || !pts.every(function (q) { return num(q[0]) && num(q[1]) && q[0] >= 0 && q[1] >= 0; })) bad('needs 2 to 4 pairs'); r.pts = pts; pts.forEach(function (q) { mx = Math.max(mx, q[0]); my = Math.max(my, q[1]); }); }
        if (o.fly) { r.kind = 'fly'; r.k = pts[0][1] / pts[0][0]; r.hide = o.hide || 0; r.trap = o.trap; if (!num(r.trap) || r.trap === pts[pts.length - 1][1]) bad('needs `trap`, the up number a slip gives the last drone'); my = Math.max(my, r.trap); }
        else if (o.drones) { r.kind = 'aim'; r.line = !!o.line; r.top = o.top || 6; r.trap = o.trap; if (!Array.isArray(o.trap) || !num(o.trap[0]) || !Array.isArray(o.trap[1])) bad('needs `trap`: [k, [positions tapped]]'); r.k = null; pts.forEach(function (q) { if (q[0] && r.k === null) r.k = nice(q[1] / q[0]); }); r.off = pts.map(function (q, j) { return Math.abs(q[1] - r.k * q[0]) > 1e-6 ? j : -1; }).filter(function (j) { return j >= 0; }); if (Math.abs(r.k / r.step - Math.round(r.k / r.step)) > 1e-6 || r.k > r.top) bad('the laser cannot reach ' + r.k); }
        else if (o.mixes) { r.kind = 'mix'; r.m = o.mixes; var a = r.m[0], b = r.m[1]; r.best = a[0] * b[1] > b[0] * a[1] ? 'A' : 'B'; r.trap = r.best === 'A' ? 'B' : 'A'; for (r.wa = 1; (r.wa * a[1]) % b[1]; ) r.wa += 1; r.wb = r.wa * a[1] / b[1]; mx = r.wa * a[1]; my = Math.max(r.wa * a[0], r.wb * b[0]); }
        else if (Array.isArray(o.shot)) { r.kind = 'shot'; r.p = o.shot; r.k = nice(r.p[1] / r.p[0]); r.trap = o.trap; r.big = o.big || 1; mx = r.p[0]; my = r.p[1]; r.top = o.top || r.p[1]; if (Math.abs(r.k / r.step - Math.round(r.k / r.step)) > 1e-6 || !num(r.trap) || r.trap === r.k || r.trap > r.top) bad('needs a `trap`, and a `step` that can make ' + r.k); }
        else if (num(o.rule)) { r.kind = 'rule'; r.k = o.rule; r.out = o.out || 'y'; r.by = o.by || 'x'; r.pts = o.xs || [1, 2, 3]; r.big = o.big || r.step * 5; mx = Math.max.apply(null, r.pts); my = r.k * mx; if (Math.abs(r.k / r.step - Math.round(r.k / r.step)) > 1e-6) bad('`rule` must be steps of `step`'); r.hideTargets = !!o.secret; }
        else if (o.point) { r.kind = 'say'; r.p = o.point; r.k = o.k || (r.p[0] ? r.p[1] / r.p[0] : 2); r.hand = o.hand || 'shop'; r.trap = o.trap; r.from = o.from || [0, 0]; r.pre = o.pre || ['', '']; r.post = o.post || ['', '']; if (!Array.isArray(o.trap)) bad('needs `trap`: [across, up]'); mx = Math.max(r.p[0], r.trap[0]); my = Math.max(r.p[1], r.trap[1]); }
        else bad('needs one of fly, drones, mixes, rule, point');
        r.g = o.grid || [mx, my, 1, 1]; if (r.g[0] < mx - 1e-6 || r.g[1] < my - 1e-6) bad('`grid` is too small for ' + mx + ', ' + my); r.sx = o.sx || 1; r.sy = o.sy || 1;
        return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'fly' ? { at: r.pts.map(function () { return [0, 0]; }), on: 0 } : r.kind === 'aim' ? { k: 0, off: [] } : r.kind === 'mix' ? { a: 0, b: 0, top: '' } : r.kind === 'shot' ? { n: 0 } : r.kind === 'rule' ? { n: 1, a: '', b: '', op: '' } : { p: r.from.slice() }; },
      say: function (G) { return { fly: 'Drag each drone to its pair. Across first, then up.', aim: 'Drag to aim the laser. Tap a drone it cannot reach.', mix: 'Add batches until the water matches. Then crown the brighter mix.', shot: 'Slide the mirror above 1. Then fire at the far drone.', rule: 'Drag tiles into the rule. The drones will fly it.', say: G.r.hand === 'sky' ? 'Drag the drone to the right spot.' : 'Set the stand to match the glowing drone.' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return { fly: 'Fly every drone to its pair.', aim: 'Proportional? Aim one laser from the pad. Tag any drone it misses.', mix: 'Which mix glows more?', shot: 'Hit the drone at (' + (r.p || [])[0] + ',\u00a0' + (r.p || [])[1] + '). How high is the laser at 1?', rule: 'Write the rule.', say: r.hand === 'sky' ? 'Fly the drone there.' : 'What does this drone say? Act it out.' }[r.kind]; },
      action: function (G) { return { fly: 'Fire the laser', aim: 'Make the call', mix: 'Light it up', shot: 'Fire', rule: 'Run the rule', say: 'Lock it in' }[G.r.kind]; },
      win: function (G) { var r = G.r, l = r.pts && r.pts[r.pts.length - 1]; return { fly: 'One straight line, right through (0, 0). Every pair is the same ratio.', aim: r.off && r.off.length ? 'Not proportional. No single line from (0, 0) hits them all.' : 'Proportional! Up ÷ across is always ' + fmt(r.k) + '.', mix: r.m ? 'With the same water, mix ' + r.best + ' has more glow. Its line is steeper.' : '', shot: r.p ? r.p[1] + ' ÷ ' + r.p[0] + ' = ' + fmt(r.k) + '. Up ' + fmt(r.k) + ' for every 1 across.' : '', rule: r.out + ' = ' + fmt(r.k) + r.by + '. Times ' + fmt(r.k) + ', every time.', say: r.p ? 'Across is ' + r.axes[0] + ', up is ' + r.axes[1] + '.' : '' }[r.kind] + (l ? '' : ''); },
      why: function (G) { var r = G.r; return { fly: 'Times, not plus. Every drone must sit on one line from (0, 0).', aim: r.off && r.off.length ? 'Straight is not enough. The line has to start at the pad, (0, 0).' : 'Steps can be uneven. Check up ÷ across for each drone.', mix: 'More glow is not brighter if it also has more water. Match the water first.', shot: 'You divided across by up. Go up ÷ across: how high for 1?', rule: 'That rule adds ' + fmt(r.k || 0) + ' once. Each one costs ' + fmt(r.k || 0) + ', so multiply.', say: 'Read across first, then up. Across is ' + r.axes[0] + '.' }[r.kind]; },
      steps: function (G, slip) {
        var r = G.r, out = [], t = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); };
        if (r.kind === 'fly') { var sky = plane(39, 92, 57, 62, r.g, r.axes); r.pts.forEach(function (q, i) { out.push({ drag: 'lift', toXY: [sky.px(q[0]), sky.py(slip && i === r.pts.length - 1 ? r.trap : q[1])] }); }); }
        else if (r.kind === 'aim') { t('kUp', Math.round((slip ? r.trap[0] : r.k) / r.step)); (slip ? r.trap[1] : r.off).forEach(function (j) { t('row' + j, 1); }); }
        else if (r.kind === 'mix') { t('addA', slip ? 1 : r.wa); t('addB', slip ? 1 : r.wb); t('crown' + (slip ? r.trap : r.best), 1); }
        else if (r.kind === 'shot') { var g = Math.round((slip ? r.trap : r.k) / r.step), bg = Math.round(r.big / r.step); t('moreBig', Math.floor(g / bg)); t('more', g % bg); }
        else if (r.kind === 'rule') { out.push({ drag: 'tOut', to: 'zA' }, { drag: 'tBy', to: 'zB' }, { drag: slip ? 'plus' : 'times', to: 'zO' }); var d = Math.round((r.k - 1) / r.step), b = Math.round(r.big / r.step); if (d < 0) t('less', -d); else { t('moreBig', Math.floor(d / b)); t('more', d % b); } }
        else { var e = slip ? r.trap : r.p, dx = Math.round((e[0] - r.from[0]) / r.sx), dy = Math.round((e[1] - r.from[1]) / r.sy); t(dx > 0 ? 'right' : 'left', Math.abs(dx)); t(dy > 0 ? 'up' : 'down', Math.abs(dy)); }
        return out;
      },
      how: function (G) {
        var r = G.r, p = r.pts || [], q = p[0] || [0, 0], i;
        if (r.kind === 'fly') return [r.axes[0].charAt(0).toUpperCase() + r.axes[0].slice(1) + ' goes across, ' + r.axes[1] + ' goes up.', { at: 1, say: 'Same mix, so all sit on one line from the pad.' }];
        if (r.kind === 'aim') return ['The laser always starts at the pad. Turn it to a drone.', { at: Math.round(r.k / r.step), say: r.off.length ? 'It misses the others. Tap them in the list.' : 'It hits all of them. No tags needed.' }];
        if (r.kind === 'mix') return ['Each tap adds one batch. The drone flies to its glow and water.', { at: r.wa + r.wb, say: 'Same water now! Crown the one that is higher.' }];
        if (r.kind === 'shot') return ['You only set the mirror above 1. The laser stays hidden.', 'It must hit the drone at (' + r.p[0] + ', ' + r.p[1] + '). So how high at 1?', fmt(r.k) + ' high. Then fire!'];
        if (r.kind === 'rule') return ['Drag the letters and the sign into the rule.', { at: 3, say: 'Now set the number. The drones fly your rule.' }, 'Every drone must land in its ring.'];
        return r.hand === 'sky' ? ['Across is ' + r.axes[0] + '. Up is ' + r.axes[1] + '.', 'Go to ' + fmt(r.p[0]) + ' across, then up to the laser.'] : ['The glowing drone is at (' + fmt(r.p[0]) + ', ' + fmt(r.p[1]) + ').', 'Across is ' + r.axes[0] + ': set ' + fmt(r.p[0]) + '.', 'Up is ' + r.axes[1] + ': set ' + fmt(r.p[1]) + '.'];
      },
      lesson: function (G) {
        var r = G.r, p = r.pts || [], l = p[p.length - 1], n;
        if (r.kind === 'fly') { n = l[0] / p[0][0]; return ['The first pair is ' + p[0][0] + ' across and ' + p[0][1] + ' up.', 'Every pair is that one, times something.', l[0] + ' is ' + n + ' × ' + p[0][0] + ', so go up ' + n + ' × ' + p[0][1] + '. That is ' + l[1] + '.']; }
        if (r.kind === 'aim') return ['The laser starts at the pad, (0, 0). Aim it at a drone.', { at: Math.round(r.k / r.step), say: r.off.length ? 'It climbs ' + fmt(r.k) + ' for every 1. It flies past the others!' : 'It climbs ' + fmt(r.k) + ' for every 1, and it hits every drone.' }, r.off.length ? 'Tag each one it misses. So this is not proportional.' : 'One line from the pad hits them all: proportional.'];
        if (r.kind === 'mix') return ['It is only fair with the same water in both.', { at: r.wa + r.wb, say: 'Now both have ' + r.wa * r.m[0][1] + ' water. Look up.' }, r.best + ' is higher, so mix ' + r.best + ' glows more.'];
        if (r.kind === 'shot') return ['The line climbs ' + r.p[1] + ' while it goes ' + r.p[0] + ' across.', 'Share the climb: ' + r.p[1] + ' ÷ ' + r.p[0] + ' = ' + fmt(r.k) + '.', 'So above 1 the mirror sits at ' + fmt(r.k) + '. Fire!'];
        if (r.kind === 'rule') return [r.out + ' is what comes out. It goes in front.', 'One is worth ' + fmt(r.k) + '. Two are worth ' + fmt(2 * r.k) + '. That is times.', 'So ' + r.out + ' is ' + fmt(r.k) + ' times ' + r.by + '.'];
        return ['Across tells the ' + r.axes[0] + ': ' + fmt(r.p[0]) + '.', 'Up tells the ' + r.axes[1] + ': ' + fmt(r.p[1]) + '.', fmt(r.p[0]) + ' ' + r.axes[0] + ' goes with ' + fmt(r.p[1]) + ' ' + r.axes[1] + '.'];
      },
      check: function (r, d) {
        if (r.kind === 'fly') return r.pts.every(function (q, i) { return d.at[i][0] === q[0] && d.at[i][1] === q[1]; });
        if (r.kind === 'aim') { var miss = r.pts.map(function (q, i) { return Math.abs(q[1] - d.k * q[0]) > 1e-6 ? i : -1; }).filter(function (i) { return i >= 0; }), hit = r.pts.some(function (q, i) { return q[0] > 0 && miss.indexOf(i) < 0; }); return hit && miss.length === d.off.length && miss.every(function (i) { return d.off.indexOf(i) >= 0; }); }
        if (r.kind === 'mix') return d.a > 0 && d.a * r.m[0][1] === d.b * r.m[1][1] && d.top === r.best;
        if (r.kind === 'shot') return d.n === r.k; if (r.kind === 'rule') return d.a === r.out && d.b === r.by && d.op === 'x' && d.n === r.k;
        return d.p[0] === r.p[0] && d.p[1] === r.p[1];
      },
      trap: function (r, d) {
        if (r.kind === 'fly') return r.pts.every(function (q, i) { return d.at[i][0] === q[0] && d.at[i][1] === (i === r.pts.length - 1 ? r.trap : q[1]); });
        if (r.kind === 'aim') return d.k === r.trap[0] && d.off.slice().sort().join() === r.trap[1].slice().sort().join();
        if (r.kind === 'shot') return d.n === r.trap; if (r.kind === 'mix') return d.top === r.trap; if (r.kind === 'rule') return d.a === r.out && d.b === r.by && d.op === '+' && d.n === r.k;
        return d.p[0] === r.trap[0] && d.p[1] === r.trap[1];
      },
      ready: function (r, d) { return r.kind === 'rule' ? !!(d.a && d.b && d.op) : r.kind === 'mix' ? !!d.top : r.kind === 'fly' ? d.at.every(function (q) { return q[0] || q[1]; }) : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 74, 3, true), power = 0, coo = 0, fired = false, C = GLOW[X.memo.kind], live = function () { return X.started() && !X.won(); }, kind = r.kind, i;
        var q = kind === 'rule' ? plane(40, 91, 56, 41, r.g, r.axes) : kind === 'say' ? plane(14, 63.5, 82, 34, r.g, r.axes) : kind === 'shot' ? plane(13, 91, 83, 58, r.g, r.axes) : plane(39, 92, 57, 62, r.g, r.axes);
        var crowd = X.stage.sprite({ html: '', w: 56, h: 5, x: 36, y: 3.6, z: 6, label: 'People watching' }); crowd.el.style.pointerEvents = 'none';
        var seen = function () { var n = [0.4, 2.1, 6.8, 19, 52, 140][X.index + (X.won() ? 1 : 0)]; crowd.set({ html: '<div style="font:600 3.5cqw/1 Lexend,sans-serif;color:' + T.soft + ';display:flex;align-items:center;gap:1.4cqw;height:100%"><i style="width:2cqw;height:2cqw;border-radius:50%;background:' + T.acc2 + '"></i>LIVE&nbsp; ' + n + 'K watching</div>', w: 52, h: 5 }); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 40, x: 50, y: 60, label: 'The first drone', hand: [60, 76], onTap: function (n) { power = n; fx.boom(st, 'spark', 50, 70 - n * 8, { colors: C, n: 10 + n * 10 }); } });
        var go = function (fn) { return function () { fired = false; fn(); }; }, nudge = function (p, ax, dv, max) { var v = nice(p[ax] + dv); if (v < 0 || v > max) { sound('no'); return; } p[ax] = v; d.moved = true; sound('tick'); };
        var tell = function () { X.say(X.askFor()); X.draw(); st.changed(); };

        // ---- the hands of each job
        if (kind === 'fly' || kind === 'say') {
          var P0 = function () { return kind === 'fly' ? d.at[d.on] : d.p; }, w0 = kind === 'say' && r.hand === 'shop', much = !w0 ? '' : r.pre[1] === '$' && r.sy === 0.5 ? '50¢' : r.pre[1] || r.axes[1].slice(0, 3), bit = (r.sx === 0.5 ? '½ ' : '') + r.pic;
          [['left', w0 ? '− ' + bit : '◀', 0, -r.sx], ['right', w0 ? '+ ' + bit : '▶', 0, r.sx], ['down', w0 ? '− ' + much : '▼', 1, -r.sy], ['up', w0 ? '+ ' + much : '▲', 1, r.sy]].forEach(function (a, j) { X.key(a[0], a[1], 14 + j * 24, 21, false, ['less across', 'more across', 'less up', 'more up'][j], go(function () { nudge(P0(), a[2], a[3], r.g[a[2]]); }), w0 ? 4.2 : 4.6, 109); });
          if (kind === 'fly') K.touch(st, { x: 19, y: 85, w: 15, h: 13, z: 8, on: live, tap: function () { coo += 1; sound('toot'); fx.note(st, 27, 84, ['Coo.', 'My best side.', 'No autographs.'][coo % 3], '#ffffff'); X.draw(); } });
        }
        if (kind === 'fly') {
          r.pts.forEach(function (p, j) { K.hot(X, 'row' + j, 18.5, 47 + j * 12.5, 30, 11.6, 'Drone ' + (j + 1) + ', the pair ' + p[0] + ' and ' + (j >= r.pts.length - r.hide ? 'a missing number' : p[1]), go(function () { d.on = j; sound('tick'); })); });
          var grab = function (p) { var a = q.at(p[0], p[1], r.sx, r.sy), near = -1; d.at.forEach(function (e, j) { if ((e[0] || e[1]) && Math.abs(q.px(e[0]) - p[0]) < 4.5 && Math.abs(q.py(e[1]) - p[1]) < 4.5) near = j; }); if (near >= 0) d.on = near; else if (d.at[d.on][0] || d.at[d.on][1]) { var free = d.at.map(function (e, j) { return e[0] || e[1] ? -1 : j; }).filter(function (j) { return j >= 0; }); if (free.length && a) d.on = free[0]; } }, flyTo = function (a) { d.at[d.on] = a; d.moved = true; fired = false; sound('tick'); tell(); };
          K.touch(st, { x: q.x - 3, y: q.y - q.h - 2, w: q.w + 6, h: q.h + 6, z: 8, on: live, start: grab, value: function () { var e = d.at[d.on]; return e[0] * 1000 + e[1]; }, want: function (x, y) { var a = q.at(x, y, r.sx, r.sy); return a[0] * 1000 + a[1]; }, set: function (v) { var a = Math.floor(v / 1000 + 1e-9); flyTo([a, nice(v - a * 1000)]); } });
          // the drone that waits on the pad can be picked up right there. The hand of an example does it too
          var lift = K.hot(X, 'lift', q.x, q.y - 2.6, 9.6, 9.6, 'The next drone, on the pad', function () { sound('tick'); }).el, held = false; lift.style.touchAction = 'none';
          lift.addEventListener('pointerdown', function (e) { if (!live() || st.locked) return; var p = st.toUnits(e.clientX, e.clientY); held = true; grab([p.x, p.y]); try { lift.setPointerCapture(e.pointerId); } catch (x) { /* the hand of an example */ } });
          lift.addEventListener('pointermove', function (e) { if (!held) return; var p = st.toUnits(e.clientX, e.clientY), a = q.at(p.x, p.y, r.sx, r.sy), was = d.at[d.on]; if (!a || a[0] === was[0] && a[1] === was[1]) return; X.wave += 1; flyTo([a[0], a[1]]); });
          ['pointerup', 'pointercancel'].forEach(function (t) { lift.addEventListener(t, function () { held = false; }); });
        }
        if (kind === 'say') {
          if (r.hand === 'sky') K.touch(st, { x: q.x - 3, y: q.y - q.h - 1, w: q.w + 5, h: q.h + 4, z: 8, on: live, value: function () { return d.p[0] * 1e4 + d.p[1]; }, want: function (x, y) { var a = q.at(x, y, r.sx, r.sy); return a[0] * 1e4 + a[1]; }, set: function (v) { var x = Math.floor(v / 1e4 / r.sx + 1e-9) * r.sx; d.p = [nice(x), nice(v - x * 1e4)]; d.moved = true; sound('tick'); tell(); } });
          else [0, 1].forEach(function (ax) { var v0 = 0, x0 = 0, sp = ax ? r.sy : r.sx; K.touch(st, { x: ax ? 51 : 4, y: 70, w: 45, h: 29, z: 8, on: live, relative: true, start: function (p) { v0 = d.p[ax]; x0 = p[0]; }, value: function () { return d.p[ax]; }, want: function (x) { return Math.max(0, Math.min(r.g[ax], nice(v0 + Math.round((x - x0) / 5) * sp))); }, set: function (v) { d.p[ax] = v; d.moved = true; sound('tick'); tell(); } }); });
        }
        if (kind === 'aim') {
          X.key('kDown', '▼ lower', 21, 32, false, 'laser lower', go(function () { if (d.k <= 0) { sound('no'); return; } d.k = nice(d.k - r.step); d.moved = true; sound('tick'); }), 4.6, 109); X.key('kUp', '▲ higher', 79, 32, false, 'laser higher', go(function () { if (d.k >= r.top) { sound('no'); return; } d.k = nice(d.k + r.step); d.moved = true; sound('tick'); }), 4.6, 109);
          r.pts.forEach(function (p, j) { K.hot(X, 'row' + j, 18.5, 47 + j * 12.5, 30, 11.6, 'Drone ' + (j + 1) + '. Tap when the laser cannot reach it', go(function () { var a = d.off.indexOf(j); if (a < 0) d.off.push(j); else d.off.splice(a, 1); d.moved = true; sound(a < 0 ? 'chop' : 'pop'); })); });
          K.touch(st, { x: q.x - 2, y: q.y - q.h - 2, w: q.w + 5, h: q.h + 5, z: 8, on: live, value: function () { return d.k; }, want: function (x, y) { var ax = (x - q.x) / q.w * q.g[0], ay = (q.y - y) / q.h * q.g[1]; if (ax < q.g[0] * 0.03) ax = q.g[0] * 0.03; return Math.max(0, Math.min(r.top, nice(Math.round(ay / ax / r.step) * r.step))); }, set: function (v) { d.k = v; d.moved = true; fired = false; sound('tick'); tell(); } });
        }
        if (kind === 'shot') {
          [['lessBig', '− ' + fmt(r.big), -r.big], ['less', '− ' + fmt(r.step), -r.step], ['more', '+ ' + fmt(r.step), r.step], ['moreBig', '+ ' + fmt(r.big), r.big]].forEach(function (a, j) { X.key(a[0], a[1], 14 + j * 24, 21, false, 'mirror ' + a[1], go(function () { var v = nice(d.n + a[2]); if (v < 0 || v > r.top) { sound('no'); return; } d.n = v; d.moved = true; sound('tick'); }), 4.4, 109); });
          K.touch(st, { x: 5, y: q.y - q.h - 2, w: 92, h: q.h + 6, z: 8, dir: 'v', on: live, relative: true, start: function (p) { r.n0 = d.n; r.y0 = p[1]; }, at: function () { return [q.px(1), Math.min(94, q.py(d.n) + 6.4)]; }, value: function () { return d.n; }, want: function (x, y) { return Math.max(0, Math.min(r.top, nice(Math.round((r.n0 + (r.y0 - y) / q.h * q.g[1]) / r.step) * r.step))); }, set: function (v) { d.n = v; d.moved = true; fired = false; sound('tick'); tell(); } });
        }
        if (kind === 'mix') ['A', 'B'].forEach(function (n, j) {
          var key = j ? 'b' : 'a', m = r.m[j], can = function (v) { return v >= 0 && v * m[1] <= r.g[0] && v * m[0] <= r.g[1]; }, add = function (dv) { return go(function () { if (!can(d[key] + dv)) { sound('no'); return; } d[key] += dv; d.moved = true; sound('pop'); if (dv > 0) fx.boom(st, 'spark', q.px(d[key] * m[1]), q.py(d[key] * m[0]), { n: 8, colors: [C[j]] }); }); };
          X.key('less' + n, '− ' + n, 14 + j * 48, 21, false, 'one batch of ' + n + ' less', add(-1), 4.6, 109); X.key('add' + n, '+ ' + n, 38 + j * 48, 21, false, 'one more batch of ' + n, add(1), 4.6, 109);
          K.hot(X, 'crown' + n, 18.5, 47 + j * 28, 30, 25, 'Crown mix ' + n, go(function () { d.top = n; d.moved = true; sound('ding'); fx.boom(st, 'star', 18, 40 + j * 28, { n: 8, colors: ['#ffe45e'] }); }));
        });
        if (kind === 'rule') {
          var tile = function (t, hot) { return '<div class="lk-key' + (hot ? ' on' : '') + '" style="font-size:6cqw"><span>' + t + '</span></div>'; }, zs = {}, rd = function () { var g = function (z) { return zs[z].sprites[0]; }; d.a = g('zA') ? g('zA').value : ''; d.b = g('zB') ? g('zB').value : ''; d.op = g('zO') ? g('zO').value : ''; };
          [['zA', 9, 'let'], ['zO', 57, 'op'], ['zB', 73, 'let']].forEach(function (z) { zs[z[0]] = st.zone({ id: z[0], x: z[1], y: 28.5, w: 13, h: 13, look: 'ghost', layout: 'flow', pad: 0.4, capacity: 1, swap: true, accepts: z[2], showLabel: false, label: { zA: 'What comes out', zO: 'Times or plus', zB: 'What goes in' }[z[0]], z: 4, onDrop: function (sp) { sp.pop(); sound('pop'); } }); });
          [['tOut', r.out, 'let', 10, 54, r.out], ['tBy', r.by, 'let', 10, 68, r.by], ['times', '×', 'op', 10, 84, 'x'], ['plus', '+', 'op', 24, 84, '+']].forEach(function (a) { X.g(st.sprite({ id: a[0], html: tile(a[1], a[2] === 'op'), w: 11.6, h: 11.6, x: a[3], y: a[4], z: 12, drag: true, kind: a[2], value: a[5], label: 'Tile ' + a[1] })); });
          st.on('change', function () { if (!live()) return; var was = d.a + d.b + d.op; rd(); if (was !== d.a + d.b + d.op) { d.moved = true; fired = false; X.say(X.askFor()); X.draw(); } });
          var bump = function (dv) { return go(function () { var v = nice(d.n + dv); if (v < r.step - 1e-9 || v > 99) { sound('no'); return; } d.n = v; d.moved = true; sound('tick'); }); }, n0 = 0, sx0 = 0;
          [['lessBig', '− ' + fmt(r.big), -r.big], ['less', '− ' + fmt(r.step), -r.step], ['more', '+ ' + fmt(r.step), r.step], ['moreBig', '+ ' + fmt(r.big), r.big]].forEach(function (a, j) { X.key(a[0], a[1], 14 + j * 24, 21, false, a[1] + ' on the number', bump(a[2]), 4.4, 109); });
          K.touch(st, { x: 33, y: 28, w: 21, h: 14, z: 9, on: live, relative: true, start: function (p) { n0 = d.n; sx0 = p[0]; }, value: function () { return d.n; }, want: function (x) { return Math.max(r.step, Math.min(99, nice(n0 + Math.round((x - sx0) / 3) * r.step))); }, set: function (v) { d.n = v; d.moved = true; fired = false; sound('tick'); tell(); } });
        }

        // ---- the pictures
        var head = function (a, b, y) { return K.txt(12, y, a, 3.7, C[1]) + K.txt(27, y, b, 3.7, C[1]) + D.line(19.5, y - 3.4, 19.5, y + 1, 'rgba(255,255,255,.25)', 0.3); };
        var card = function (y, h, on, c) { return D.rect(3.5, y, 30, h, on ? 'rgba(255,255,255,.16)' : 'rgba(4,18,29,.66)', 1.8, 'stroke="' + (on ? c : T.line) + '" stroke-width="' + (on ? 0.6 : 0.3) + '"'); };
        var draws = {
          fly: function (show) {
            var s = head(r.heads[0], r.heads[1], 38.6), done = X.won(), cross = '';
            r.pts.forEach(function (p, j) { var on = d.on === j && !done, y = 41.2 + j * 12.5, sec = j >= r.pts.length - r.hide, at = d.at[j]; s += card(y, 11.6, on, C[j % 3]) + D.circ(5.2, y + 1.7, 1.1, C[j % 3]) + K.txt(12, y + 7.6, p[0], 5.4) + K.txt(27, y + 7.6, sec ? (done || at[1] ? fmt(done ? p[1] : at[1]) : '?') : p[1], 5.4, sec ? C[j % 3] : T.ink); });
            if (d.at[d.on][0] || d.at[d.on][1]) if (!done) { var e = d.at[d.on], c = C[d.on % 3]; cross = D.line(q.px(e[0]), q.y, q.px(e[0]), q.py(e[1]), c, 0.5, 'stroke-dasharray="1.2 1"') + D.line(q.x, q.py(e[1]), q.px(e[0]), q.py(e[1]), c, 0.5, 'stroke-dasharray="1.2 1"') + D.rect(q.px(e[0]) - 3, q.y + 0.6, 6, 5.2, c, 1) + K.txt(q.px(e[0]), q.y + 4.7, fmt(e[0]), 4, '#04121d') + D.rect(q.x - 7, q.py(e[1]) - 2.6, 6, 5.2, c, 1) + K.txt(q.x - 4, q.py(e[1]) + 1.5, fmt(e[1]), 4, '#04121d'); }
            s += q.svg + (done || fired || show ? laser(q, r.k, C[0], done || fired ? 'class="k-draw"' : 'opacity=".45"') : '') + cross + pad(q, C[0]);
            d.at.forEach(function (e, j) { var home = !e[0] && !e[1]; s += home ? '' : drone(q.px(e[0]), q.py(e[1]), 0.95, C[j % 3], true, done && !fx.calm ? 'class="k-bob"' : ''); });
            var wait = d.at.filter(function (e) { return !e[0] && !e[1]; }).length; if (wait) s += drone(q.x, q.y - 2.6, 0.95, C[d.on % 3], false, fx.calm ? '' : 'class="k-bob"');
            return s + '<g class="' + (coo ? 'k-pop' : '') + '">' + pigeon(26, 95.6, 1.15, coo ? coo % 2 : X.index > 1 || done) + '</g>';
          },
          aim: function (show) {
            var s = r.line ? K.txt(18.5, 38.6, 'Tap to tag', 3.7, C[1]) : head(r.heads[0], r.heads[1], 38.6), done = X.won(), e = 0;
            if (r.line) { var a = r.pts[0], b = r.pts[1], m = (b[1] - a[1]) / (b[0] - a[0]); if (r.pts.every(function (p) { return Math.abs(p[1] - a[1] - m * (p[0] - a[0])) < 1e-6; })) { e = a[1] - m * a[0]; } else e = null; }
            r.pts.forEach(function (p, j) { var off = d.off.indexOf(j) >= 0, y = 41.2 + j * 12.5, hit = Math.abs(p[1] - d.k * p[0]) < 1e-6; s += card(y, 11.6, off || (d.moved && hit), off ? T.acc2 : T.good) + D.circ(5.2, y + 1.7, 1.1, C[j % 3]) + (r.line ? K.txt(20, y + 5.2, 'Drone ' + (j + 1), 4.2) : K.txt(12, y + 5.8, fmt(p[0]), 5) + K.txt(27, y + 5.8, fmt(p[1]), 5)) + K.txt(18.5, y + 10, off ? 'OFF THE LINE' : show && p[0] && !r.line ? fmt(p[1]) + ' ÷ ' + fmt(p[0]) + ' = ' + fmt(Math.round(p[1] / p[0] * 100) / 100) : d.moved && hit ? 'hit!' : 'tap if it misses', 3, off ? '#ffb3c4' : T.soft); });
            s += q.svg; if (r.line && e !== null) s += D.line(q.px(0), q.py(e), q.px(q.g[0]), q.py(Math.min(q.g[1], e + (r.pts[1][1] - r.pts[0][1]) / (r.pts[1][0] - r.pts[0][0]) * q.g[0])), '#ffffff', 0.6, 'stroke-dasharray="1.4 1.4" opacity=".6"');
            s += laser(q, d.k, d.off.length ? T.acc2 : C[0], done || fired ? 'class="k-draw"' : '') + pad(q, C[0]) + K.txt(50, 108.6, 'up ' + fmt(d.k), 5, C[0]) + K.txt(50, 113.2, 'for each 1', 3.4, T.ink);
            r.pts.forEach(function (p, j) { var off = d.off.indexOf(j) >= 0, hit = Math.abs(p[1] - d.k * p[0]) < 1e-6; s += (hit && d.moved ? D.circ(q.px(p[0]), q.py(p[1]), 5.6, 'none', 'stroke="' + T.good + '" stroke-width=".7"') : '') + (off ? D.circ(q.px(p[0]), q.py(p[1]), 5.6, 'rgba(255,79,123,.25)', 'stroke="' + T.acc2 + '" stroke-width=".7" stroke-dasharray="1.6 1"') : '') + (fired && !hit && !done ? D.line(q.px(p[0]), q.py(p[1]), q.px(p[0]), q.py(Math.min(q.g[1], d.k * p[0])), '#ffffff', 0.5, 'stroke-dasharray="1 .8"') : '') + drone(q.px(p[0]), q.py(p[1]), 0.95, C[j % 3], hit && d.moved); });
            var yes = !d.off.length; if (!d.moved) return s + D.rect(3.5, 81, 30, 11.6, 'rgba(255,255,255,.07)', 1.8) + K.txt(18.5, 88.4, 'My call: ?', 4.2, T.soft); return s + D.rect(3.5, 81, 30, 11.6, yes ? 'rgba(94,224,160,.18)' : 'rgba(255,79,123,.2)', 1.8) + K.txt(18.5, 86, yes ? 'My call:' : 'My call: not', 3.4, T.soft) + K.txt(18.5, 90.4, 'proportional', 4.2, yes ? T.good : '#ffb3c4');
          },
          mix: function (show) {
            var s = '', done = X.won(); ['A', 'B'].forEach(function (n, j) { var m = r.m[j], v = j ? d.b : d.a, y = 34.5 + j * 28, on = d.top === n, c = C[j]; s += card(y, 25, on, c) + K.txt(6.4, y + 7.4, n, 7.4, c, 'start') + '<g opacity="' + (on ? 1 : 0.38) + '">' + D.pic('👑', 27.6, y + 5, on ? 9 : 7.4, on ? 'class="k-pop"' : '') + '</g>' + K.txt(18.5, y + 14.6, (v || 1) * m[0] + ' glow', 5, v ? T.ink : T.soft) + K.txt(18.5, y + 20, (v || 1) * m[1] + ' water', 5, v ? '#9fdcff' : T.soft) + K.txt(18.5, y + 23.6, v ? v + (v > 1 ? ' batches' : ' batch') : 'in one batch', 3, T.soft); });
            s += q.svg; var same = d.a && d.a * r.m[0][1] === d.b * r.m[1][1]; if (same) s += D.rect(q.px(d.a * r.m[0][1]) - 4, q.y - q.h, 8, q.h, 'rgba(159,220,255,.16)') + D.text(q.px(d.a * r.m[0][1]) - 5, q.y - 6, 'same water', 3.4, '#9fdcff', 'end', '#04121d');
            [0, 1].forEach(function (j) { var m = r.m[j], v = j ? d.b : d.a; if (done || show || fired) s += laser(q, m[0] / m[1], C[j], done || fired ? 'class="k-draw"' : 'opacity=".5"'); for (var t = 1; t < v; t++) s += D.circ(q.px(t * m[1]), q.py(t * m[0]), 1.1, C[j], 'opacity=".8"'); }); s += pad(q, C[0]);
            [1, 0].forEach(function (j) { var m = r.m[j], v = j ? d.b : d.a, x = v ? q.px(v * m[1]) : q.x + (j ? 5 : -1), y = v ? q.py(v * m[0]) : q.y - 2.4; s += (v && same ? P.glow(x, y, 6 + 26 * m[0] / m[1], C[j], 0.8) : '') + drone(x, y, 0.95, C[j], !!v) + (v ? D.text(x + (j ? 7 : -7), y + 1.6, 'AB'.charAt(j), 5.4, C[j], 'middle', '#04121d') : ''); });
            return s;
          },
          shot: function (show) {
            var done = X.won(), s = q.svg, c = C[0], x1 = q.px(1), my = q.py(d.n), tx = q.px(r.p[0]), ty = q.py(r.p[1]), hit = nice(d.n * r.p[0]);
            if (show) { for (i = 1; i <= r.p[0]; i++) s += D.line(q.px(i), q.py(r.k * (i - 1)), q.px(i), q.py(r.k * i), C[1], 0.7, 'opacity=".8"') + D.line(q.px(i - 1), q.py(r.k * (i - 1)), q.px(i), q.py(r.k * (i - 1)), C[1], 0.4, 'opacity=".45"'); }
            s += D.line(x1, q.y, x1, q.y - q.h, 'rgba(255,255,255,.55)', 0.5, 'stroke-dasharray="1.2 1"') + D.line(tx, q.y, tx, ty, C[2], 0.4, 'stroke-dasharray="1.2 1"') + D.line(q.x, ty, tx, ty, C[2], 0.4, 'stroke-dasharray="1.2 1"');
            if ((fired || done) && d.n > 0) s += laser(q, d.n, done ? c : T.acc2, 'class="k-draw"') + (done || hit > q.g[1] ? '' : D.circ(tx, q.py(hit), 1.2, '#ffffff') + D.rect(Math.min(tx, 78) - 22, q.py(hit) - (hit < q.g[1] * 0.2 ? 8 : -2), 21, 6, NAVY, 1.2) + K.txt(Math.min(tx, 78) - 11.5, q.py(hit) - (hit < q.g[1] * 0.2 ? 3.7 : -6.3), 'passed at ' + fmt(hit), 3.2, '#ffb3c4'));
            else s += '<g opacity=".9">' + D.line(q.x, q.y, x1, my, c, 1.1) + D.line(q.x, q.y, x1, my, '#ffffff', 0.4) + '</g>';
            s += pad(q, c) + '<g transform="rotate(-28 ' + x1 + ' ' + my + ')">' + D.rect(x1 - 4.6, my - 1.1, 9.2, 2.2, '#dff7ff', 1, 'stroke="' + c + '" stroke-width=".5"') + '</g>' + D.rect(x1 + 4.5, my - 8.6, 19, 6.6, NAVY, 1.4, 'stroke="' + c + '" stroke-width=".4"') + K.txt(x1 + 14, my - 3.9, 'at 1: ' + fmt(d.n), 3.8, c);
            s += (done ? P.glow(tx, ty, 13, c, 0.9) : D.circ(tx, ty, 6, 'none', 'stroke="' + C[2] + '" stroke-width=".6" stroke-dasharray="1.6 1" class="k-glow"')) + drone(tx, ty, 1.15, done ? c : C[2], done, fx.calm ? '' : 'class="k-bob"') + D.text(tx - 7.4, ty + 4.500, '(' + r.p[0] + ', ' + r.p[1] + ')', 4.4, '#ffffff', 'end', NAVY);
            return s + pigeon(tx - 0.6, ty - 3.4, 0.85, done);
          },
          rule: function (show) {
            var s = D.rect(4, 26.6, 92, 17, 'rgba(4,18,29,.74)', 2.4, 'stroke="' + T.line + '" stroke-width=".35"'), slot = function (x, full) { return full ? '' : D.rect(x, 28.8, 12.4, 12.4, 'rgba(255,255,255,.06)', 2, 'stroke="' + C[1] + '" stroke-width=".5" stroke-dasharray="1.6 1.2"'); }, done = X.won(), full = d.a && d.b && d.op, f = function (x) { var v = d.op === 'x' ? d.n * x : x + d.n; return d.a === r.out ? v : d.op === 'x' ? x / d.n : x - d.n; };
            s += slot(9.300, d.a) + slot(57.3, d.op) + slot(73.300, d.b) + K.txt(28, 37.400, '=', 8, T.ink) + D.rect(34, 28.8, 20, 12.4, 'rgba(201,255,59,.12)', 2, 'stroke="' + C[0] + '" stroke-width=".5"') + K.txt(44, 37.6, fmt(d.n), 7.6, C[0]);
            s += K.txt(17.4, 55.3, r.heads[1], 3.5, T.soft, 'start') + K.txt(17.4, 69.3, r.heads[0], 3.5, T.soft, 'start') + (d.op ? '' : K.txt(17, 95, 'times or plus?', 3.4, T.soft)) + q.svg;
            if (!r.hideTargets || done || show) r.pts.forEach(function (x) { s += D.circ(q.px(x), q.py(r.k * x), 3.6, 'none', 'stroke="#ffffff" stroke-width=".55" stroke-dasharray="1.3 1"'); });
            if (full) { var e = d.op === 'x' ? 0 : d.a === r.out ? d.n : 0, k = d.op === 'x' ? (d.a === r.out ? d.n : 1 / d.n) : 1; if (e < q.g[1]) s += laser(q, k, d.op === 'x' ? C[0] : T.acc2, done || fired ? 'class="k-draw"' : 'opacity=".8"', e); }
            s += pad(q, C[0]); r.pts.forEach(function (x, j) { var y = full ? f(x) : 0, ok = full && y >= 0 && y <= q.g[1]; s += ok ? drone(q.px(x), q.py(y), 0.85, C[j % 3], Math.abs(y - r.k * x) < 1e-6) : full ? D.text(q.px(x), q.y - q.h + 9, '↑ ' + fmt(Math.round(y * 10) / 10), 3.4, T.acc2, 'middle', '#04121d') : drone(q.px(x), q.y - 2, 0.85, C[j % 3], false); });
            return s;
          },
          say: function (show) {
            var s = q.svg, done = X.won(), sky = r.hand === 'sky', e = sky ? d.p : r.p, seeShop = !sky || show || done, c = C[0], v = d.p; s += laser(q, r.k, C[1], done ? 'class="k-draw"' : 'opacity=".75"') + pad(q, c);
            if (!sky && (show || done) && d.moved && !(v[0] === e[0] && v[1] === e[1])) s += D.line(q.px(v[0]), q.y, q.px(v[0]), q.py(v[1]), T.acc2, 0.4, 'stroke-dasharray="1.2 1"') + D.line(q.x, q.py(v[1]), q.px(v[0]), q.py(v[1]), T.acc2, 0.4, 'stroke-dasharray="1.2 1"') + drone(q.px(v[0]), q.py(v[1]), 0.8, T.acc2, false) + D.text(q.px(v[0]) + (q.px(v[0]) > 66 ? -5.5 : 5.5), q.py(v[1]) - 1, 'you said', 3, '#ffb3c4', q.px(v[0]) > 66 ? 'end' : 'start', '#04121d');
            if (e[0] || e[1]) s += D.line(q.px(e[0]), q.y, q.px(e[0]), q.py(e[1]), c, 0.5, 'stroke-dasharray="1.2 1"') + D.line(q.x, q.py(e[1]), q.px(e[0]), q.py(e[1]), c, 0.5, 'stroke-dasharray="1.2 1"');
            s += P.glow(q.px(e[0]), q.py(e[1]), 8, c, 0.7) + drone(q.px(e[0]), q.py(e[1]) - (e[1] ? 0 : 1.6), 1, c, true, fx.calm ? '' : 'class="k-bob"') + (sky && !done ? '' : D.text(q.px(e[0]) + 6, q.py(e[1]) + (e[1] ? -2.500 : -5), '(' + fmt(e[0]) + ', ' + fmt(e[1]) + ')', 4.4, '#ffffff', 'start', '#04121d'));
            // the stand: how many on the left, how much on the right
            [0, 1].forEach(function (ax) { var x = ax ? 51.5 : 4, t = seeShop ? r.pre[ax] + (r.pre[ax] === '$' && v[ax] % 1 ? v[ax].toFixed(2) : fmt(v[ax])) + r.post[ax] : '?'; s += D.rect(x, 71, 44.5, 28, 'rgba(4,18,29,.78)', 2.4, 'stroke="' + (ax ? C[1] : C[0]) + '" stroke-width=".45"') + K.txt(x + 3, 76.4, r.axes[ax], 3.6, T.soft, 'start') + K.txt(x + 41.5, 76.6, t, 5.4, ax ? C[1] : C[0], 'end'); var n = seeShop ? v[ax] : 0, full = Math.floor(n + 1e-9), many = Math.ceil(n), big = many <= 4 ? 9.6 : 5.6, per = many <= 4 ? 4 : 7, y0 = many <= 4 ? 88 : 84.4;
              if (ax && r.pre[1] === '$') for (var j = 0; j < Math.min(14, many); j++) { var part = j >= full ? n - full : 1; s += P.coin(x + 7 + (j % per) * (big + 0.4), y0 + Math.floor(j / per) * 7, big * (part < 1 ? 0.32 : 0.45), part < 1 ? '½' : '1'); }
              else for (j = 0; j < Math.min(14, many); j++) { part = j >= full ? n - full : 1; s += D.pic(ax ? r.pic2 : r.pic, x + 7 + (j % per) * (big + 0.4), y0 + Math.floor(j / per) * 7.4, big * (part < 1 ? 0.6 : 1)); }
              if (!seeShop) s += K.txt(x + 22, 90, '?', 10, 'rgba(255,255,255,.25)'); else if (!n) s += K.txt(x + 22, 88.6, 'empty', 3.8, 'rgba(255,255,255,.4)'); });
            return s;
          }
        };
        return {
          begin: seen,
          draw: function () {
            C = GLOW[X.memo.kind]; seen(); var s = '';
            if (!X.started()) { var up = power * 7; s += P.glow(50, 74 - up, 34, C[0], 0.35 + power * 0.12) + D.oval(50, 86, 22, 5, 'rgba(0,0,0,.45)') + D.oval(50, 84, 19, 4.4, '#dfe8ee') + D.oval(50, 83.400, 13, 2.8, C[0], 'class="k-glow"') + D.text(50, 95.6, '(0, 0)', 5, '#ffffff', 'middle', '#04121d') + (power ? laser({ px: function () { return 50; }, py: function (v) { return v ? 30 : 82; }, g: [1, 1] }, 1, C[0], 'opacity="' + power * 0.25 + '"') : '') + drone(50, 74 - up, 4.4, C[0], power > 0 || X.step() === 0, fx.calm ? '' : 'class="k-bob"') + pigeon(84, 90, 1.7, power > 1); V.set(s); return; }
            V.set(draws[kind](X.teach >= 2 || X.help));
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var y = 114;
            if (kind === 'fly') { for (i = 0; i < r.pts.length; i++) if (d.at[i][0] !== r.pts[i][0] || d.at[i][1] !== r.pts[i][1]) return i === d.on || !d.moved ? [q.px(r.pts[i][0]) + 2, q.py(r.pts[i][1]) + 6] : [24, 53 + i * 12.5]; return null; }
            if (kind === 'aim') { if (d.k !== r.k) return [q.px(r.pts[r.pts[0][0] ? 0 : 1][0]) + 3, q.py(r.pts[r.pts[0][0] ? 0 : 1][1]) + 6]; for (i = 0; i < r.off.length; i++) if (d.off.indexOf(r.off[i]) < 0) return [24, 53 + r.off[i] * 12.5]; return null; }
            if (kind === 'mix') return d.a < r.wa ? [40, y] : d.b < r.wb ? [88, y] : d.top !== r.best ? [24, r.best === 'A' ? 56 : 84] : null;
            if (kind === 'shot') return d.n === r.k ? null : d.n < r.k ? [r.k - d.n >= r.big ? 88 : 64, y] : [d.n - r.k >= r.big ? 16 : 40, y];
            if (kind === 'rule') return d.a !== r.out ? [12, 58] : d.b !== r.by ? [12, 72] : d.op !== 'x' ? [12, 88] : d.n < r.k ? [r.k - d.n >= r.big ? 88 : 64, y] : d.n > r.k ? [r.k - d.n <= -r.big ? 16 : 40, y] : null;
            return d.p[0] !== r.p[0] ? [d.p[0] < r.p[0] ? 40 : 16, y] : d.p[1] !== r.p[1] ? [d.p[1] < r.p[1] ? 88 : 64, y] : null;
          },
          miss: function () {
            fired = true; fx.shake(st, 0.8); var off; if (kind === 'fly') { off = r.pts.filter(function (p, j) { return d.at[j][0] !== p[0] || d.at[j][1] !== p[1]; }).length; X.say(off > 1 ? 'The laser missed ' + off + ' drones. Read across, then up.' : 'The laser missed one drone. A pigeon got a tan.'); }
            if (kind === 'aim') { var n = r.pts.filter(function (p, j) { return p[0] && Math.abs(p[1] - d.k * p[0]) < 1e-6 && d.off.indexOf(j) < 0; }).length, left = r.pts.filter(function (p, j) { return Math.abs(p[1] - d.k * p[0]) > 1e-6 && d.off.indexOf(j) < 0; }).length; X.say(!n && !d.off.length ? 'The laser hit only a pigeon. Aim at a drone.' : left ? 'The laser flies right past ' + left + (left > 1 ? ' of them.' : ' of them.') + ' Tag what it misses.' : 'The laser does reach a drone you tagged. Untag it.'); }
            if (kind === 'shot') X.say(nice(d.n * r.p[0]) > r.p[1] ? 'Too high! At ' + r.p[0] + ' it was already at ' + fmt(d.n * r.p[0]) + '. Lower the mirror.' : 'Too low. At ' + r.p[0] + ' it only reached ' + fmt(d.n * r.p[0]) + '. The pigeon yawns.');
            if (kind === 'mix') X.say(d.a * r.m[0][1] !== d.b * r.m[1][1] ? 'Not a fair test. Give both mixes the same water.' : 'Same water now. Which drone is higher?');
            if (kind === 'rule') X.say(d.op === '+' ? 'Plus just slides the line up. It misses the pad!' : d.a !== r.out ? 'Those letters are swapped. Which one gets bigger?' : 'Good shape. Now fix the number.');
            if (kind === 'say') X.say(d.p[0] === r.p[1] && d.p[1] === r.p[0] ? 'Flipped! Across is ' + r.axes[0] + ', up is ' + r.axes[1] + '.' : 'Look at the drone. Read across, then up.');
            X.later(4600, function () { fired = false; X.say(X.askFor()); });
          },
          win: function () {
            fx.flash(st, 'rgba(255,255,255,.35)'); var end = X.index === X.total - 1, pts = kind === 'mix' ? [[d.a * r.m[0][1], d.a * r.m[0][0]], [d.b * r.m[1][1], d.b * r.m[1][0]]] : kind === 'say' || kind === 'shot' ? [r.p] : kind === 'rule' ? r.pts.map(function (x) { return [x, r.k * x]; }) : r.pts;
            pts.forEach(function (p, j) { X.sk.after(180 + j * 190, function () { sound('ding'); fx.boom(st, 'firework', q.px(p[0]), q.py(p[1]), { size: 0.62, colors: C }); }); }); X.say(end ? 'The whole city is watching. So is the pigeon.' : ['Clean launch!', 'The crowd is growing.', 'They are filming this.', 'Best seat in the city.'][X.index % 4]);
            if (end) { X.sk.after(1300, function () { swarm(X, C); }); X.sk.after(2900, function () { fx.finale(X, C); X.say('And the drones draw... the pigeon. Of course.'); }); }
          }
        };
      }
    });
  });
})();
