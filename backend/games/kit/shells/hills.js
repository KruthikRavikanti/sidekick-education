/* Sidekick game shell: hills. Mountain Road. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells".
   Rounding is something that happens: the road is a number line with a valley at every ten (or hundred) and a hilltop halfway, and a car that is let go rolls
   down to the closest valley. Valleys are full of mud, so somebody has to put the hay in the right one first.
     roll: 47            the number the car has to stop at
     to:   10 or 100     where the valleys are (default 10)
     trap: 40            the valley of the known slip; it must be one of the valleys next to the number
   Two jobs, one after the other. First the child drives the car over the hills with a finger and stops at the number. Let go too early and it rolls away: that is
   how the hills feel. Then the goat puts a stone under the wheel and the hay comes: drag it to the valley the car will roll to. "Let go!" shows it.
     the hay is there: poof, soft, and one more goat climbs on the roof       it is not: splash, and everybody is full of mud
     right on the hilltop (45, 350): the car rocks to and fro, and a goat pushes it forward. Halfway always goes to the bigger number.
   Teaching fades. teach 2 (round 1): every hilltop has its number. teach 1 (round 2): the hills, and the car shows its number. After that the hills are in the
   clouds, only the line can be seen, and the car does not tell its number until it is parked.
   Round keys: roll, to, trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var INK = '#43260f', MUD = '#7a4b28', BASE = 98, AMP = 18, FLAT = 86, ROOF = [0.63, 0.76, 0.66, 0.64, 0.4, 0.73];
  var f = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };

  // a round autumn tree and a bale of hay
  var tree = function (x, y, s, c) { return P.tree(x, y, s, c); };
  var bale = function (s, bite) { var a = P.grad(['#ffe08a', '#f0b93e', '#d9962a']), i, o = a.def + D.oval(0, 5.6, 7.6, 1.2, 'rgba(60,30,5,.28)') + D.rect(-7, -5, 14, 10.6, a.url, 1.6, 'stroke="#b87a1e" stroke-width=".5"'); for (i = 0; i < 16; i++) o += D.line(-6 + (i * 37 % 100) / 100 * 12, -4 + (i * 53 % 100) / 100 * 8.6, -4.4 + (i * 37 % 100) / 100 * 12, -4.3 + (i * 53 % 100) / 100 * 8.6, i % 2 ? '#fff0b8' : '#c98a24', 0.35); o += D.rect(-4, -5.1, 1.1, 10.800, '#d8493a', 0.3) + D.rect(2.900, -5.1, 1.1, 10.800, '#d8493a', 0.3) + D.path('M-7 -4.600l-1.400 -.8M-7 -1l-1.600 .2M7 -3.600l1.500 -.6M7 2l1.500 .4M-3 -5.100l-.6 -1.300M4.600 -5.100l.8 -1.200M.6 -5.100l.1 -1.400', 'none', 'stroke="#e2a93b" stroke-width=".5"'); return '<svg viewBox="-8.500 -7.500 17 15" style="width:100%;height:100%;overflow:visible">' + o + '</svg>'; };
  K.look('hills', { world: 'sky|none|0||bubble|-1', host: '🐐', fx: 'vroom', art: function (p) {
    var T = p.T, y = p.top + 76, g = P.grad(['#5fb3e6', '#a9d8ef', '#ffe6c2', '#ffd3a1']), far = P.grad(['#a99fd6', '#c9b6dc']), b = P.grad(['#e4b75a', '#b98f3c']), s = g.def + far.def + b.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.sun(86, p.top - 7, 4.8, '#ffd45c') + P.cloud(20, p.top - 7, 0.9, '#fffaf2') + P.cloud(54, p.top - 9, 0.7, '#fffaf2') + P.cloud(70, p.top + 27, 0.8, '#fffaf2', 'opacity=".85"') + P.cloud(12, p.top + 30, 0.6, '#fffaf2', 'opacity=".8"');
    s += D.path('M-2 ' + y + 'L-2 ' + (y - 26) + 'L8 ' + (y - 34) + 'L20 ' + (y - 22) + 'L34 ' + (y - 40) + 'L48 ' + (y - 24) + 'L60 ' + (y - 36) + 'L76 ' + (y - 20) + 'L92 ' + (y - 38) + 'L102 ' + (y - 28) + 'V' + y + 'z', far.url, 'opacity=".75"');
    s += P.mountain(22, y, 62, 47, '#8d7fc2') + P.mountain(82, y, 66, 52, '#8475bd') + P.mountain(52, y, 52, 35, '#9c8ccb');
    s += D.path('M-2 ' + (y - 6) + 'Q14 ' + (y - 17) + ' 34 ' + (y - 9) + 'T70 ' + (y - 10) + 'T102 ' + (y - 12) + 'V' + T + 'H-2z', '#d6a24d') + D.path('M-2 ' + (y + 2) + 'Q20 ' + (y - 9) + ' 46 ' + (y - 2) + 'T102 ' + (y - 4) + 'V' + T + 'H-2z', b.url);
    [[5, 9, '#e2703a'], [12, 12, '#d9482f'], [20, 11, '#f0a030'], [30, 7, '#e2703a'], [41, 5, '#d9482f'], [58, 7, '#f0a030'], [68, 8, '#e2703a'], [79, 9, '#d9482f'], [88, 11, '#f0a030'], [96, 11, '#e2703a']].forEach(function (t, k) { s += tree(t[0], y - t[1] + 6, 0.42 + (k % 3) * 0.08, t[2]); });
    for (i = 0; i < 5; i++) s += P.pine(26 + i * 12.5, y - 3 + (i % 2), 0.42, '#4f8a5a'); return s;
  } });

  var kindOf = function (r) { return r.half ? 'half' : r.ans > r.n ? 'up' : 'down'; };
  S.shell.add('hills', function (spec) {
    return K.build('hills', spec, {
      picks: ['🚗', '🚙', '🚕', '🛻', '🏎️', '🚌'], pickKey: 'cars', pickLabel: 'Drive this one', lines: ['Pick a car!', 'Rev it! Tap 3 times.'], intro: 'Pick a car. Then rev it!', host: '🐐', hostLabel: 'The mountain goat', emoji: '⛰️', done: 'What a road trip!', last: 'Last road. You can do it!', askSize: 4.3, cheerAt: [50, 34], finale: 4200,
      read: function (o, name) {
        var step = o.to == null ? 10 : o.to, n = o.roll, t = +o.trap, whole = typeof n === 'number' && n % 1 === 0; if ((step !== 10 && step !== 100) || !whole || n < 1 || n > 90 * step || n % step === 0) fail('hills', name + ' needs `roll`: a number that is not already on a valley, and `to`: 10 or 100');
        var low = Math.floor(n / step) * step, ans = Math.floor((n + step / 2) / step) * step, V = 4, start = Math.max(0, low - step * [1, 0, 1, 2][(n + Math.floor(n / 10)) % 4]); if (t < start) start = Math.max(0, t); if (t > start + 3 * step) start = Math.min(low, t - 3 * step); if (low > start + 2 * step) V = Math.min(6, (low - start) / step + 2);
        var list = []; for (var i = 0; i < V; i++) list.push(start + i * step); if (list.indexOf(t) < 0 || t === ans) fail('hills', name + ' needs a `trap` that is one of the valleys near the number (' + list.join(', ') + ') and not the answer');
        return { n: n, step: step, ans: ans, trap: t, low: low, high: low + step, top: low + step / 2, half: n % step === step / 2, start: start, valleys: list };
      },
      like: function (r) { return r.step + kindOf(r); },
      data: function (G) { G.parked = false; return { at: G.r.start, parked: false, pick: null }; },
      say: function (G) { return 'Drive to ' + G.r.n + ' and let go. Then put the hay where the car will roll.'; },
      ask: function (G) { var r = G.r; return !G.parked ? 'Drive the car to ' + r.n + ' and let go!' : r.half && !G.solo ? r.n + ' is right on the top! The goat pushes forward. Where to?' : ['Which valley will it roll to? Put the hay there!', 'Splash or soft? Put the hay where it will roll!', 'So foggy! Where will ' + r.n + ' roll to? Put the hay there!', 'Which valley is closer to ' + r.n + '? Put the hay there!'][G.solo ? 3 : G.index % 4]; },
      action: 'Let go!',
      win: function (G) { var r = G.r; return r.half ? r.n + ' is halfway. Halfway rounds up, to ' + r.ans + '.' : r.n + ' rounds to ' + r.ans + '. It is only ' + Math.abs(r.ans - r.n) + ' away.'; },
      why: function (G) { var r = G.r; return r.half ? 'Halfway always rolls forward, to the bigger number.' : 'The hilltop is ' + r.top + '. Which side of it is ' + r.n + ' on?'; },
      how: function (G) { return ['Drive the car to ' + G.r.n + ' and let go.', { at: 1, say: 'Where will it roll? Put the hay in that valley!' }]; },
      lesson: function (G) {
        var r = G.r, a = r.n - r.low, b = r.high - r.n; return [r.n + ' is between ' + r.low + ' and ' + r.high + '. The hilltop is ' + r.top + '.', { at: 1, say: r.half ? 'Right on the top! Halfway always goes forward.' : r.n > r.top ? r.n + ' is past the top, so it rolls on to ' + r.high + '.' : r.n + ' is not at the top yet, so it rolls back to ' + r.low + '.' },
          { at: 2, say: r.half ? r.low + ' and ' + r.high + ' are just as far. The rule picks ' + r.high + '.' : r.ans + ' is only ' + Math.min(a, b) + ' away. ' + (r.ans === r.low ? r.high : r.low) + ' is ' + Math.max(a, b) + ' away.' }];
      },
      steps: function (G, slip) { var r = G.r; return [{ drag: 'car', toXY: [place(r, r.n), 88] }, { drag: 'hay', to: 'v' + (r.valleys.indexOf(slip ? r.trap : r.ans) + 1) }]; },
      check: function (r, d) { return d.parked && d.pick === r.ans; }, trap: function (r, d) { return d.parked && d.pick === r.trap; }, ready: function (r, d) { return d.parked && d.pick !== null; },
      scene: function (X) { return scene(X); }
    });
  });

  // where a number is on the road, from the left edge
  var place = function (r, v) { return 11 + (v - r.start) / r.step * 78 / (r.valleys.length - 1); };

  var scene = function (X) {
    var r = X.r, d = X.d, st = X.stage, U = 78 / (r.valleys.length - 1), job = 0, act = null, at = r.start, want = null, held = null, fogged = X.teach < 1 && !X.help, m = fogged ? 1 : 0, lean = 0, dirt = 0, near = r.step / 10, eaten = false;
    var BACK = K.view(X, 0, 60, 100, 64, 3), SIGNS = K.view(X, 0, 60, 100, 64, 8), FOG = K.view(X, 0, 60, 100, 64, 7); FOG.sprite.el.style.transition = 'opacity .7s'; if (!fogged) FOG.sprite.el.style.opacity = 0;
    var x = function (v) { return place(r, v); }, y = function (v) { var h = BASE - AMP * (1 - Math.cos(2 * PI * (v - r.start) / r.step)) / 2; return h + (FLAT - h) * m; }, slope = function (v) { return -(1 - m) * AMP * PI / U * Math.sin(2 * PI * (v - r.start) / r.step); };
    var live = function () { return X.started() && !X.won(); }, run = function (ms, step, done) { var mine = job; if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!st.el.isConnected || mine !== job) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
    var wait = function (ms, fn) { var mine = job; X.sk.after(ms, function () { if (mine === job && st.el.isConnected) fn(); }); }, goats = function () { return 1 + Math.min(5, X.memo.goats || 0); };

    /* ---- the car: a real picture with goats on the roof. It turns with the road */
    var CAR = 14, face = function () { var i, k = X.memo.kind, s = '', n = goats(), roof = (ROOF[k] || 0.65) * CAR - 0.6; for (i = 0; i < n; i++) s += '<div data-g="' + i + '" style="position:absolute;left:50%;bottom:' + f(roof + i * 4.6) + 'cqw;width:7.6cqw;height:7cqw;margin-left:-3.8cqw;font-size:6.6cqw;line-height:1;display:grid;place-items:center;filter:drop-shadow(0 0 .35cqw #fff) drop-shadow(0 0 .35cqw #fff)">🐐</div>'; return '<div style="position:relative;width:100%;height:100%;pointer-events:none">' + (d.parked ? '' : '<div style="position:absolute;inset:-7cqw -3cqw -5cqw;pointer-events:auto"></div>') + '<div data-c="in" style="position:absolute;inset:0;transform-origin:50% 100%">' + s + '<div data-c="car" style="position:absolute;left:0;right:0;bottom:-1.500cqw;height:' + CAR + 'cqw;display:grid;place-items:center;font-size:' + f(CAR * 0.88) + 'cqw;line-height:1;transform:scaleX(-1)">' + X.pick() + '</div><div data-c="mud"></div></div><div data-c="no"></div></div>'; };
    var car = X.g(st.sprite({ id: 'car', html: face(), w: 15, h: 14, x: x(at), y: 80, z: 12, label: 'The car. Pull it along the road, or use the arrow keys and Enter', tap: function () { } })), part = function (n) { return car.el.querySelector('[data-c=' + n + ']'); }; car.el.style.transition = 'opacity .2s'; car.el.style.touchAction = 'none'; car.el.style.cursor = 'grab';
    var number = function () { var el = part('no'), k = X.memo.kind, show = d.parked || X.teach >= 1 || X.help, v = Math.abs(at - r.n) <= (r.step === 100 ? 7 : 0) ? r.n : r.step === 100 ? Math.round(at / 10) * 10 : Math.round(at), t = act && act.end != null ? act.end : show ? v : '?'; if (el.__t === t && el.__g === goats()) return; el.__t = t; el.__g = goats(); el.style.cssText = 'position:absolute;left:50%;bottom:' + f((ROOF[k] || 0.65) * CAR + goats() * 4.6 + 3) + 'cqw;transform:translateX(-50%);background:#ff7d3c;color:#fff;border:.8cqw solid #fff;border-radius:99px;padding:.5cqw 2.2cqw .6cqw;font:700 5.6cqw/1 Fredoka,sans-serif;white-space:nowrap;box-shadow:0 .6cqw 1.2cqw rgba(60,30,5,.3)'; el.textContent = t; };
    var drive = function () { car.x = x(at); car.y = y(at) - 7.6; car.el.style.setProperty('--x', f(car.x)); car.el.style.setProperty('--y', f(car.y)); part('in').style.transform = 'rotate(' + f(lim(Math.atan(slope(at)) * 57.3, -58, 58) + (act && act.rock || 0)) + 'deg)'; [].forEach.call(car.el.querySelectorAll('[data-g]'), function (e) { var i = +e.getAttribute('data-g'); e.style.transform = 'translateX(' + f(lean * (i + 1) * 0.8) + 'cqw) translateY(' + f((act && act.up || 0) * -(i + 1) * 1.6) + 'cqw) rotate(' + f(lean * 9) + 'deg)'; }); number(); };
    var muddy = function (k) { dirt = k; var i, s = ''; for (i = 0; i < 9 * k; i++) s += D.oval(-5 + (i * 37 % 100) / 10, -1 - (i * 53 % 100) / 14, 1.1 + (i % 3) * 0.5, 0.8 + (i % 2) * 0.4, MUD); part('mud').innerHTML = k ? '<svg viewBox="-7.500 -14 15 14" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">' + s + '</svg>' : ''; [].forEach.call(car.el.querySelectorAll('[data-g]'), function (e) { e.style.filter = k ? 'sepia(1) saturate(1.800) brightness(.6)' : ''; }); };
    var dress = function () { car.set({ html: face(), w: 15, h: 14 }); muddy(dirt); drive(); };

    /* ---- the hay, and the valleys it can lie in */
    var HX = 50, HY = 116.5, hay = X.g(st.sprite({ id: 'hay', kind: 'hay', html: bale(1), w: 15, h: 13, x: HX, y: HY, z: 11, drag: true, label: 'A bale of hay. Drag it into a valley' })), lay = function () { if (d.pick == null) { hay.moveTo(HX, HY, { jump: true }); return; } hay.moveTo(x(d.pick), BASE - 3.6, { jump: true }); };
    r.valleys.forEach(function (v, i) { st.zone({ id: 'v' + (i + 1), x: x(v) - U / 2 + 0.5, y: 78, w: U - 1, h: 34, look: 'ghost', showLabel: false, label: 'The valley at ' + v, layout: 'free', z: 4, accepts: function (sp) { return sp.kind === 'hay' && d.parked; }, onDrop: function (sp) { sp.home(); X.act(function () { stop(); d.pick = v; d.moved = true; lay(); sound('ding'); fx.boom(st, 'dust', x(v), BASE, { n: 12, colors: ['#ffe08a', '#f0b93e'] }); hay.pop(); })(sp); } }).el.style.opacity = 0; });
    if (d.pick == null) hay.el.style.visibility = 'hidden';

    /* ---- drawing */
    var ground = function () {
      var a = P.grad(['#d2cf5c', '#9db244', '#6d9139']), i, v, s = a.def, pts = '', lo = r.start - 0.5 * r.step, hi = r.valleys[r.valleys.length - 1] + 0.5 * r.step, X0 = x(lo), X1 = x(hi), big = r.step === 100 ? 10 : 1; for (i = 0; i <= 150; i++) { v = lo + (hi - lo) * i / 150; pts += (i ? 'L' : 'M') + f(x(v)) + ' ' + f(y(v)); }
      s += D.path(pts + 'L' + f(X1) + ' 125L' + f(X0) + ' 125z', a.url); for (i = 0; i < 4; i++) s += D.path(pts, 'none', 'transform="translate(0 ' + (7 + i * 6) + ')" stroke="#ffffff" stroke-width="1.200" opacity=".1"');
      s += D.path(pts, 'none', 'stroke="#4b4a59" stroke-width="4"') + D.path(pts, 'none', 'transform="translate(0 -1.500)" stroke="#6f6e80" stroke-width=".7"') + D.path(pts, 'none', 'stroke="#ffe27a" stroke-width=".5" stroke-dasharray="1.800 1.600"');
      // one mark for every number (or every ten), a longer one halfway
      for (i = 1; i < (r.valleys.length - 1) * 10; i++) { v = r.start + i * big; if (v % r.step === 0) continue; var h = v % (r.step / 2) === 0; s += D.line(x(v), y(v) + 3, x(v), y(v) + (h ? 7 : 4.6), '#fffbe6', h ? 0.8 : 0.45); }
      r.valleys.forEach(function (q) { s += D.oval(x(q), y(q) - 0.6, 6.4, 2, '#5d3719') + D.oval(x(q), y(q) - 1, 6, 1.6, MUD) + D.oval(x(q) - 1.800, y(q) - 1.4, 1.900, 0.4, '#a9744a') + D.circ(x(q) + 2.6, y(q) - 1.500, 0.6, '#a9744a'); });
      if (d.parked && !act && live()) { var side = r.half ? 1 : r.ans > r.n ? 1 : -1; if (!r.half || true) s += '<g transform="translate(' + f(x(r.n) + side * 5.200) + ' ' + f(y(r.n + side * 5.2 / U * r.step) - 0.6) + ')"><path d="M-2 1.600l1 -3.200 2.200 -.4 1.400 3.600z" fill="#b9bccb" stroke="#6b6f85" stroke-width=".4"/></g>'; } return s;
    };
    var clouds = function () { var s = D.rect(-2, 88, 104, 40, '#eef1fb', 0, 'opacity=".96"'), i; for (i = 0; i < 9; i++) s += '<g class="k-bob" style="animation-delay:-' + f(i * 0.37) + 's">' + P.cloud(2 + i * 12.4, 88.500 + (i % 2) * 3, 1.25 + (i % 3) * 0.15, i % 3 === 1 ? '#e3e8f8' : '#ffffff') + '</g>'; for (i = 0; i < 8; i++) s += P.cloud(6 + i * 13, 101 + (i % 2) * 4, 1.4, i % 2 ? '#dfe5f7' : '#f4f6fd', 'opacity=".9"'); return s; };
    var signs = function () {
      var s = '', i, v, big = r.step === 100 ? 10 : 1; if (m > 0.5) { s += D.line(0, FLAT + 0.6, 100, FLAT + 0.6, '#5b5a78', 1.500); for (i = 0; i <= (r.valleys.length - 1) * 10; i++) { v = r.start + i * big; var h = v % (r.step / 2) === 0; s += D.line(x(v), FLAT + 0.6, x(v), FLAT + (v % r.step === 0 ? 6.5 : h ? 5.2 : 3), '#5b5a78', h ? 0.9 : 0.5); } }
      r.valleys.forEach(function (q) { var w = String(q).length * 3.3 + 5.4, on = d.pick === q || (act && act.end === q); s += D.rect(x(q) - 0.7, 103, 1.400, 9, '#7a4a2a', 0.4) + D.rect(x(q) - w / 2, 102.4, w, 7.6, '#7a4a2a', 1.500) + D.rect(x(q) - w / 2, 101.8, w, 7.4, on ? '#ffd45c' : '#fff0cf', 1.500, 'stroke="#8a5a2c" stroke-width=".5"') + K.txt(x(q), 107.4, q, 5.2, INK); });
      if ((X.teach >= 2 || X.help || X.won()) && m < 0.5) for (i = 0; i < r.valleys.length - 1; i++) { v = r.valleys[i] + r.step / 2; var on2 = v === r.top; s += D.rect(x(v) - (r.step === 100 ? 6 : 4.8), y(v) + 7.8, r.step === 100 ? 12 : 9.6, 6.2, on2 ? '#e4572e' : '#ffffff', 1.6, 'stroke="' + (on2 ? '#ffffff' : '#6d9139') + '" stroke-width=".5"') + K.txt(x(v), y(v) + 12.5, v, 4.4, on2 ? '#ffffff' : INK); }
      if (!d.parked && live() && !act && !held && at === r.start && X.teach >= 1) { var ax = x(at) + 6, bx = x(at) + U - 5, ay = y(at) - 13; s += '<g class="k-glow">' + D.path('M' + f(ax) + ' ' + f(ay) + 'Q' + f((ax + bx) / 2) + ' ' + f(ay - 20) + ' ' + f(bx - 1) + ' ' + f(ay - 2), 'none', 'stroke="#ff7d3c" stroke-width="1.700"') + D.poly([[bx + 1, ay + 3], [bx - 4, ay - 0.6], [bx + 1.6, ay - 3.6]], '#ff7d3c') + '</g>'; }
      if (d.parked && d.pick == null && live() && X.teach >= 1) s += '<g class="k-glow">' + D.arrow(HX, HY - 8, HX, HY - 13, '#ffffff', 1.300) + '</g>'; return s;
    };
    var paint = function () { BACK.set(ground()); SIGNS.set(signs()); if (fogged) FOG.set(clouds()); drive(); };

    /* ---- rolling: the real thing. The slope pulls, the road brakes. soft: it stops in the hay */
    var roll = function (from, to, o) {
      var p = from / r.step, goal = to / r.step, v = Math.abs(p - goal) > 0.44 ? (goal - p) * 0.35 : 0, path = [p], hit = null, t = 0, dt = 1 / 60, a; while (t < 2.9) { a = -2.7 * Math.sin(2 * PI * p) - 1.25 * v; v += a * dt; p += v * dt; t += dt; path.push(p); if (hit == null && (goal - from / r.step) * (goal - p) <= 0) { hit = path.length - 1; if (o.soft) break; } } if (o.soft) path[path.length - 1] = goal; else path.push(goal);
      var said = false; act = act || {}; run(path.length * 1000 / 60, function (k) { var i = Math.min(path.length - 1, Math.floor(k * (path.length - 1))), was = at; at = path[i] * r.step; lean = lim((was - at) / r.step * 26, -1, 1) * (k < 1 ? 1 : 0); if (hit != null && i >= hit && !said) { said = true; if (o.hit) o.hit(); } drive(); }, function () { at = to; lean = 0; drive(); if (o.then) o.then(); });
    };
    var splash = function (v) { sound('go'); muddy(1); fx.shake(st, 1.4); [0, 170, 380].forEach(function (ms, i) { wait(ms, function () { fx.boom(st, 'splash', x(v) + (i - 1) * 3, y(v) - 2, { n: 34, size: 1.25 - i * 0.2, colors: [MUD, '#9a6338', '#5d3719', '#b98455'] }); }); }); };
    var hop = function () { run(620, function (k) { act.up = Math.sin(k * PI); drive(); }, function () { act.up = 0; drive(); }); };
    // the clouds go, and the hills are there again
    var clear = function (then) { if (!fogged || m === 0) { then(); return; } sound('toot'); FOG.sprite.el.style.opacity = 0; run(620, function (k) { m = 1 - ease(k); BACK.set(ground()); SIGNS.set(signs()); drive(); }, function () { m = 0; paint(); then(); }); };
    var letGo = function (o) {
      act = {}; var go = function () { roll(r.n, r.ans, o); }; clear(function () { if (!r.half) { wait(160, go); return; } X.say('It rocks to and fro...'); run(950, function (k) { act.rock = Math.sin(k * PI * 4) * 16 * (1 - k * 0.4); lean = act.rock / 16; if (Math.abs(act.rock) > 15) sound('tick'); drive(); }, function () { act.rock = 0; lean = 0; X.say('Bonk! Halfway goes forward.'); pusher.show(); var x1 = x(r.n) - 8.500, y1 = y(r.n - 8.5 / U * r.step) - 4; run(520, function (k) { var gv = Math.max(r.low, r.n - (8.5 + (U / 2 - 8.5) * (1 - k)) / U * r.step); pusher.moveTo(x(gv), y(gv) - 4 - Math.abs(Math.sin(k * PI * 3)) * 2.6, { jump: true }); }, function () { sound('chop'); fx.boom(st, 'star', x1 + 4, y1, { n: 12 }); go(); }); }); });
    };
    var pusher = st.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;font-size:8.600cqw;line-height:1;transform:scaleX(-1) rotate(-12deg)">🐐</div>', w: 10, h: 10, x: x(r.n) - 9, y: y(r.n) - 3, z: 13, hidden: true, label: 'A goat with a job' }); pusher.el.style.pointerEvents = 'none'; pusher.hide();
    var stop = function () { job += 1; want = null; if (!act) return; act = null; lean = 0; if (dirt) muddy(0); pusher.hide(); if (eaten) { eaten = false; hay.set({ html: bale(1), w: 15, h: 13 }); } hay.el.style.opacity = ''; if (d.parked) at = r.n; if (fogged && X.help) { m = 0; FOG.sprite.el.style.opacity = 0; } paint(); };

    /* ---- hands: the car goes along the road under the finger. Uphill it is heavy */
    var spot = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return (e.clientX - b.left) / u; }, val = function (px) { var v = r.start + (px - 11) / U * r.step; v = lim(v, r.start, r.valleys[r.valleys.length - 1]); return r.step === 10 ? Math.round(v) : X.teach >= 1 || X.help ? Math.round(v / 10) * 10 : Math.round(v); }, mark = 0;
    var pull = function (mine) { if (mine !== job || want == null || !st.el.isConnected) return; var up = slope(at) * (want - at) < 0, dv = (want - at) * (up ? 0.2 : 0.42), was = at; if (Math.abs(want - at) < 0.02 * r.step) at = want; else at += dv; lean = lim((was - at) / r.step * 14, -0.8, 0.8); if (Math.abs(at - mark) >= r.step / 10) { mark = at; sound('tick'); if (up) fx.boom(st, 'smoke', x(at) - 7, y(at) - 1, { n: 2, size: 0.5 }); } drive(); window.requestAnimationFrame(function () { pull(mine); }); };
    var release = function () {
      var v = want == null ? at : want; want = null; job += 1; at = v; lean = 0; if (Math.abs(v - r.n) <= near) { park(); return; } var to = Math.floor((v + r.step / 2) / r.step) * r.step, told = X.teach >= 1 || X.help; if (v === to) { act = null; drive(); SIGNS.set(signs()); return; }
      X.say(told ? 'Whoops, that was ' + (r.step === 100 ? Math.round(v / 10) * 10 : v) + '! Stop at ' + r.n + '.' : v < r.n ? 'Whoops! ' + r.n + ' is further on.' : 'Whoops! ' + r.n + ' is further back.'); sound('no'); act = { roam: true }; roll(v, to, { hit: function () { sound('pop'); fx.boom(st, 'splash', x(to), y(to) - 2, { n: 12, size: 0.7, colors: [MUD, '#9a6338'] }); }, then: function () { act = null; paint(); } }); SIGNS.set(signs());
    };
    var park = function () { act = null; at = r.n; d.at = at; d.parked = true; d.moved = true; X.G.parked = true; sound('chop'); fx.boom(st, 'dust', x(at), y(at), { n: 12 }); X.wave += 1; X.say(X.askFor()); hay.el.style.visibility = ''; dress(); lay(); var q = hay.el.firstChild; if (d.pick == null && q && q.animate && !fx.calm) q.animate([{ transform: 'translateY(-90cqw) rotate(-20deg)' }, { transform: 'none', offset: 0.75 }, { transform: 'translateY(-3cqw)', offset: 0.88 }, { transform: 'none' }], { duration: 620, easing: 'ease-in' }); X.draw(); st.changed(); };
    car.el.addEventListener('pointerdown', function (e) {
      if (!live() || st.locked) return; e.preventDefault(); if (d.parked) { if (act) return; feel(); return; } job += 1; act = null; try { car.el.setPointerCapture(e.pointerId); } catch (q) { /* fine */ } held = spot(e) - x(at); want = at; mark = at; sound('go'); X.hand.hide(); SIGNS.set(signs()); if (!fx.calm) pull(job);
    });
    car.el.addEventListener('pointermove', function (e) { if (held == null) return; want = val(spot(e) - held); if (fx.calm) { at = want; drive(); } });
    ['pointerup', 'pointercancel'].forEach(function (t) { car.el.addEventListener(t, function () { if (held == null) return; held = null; release(); }); });
    car.el.addEventListener('keydown', function (e) { if (!live() || st.locked || d.parked) return; var s = (r.step === 100 ? 10 : 1) * (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0); if (s) { e.preventDefault(); job += 1; act = null; at = lim(Math.round(at) + s, r.start, r.valleys[r.valleys.length - 1]); if (r.step === 100 && Math.abs(at - r.n) < 6) at = r.n; drive(); sound('tick'); } else if (e.key === 'Enter' || e.key === ' ') { want = at; release(); } });
    // a parked car can be felt: the stone holds it, and it tugs to the side it wants to go
    var feel = function () { sound('toot'); if (fogged) { X.say('Beep! Too foggy to feel the hill.'); X.later(1700, function () { X.say(X.askFor()); }); return; } var to = r.ans > r.n ? 1 : -1; act = { tug: true }; run(700, function (k) { at = r.n + to * r.step * 0.03 * Math.abs(Math.sin(k * PI * 3)); lean = -to * Math.sin(k * PI) * 0.7; drive(); }, function () { act = null; at = r.n; lean = 0; paint(); }); };
    // the warm-up: a big car that shakes, and the first goat
    var toy = function (n) { return '<div style="position:relative;width:100%;height:100%;pointer-events:none"><div style="position:absolute;inset:0;display:grid;place-items:center;font-size:37cqw;line-height:1;transform:scaleX(-1)">' + X.pick() + '</div>' + (n >= 3 ? '<div style="position:absolute;left:28%;top:-20%;font-size:16cqw;line-height:1">🐐</div>' : '') + '</div>'; };
    X.play({ html: toy(0), w: 44, h: 42, x: 50, y: 78, label: 'The car. Rev it!', hand: [56, 92], onTap: function (n, sp) { sound('go'); fx.boom(st, 'smoke', 28, 92, { n: 10 + n * 6, size: 1.3 }); fx.shake(st, 0.5 + n * 0.3); if (n === 3) { sp.set({ html: toy(3), w: 44, h: 42 }); fx.boom(st, 'star', 50, 60, { n: 16 }); } } });

    if (X.started()) X.say(X.askFor());   // the card was written before the car was back at the start
    return {
      picked: function () { st.sprites.play.set({ html: toy(0), w: 44, h: 42 }); },
      begin: function () { dress(); },
      draw: function () { if (!X.started()) return; paint(); },
      point: function () { if (act || held != null) return null; if (!d.parked) return X.teach >= 1 || X.help ? [x(at) + 2, y(at) - 1] : null; if (d.pick === r.ans || (X.teach < 2 && (d.pick != null || !(X.teach >= 1 || X.help)))) return null; return X.teach >= 2 && d.pick != null ? [x(d.pick) + 2, BASE] : [HX + 3, HY + 2]; },
      miss: function () {
        stop(); var pick = d.pick; X.say('Here it goes!'); letGo({ soft: false, hit: function () { act.end = r.ans; number(); splash(r.ans); hop(); X.say(X.solo ? 'Splash! It rolled the other way.' : 'Splash! ' + r.n + ' rolled to ' + r.ans + ', not ' + pick + '.'); SIGNS.set(signs()); eaten = true; hay.set({ html: '<div style="position:relative;width:100%;height:100%">' + bale(1).replace('width:100%;height:100%', 'position:absolute;left:30%;bottom:0;width:62%;height:62%') + '<div style="position:absolute;left:30%;bottom:52%;font-size:8.600cqw;line-height:1;filter:drop-shadow(0 0 .35cqw #fff) drop-shadow(0 0 .35cqw #fff)">🐐</div></div>', w: 15, h: 13 }); } });
        X.later(8200, function () { stop(); X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1; stop(); X.say('Here it goes!'); letGo({ soft: true, hit: function () {
          act.end = r.ans; number(); sound('yes'); hay.el.style.opacity = 0; fx.boom(st, 'petal', x(r.ans), BASE - 6, { n: 46, size: 1.1, colors: ['#ffe08a', '#f0b93e', '#fff0b8', '#d9962a'] }); fx.punch(st, x(r.ans), BASE, 1.08); SIGNS.set(signs()); hop();
          X.say(end ? 'Soft! The whole goat family made it.' : ['Hay! That was soft.', 'Poof! Nobody is muddy.', 'Soft landing. Even in the fog!', 'Poof! The goats want to go again.'][X.index % 4]);
          wait(760, function () { if (X.demo) return; fx.fly(st, '🐐', [x(r.ans) > 50 ? 20 : 82, 56], [x(r.ans), y(r.ans) - 10 - goats() * 4.6], { size: 9, high: 20, ms: 700, spin: 360, then: function () { if (!X.won()) return; X.memo.goats = (X.memo.goats || 0) + 1; dress(); hop(); sound('ding'); fx.boom(st, 'star', x(r.ans), y(r.ans) - 10 - goats() * 4.6, { n: 10 }); } }); }); if (end) wait(900, function () { fx.finale(X, ['#ffd45c', '#ff7d3c', '#b794f0', '#ffffff']); });
        } });
      }
    };
  };
})();
