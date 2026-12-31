/* Sidekick game shell: coldfeet. Cold Feet: Cedric is a centipede, it is 3 in the morning, the kitchen floor is ice cold and he has no socks. It sits on core.js, look.js, pieces.js.
   Warm waffles make a floor. One small waffle is one square unit. A churro is only a line: it has a length, but no room for a single foot.
     kind: 'rug', n: 6                  the order says "6 square units". Pull the dough: straight along it is a churro, slanted it is a waffle rug. Any rug with 6 squares is right.
                                        The trap makes itself: a churro. Cedric stands on it and all his feet hang over the edge.
     kind: 'line', n: 5, for: 'snail'   the look-alike: "5 units", a leash for the snail or a straw for the 'milk'. The trap makes itself: a rug, and the snail is under it.
     kind: 'floor', w: 4, h: 2          a cold spot. Lay churros or waffles on it to say how much floor it is. Trap: churros, as many as there are squares.
     kind: 'long', n: 6                 the look-alike: how long is Cedric? Trap: waffles, and he is buried.
     kind: 'chop', floor: 'AAB/AAC'     a floor of waffles, one letter for each. Swipe over a big one to chop it. How many SMALL ones make the same floor? Trap: the pieces as they lie, big or small.
     kind: 'glue', floor: 'A=/=B'       '=' is a square with two half waffles: swipe over the crack and they stick together. Trap: every half counted as one.
     kind: 'mix', floor: 'AAB=/AACD'    both at once.
   Limits: n 3 to 7 (line 3 to 5), w up to 7, h up to 4 and at most 15 squares, floor up to 6 wide and 3 high, '.' is no floor, at most 14 squares, every row in one piece and touching the next.
   Round keys: kind, n, for, w, h, floor; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), floorColor ('ice' or 'mint'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a2342', TINT = 'ice', faces = 0, U = 11, X0 = 12, Y0 = 41;
  var FL = { ice: ['#d3e9f8', '#bfdcf1', '#ffffff'], mint: ['#d2f0e4', '#bbe3d6', '#ffffff'] };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var tween = function (X, ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var t0 = 0, go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---------------------------------------------------------------- waffles and churros
  // a waffle that fills w by h squares of the floor from (x, y). u: how long one unit is here
  var waffle = function (x, y, w, h, o) {
    o = o || {}; var u = o.u || U, W = w * u, H = h * u, c = o.raw ? '#f6e0ae' : '#eda944', i, j, e = u * 0.050, g = P.grad([P.light(c, 0.350), c, P.dark(c, 0.060)]), t = g.def + D.rect(x + e, y + e + u * 0.080, W - 2 * e, H - 2 * e, P.dark(c, 0.420), u * 0.140) + D.rect(x + e, y + e, W - 2 * e, H - 2 * e - u * 0.050, g.url, u * 0.140, 'stroke="' + P.dark(c, 0.280) + '" stroke-width="' + f2(u * 0.055) + '"'), d = '', q = u / 2, a = q * 0.200;
    if (!o.raw) for (i = 0; i < Math.round(W / q); i++) for (j = 0; j < Math.round(H / q); j++) d += 'M' + f2(x + i * q + a) + ' ' + f2(y + j * q + a) + 'h' + f2(q - 2 * a) + 'v' + f2(q - 2 * a) + 'h' + f2(-q + 2 * a) + 'z'; t += D.path(d, '#c97f22', 'opacity=".55"') + (o.lines ? grid(x, y, w, h, u, '#fff7e0', 0.700) : ''); return o.more ? '<g ' + o.more + '>' + t + '</g>' : t;
  };
  var grid = function (x, y, w, h, u, c, s) { var d = '', i; for (i = 1; i < w; i++) d += 'M' + f2(x + i * u) + ' ' + f2(y + 0.600) + 'v' + f2(h * u - 1.200); for (i = 1; i < h; i++) d += 'M' + f2(x + 0.600) + ' ' + f2(y + i * u) + 'h' + f2(w * u - 1.200); return D.path(d, 'none', 'stroke="' + c + '" stroke-width="' + s + '" stroke-dasharray="1.200 1"'); };
  // a churro: a line from (x, y), n units along (or down)
  var churro = function (x, y, n, down, o) {
    o = o || {}; var u = o.u || U, L = n * u, c = o.raw ? '#f3d99e' : '#d98a35', t = D.line(0, 0.900, L, 0.900, P.dark(c, 0.450), 3.200) + D.line(0, 0, L, 0, c, 3) + D.line(0.400, -0.700, L - 0.400, -0.700, P.light(c, 0.450), 0.700), i, d = ''; if (!o.raw) { for (i = 0; i < n * 5; i++) d += 'M' + f2((i + 0.300) * u / 5) + ' 1.100l1.300 -2.200'; t += D.path(d, 'none', 'stroke="#fff3d6" stroke-width=".5" opacity=".9"'); }
    for (i = 1; i < n; i++) t += D.line(i * u, -2, i * u, 2, '#ffffff', 0.900); return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ')' + (down ? ' rotate(90)' : '') + '">' + (o.more ? '<g ' + o.more + '>' + t + '</g>' : t) + '</g>';
  };

  // ---------------------------------------------------------------- Cedric, seen from above. He follows a path like a train
  var road = function (pts) { var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts: pts, L: L, all: L[L.length - 1] }; };
  var along = function (r, s) { var p = r.pts, i = 1; if (p.length < 2) return [p[0][0], p[0][1], 1, 0]; while (i < p.length - 1 && s > r.L[i]) i++; var l = r.L[i] - r.L[i - 1] || 1, dx = (p[i][0] - p[i - 1][0]) / l, dy = (p[i][1] - p[i - 1][1]) / l, k = s - r.L[i - 1]; return [p[i - 1][0] + dx * k, p[i - 1][1] + dy * k, dx, dy]; };
  var GAP = U / 2, SKIN = ['#ff9f5a', '#ffc15e'];
  // head: where his nose is on the road. parts: how many. cold(x, y): true where there is no warm floor. o: mood, hat, walk (a number that runs), shake
  var cedric = function (r, head, parts, cold, o) {
    o = o || {}; var s = '', i, any = 0, z = o.k || 1; for (i = parts - 1; i >= 0; i--) {
      var q = along(r, head - i * GAP * z), nx = -q[3], ny = q[2], sw = Math.sin((o.walk || 0) + i * 1.300) * 1.100, c = SKIN[i % 2], jit = o.shake ? Math.sin(o.shake * 60 + i * 2) * 0.350 : 0;
      [1, -1].forEach(function (e) { var fx0 = q[0] + nx * e * 4.300 * z + q[2] * sw * e, fy0 = q[1] + ny * e * 4.300 * z + q[3] * sw * e, b = cold ? cold(fx0, fy0) : false; if (b) any += 1; s += D.line(q[0], q[1], fx0, fy0, P.dark(c, 0.150), 1.100 * z) + D.oval(fx0 + q[2] * 0.500 + (b ? jit : 0), fy0 + q[3] * 0.500, 1.500 * z, 1.150 * z, b ? '#58a6f5' : '#ffb3a0', 'stroke="' + (b ? '#2667c9' : '#d9776a') + '" stroke-width=".4" transform="rotate(' + f2(Math.atan2(q[3], q[2]) * 180 / Math.PI) + ' ' + f2(fx0) + ' ' + f2(fy0) + ')"'); });
      if (i) s += D.circ(q[0] + jit, q[1], 3.300 * z, c, 'stroke="' + P.dark(c, 0.220) + '" stroke-width=".5"') + D.circ(q[0] - 0.900 * z + jit, q[1] - 1.100 * z, 0.900 * z, '#ffffff', 'opacity=".45"');
      else { var m = o.mood || 'calm', h = D.path('M-2 -3.600q-1.500 -3.500 -4 -3.500M2 -3.600q1.500 -3.500 4 -3.500', 'none', 'stroke="' + INK + '" stroke-width=".7"') + D.circ(-6.200, -7.100, 1, '#ff5d73') + D.circ(6.200, -7.100, 1, '#ff5d73') + D.circ(0, 0, 5.100, '#ffb067', 'stroke="#c9722f" stroke-width=".6"') + D.oval(-3.400, 1.500, 1, 0.700, '#ff7f7f', 'opacity=".6"') + D.oval(3.400, 1.500, 1, 0.700, '#ff7f7f', 'opacity=".6"');
        h += [-1.900, 1.900].map(function (ex) { return m === 'yay' ? D.path('M' + (ex - 1.100) + ' -.6q1.100 -1.600 2.200 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') : m === 'sleep' ? D.path('M' + (ex - 1.100) + ' -.9q1.100 1.200 2.200 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.circ(ex, -0.800, m === 'brr' ? 1.900 : 1.600, '#ffffff') + D.circ(ex + 0.200, -0.700, m === 'brr' ? 0.650 : 0.950, INK) + D.circ(ex + 0.500, -1.100, 0.300, '#ffffff'); }).join('') + (m === 'yay' ? D.path('M-1.700 1.500h3.400q-.2 2.100 -1.700 2.100t-1.700 -2.100z', '#7a2740') : m === 'brr' ? D.path('M-2 2.500l.8 -.8 .8 .8 .8 -.8 .8 .8 .8 -.8', 'none', 'stroke="#7a2740" stroke-width=".7"') : D.path('M-1.300 1.800q1.300 1 2.600 0', 'none', 'stroke="#7a2740" stroke-width=".7"')) + (o.hat ? D.pic(o.hat, 0, -6, 6.500) : '') + (o.more || ''); s += '<g transform="translate(' + f2(q[0] + jit) + ' ' + f2(q[1]) + ') scale(' + z + ')">' + h + '</g>'; }
    } return { svg: s, cold: any };
  };

  K.look('coldfeet', { world: 'none|none|0||wood|4', host: '🐛', fx: 'whoosh',
    face: function (mood) { var id = 'cff' + (faces += 1), r = road([[-3, 9], [0, 0]]); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#35508f"/><g clip-path="url(#' + id + ')"><g transform="translate(50 60) scale(6.200)">' + cedric(r, r.all, 3, null, { mood: mood === 'yay' ? 'yay' : mood === 'oh' ? 'brr' : 'calm' }).svg + '</g></g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, g = P.grad(['#1a2453', '#2c3b7d', '#41549c']), c = FL[TINT], s = g.def + D.rect(0, 0, 100, T, g.url), i, j, y = t + 30;   // a dark kitchen, a frosty window, the cold floor
      s += D.rect(36, 15.500, 24, 14, '#f3e6d2', 1.200) + D.rect(37.500, 17, 21, 11, '#0e1a47', 0.600) + P.moon(53, 21, 2.300) + D.path('M48 17v11M37.500 22.500h21', 'none', 'stroke="#f3e6d2" stroke-width=".9"') + D.path('M37.500 28q3 -3 6 -.6t6 -.4 9 .2v.8z', '#ffffff'); for (i = 0; i < 8; i++) s += D.circ(39 + p.rnd() * 18, 18 + p.rnd() * 8, 0.300, '#ffffff');
      s += D.rect(-1, y - 4.500, 102, 5, '#efe0c9') + D.rect(-1, y - 4.500, 102, 1, '#ffffff', 0, 'opacity=".6"') + D.path('M84 ' + (y + 0.500) + 'v-3q0 -2.500 2.500 -2.500t2.500 2.500v3z', '#23151f');
      for (i = -2; i < 9; i++) for (j = -1; j < 10; j++) s += D.rect(X0 + i * U, t + Y0 + j * U, U + 0.100, U + 0.100, c[(i + j + 4) % 2]); s = s.replace(/$/, '') + D.rect(0, t + Y0 - U, 100, 1.400, 'rgba(30,40,90,.25)');
      for (i = 0; i < 26; i++) { var x = p.rnd() * 96 + 2, q = y + 5 + p.rnd() * (T - y - 8), k = 0.500 + p.rnd() * 0.700; s += D.path('M' + f2(x - k) + ' ' + f2(q) + 'h' + f2(2 * k) + 'M' + f2(x) + ' ' + f2(q - k) + 'v' + f2(2 * k), 'none', 'stroke="#ffffff" stroke-width=".35" opacity=".9"'); }
      return s;
    } });

  // a finger on the picture, only while the round is live
  var hands = function (X, box, on, h) {
    var st = X.stage, el = document.createElement('div'), down = null, at = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, live = function () { return !st.locked && X.started() && !X.won() && on(); };
    el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:calc(' + box[0] + '*1cqw);top:calc(' + box[1] + '*1cqw);width:calc(' + box[2] + '*1cqw);height:calc(' + box[3] + '*1cqw);z-index:11;touch-action:none'; st.el.appendChild(el);
    el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } down = at(e); down.far = 0; h.down(down); });
    el.addEventListener('pointermove', function (e) { if (!down) return; var p = at(e); down.far = Math.max(down.far, Math.hypot(p[0] - down[0], p[1] - down[1])); h.move(p, down); });
    el.addEventListener('pointerup', function (e) { if (!down) return; var d0 = down; down = null; h.up(at(e), d0); }); el.addEventListener('pointercancel', function () { down = null; });
    var look = function () { el.style.pointerEvents = live() ? 'auto' : 'none'; }, loop = function () { if (!el.isConnected) return; look(); setTimeout(loop, 60); }; setTimeout(loop, 0); st.el.addEventListener('click', function () { setTimeout(look, 0); }); return el;
  };
  var go = function (X, fn) { X.act(fn)(); X.stage.changed(); };
  var sq = function (n) { return n === 1 ? '1\u00a0square\u00a0unit' : n + '\u00a0square\u00a0units'; }, un = function (n) { return n === 1 ? '1\u00a0unit' : n + '\u00a0units'; };

  // squares in the order he walks over them: row by row, there and back
  var HERE = { x: X0, y: Y0, u: U };   // where a floor lies: its corner and how long one unit is
  var mid = function (c, Q) { Q = Q || HERE; return [Q.x + (c[0] + 0.500) * Q.u, Q.y + (c[1] + 0.500) * Q.u]; };
  var order = function (cells) { var rows = {}, out = []; cells.forEach(function (c) { (rows[c[1]] = rows[c[1]] || []).push(c); }); Object.keys(rows).map(Number).sort(function (a, b) { return a - b; }).forEach(function (y, i) { var l = rows[y].sort(function (a, b) { return a[0] - b[0]; }); if (i % 2) l.reverse(); out = out.concat(l); }); return out; };
  // the film: he comes in over the floor and stands still. warm(x, y): is this spot warm? stop: how far his head goes
  var film = function (X, paint) {
    var me = { on: false, r: null, head: 0, parts: 0, warm: null, mood: 'calm', walk: 0, shake: 0, cold: 0, extra: 0, on2: false }, run = 0;
    me.stop = function () { run += 1; me.on = false; me.shake = 0; me.extra = 0; me.what = null; me.mice = []; };
    me.ok = function () { var mine = run; return function () { return mine === run && X.stage.el.isConnected; }; };
    me.walkOn = function (r, stop, parts, warm, end) { me.on = true; me.r = r; me.parts = parts; me.warm = warm; me.mood = 'calm'; var ok = me.ok(), from = -8; me.head = from; sound('toot'); X.say('Tip, tap, tip, tap...'); var last = 0; tween(X, clamp((stop - from) * 17, 1100, 3600), function (v) { if (!ok()) return; me.head = from + (stop - from) * v; me.walk = v * (stop - from) * 0.600; if (v - last > 0.090) { last = v; sound('tick'); } paint(); }, function () { if (ok()) end(); }); };
    me.brr = function (text) { me.mood = 'brr'; sound('no'); fx.shake(X.stage, 1.100); X.say(text); var ok = me.ok(), h = along(me.r, me.head); fx.boom(X.stage, 'star', h[0], h[1] - 4, { n: 14, colors: ['#ffffff', '#8fd8f8', '#c9f0ff'] }); fx.note(X.stage, clamp(h[0], 16, 84), h[1] - 14, 'BRRR!', '#a9e0ff'); tween(X, 2600, function (v) { if (!ok()) return; me.shake = 1 + v; paint(); }, function () { if (!ok()) return; me.shake = 0; paint(); }); };
    me.aah = function (text) { me.mood = 'yay'; sound('ding'); var h = along(me.r, me.head); fx.boom(X.stage, 'smoke', h[0], h[1], { n: 12 }); fx.boom(X.stage, 'petal', h[0], h[1], { n: 20, colors: ['#ffd166', '#ff9db5', '#ffffff'] }); X.say(text); paint(); };
    me.draw = function () { if (!me.on || !me.r) return ''; var c = cedric(me.r, me.head, me.parts, function (x, y) { return !me.warm(x, y); }, { mood: me.mood, hat: X.pick(), walk: me.walk, shake: me.shake, k: me.k || 1, more: me.extra ? [0, 1, 2].slice(0, me.extra).map(function (i) { return P.at(-4.500, -12 - i * 2.600, 1, waffle(0, 0, 1, 0.300, { u: 9 })); }).join('') : '' }); me.cold = c.cold; return c.svg; };
    return me;
  };
  var inCells = function (cells, Q) { Q = Q || HERE; return function (x, y) { return cells.some(function (c) { return x > Q.x + c[0] * Q.u - 0.300 && x < Q.x + (c[0] + 1) * Q.u + 0.300 && y > Q.y + c[1] * Q.u - 0.300 && y < Q.y + (c[1] + 1) * Q.u + 0.300; }); }; };
  var block = function (w, h) { var o = [], i, j; for (j = 0; j < h; j++) for (i = 0; i < w; i++) o.push([i, j]); return o; };
  // he needs n squares. cells: the warm ones he can have
  var stand = function (X, F, cells, n, good, bad, Q) {
    Q = Q || HERE; F.k = Q.u / U; var at = function (c) { return mid(c, Q); }, o = order(cells), use = o.slice(0, n), first = at(use[0]), pts = [[-14, first[1]]].concat(use.map(at)), r = road(pts), mice = o.slice(n); F.mice = mice; F.q = Q; F.walkOn(r, r.all + GAP * F.k * 0.500, n * 2, inCells(cells, Q), function () { if (cells.length < n) F.brr(bad(n - cells.length)); else if (mice.length) { F.mood = 'calm'; sound('no'); X.say(mice.length === 1 ? 'One square is free. A mouse moves in!' : mice.length + ' squares are free. Mice move in!'); fx.boom(X.stage, 'dust', at(mice[0])[0], at(mice[0])[1], { n: 10 }); } else good(); });
  };
  var mice = function (F) { return (F.mice || []).map(function (c, i) { var m = mid(c, F.q); return D.pic('🐭', m[0], m[1], 8, 'class="k-bob" style="animation-delay:-' + i * 0.3 + 's"'); }).join(''); };

  var KIND = {};
  /* ================================================================ dough: a line or a rug */
  var tray = function () { var s = D.rect(X0 - 6, Y0 - 5.500, 7 * U + 12, 4 * U + 12.500, 'rgba(20,20,60,.25)', 3) + D.rect(X0 - 6, Y0 - 6.500, 7 * U + 12, 4 * U + 12.500, '#59627f', 3) + D.rect(X0 - 4, Y0 - 4.500, 7 * U + 8, 4 * U + 8.500, '#6f7a9b', 2), i, j; for (i = 0; i <= 7; i++) for (j = 0; j <= 4; j++) s += D.circ(X0 + i * U, Y0 + j * U, 0.800, '#c4cce2'); return s; };
  var GOAL = { snail: ['a leash for his snail', '🐌'], milk: ['a straw for his milk', '🥛'] };
  var rug = function (n) { var w = n % 3 === 0 ? 3 : n % 2 === 0 ? 2 : n; return [w, n / w]; };
  var dough = {
    read: function (o, no) { if (o.kind === 'rug') { if (!int(o.n, 3, 7)) no('needs `n` from 3 to 7'); return { kind: 'rug', n: o.n }; } var w = o.for || 'snail'; if (!int(o.n, 3, 5) || !GOAL[w]) no('needs `n` from 3 to 5 and `for`: snail or milk'); return { kind: 'line', n: o.n, goal: w }; },
    data: function () { return { w: 0, h: 0 }; }, action: function (r) { return r.kind === 'rug' ? 'Bake it!' : 'Bake it!'; },
    say: function () { return 'Pull the dough with your finger: straight, or slanted!'; },
    ask: function (r) { return r.kind === 'rug' ? 'Cedric orders a warm floor: ' + sq(r.n) + ', please!' : 'Cedric orders ' + GOAL[r.goal][0] + ': ' + un(r.n) + ', please!'; },
    win: function (r) { return r.kind === 'rug' ? 'Aaah! ' + r.n + ' squares make ' + r.n + ' square units. All feet are warm!' : 'Just right! ' + r.n + ' units is how long it is.'; },
    why: function (r) { return r.kind === 'rug' ? 'That is ' + r.n + ' units LONG, but it covers nothing. Square units are squares!' : 'That covers the floor. Plain units only go along a line!'; },
    tell: function (r, d) { var a = d.w * d.h, l = d.w + d.h; if (r.kind === 'rug') return a ? 'Your rug has ' + a + (a === 1 ? ' square' : ' squares') + '. The order says ' + r.n + '.' : l !== r.n ? 'That is only a line. No foot fits on it. Square units are squares!' : null; return a ? null : 'Yours is ' + un(l) + ' long. The order says ' + r.n + '.'; },
    how: function () { return ['Pull the ball of dough. It gets longer.', { at: 2, say: 'Pull it down too, and it gets wide.' }]; },
    lesson: function (r) { return r.kind === 'rug' ? ['Square units cover a floor. Each square is 1 square unit.', { at: rug(r.n)[0], say: 'Only a line so far! Now pull it wide.' }, { at: rug(r.n)[0] + rug(r.n)[1], say: 'Count the squares: ' + sq(r.n) + '.' }] : ['Plain units tell how LONG a thing is.', { at: 1, say: 'So pull along a line, and count each step.' }, { at: r.n, say: r.n + ' steps: ' + r.n + ' units.' }]; },
    steps: function (r, slip) { var n = r.n, w = rug(n)[0], h = rug(n)[1]; if (r.kind === 'rug') return slip ? [{ tap: 'long', times: n }] : [{ tap: 'long', times: w }, { tap: 'wide', times: h }]; return slip ? [{ tap: 'long', times: n }, { tap: 'wide' }] : [{ tap: 'long', times: n }]; },
    check: function (r, d) { return r.kind === 'rug' ? d.w * d.h === r.n : (d.w === 0 || d.h === 0) && d.w + d.h === r.n; },
    trap: function (r, d) { return r.kind === 'rug' ? d.w * d.h === 0 && d.w + d.h === r.n : d.w * d.h > 0; }, ready: function (r, d) { return d.w + d.h > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, F = film(X, function () { paint(); }), grab = false, MW = 7, MH = 4, was = '', bump = 0;
      var set = function (w, h) { w = clamp(w, 0, MW); h = clamp(h, 0, MH); if (w === d.w && h === d.h) return false; if (F.on) F.stop(); d.w = w; d.h = h; d.moved = w + h > 0; sound('tick'); return true; };
      X.key('long', '↔ longer', 22, 34, false, 'Pull it one unit longer', function () { if (!set(d.w + 1, d.h)) sound('no'); }, 4.600, 112.500, 11); X.key('wide', '↕ wider', 57, 30, false, 'Pull it one unit wider', function () { if (!set(d.w, d.h + 1)) sound('no'); }, 4.600, 112.500, 11); X.key('ball', '↩', 85, 18, false, 'Back to a ball of dough', function () { if (!set(0, 0)) sound('no'); }, 5.600, 112.500, 11);
      var end = function (p) { return [clamp(Math.round((p[0] - X0) / U), 0, MW), clamp(Math.round((p[1] - Y0) / U), 0, MH)]; };
      hands(X, [2, 33, 96, 62], function () { return !F.on || true; }, {
        down: function (p) { if (F.on) { F.stop(); X.wave += 1; X.say(X.askFor()); paint(); } var ex = X0 + d.w * U, ey = Y0 + d.h * U, onIt = p[0] > X0 - 7 && p[1] > Y0 - 7 && p[0] < ex + 7 && p[1] < ey + 7; grab = true; sound(onIt ? 'pop' : 'air'); },
        move: function (p, d0) { if (!grab || d0.far < 3) return; var e = end(p); if (e[0] !== d.w || e[1] !== d.h) go(X, function () { set(e[0], e[1]); }); }, up: function (p, d0) { grab = false; if (d0.far < 3) { X.say('Hold the dough and pull!'); X.later(1300, function () { X.say(X.askFor()); }); } X.draw(); }
      });
      var piece = function (raw) { return d.w && d.h ? waffle(X0, Y0, d.w, d.h, { raw: raw, lines: true }) : churro(X0, Y0, d.w || d.h, !d.w, { raw: raw }); };
      var paint = function () {
        var s = '', i, won = X.won(); if (!F.on) {
          s += tray(); if (!(d.w + d.h)) s += D.oval(X0 + 1, Y0 + 3, 5.500, 1.500, 'rgba(20,20,60,.3)') + '<g class="k-bob">' + D.circ(X0 + 0.500, Y0, 5, '#f6e0ae', 'stroke="#c9a25e" stroke-width=".7"') + D.circ(X0 - 1, Y0 - 1.500, 1.400, '#ffffff', 'opacity=".6"') + '</g>'; else s += piece(true) + D.circ(X0 + d.w * U, Y0 + d.h * U, 2.600, '#ffffff', 'stroke="#c9722f" stroke-width=".9"');
          if (!(d.w + d.h) && X.teach >= 1) s += '<g class="k-glow">' + D.arrow(X0 + 9, Y0, X0 + 20, Y0, '#ffffff', 0.900) + D.arrow(X0 + 7, Y0 + 5, X0 + 17, Y0 + 14, '#ffffff', 0.900) + '</g>';
          if (X.help && d.w && d.h) for (i = 0; i < d.w * d.h; i++) s += D.circ(X0 + (i % d.w + 0.5) * U, Y0 + (Math.floor(i / d.w) + 0.5) * U, 2.700, '#ffffff', 'opacity=".9"') + K.txt(X0 + (i % d.w + 0.5) * U, Y0 + (Math.floor(i / d.w) + 0.5) * U + 1.400, i + 1, 4, INK);
          if (X.help && !(d.w && d.h)) for (i = 1; i <= d.w + d.h; i++) s += K.txt(d.w ? X0 + (i - 0.5) * U : X0 + 5, d.w ? Y0 + 7 : Y0 + (i - 0.5) * U + 1.500, i, 4.200, '#ffffff');
        } else if (F.what === 'goal') { var y = Y0 + 2.200 * U, x = 24, want = x + r.n * U, len = d.w + d.h, rect = d.w && d.h, path = road([[12, 104], [12, y + 9], [15, y]]); s += D.pic(GOAL[r.goal][1], want + 4, y + (r.goal === 'milk' ? 1 : -1) - (F.lost || 0) * 0, 12, won ? 'class="k-bob"' : rect ? '' : 'class="k-shake" style="animation-iteration-count:4"') + cedric(path, path.all, 7, function () { return false; }, { mood: won ? 'yay' : 'brr', hat: X.pick() }).svg; s += rect ? waffle(want - Math.max(1.500, d.w - 1) * U, y - d.h * U / 2, d.w, d.h, { lines: true, more: 'class="k-fall"' }) + K.txt(58, y + d.h * U / 2 + 9, 'Hello? Who turned off the light?', 4, INK) : churro(x - 3, y, len, false, { more: 'class="k-grow"' }); }
        else s += piece(false) + mice(F) + F.draw();
        V.set(s);
      };
      var act = function (good) {
        if (r.kind === 'line') { F.on = true; F.what = 'goal'; F.r = null; var ok = F.ok(); sound('toot'); if (good) { X.say(r.goal === 'snail' ? 'Click! Off they go for a walk.' : 'Sluuurp! Warm milk at last.'); fx.boom(st, 'petal', 80, 62, { n: 20 }); } else X.say(d.w && d.h ? 'Flop! Where is ' + (r.goal === 'snail' ? 'the snail' : 'the milk') + '?' : d.w + d.h < r.n ? 'Too short! It does not reach.' : 'Too long! It pokes ' + (r.goal === 'snail' ? 'the snail' : 'the glass') + '.'); paint(); return; }
        var n = r.n; if (d.w && d.h) stand(X, F, block(d.w, d.h), n, function () { F.aah('Mmmh! All feet are warm. Good night!'); }, function () { return 'His tail is still on the cold floor!'; });
        else { F.mice = []; var L = d.w + d.h, p = d.w ? [[-14, Y0], [X0, Y0], [X0 + L * U, Y0]] : [[X0, Y0 - 16], [X0, Y0], [X0, Y0 + L * U]], q = road(p); F.walkOn(q, q.all, n * 2, function () { return false; }, function () { F.brr('A line! All his feet hang over the edge!'); }); }
      };
      return { draw: paint,
        point: function () { if (F.on) return null; if (X.help) return X.r.kind === 'rug' ? d.w * d.h === r.n ? null : !d.w ? [25, 118] : !d.h || d.w * d.h < r.n ? [60, 118] : [87, 118] : d.w && d.h ? [87, 118] : d.w + d.h < r.n ? [25, 118] : d.w + d.h > r.n ? [87, 118] : null; return X.teach >= 1 && !d.moved ? [X0 + 3, Y0 + 5] : null; },
        miss: function () { act(false); X.later(7600, function () { F.stop(); X.say(X.askFor()); }); }, win: function () { act(true); if (X.solo) X.sk.after(3000, function () { fx.finale(X, ['#fff3b0', '#ffb067', '#ffffff', '#8fd8f8']); }); } };
    }
  };
  KIND.rug = KIND.line = dough;

  /* ================================================================ how much floor, how long: lay churros or waffles */
  var measure = {
    read: function (o, no) { if (o.kind === 'long') { if (!int(o.n, 3, 7)) no('needs `n` from 3 to 7'); return { kind: 'long', n: o.n, w: o.n, h: 1 }; } if (!int(o.w, 2, 7) || !int(o.h, 1, 4) || o.w * o.h > 15) no('needs `w` (2 to 7) and `h` (1 to 4), at most 15 squares'); return { kind: 'floor', w: o.w, h: o.h, n: o.w * o.h }; },
    data: function () { return { tool: '', n: 0 }; }, action: function () { return 'Order it!'; },
    say: function () { return 'Tap or drag: churros or waffles? Lay out as many as you need!'; },
    ask: function (r) { return r.kind === 'floor' ? 'How much floor is cold here? Measure it, then we bake!' : 'How long is Cedric? Measure him, then we knit a scarf!'; },
    win: function (r) { return r.kind === 'floor' ? 'The cold spot is ' + sq(r.n) + '. ' + r.n + ' squares cover it!' : 'Cedric is ' + un(r.n) + ' long. The scarf fits!'; },
    why: function (r) { return r.kind === 'floor' ? 'Churros only tell how long. Floor needs squares!' : 'Squares tell how much floor. How long goes along a line!'; },
    tell: function (r, d) { var right = r.kind === 'floor' ? 'square' : 'stick'; return d.tool !== right ? null : d.n < r.n ? 'Some of it is not measured yet. Lay a few more!' : 'Too many! Stop at the edge.'; },
    how: function (r) { return ['Tap one, and it flies onto the floor.', { at: r.n, say: 'Then the baker brings just what you laid out.' }]; },
    lesson: function (r) { return r.kind === 'floor' ? ['How much floor? Use a thing that covers floor: a square.', { at: 1, say: 'This waffle is 1 square unit.' }, { at: r.n, say: r.n + ' waffles cover it: ' + sq(r.n) + '.' }] : ['How long? Use a thing that only goes along: a stick.', { at: 1, say: 'This churro is 1 unit long.' }, { at: r.n, say: 'From tail to nose: ' + un(r.n) + '.' }]; },
    steps: function (r, slip) { return [{ tap: (r.kind === 'floor') !== !!slip ? 'square' : 'stick', times: r.n }]; },
    check: function (r, d) { return d.tool === (r.kind === 'floor' ? 'square' : 'stick') && d.n === r.n; }, trap: function (r, d) { return d.n > 0 && d.tool === (r.kind === 'floor' ? 'stick' : 'square'); }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, F = film(X, function () { paint(); }), CAP = 18, fresh = -1, slid = false, dn = null, YL = Y0 + U, B = r.kind === 'long' ? U : Math.min(15, 86 / r.w, 46 / r.h), Q = { x: r.kind === 'long' ? X0 : 50 - r.w * B / 2, y: r.kind === 'long' ? Y0 : 64 - r.h * B / 2, u: B };
      var spot = function (i, tool) { var c = i % r.w, q = Math.floor(i / r.w); if (r.kind === 'long') { c = i % 7; q = Math.floor(i / 7); return tool === 'stick' ? [X0 + c * U, YL + 1.250 * U + q * 6] : [X0 + c * U, YL + q * U]; } return [Q.x + c * B, Q.y + q * B]; };
      var add = function (tool) { if (F.on) F.stop(); if (d.tool !== tool) { d.tool = tool; d.n = 0; } if (d.n >= Math.min(CAP, r.kind === 'long' ? 7 : Math.floor(5 * r.w))) { sound('no'); X.say('No more room!'); return; } fresh = d.n; d.n += 1; d.moved = true; sound(tool === 'stick' ? 'tick' : 'pop'); var p = spot(fresh, tool); fx.fly(st, '', tool === 'stick' ? [24, 104] : [63, 104], [p[0] + B / 2, p[1] + (tool === 'stick' ? 0 : B / 2)], { html: '<svg viewBox="-7 -7 14 14" style="width:100%">' + (tool === 'stick' ? churro(-5.500, 0, 1) : waffle(-5.500, -5.500, 1, 1)) + '</svg>', size: 14, ms: 260, high: 8 }); if (X.teach >= 2 || X.help) fx.note(st, p[0] + B / 2, p[1] - 3, d.n, '#ffffff'); };
      st.zone({ id: 'lay', x: 4, y: 33, w: 92, h: 56, look: 'ghost', layout: 'free', label: 'The floor', showLabel: false, onDrop: function (sp) { sp.home(); go(X, function () { add(sp.value); }); } });
      [['stick', 24, '1 unit'], ['square', 61, '1 square unit']].forEach(function (q) {
        var art = '<svg viewBox="-17 -9 34 18" style="width:100%;height:100%;overflow:visible">' + D.rect(-16.500, -8.200, 33, 17, '#d8b98a', 3) + D.rect(-16.500, -9, 33, 17, '#fffaf0', 3, 'stroke="#d9b36c" stroke-width=".7"') + (q[0] === 'stick' ? churro(-5.500, -3, 1) : waffle(-5, -8, 1, 1, { u: 10 })) + K.txt(0, 6.300, q[2], 4, INK) + '</svg>';
        var sp = X.g(st.sprite({ id: q[0], html: art, w: 34, h: 18, x: q[1], y: 108, z: 14, drag: true, value: q[0], kind: 'tool', label: q[0] === 'stick' ? 'A churro, 1 unit long' : 'A waffle, 1 square unit', tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; go(X, function () { add(q[0]); }); } }));
        sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
      });
      X.key('back', '↩', 90, 14, false, 'Take one away', function () { if (!d.n) { sound('no'); return; } if (F.on) F.stop(); d.n -= 1; fresh = -1; d.moved = d.n > 0; sound('tick'); }, 5.600, 108, 13);
      var laid = function () { var s = '', i; for (i = 0; i < d.n; i++) { var p = spot(i, d.tool), m = i === fresh && !fx.calm && !F.on ? 'class="k-pop" style="animation-delay:.2s"' : ''; s += d.tool === 'stick' ? churro(p[0] + 0.400, p[1], 0.930, false, { u: B }) : waffle(p[0], p[1], 1, 1, { more: m, u: B }); if (X.help || X.won()) s += D.circ(p[0] + B / 2, p[1] + (d.tool === 'stick' ? 4.500 : B / 2), 2.500, '#ffffff', 'opacity=".92"') + K.txt(p[0] + B / 2, p[1] + (d.tool === 'stick' ? 5.900 : B / 2 + 1.400), i + 1, 3.900, INK); } return s; };
      var sleeper = road([[X0 - 30, YL + U / 2], [X0 + r.n * U - 4, YL + U / 2]]);
      var paint = function () {
        var s = '', i; if (r.kind === 'floor') {
          s += D.rect(Q.x - 0.800, Q.y - 0.800, r.w * B + 1.600, r.h * B + 1.600, '#4f8fe0', 1.600) + D.rect(Q.x, Q.y, r.w * B, r.h * B, '#9ccbf7', 1) + grid(Q.x, Q.y, r.w, r.h, B, '#ffffff', 0.600); for (i = 0; i < r.n; i++) s += D.pic('❄', Q.x + (i % r.w + 0.5) * B, Q.y + (Math.floor(i / r.w) + 0.5) * B, 5.5, 'opacity=".8"');
          s += laid() + mice(F) + F.draw();
        } else {
          s += D.rect(X0 - 1.500, YL - 1.500, r.n * U + 3, U + 3, 'rgba(60,80,160,.18)', 4); var up = d.tool === 'square' && d.n > 0; s += D.line(X0, YL + 1.250 * U - 6, X0, YL + 1.250 * U + 4, '#ff5d73', 0.700) + D.line(X0 + r.n * U, YL + 1.250 * U - 6, X0 + r.n * U, YL + 1.250 * U + 4, '#ff5d73', 0.700);
          s += cedric(sleeper, sleeper.all, r.n * 2 - 1, null, { mood: X.won() ? 'yay' : up && F.on ? 'brr' : 'sleep', hat: X.pick() }).svg; if (X.won()) { for (i = 0; i < r.n * 2 - 1; i++) s += D.rect(X0 + i * U / 2 + 0.300, YL + U / 2 - 2, U / 2, 4, i % 2 ? '#ff5d73' : '#ffffff', 0.600, 'stroke="#c23b52" stroke-width=".3"'); } s += laid(); if (up && F.on) s += K.txt(X0 + r.n * U / 2, YL + U + 9, 'Hello? It is dark in here!', 4.400, INK);
          if (!up && !X.won()) s += K.txt(X0 + r.n * U + 2, YL - 4, 'z z', 5, '#5b6fb8');
        }
        V.set(s);
      };
      var act = function (good) {
        if (r.kind === 'long') { F.on = true; F.r = null; F.mice = []; sound(good ? 'ding' : 'no'); if (good) { fx.boom(st, 'petal', 50, 58, { n: 24, colors: ['#ff5d73', '#ffffff'] }); X.say('A scarf as long as him. So cozy!'); } else X.say(d.tool === 'square' ? 'That is a floor on top of him! Poor Cedric.' : 'The scarf does not fit yet!'); paint(); return; }
        if (d.tool === 'square') { var c = []; for (var i = 0; i < d.n; i++) c.push([i % r.w, Math.floor(i / r.w)]); stand(X, F, c, r.n, function () { F.aah('Mmmh! ' + r.n + ' warm squares. Good night!'); }, function () { return 'Part of the floor is still cold!'; }, Q); return; }
        F.mice = []; F.k = B / U; var o = order(block(r.w, r.h)).map(function (c) { return mid(c, Q); }), q = road([[-14, o[0][1]]].concat(o)); F.walkOn(q, q.all + GAP * F.k * 0.500, r.n * 2, function () { return false; }, function () { F.brr('Only thin lines! His feet are on the ice.'); });
      };
      return { draw: paint, point: function () { if (F.on) return null; if (X.help) return d.tool === (r.kind === 'floor' ? 'square' : 'stick') ? d.n < r.n ? [r.kind === 'floor' ? 64 : 27, 114] : d.n > r.n ? [92, 114] : null : [r.kind === 'floor' ? 64 : 27, 114]; return X.teach >= 1 && !d.moved ? [44, 116] : null; },
        miss: function () { act(false); X.later(7600, function () { F.stop(); X.say(X.askFor()); }); }, win: function () { act(true); if (X.solo) X.sk.after(3000, function () { fx.finale(X, ['#fff3b0', '#ffb067', '#ffffff', '#8fd8f8']); }); } };
    }
  };
  KIND.floor = KIND.long = measure;

  /* ================================================================ big ones, half ones: only squares of one size count */
  var MAXN = 16;
  var pieces = {
    read: function (o, no) {
      var rows = String(o.floor || '').split('/'), cells = [], by = {}, list = [], i, j; if (rows.length > 3 || !rows[0] || rows.some(function (q) { return q.length > 6; })) no('needs `floor`: up to 3 rows of up to 6 letters, like "AAB/AAC"');
      rows.forEach(function (q, y) { q.split('').forEach(function (c, x) { if (c === '.') return; cells.push([x, y]); if (c === '=') list.push([x, y, 1, 0.5], [x, y + 0.5, 1, 0.5]); else (by[c] = by[c] || []).push([x, y]); }); });
      Object.keys(by).forEach(function (c) { var l = by[c], xs = l.map(function (p) { return p[0]; }), ys = l.map(function (p) { return p[1]; }), x = Math.min.apply(null, xs), y = Math.min.apply(null, ys), w = Math.max.apply(null, xs) - x + 1, h = Math.max.apply(null, ys) - y + 1; if (w * h !== l.length) no('has a waffle "' + c + '" that is not a rectangle'); list.push([x, y, w, h]); });
      var big = list.some(function (p) { return p[2] * p[3] > 1; }), half = list.some(function (p) { return p[2] * p[3] < 1; }); if (cells.length < 3 || cells.length > 14 || list.length === cells.length || list.length > MAXN) no('needs 3 to 14 squares, and a number of pieces that is not the same'); if ((o.kind === 'chop' && (!big || half)) || (o.kind === 'glue' && (big || !half)) || (o.kind === 'mix' && !(big && half))) no('has pieces that do not go with its kind');
      list.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; }); return { kind: o.kind, cells: cells, list: list, n: cells.length, trap: list.length, W: Math.max.apply(null, cells.map(function (c) { return c[0]; })) + 1, H: rows.length };
    },
    data: function (r) { return { p: r.list.map(function (q) { return q.slice(); }), n: 0 }; }, action: function () { return 'Bake them!'; },
    say: function (r) { return r.kind === 'chop' ? 'Swipe over a big waffle to chop it. Then pull out the new ones!' : r.kind === 'glue' ? 'Swipe over a crack to glue two halves. Then pull out the new ones!' : 'Chop the big ones, glue the halves. Then pull out the new ones!'; },
    ask: function () { return 'This floor got cold. How many SMALL waffles make a new one?'; },
    win: function (r) { return 'All warm! ' + r.n + ' small squares: the area is ' + sq(r.n) + '.'; },
    why: function (r) { return r.kind === 'chop' ? 'You counted big ones as one. Every square must be the same size!' : r.kind === 'glue' ? 'You counted halves as whole ones. Two halves make one square!' : 'You counted ' + r.trap + ' pieces, big and small. Only squares of one size count!'; },
    tell: function (r, d) { return d.n === r.trap ? null : d.n < r.n ? 'Not enough. Count every small square of the floor.' : 'Too many. Count every small square once.'; },
    how: function (r) { var k = moves(r); return [r.kind === 'glue' ? 'Swipe over the crack. Two halves make one!' : 'Swipe over the big waffle. Chop!', { at: k, say: 'Now pull new small waffles out of the oven.' }]; },
    lesson: function (r) { var k = moves(r); return [r.kind === 'glue' ? 'Half a waffle is not one square. Glue two halves!' : r.kind === 'chop' ? 'A big waffle is not one square. Chop it!' : 'First make all pieces the same size.', { at: k, say: 'Now all are the same. Count: ' + r.n + '.' }, { at: k + r.n, say: r.n + ' small squares: ' + sq(r.n) + '.' }]; },
    steps: function (r, slip) { return slip ? [{ tap: 'more', times: r.trap }] : [{ tap: 'chop', times: moves(r) }, { tap: 'more', times: r.n }]; },
    check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, F = film(X, function () { paint(); }), trail = null, OY = 91, SZ = 5, flown = 0, B = Math.min(15, 71 / r.W, 45 / r.H), Q = { x: 40.500 - r.W * B / 2, y: 59 - r.H * B / 2, u: B }, at2 = function (c) { return mid(c, Q); };
      var set = function (v) { if (v < 0 || v > MAXN) { sound('no'); return; } if (F.on) F.stop(); sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = v > 0; };
      // one cut or one bit of glue. Returns the pieces after it, or null
      var split = function (i, down, at) { var q = d.p[i], a = q.slice(), b = q.slice(); if (down) { if (at <= q[0] || at >= q[0] + q[2]) return null; a[2] = at - q[0]; b[0] = at; b[2] = q[0] + q[2] - at; } else { if (at <= q[1] || at >= q[1] + q[3]) return null; a[3] = at - q[1]; b[1] = at; b[3] = q[1] + q[3] - at; } return [a, b]; };
      var puff = function (x, y) { fx.boom(st, 'dust', Q.x + x * B, Q.y + y * B, { n: 12, colors: ['#ffe2a6', '#eda944', '#ffffff'] }); };
      var one = function (only) { // the key does the next useful thing by itself. only: a tap on this very piece
        var i, l = d.p; for (i = 0; i < l.length; i++) if (l[i][2] * l[i][3] > 1 && (!only || only === l[i])) { var q = l[i], down = q[2] >= q[3], at = down ? q[0] + Math.floor(q[2] / 2) : q[1] + Math.floor(q[3] / 2), s = split(i, down, at); d.p = l.slice(0, i).concat(s, l.slice(i + 1)); sound('chop'); puff(q[0] + q[2] / 2, q[1] + q[3] / 2); return true; }
        for (i = 0; i < l.length; i++) if (l[i][3] < 1 && (!only || only === l[i])) { glue(Math.floor(l[i][1]), l[i][0]); return true; } return false;
      };
      var glue = function (y, x) { d.p = d.p.filter(function (q) { return !(q[3] < 1 && q[0] === x && Math.floor(q[1]) === y); }).concat([[x, y, 1, 1]]); sound('ding'); fx.boom(st, 'petal', Q.x + (x + 0.5) * B, Q.y + (y + 0.5) * B, { n: 9, colors: ['#ffd166', '#ffffff'] }); };
      X.key('chop', r.kind === 'glue' ? 'Glue!' : r.kind === 'chop' ? 'Chop!' : 'Chop, glue!', 25, 40, false, r.kind === 'glue' ? 'Glue two halves' : 'Chop or glue the next one', function () { if (F.on) F.stop(); if (!one()) { sound('no'); X.say('All pieces are the same now!'); } }, 4.600, 113.500, 10.500);
      X.key('less', '−', 64, 18, false, 'One waffle less', function () { set(d.n - 1); }, 6.500, 113.500, 10.500); X.key('more', '+', 86, 18, true, 'One more small waffle', function () { set(d.n + 1); }, 6.500, 113.500, 10.500);
      hands(X, [3, 32, 94, 45], function () { return true; }, {
        down: function (p) { if (F.on) { F.stop(); X.wave += 1; X.say(X.askFor()); X.draw(); } trail = [p]; }, move: function (p) { trail.push(p); paint(); },
        up: function (p, d0) {
          var t = trail, a = t[0], b = p, dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]); trail = null; if (d0.far < 3) { var on = d.p.filter(function (q) { return p[0] > Q.x + q[0] * B && p[0] < Q.x + (q[0] + q[2]) * B && p[1] > Q.y + q[1] * B && p[1] < Q.y + (q[1] + q[3]) * B; })[0]; if (on && on[2] * on[3] !== 1) { go(X, function () { one(on); }); return; } sound('air'); X.say('Swipe right over it!'); X.later(1300, function () { X.say(X.askFor()); }); paint(); return; }
          var down = dy > dx, m = down ? ((a[0] + b[0]) / 2 - Q.x) / B : ((a[1] + b[1]) / 2 - Q.y) / B, lo = down ? (Math.min(a[1], b[1]) - Q.y) / B : (Math.min(a[0], b[0]) - Q.x) / B, hi = down ? (Math.max(a[1], b[1]) - Q.y) / B : (Math.max(a[0], b[0]) - Q.x) / B, hit = false, done = false;
          // a crack between two halves: a swipe down over it, or along it
          var halves = d.p.filter(function (q) { return q[3] < 1 && q[1] % 1 === 0 && (down ? m > q[0] && m < q[0] + 1 && lo < q[1] + 0.450 && hi > q[1] + 0.550 : Math.abs(m - q[1] - 0.5) < 0.400 && lo < q[0] + 0.600 && hi > q[0] + 0.400); });
          if (halves.length) { go(X, function () { halves.forEach(function (q) { glue(q[1], q[0]); }); }); return; }
          go(X, function () { var out = []; d.p.forEach(function (q, i) { var big = q[2] * q[3] > 1, over = down ? lo < q[1] + q[3] * 0.600 && hi > q[1] + q[3] * 0.400 && m > q[0] && m < q[0] + q[2] : lo < q[0] + q[2] * 0.600 && hi > q[0] + q[2] * 0.400 && m > q[1] && m < q[1] + q[3]; if (!big || !over) { if (over) hit = true; out.push(q); return; } var size = down ? q[2] : q[3], base = down ? q[0] : q[1], at = clamp(Math.round(m), base + 1, base + size - 1), s = size > 1 ? split(i, down, at) : null; if (!s) { hit = true; out.push(q); return; } done = true; puff(q[0] + q[2] / 2, q[1] + q[3] / 2); out = out.concat(s); }); if (done) { d.p = out; sound('chop'); fx.shake(st, 0.350); } else { sound('no'); if (hit) X.say('That way it does not make squares.'); } });
        }
      });
      K.touch(st, { x: 3, y: 83, w: 94, h: 23, z: 11, dir: 'h', on: function () { return X.started() && !X.won() && !F.on; }, value: function () { return d.n; }, want: function (x) { return clamp(Math.round((x - 15) / SZ), 0, MAXN); }, set: function (v) { set(v); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } });
      var paint = function () {
        var s = '', i, won = X.won(), new1 = F.on; r.cells.forEach(function (c) { s += D.rect(Q.x + c[0] * B - 0.700, Q.y + c[1] * B - 0.700, B + 1.400, B + 1.400, '#4f8fe0', 0.800); }); r.cells.forEach(function (c) { s += D.rect(Q.x + c[0] * B, Q.y + c[1] * B, B, B, '#9ccbf7') + D.pic('❄', Q.x + (c[0] + 0.5) * B, Q.y + (c[1] + 0.5) * B, 5.5, 'opacity=".8"'); });
        if (!new1) { d.p.forEach(function (q) { s += waffle(Q.x + q[0] * B, Q.y + q[1] * B, q[2], q[3], { u: B }); }); if (X.help) { var same = d.p.every(function (q) { return q[2] * q[3] === 1; }); if (same) order(d.p.map(function (q) { return [q[0], q[1]]; })).forEach(function (c, k) { var m = at2(c); s += D.circ(m[0], m[1], 2.700, '#ffffff', 'opacity=".92"') + K.txt(m[0], m[1] + 1.400, k + 1, 4, INK); }); else d.p.forEach(function (q) { if (q[2] * q[3] !== 1) s += D.rect(Q.x + q[0] * B + 1, Q.y + q[1] * B + 0.600, q[2] * B - 2, q[3] * B - 1.200, 'none', 1.200, 'stroke="#ff3d56" stroke-width="1" stroke-dasharray="2 1.400" class="k-glow"'); }); } }
        else order(r.cells).slice(0, flown).forEach(function (c, k) { s += waffle(Q.x + c[0] * B, Q.y + c[1] * B, 1, 1, { u: B, more: k === flown - 1 && !F.r && !fx.calm ? 'class="k-pop"' : '' }); });
        // one small waffle to compare with, on a plate
        s += D.circ(89.500, 44, B * 0.720 - 0.500, '#ffffff', 'stroke="#b9c7e6" stroke-width=".8"') + waffle(89.500 - B / 2, 44 - B / 2, 1, 1, { u: B }) + K.txt(89.500, 45 + B * 0.720 + 3, '1 small', 3.800, INK);
        if (trail && trail.length > 1) { s += D.path('M' + trail.map(function (p) { return f2(p[0]) + ' ' + f2(p[1]); }).join('L'), 'none', 'stroke="#ffffff" stroke-width="2.200" opacity=".9"'); }
        // the oven, and the row of new ones that comes out of it
        s += D.rect(2, OY - 7, 96, 14.500, 'rgba(20,20,60,.18)', 3) + D.rect(13, OY + 3.300, 84, 2, '#8b95b5', 0.800); for (i = 0; i < d.n && !new1; i++) s += waffle(15 + i * SZ + 0.300, OY - 2, 1, 1, { u: SZ - 0.500 }); s += D.rect(2, OY - 9, 13, 17, '#e4572e', 2.400) + D.rect(3.800, OY - 5.500, 9.400, 9.500, '#4a1d1d', 1.200) + D.rect(4.600, OY - 4.500, 7.800, 7.500, '#ff9f43', 0.800, 'class="k-glow"') + D.circ(5, OY - 7.200, 0.700, '#fff3d6') + D.circ(8.500, OY - 7.200, 0.700, '#fff3d6') + D.circ(12, OY - 7.200, 0.700, '#fff3d6');
        if (!d.n && !new1) s += D.arrow(19, OY, 33, OY, '#ffffff', 1.100, 'class="k-bob"') + K.txt(56, OY + 1.700, 'pull them out', 4.400, INK); if (d.n && !new1) s += D.rect(15 + d.n * SZ - (d.n > 14 ? 15 : -1.500), OY - 11.500, 12, 8, '#fffaf0', 2.400, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(15 + d.n * SZ - (d.n > 14 ? 9 : -7.500), OY - 5.500, d.n, 5.800, INK);
        V.set(s + mice(F) + F.draw());
      };
      // the new ones fly over, one for each square, then he walks on them
      var act = function () {
        F.stop(); F.on = true; F.r = null; F.mice = []; flown = 0; var ok = F.ok(), o = order(r.cells), have = Math.min(d.n, r.n), over = d.n - have, next = function () { if (!ok()) return; if (flown >= have) { X.sk.after(fx.calm ? 0 : 300, walk); return; } var m = at2(o[flown]); fx.fly(st, '', [20, OY], m, { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + waffle(-5.500, -5.500, 1, 1) + '</svg>', size: 11, ms: 240, high: 10 }); X.sk.after(fx.calm ? 0 : 210, function () { if (!ok()) return; flown += 1; sound('pop'); fx.note(st, m[0], m[1] - 3, flown, '#ffffff'); paint(); next(); }); }; X.say('Hot and fresh!'); paint(); next();
        var walk = function () { if (!ok()) return; var pts = [[-14, at2(o[0])[1]]].concat(o.map(at2)), q = road(pts), warm = inCells(o.slice(0, have), Q); F.k = B / U; F.walkOn(q, q.all + GAP * F.k * 0.500, r.n * 2, warm, function () { if (have < r.n) F.brr(r.n - have === 1 ? 'One square is still ice!' : r.n - have + ' squares are still ice!'); else if (over) { F.extra = Math.min(3, over); F.mood = 'brr'; sound('no'); X.say(over === 1 ? 'One waffle too many. It is on his head!' : over + ' waffles too many. They are on his head!'); paint(); } else F.aah('Mmmh! ' + r.n + ' warm squares. Good night!'); }); };
      };
      return { draw: paint, point: function () { if (F.on) return null; var rough = d.p.some(function (q) { return q[2] * q[3] !== 1; }); if (X.help) return rough ? [28, 119] : d.n < r.n ? [88, 119] : d.n > r.n ? [66, 119] : null; if (!(X.teach >= 1) || d.moved) return null; if (!rough || X.teach < 2) return d.p.length === r.list.length ? [22, OY + 4] : null; return d.p.length === r.list.length ? [22, OY + 4] : null; },
        miss: function () { act(); X.later(4200 + r.n * 480 + 3600, function () { F.stop(); X.say(X.askFor()); }); }, win: function () { act(); if (X.solo) X.sk.after(4000 + r.n * 420, function () { fx.finale(X, ['#fff3b0', '#ffb067', '#ffffff', '#8fd8f8']); }); } };
    }
  };
  // how many cuts and bits of glue until all are the same
  var moves = function (r) { return r.list.reduce(function (a, q) { var z = q[2] * q[3]; return a + (z > 1 ? z - 1 : z < 1 ? 0.5 : 0); }, 0); };
  KIND.chop = KIND.glue = KIND.mix = pieces;

  S.shell.add('coldfeet', function (spec) {
    TINT = spec.floorColor === 'mint' ? 'mint' : 'ice'; var M = function (G) { return KIND[G.r.kind]; };
    return K.build('coldfeet', spec, {
      picks: ['🎩', '👑', '🧢', '🎀', '🌻', '🍓'], pickKey: 'hats', pickLabel: 'Cedric wears this', lines: ['Pick a hat for Cedric!', 'Tap Cedric 3 times to wake him!'], intro: 'Pick a hat for Cedric.',
      host: '🐛', hostLabel: 'Cedric the centipede', emoji: '🐛', done: 'Warm feet at last!', last: 'Last one. You can do it!', askSize: 4, cheerAt: [50, 34], finale: 7600, height: 124,
      read: function (o, name) { var no = function (t) { fail('coldfeet', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: rug, line, floor, long, chop, glue or mix'); return KIND[o.kind].read(o, no); },
      data: function (G) { return M(G).data(G.r); }, say: function (G) { return M(G).say(G.r); }, ask: function (G) { return M(G).ask(G.r); }, action: function (G) { return M(G).action(G.r); }, win: function (G) { return M(G).win(G.r); }, why: function (G) { return M(G).why(G.r); }, tell: function (G, d) { return M(G).tell(G.r, d); },
      how: function (G) { return M(G).how(G.r); }, lesson: function (G) { return M(G).lesson(G.r); }, steps: function (G, slip) { return M(G).steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 0, 100, 124, 3), st = X.stage, B = null, h, bed = road([[14, 96], [14, 66], [32, 52], [52, 60], [58, 78], [76, 82], [80, 60]]);
        if (X.gate) {   // the warm-up: he wakes up, puts one foot on the floor, and
          var toy = function (n) { return '<svg viewBox="0 0 100 80" style="width:100%;height:100%;overflow:visible;pointer-events:none"><g transform="translate(0 -32)">' + cedric(bed, bed.all, 17, function () { return n > 1; }, { hat: X.pick(), mood: ['sleep', 'calm', 'brr', 'brr'][n], k: 1.300 }).svg + '</g></svg>'; };
          B = K.view(X, 0, 0, 100, 124, 2, true);
          X.play({ html: toy(0), w: 100, h: 80, x: 50, y: 72, hand: [62, 86], label: 'Cedric, asleep on the rug', onTap: function (n, sp) { sp.set({ html: toy(n), w: 100, h: 80 }); sound(n > 1 ? 'no' : 'pop'); if (n > 1) { fx.boom(st, 'star', 78, 62, { n: 14, colors: ['#ffffff', '#8fd8f8'] }); fx.shake(st, 0.700); } X.say(['', 'Hm? What? I am hungry.', 'BRRR! The floor is ice!', 'I have 40 feet and no socks!'][n] || 'Brrr!'); } });
        }
        h = KIND[X.r.kind].scene(X, V); var dr = h.draw; h.draw = function () { if (B) B.set(X.step() === 0 && !X.started() ? cedric(bed, bed.all, 17, null, { mood: 'sleep', k: 1.300 }).svg + K.txt(90, 44, 'z z z', 6, '#5b6fb8') : ''); if (X.started()) dr(); }; return h;
      }
    });
  });
})();
