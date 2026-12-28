/* Sidekick game shell: acorncatapult. Acorn Catapult. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Zip the squirrel wants the snack in the floating log. She does not swim. She flies. Two machines, two kinds of play:
     add: [6, 3], trap: 8        a basket of acorns hangs over a seesaw. Every acorn throws her one step farther. Three more drop in: park the log where she will land, then let go.
     take: [10, 4], trap: 7      the jay carries four acorns off, so she flies shorter. A basket with nothing in it drops her at 0.        trap: where the log is parked
       lid: true                 the basket is shut: the sum is on it, a tap peeks in for a moment
     back: [16, 9], trap: [6, 8]     take away with a bounce. She sits on a spring at 16 and has 9 steps to use. Press the spring until the first jump lands on the mushroom at ten (6).
                                 The rest is used from there (3 more): park the log where that ends (7). Someone who knows it may jump all 9 at once.     trap: [first jump, log]
     up: [11, 9], trap: 3        two numbers close together: 11 − 9 is how far it is from 9 up to 11. Press the spring just that much.        trap: steps
   Every flight is worked out from what was loaded, pressed and parked, also when it ends in the creek.
   Round keys: one of the above, lid, show (true: the dotted path can be seen; else only while teaching or after a miss), trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), season ('fall' | 'snow'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a2408', season = 'fall', LINE = 91;
  var JUDGE = ['🐸', '🦔', '🦆', '🦫', '🐻'];

  /* ------------------------------------------------------------ Zip the squirrel, in an acorn cap */
  var FUR = '#e58a45', DARK = '#b85c22', CREAM = '#ffe9cf';
  var cap = function (x, y, s) { var g = P.grad(['#c48a4c', '#8a5526']); return P.at(x, y, s, g.def + '<path d="M-5.600 1.200Q-6.200 -5.600 0 -5.800 6.200 -5.600 5.600 1.200 0 -.6 -5.600 1.200z" fill="' + g.url + '" stroke="#5e3514" stroke-width=".5"/><path d="M-3.800 -2.600q1.800 -1.600 3.800 0 2 -1.600 3.800 0M-1.900 -4.400q1.900 -1.200 3.800 0" fill="none" stroke="#5e3514" stroke-width=".45" opacity=".7"/><path d="M0 -5.600q.2 -1.800 1.600 -2.200" fill="none" stroke="#5e3514" stroke-width="1" stroke-linecap="round"/>'); };
  // feet on (0, 0), looking right, 15 tall. pose: sit, fly, wet, yay
  var zip = function (x, y, s, o) {
    o = o || {}; var a = P.grad([P.light(FUR, 0.25), FUR, DARK]), t = P.grad(['#f7b26f', FUR, DARK], 'flat'), p = o.pose || 'sit', wet = p === 'wet', fly = p === 'fly', b = a.def + t.def;
    b += fly ? '<path d="M-3 -4C-9 -1 -13 -9 -20 -5 -17 -11 -21 -13 -15 -14 -9 -15 -5 -11 -2 -8z" fill="' + t.url + '" stroke="' + DARK + '" stroke-width=".4"/>' : wet ? '<path d="M-3 -1C-8 0 -9 -4 -10 -8 -7.500 -6 -5 -5 -3 -4z" fill="' + DARK + '"/>' : '<path d="M-2 -.6C-10 1 -13.500 -6 -10.500 -11 -8.500 -14.500 -11.500 -16.500 -13.500 -14.500 -14 -20 -6.500 -21.500 -4.800 -15.500 -3.600 -11 -7 -8 -3 -5z" fill="' + t.url + '" stroke="' + DARK + '" stroke-width=".4"/><path d="M-5 -2.500C-10 -3 -10.500 -8 -8 -11.500" fill="none" stroke="#ffd9ad" stroke-width="1" opacity=".7" stroke-linecap="round"/>';
    b += D.oval(-1.800, -0.5, 2.300, 1, DARK) + D.oval(2, -0.5, 2.300, 1, DARK) + D.oval(0, -4.600, 3.900, 4.700, a.url) + D.oval(1, -4, 2.500, 3.600, CREAM);
    b += '<g fill="none" stroke="' + DARK + '" stroke-width="1.500" stroke-linecap="round">' + (fly ? '<path d="M2.500 -6.500L8.500 -9.500M1.500 -5L8 -5.600"/>' : p === 'yay' ? '<path d="M-3 -6.500L-6 -11M3 -6.500L6.500 -11"/>' : '<path d="M-2.800 -6q-1.600 2 .4 3.400M3 -6q1.600 2 -.4 3.400"/>') + '</g>';
    b += '<path d="M-3.600 -14l-.8 -3.600 2.800 1.600zM2.600 -15.600l2.400 -2.400 .4 3.400z" fill="' + DARK + '"/>' + D.circ(0.6, -11.800, 4.700, a.url) + D.oval(2.400, -9.900, 3, 2.200, CREAM) + D.circ(-0.4, -12, 1.500, '#fff') + D.circ(3.200, -12, 1.500, '#fff') + D.circ(0, -11.900, 0.9, '#2a1a12') + D.circ(3.500, -11.900, 0.9, '#2a1a12') + D.circ(0.3, -12.300, 0.3, '#fff') + D.circ(3.800, -12.300, 0.3, '#fff') + D.oval(2.700, -10.300, 0.7, 0.5, '#5a2a1a');
    b += p === 'wet' ? D.path('M1.500 -8.300q1.200 -1 2.400 0', 'none', 'stroke="#5a2a1a" stroke-width=".5"') : fly || p === 'yay' ? '<path d="M1 -9.200q1.700 .5 3.400 0 -.2 2 -1.700 2t-1.700 -2z" fill="#7a2f2a"/>' : D.path('M1.200 -9.200q1.500 1.200 3 0', 'none', 'stroke="#5a2a1a" stroke-width=".5"');
    b += cap(0.6, -14.600, 0.9) + (wet ? '<g fill="#8fdcff"><circle cx="-5" cy="-3" r=".7"/><circle cx="5.600" cy="-6" r=".7"/><circle cx="-4" cy="-9" r=".6"/></g>' : '');
    return P.at(x, y, s, '<g transform="scale(' + (o.left ? -1 : 1) + ' 1) rotate(' + (o.turn || 0) + ' 0 -7)">' + b + '</g>');
  };
  // her face, big, for the front page and the ask card
  var face = function (m) {
    var a = P.grad([P.light(FUR, 0.3), FUR, DARK], 'ball'), eye = function (x) { return m === 'yay' ? D.path('M' + (x - 8) + ' 56q8 -12 16 0', 'none', 'stroke="#2a1a12" stroke-width="4"') : D.circ(x, 55, m === 'oh' ? 11 : 10, '#fff') + D.circ(x + 1, 56, m === 'oh' ? 5 : 6.500, '#2a1a12') + D.circ(x + 3.500, 53, 2.200, '#fff'); };
    return a.def + '<path d="M20 44L12 16 40 30zM80 44L88 16 60 30z" fill="' + DARK + '"/><path d="M22 38L18 24 33 31zM78 38L82 24 67 31z" fill="#ffc6a0"/>' + D.oval(50, 60, 38, 34, a.url) + D.oval(50, 76, 26, 17, CREAM) + eye(33) + eye(67) + D.oval(50, 68, 5, 3.600, '#5a2a1a') + (m === 'oh' ? D.oval(50, 82, 5, 6, '#7a2f2a') : '<path d="M37 75q13 6 26 0 -2 13 -13 13t-13 -13z" fill="#7a2f2a"/>' + D.rect(45, 76.500, 4.800, 6.500, '#fff', 1) + D.rect(50.300, 76.500, 4.800, 6.500, '#fff', 1)) + D.oval(20, 72, 6, 4, '#ff8f7a', 'opacity=".5"') + D.oval(80, 72, 6, 4, '#ff8f7a', 'opacity=".5"') + cap(50, 36, 6.200);
  };
  var acorn = function (x, y, r, c, more) { c = c || '#d98a3a'; return '<g ' + (more || '') + '>' + D.path('M' + (x - r * 0.78) + ' ' + (y - r * 0.15) + 'q' + r * 0.05 + ' ' + r * 1.050 + ' ' + r * 0.78 + ' ' + r * 1.250 + ' ' + r * 0.73 + ' ' + -r * 0.2 + ' ' + r * 0.78 + ' ' + -r * 1.250 + 'z', c, 'stroke="' + P.dark(c, 0.35) + '" stroke-width="' + (r * 0.14).toFixed(2) + '"') + D.circ(x - r * 0.3, y + r * 0.25, r * 0.17, '#fff', 'opacity=".8"') + D.path('M' + (x - r) + ' ' + y + 'q' + r * 0.1 + ' ' + -r * 0.95 + ' ' + r + ' ' + -r * 0.95 + 't' + r + ' ' + r * 0.95 + 'q' + -r + ' ' + r * 0.3 + ' ' + -r * 2 + ' 0z', '#8a5526', 'stroke="#5e3514" stroke-width="' + (r * 0.12).toFixed(2) + '"') + D.line(x, y - r * 0.9, x + r * 0.15, y - r * 1.350, '#5e3514', r * 0.24) + '</g>'; };
  // the log that floats, with a hole on top and a snack in it
  var log = function (x, y, snack, wob, more) {
    var g = P.grad(['#c98a52', '#9a5f30', '#6f3f1c']); return '<g ' + (more || '') + '><g transform="rotate(' + (wob || 0) + ' ' + x + ' ' + y + ')">' + g.def + D.rect(x - 6.400, y - 3.400, 12.800, 8.600, g.url, 3.400, 'stroke="#5e3514" stroke-width=".6"') + '<path d="M' + (x - 5.400) + ' ' + (y + 1.200) + 'h4M' + (x + 0.6) + ' ' + (y + 2.600) + 'h4.600M' + (x - 3.600) + ' ' + (y + 3.600) + 'h3" stroke="#5e3514" stroke-width=".45" opacity=".7" stroke-linecap="round"/>' + D.oval(x, y - 3.200, 4.200, 1.700, '#4a2408') + D.oval(x, y - 3.200, 4.200, 1.700, 'none', 'stroke="#f0c48c" stroke-width=".9"') + (snack ? D.pic(snack, x, y - 6.200, 6) + D.path('M' + (x - 3.800) + ' ' + (y - 3) + 'q3.800 2.200 7.600 0l.6 1.800h-8.800z', '#9a5f30') : '') + '<path d="M' + (x + 5) + ' ' + (y - 3) + 'q1 -3.400 4 -3 -.8 2.800 -4 3z" fill="#7cc05a"/></g></g>';
  };
  // the jay who likes acorns too, with a net full of them
  var jay = function (x, y, s) { return P.at(x, y, s, '<path d="M-2 4v4M2 4v4" stroke="#8a6a4a" stroke-width=".6"/><path d="M-4 7.500h8l-1.200 5q-2.800 1.600 -5.600 0z" fill="rgba(255,250,235,.55)" stroke="#8a6a4a" stroke-width=".5"/>' + acorn(-1.600, 9.600, 1.500) + acorn(1.700, 9.800, 1.500) + '<path d="M-6 0l-6 -1.400 1 3z" fill="#2f5fb0"/>' + D.oval(0, 0, 6.200, 4.200, '#4d8fe0') + D.oval(1, 1.600, 4.400, 2.400, '#eef6ff') + D.circ(5, -3, 3, '#4d8fe0') + '<path d="M4 -5.600l-2.600 -3 4.600 1z" fill="#2f5fb0"/><path d="M7.600 -3.200l3 .8 -3 1z" fill="#3a3f5c"/>' + D.circ(5.800, -3.400, 0.9, '#fff') + D.circ(6, -3.400, 0.5, '#1d1230') + '<g class="k-shake" style="animation-iteration-count:infinite;animation-duration:.3s"><path d="M-3 -1Q-3 -9 -8 -11 1 -11 3 -1z" fill="#2f5fb0" stroke="#dbe9ff" stroke-width=".5"/></g>'); };
  var spring = function (x, y, h, w, n) { var s = 'M' + (x - w / 2) + ' ' + y, i, k = h / n; for (i = 0; i < n; i++) s += 'C' + (x - w * 0.62) + ' ' + (y - k * (i + 0.55)) + ' ' + (x + w * 0.62) + ' ' + (y - k * (i + 0.05)) + ' ' + (x + w / 2) + ' ' + (y - k * (i + 0.5)) + 'S' + (x - w * 0.7) + ' ' + (y - k * (i + 0.75)) + ' ' + (x - w / 2) + ' ' + (y - k * (i + 1)); return D.path(s, 'none', 'stroke="#4d5a78" stroke-width="2.100"') + D.path(s, 'none', 'stroke="#c9d4ea" stroke-width="1"'); };
  // the bouncy mushroom. q squeezes it
  var shroom = function (x, y, q, t) { var g = P.grad(['#ff8a7a', '#e8413c', '#b3262e']), s = P.grad(['#fff6e6', '#e8d3b4']); return g.def + s.def + D.path('M' + (x - 2.400) + ' ' + y + 'q-.6 -5 .4 -8h4q1 3 .4 8z', s.url) + '<g transform="translate(' + x + ' ' + (y - 5.500) + ') scale(' + (1 + q * 0.35) + ' ' + (1 - q * 0.55) + ')"><path d="M-7.600 0Q-7.600 -8.500 0 -8.800 7.600 -8.500 7.600 0 0 2.600 -7.600 0z" fill="' + g.url + '" stroke="#8f1f28" stroke-width=".5"/><circle cx="-4.200" cy="-3.600" r="1.200" fill="#fff"/><circle cx="4.600" cy="-3" r="1" fill="#fff"/><circle cx="-1" cy="-7" r=".8" fill="#fff"/></g>' + (t ? '<g style="paint-order:stroke" stroke="#8f1f28" stroke-width="1.200">' + K.txt(x + 0.4, y - 6.800, t, 4.800, '#fff') + '</g>' : ''); };

  K.look('acorncatapult', { world: 'sky|none|0||wood|0', host: '🐿️', fx: 'whoosh', face: face, art: function (p) {
    var snow = season === 'snow', T = p.T, y = p.top, g = P.grad(snow ? ['#9cc8f0', '#d3e8fb', '#fbe9ee'] : ['#86d0ea', '#cdeee4', '#ffeebb']), h = P.grad(snow ? ['#ffffff', '#cfe0f2'] : ['#f3cf6b', '#d99a3e']), s = g.def + h.def + D.rect(0, 0, 100, T, g.url), i, b = Math.min(T - 6, y + 76), c = snow ? ['#7fae9e', '#6d9f98', '#8bb8ac'] : ['#f08a3c', '#e4572e', '#f7b733', '#c94f3a'];
    s += P.sun(80, y - 9, 6, snow ? '#fff1c4' : '#ffd23f') + P.cloud(26, y - 13, 1.200) + P.cloud(58, y - 5, 0.8) + P.cloud(92, y + 16, 0.7);
    s += D.path('M0 ' + (b - 13) + 'Q20 ' + (b - 24) + ' 44 ' + (b - 15) + 'T100 ' + (b - 19) + 'V' + (b + 6) + 'H0Z', snow ? '#dfeaf7' : '#f6d98a');
    for (i = 0; i < 9; i++) { var x = 30 + i * 8.600, k = 0.62 + (i % 3) * 0.12; if (snow) s += P.pine(x, b - 7 + (i % 2) * 2, k * 1.150, c[i % 3]) + D.path('M' + (x - 1.800 * k) + ' ' + (b - 21 * k - 6.600 + (i % 2) * 2) + 'l' + 1.800 * k + ' ' + -4.600 * k + 'l' + 1.800 * k + ' ' + 4.600 * k + 'z', '#ffffff'); else s += P.tree(x, b - 7 + (i % 2) * 2, k, c[(i * 3) % 4]); }
    s += D.path('M0 ' + (b - 5) + 'Q30 ' + (b - 9) + ' 60 ' + (b - 6) + 'T100 ' + (b - 7) + 'V' + (b + 8) + 'H0Z', h.url) + (snow ? '' : P.grass(0, b - 5, 100, '#c98a2e', 40));
    if (p.H < 100) s += D.path('M0 ' + (T - 9) + 'Q50 ' + (T - 14) + ' 100 ' + (T - 9) + 'V' + T + 'H0Z', snow ? '#ffffff' : '#7fb24a');
    return s;
  } });

  /* ------------------------------------------------------------ shared helpers */
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var halo = function (x, y, t, size, c, h) { return '<g style="paint-order:stroke" stroke="' + (h || '#ffffff') + '" stroke-width="' + size * 0.3 + '" stroke-linejoin="round">' + K.txt(x, y, t, size, c || INK) + '</g>'; };
  // the finger holds the thing itself: o.at() where it is, o.value(), o.want(x, y), and the keys that move it one step. Anywhere else nothing moves
  var hold = function (X, o) {
    var st = X.stage, el = document.createElement('div'), on = false, far = false, from = [0, 0], off = [0, 0]; el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:0;top:0;width:' + o.w + 'cqw;height:' + o.h + 'cqw;z-index:' + (o.z || 13); st.el.appendChild(el);
    var live = function () { return !st.locked && X.started() && !X.won() && !X.busy; }, pt = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, press = function (id) { var sp = st.sprites[id]; if (sp) sp.el.click(); };
    el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } var p = pt(e), a = o.at(); on = true; far = false; off = [a[0] - p[0], a[1] - p[1]]; from = p; });
    el.addEventListener('pointermove', function (e) { if (!on || !live()) return; var p = pt(e); if (!far && Math.abs(p[0] - from[0]) + Math.abs(p[1] - from[1]) < 1.600) return; far = true; var v = Math.max(o.min, Math.min(o.max(), o.want(p[0] + off[0], p[1] + off[1]))), n = 0, was; while (o.value() !== v && n++ < 24) { was = o.value(); press(was < v ? o.inc : o.dec); if (o.value() === was) break; } });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (on && !far && o.tap && t === 'pointerup' && live()) press(o.tap); on = false; }); });
    return { place: function () { var a = o.at(); el.style.left = 'calc(' + (a[0] - o.w / 2) + '*1cqw)'; el.style.top = 'calc(' + (a[1] - o.h / 2) + '*1cqw)'; el.style.pointerEvents = live() ? 'auto' : 'none'; } };
  };
  // press the big button from inside the picture
  var letGo = function (X) { if (X.demo) return; X.sk.after(40, function () { var b = document.querySelector('.sk-check'); if (b && !b.disabled && !b.classList.contains('next') && !X.won()) b.click(); }); };
  // the creek with its numbered rope. lo to hi, X(n) where a number is
  var creek = function (lo, hi, at, hot) {
    var snow = season === 'snow', s = P.water(0, LINE - 9, 100, 26, snow ? '#4f9fd0' : '#3f9fc4'), n, x;
    for (n = 0; n < 6; n++) s += D.path('M' + (6 + n * 17) + ' ' + (LINE - 2 + (n % 3) * 4) + 'q3 -1.600 6 0t6 0', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".45"');
    s += D.path('M' + (at(lo) - 3) + ' ' + (LINE + 10.500) + 'H' + (at(hi) + 3), 'none', 'stroke="#fff3cf" stroke-width="1"');
    for (n = lo; n <= hi; n++) { x = at(n); s += D.circ(x, LINE + 10.500, 2.900, n === hot ? '#ffd23f' : n === 10 ? '#ff6b5e' : '#fffaf0', 'stroke="' + (n === 10 ? '#8f1f28' : '#8a5526') + '" stroke-width=".5"') + K.txt(x, LINE + 11.900, n, n > 9 ? 3.500 : 4, n === 10 && n !== hot ? '#fff' : INK); }
    return s;
  };
  var banks = function (w) { var snow = season === 'snow', g = P.grad(snow ? ['#ffffff', '#c7d9ee', '#8fa9c8'] : ['#9ac653', '#6f9a3c', '#8a5a34']), s = g.def; if (w) s += D.path('M-2 79H' + (w - 2) + 'q3 .4 2.600 4l-2 24q-.6 4 -4 6H-2z', g.url) + (snow ? '' : P.grass(0, 79.600, w - 1, '#7fb24a', 9)); return s + D.path('M-2 ' + (LINE + 17) + 'Q24 ' + (LINE + 14.500) + ' 50 ' + (LINE + 16.500) + 'T102 ' + (LINE + 15.500) + 'V126H-2z', g.url); };
  // friends on the far bank. They hold up a 10 for a good landing and an umbrella for a splash
  var judges = function (n, mood, x0, x1, treat) { var s = '', i, k, x; n = Math.max(1, Math.min(5, n)); for (i = 0; i < n; i++) { x = n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1); s += D.oval(x, 78.600, 4.600, 0.9, 'rgba(60,30,10,.22)') + '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's' + (mood === 'yay' ? ';animation-duration:.6s' : '') + '">' + D.pic(JUDGE[i], x, 74, 8.600) + (treat && mood === 'yay' ? D.pic(treat, x - 3.600, 76.500, 5.600) : '') + (mood === 'yay' ? '<g class="k-pop" style="animation-delay:' + i * 0.1 + 's">' + D.line(x + 3.400, 74, x + 3.400, 68, '#8a5526', 0.8) + D.rect(x - 0.6, 61.500, 8, 6.800, '#fffdf4', 1.200, 'stroke="#e0a13a" stroke-width=".7"') + K.txt(x + 3.400, 66.500, 10, 4.800, '#d9480f') + '</g>' : mood === 'wet' ? D.pic('☂️', x, 67, 9) : '') + '</g>'; } return s; };
  // up and down in an arc
  var arc = function (x0, y0, x1, y1, h, q) { return [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - 4 * h * q * (1 - q)]; };
  var trail = function (x0, y0, x1, y1, h, c, upto) { var s = '', i, n = 16; for (i = 1; i < n * (upto == null ? 1 : upto); i++) { var a = arc(x0, y0, x1, y1, h, i / n); s += D.circ(a[0], a[1], 0.75, c || '#ffffff', 'stroke="rgba(80,40,10,.4)" stroke-width=".3"'); } return s; };
  var sum = function (r) { return r.a + (r.op === '+' ? ' + ' : ' − ') + r.b; };
  // a tap on Zip where nothing is to be done: she says something
  var SAYS = ['I can fly. I can not swim!', 'Chk chk! Is it snack time?', 'My cap is a real acorn cap.', 'The frog gave my last dive a 10.', 'Ready! Tail is fluffy.'], said = 0;
  var chat = function (X) { X.say(SAYS[said++ % SAYS.length]); sound('pop'); X.later(2300, function () { X.say(X.askFor()); }); };
  var MODES = {};

  /* ============================================================ load: a basket on a seesaw. Add and take away within ten */
  var AX = function (n) { return 27.500 + n * 6.400; };
  MODES.load = {
    read: function (o, nm) { var v = o.add || o.take, op = o.add ? '+' : '−', t; if (!Array.isArray(v) || !int(v[0], 0, 10) || !int(v[1], 0, 10)) fail('acorncatapult', nm + ' needs two numbers from 0 to 10'); t = op === '+' ? v[0] + v[1] : v[0] - v[1]; if (!int(t, 0, 10)) fail('acorncatapult', nm + ': the answer must be 0 to 10'); if (!int(o.trap, 0, 10) || o.trap === t) fail('acorncatapult', nm + ' needs a `trap` (0 to 10) that is not ' + t); return { a: v[0], b: v[1], op: op, ans: t, trap: o.trap, lid: !!o.lid, from: t === 5 ? 8 : 5 }; },
    data: function (G) { return { x: G.r.from }; },
    say: function (G) { return 'Slide the log to where Zip will land. Then let go!'; },
    ask: function (G) { var r = G.r; return r.op === '+' ? r.a + ' acorns in the basket. ' + r.b + ' more drop in. Where will Zip land?' : r.a + ' acorns in the basket. The jay takes ' + r.b + '. Where will Zip land?'; },
    action: 'Let go!',
    win: function (G) { var r = G.r; return r.ans === 0 ? sum(r) + ' = 0. No acorns, no flight. Plop!' : sum(r) + ' = ' + r.ans + '. ' + r.ans + ' acorns, ' + r.ans + ' steps. Yum!'; },
    why: function (G) { var r = G.r, t = r.ans; return r.op === '+' ? (r.b === 0 ? 'Nothing more came in. It is still ' + r.a + '.' : r.a + ' and ' + r.b + ' is ' + t + '.' + (t === 10 ? ' Both rows are full!' : t > 5 ? ' One full row is 5, and ' + (t - 5) + ' more.' : '')) : t === 0 ? 'The jay took them all. Nothing is left: 0.' : t + ' and ' + r.b + ' make ' + r.a + '. So ' + r.a + ' take away ' + r.b + ' is ' + t + '.'; },
    how: function (G) { var r = G.r, k = Math.abs(r.ans - r.from); return ['Every acorn throws Zip one step.', { at: Math.min(1, k), say: r.a + (r.op === '+' ? ' and ' + r.b + ' is ' : ' take away ' + r.b + ' is ') + r.ans + '. Park the log at ' + r.ans + '.' }]; },
    lesson: function (G) {
      var r = G.r, k = Math.abs(r.ans - r.from), l, t = r.ans; if (r.op === '+') { var hi = Math.max(r.a, r.b), lo = Math.min(r.a, r.b), c = [], i; for (i = 1; i <= Math.min(3, lo); i++) c.push(hi + i); l = r.b === 0 ? ['Nothing more came in. It is still ' + r.a + '.'] : lo > 3 ? ['Look at the rows. One full row is 5.', { at: Math.min(1, k), say: r.a + ' and ' + r.b + (t === 10 ? ' fill both rows: 10!' : ' is ' + t + '.') }] : ['Start at the big part: ' + hi + '.', { at: Math.min(1, k), say: lo + ' more: ' + c.join(', ') + '.' }]; }
      else l = t === 0 ? ['The jay took all ' + r.a + '. How many are left?', 'None. That is 0. Zip just drops down.'] : ['What goes with ' + r.b + ' to make ' + r.a + '?', { at: Math.min(1, k), say: r.b + ' and ' + t + ' make ' + r.a + '. So ' + t + ' are left.' }]; return l.concat([{ at: k, say: t + (t === 1 ? ' acorn, ' : ' acorns, ') + t + (t === 1 ? ' step.' : ' steps.') }]); },
    steps: function (G, slip) { var r = G.r, v = (slip ? r.trap : r.ans) - r.from; return v ? [{ tap: v > 0 ? 'right' : 'left', times: Math.abs(v) }] : [{ tap: 'left' }, { tap: 'right' }]; },
    check: function (r, d) { return d.x === r.ans; }, trap: function (r, d) { return d.x === r.trap; }, ready: function (r, d) { return !!d.moved; },
    scene: function (X, V) {
      var r = X.r, st = X.stage, d = X.d, A = { tilt: -1, drop: 0, zip: null, turn: 0, pose: 'sit', mood: '', trail: 0, step: 1, peek: false, shut: true, bite: false, wob: 0, tok: 0 }, SX = 20.500, PX = 10, BX = 19, lidOn = function () { return r.lid && !X.demo && !X.help && !X.won() && !A.peek && A.shut; };
      var plankY = function (x) { return 74.500 + (x - PX) * A.tilt * -0.24; }, restY = function () { return 74.500 + (SX - PX) * 0.24; };   // the squirrel's end starts low
      var cell = function (i) { return [BX - 12.800 + (i % 5) * 6.400, 36.600 + Math.floor(i / 5) * 7.400]; };
      var reset = function () { A.tok += 1; A.tilt = -1; A.drop = 0; A.zip = null; A.pose = 'sit'; A.turn = 0; A.mood = ''; A.trail = 0; A.bite = false; A.wob = 0; A.peek = false; };
      var move = function (dv) { return function () { var v = d.x + dv; if (v < 0 || v > 10) { sound('no'); return; } reset(); d.x = v; d.moved = true; sound('tick'); }; };
      X.key('left', '◀', 13, 16, false, 'Slide the log one step back', move(-1), 5, 115, 12); X.key('right', '▶', 87, 16, false, 'Slide the log one step on', move(1), 5, 115, 12);
      var LG = hold(X, { w: 17, h: 17, at: function () { return [AX(d.x), LINE - 2]; }, value: function () { return d.x; }, min: 0, max: function () { return 10; }, want: function (x) { return Math.round((x - 27.500) / 6.400); }, inc: 'right', dec: 'left' });
      // the basket: a tap peeks under the lid. The ring on the rope lets it fall
      K.hot(X, 'basket', BX, 41, 34, 16, r.lid ? 'Peek into the basket' : 'The basket', function () { if (!lidOn()) { sound('tick'); A.jig = 1; X.sk.after(500, function () { A.jig = 0; X.draw(); }); return; } A.peek = true; sound('pop'); X.later(1900, function () { A.peek = false; sound('tick'); }); });
      K.hot(X, 'ring', 42.500, 42, 11, 13, 'Pull the ring and let the basket fall', function () { if (!d.moved) { sound('no'); X.say('First park the log. Where will she land?'); return; } sound('pop'); letGo(X); });
      K.hot(X, 'zip', SX - 1, 67, 11, 14, 'Zip the squirrel', function () { A.hop = true; chat(X); X.sk.after(420, function () { A.hop = false; X.draw(); }); });
      // the second number really happens: acorns drop in, or the jay carries some off
      var second = function () { if (A.step) return; A.step = 1; A.fresh = true; var i; if (r.op === '+') { for (i = 0; i < r.b; i++) X.sk.after(i * 90, function () { sound('pop'); }); } else if (r.b) { sound('toot'); fx.fly(st, '', [cell(Math.max(0, r.ans))[0], 40], [110, 41], { html: '<svg viewBox="-10 -8 20 18" style="width:100%">' + jay(0, 0, 1) + '</svg>', size: 20, ms: 1500, high: 3 }); } X.draw(); X.sk.after(1500, function () { if (r.lid && !A.shut) sound('chop'); A.shut = true; X.draw(); }); };
      if (!fx.calm && !X.gate) { A.step = 0; A.shut = false; X.sk.after(X.solo ? 1700 : 700, second); }
      var fly = function (done) {
        reset(); var tok = A.tok, n = r.ans, x1 = AX(n), y0 = restY() - 0.6, hi = n ? 14 + n * 2.700 : 5; A.trail = 0;
        run(X, n ? 260 : 420, function (q) { if (tok !== A.tok) return; A.drop = q * q; if (q > 0.72) A.tilt = -1 + 2 * (q - 0.72) / 0.28; X.draw(); }, function () {
          if (tok !== A.tok) return; sound(n ? 'chop' : 'tick'); if (n) { fx.shake(st, 0.6 + n * 0.06); fx.boom(st, 'dust', 5, 78, { n: 6 + n, size: 0.8 }); } A.pose = 'fly';
          run(X, n ? 620 + n * 45 : 380, function (q) { if (tok !== A.tok) return; A.zip = arc(SX, y0, x1, LINE - 3, hi, q); A.turn = n ? -48 + 118 * q : 0; A.trail = q; X.draw(); }, function () { if (tok === A.tok) done(); });
        });
      };
      return {
        begin: function () { if (!fx.calm) { A.step = 0; A.shut = false; X.sk.after(800, second); } },
        draw: function () {
          var s = '', i, open = !lidOn(), help = X.teach >= 1 || X.help, n = A.step ? r.ans : r.a, by = A.drop * 24, jig = A.jig ? ' class="k-shake"' : '';
          s += judges(X.index + (X.won() ? 1 : 0), A.mood, 47, 93, X.index === X.total - 1 ? X.pick() : '') + creek(0, 10, AX, X.won() ? r.ans : null);
          if (A.trail) s += trail(SX, restY() - 0.6, AX(r.ans), LINE - 3, r.ans ? 14 + r.ans * 2.700 : 5, '#ffffff', A.trail);
          s += log(AX(d.x), LINE - 1, A.bite ? '' : X.pick(), A.wob, 'class="' + (A.wob ? 'k-shake' : 'k-bob') + '"');
          if (help && !X.won()) s += '<g class="k-glow">' + D.path('M' + (AX(d.x) - 9.500) + ' ' + (LINE - 1) + 'l-2.400 -2v4zM' + (AX(d.x) + 9.500) + ' ' + (LINE - 1) + 'l2.400 -2v4z', '#ffffff') + '</g>';
          s += banks(22);
          // the oak branch, the seesaw
          s += D.path('M-3 27Q14 25 24 27.500T46 26', 'none', 'stroke="#7a4a2a" stroke-width="3.400"') + D.path('M-3 26Q14 24 24 26.500T46 25', 'none', 'stroke="#a86f42" stroke-width="1"') + ['#f08a3c', '#e4572e', '#f7b733', '#e4572e'].map(function (c, i) { return season === 'snow' ? '' : D.path('M' + [4, 33, 46, 24][i] + ' ' + [28, 27, 26, 26][i] + 'q3 -3 6 0 -3 3 -6 0z', c); }).join('');
          s += D.path('M' + PX + ' 79.500l-4 0 4 -6.500 4 6.500z', '#8a5526', 'stroke="#5e3514" stroke-width=".5"'); s += '<g transform="rotate(' + (Math.atan(-0.24 * A.tilt) * 57.300).toFixed(1) + ' ' + PX + ' 74.500)">' + D.rect(PX - 11.500, 73.700, 23.500, 2, '#d29a5c', 1, 'stroke="#7a4a2a" stroke-width=".5"') + D.rect(PX - 11.500, 72.900, 7, 1.400, '#e4572e', 0.6) + '</g>';
          if (!A.zip) s += zip(SX - 0.6, plankY(SX - 0.6) - (A.hop ? 3.500 : 0.3), 0.86, { pose: X.won() || A.hop ? 'yay' : 'sit' });
          // the basket: two rows of five
          s += '<g transform="translate(' + (-A.drop * 12).toFixed(1) + ' ' + by.toFixed(1) + ')"><g' + jig + '>' + (A.drop ? D.path('M' + (BX - 9) + ' 33l2 -5M' + (BX + 9) + ' 33l-2 -5', 'none', 'stroke="#e8d3a8" stroke-width=".9"') : D.path('M' + BX + ' 27L' + (BX - 13) + ' 32M' + BX + ' 27L' + (BX + 13) + ' 32', 'none', 'stroke="#e8d3a8" stroke-width=".9"')) + P.crate(BX, 49.500, 36, 18, '#c98a52') + D.rect(BX - 16.500, 32.400, 33, 15.800, '#fff0cc', 1.400, 'stroke="#7a4a2a" stroke-width=".6"') + D.line(BX - 16, 40.300, BX + 16, 40.300, '#e6cf9c', 0.6);
          for (i = 0; i < 10; i++) { var c = cell(i), more = i >= r.a && r.op === '+', gone = r.op === '−' && i >= r.ans && i < r.a; s += D.circ(c[0], c[1] + 0.3, 2.700, 'rgba(150,100,40,.14)'); if (i < n) s += acorn(c[0], c[1], 2.750, more ? '#ffc736' : '#e07b2a', A.fresh && more ? 'class="k-fall" style="animation-delay:' + (i - r.a) * 0.09 + 's"' : ''); else if (gone && A.step) s += D.circ(c[0], c[1] + 0.3, 2.500, 'none', 'stroke="#b5793a" stroke-width=".5" stroke-dasharray="1 .8"'); }
          if (!open) { s += '<g class="k-pop">' + D.rect(BX - 17.600, 31.400, 35.200, 17.800, '#d9a05e', 1.600, 'stroke="#7a4a2a" stroke-width=".7"') + '<path d="M' + (BX - 17) + ' 35.800h34M' + (BX - 17) + ' 40.300h34M' + (BX - 17) + ' 44.800h34" stroke="#b5793a" stroke-width=".7"/>' + halo(BX, 43.600, sum(r), 10, INK, '#fff0cc') + '</g>'; } else s += P.plank(BX, 52.400, 24, 6.400, sum(r), 5.200);
          s += '</g></g>';
          // the ring that lets go
          s += '<g class="' + (d.moved && !X.won() && !A.drop ? 'k-bob' : '') + '">' + D.path('M42.500 26v11.500', 'none', 'stroke="#e8d3a8" stroke-width=".9"') + D.circ(42.500, 41, 3, 'none', 'stroke="' + (d.moved ? '#e4572e' : '#c98a52') + '" stroke-width="1.700"') + (d.moved && !X.won() && !A.drop ? halo(42.500, 48.600, 'pull', 4, '#c2410c') : '') + '</g>';
          if (A.zip) s += zip(A.zip[0], A.zip[1] + (A.pose === 'wet' ? 6.500 : 3.500), 0.86, { pose: A.pose, turn: A.pose === 'fly' ? A.turn : 0 }) + (A.pose === 'wet' ? D.path('M' + (A.zip[0] - 8) + ' ' + (LINE + 3) + 'q4 -2.600 8 0t8 0v5h-16z', season === 'snow' ? '#4f9fd0' : '#3f9fc4') : '');
          s += P.plank(50, 115, 52, 11, '', 6) + K.txt(46, 117.600, sum(r) + ' =', 7.200, '#4a2408') + D.rect(61, 110.500, 12.500, 9, '#fffdf4', 1.600, 'stroke="#7a4a2a" stroke-width=".6"') + K.txt(67.200, 117.700, d.moved || X.won() ? d.x : '?', 7.600, '#d9480f');
          A.fresh = false; LG.place(); V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; return d.x < r.ans ? [90, 121] : d.x > r.ans ? [16, 121] : d.moved ? [46, 48] : [90, 121]; },
        miss: function () {
          var near = Math.abs(d.x - r.ans), short = r.ans < d.x; X.say('Wheee!'); fly(function () { var tok = A.tok; sound('no'); A.zip = [AX(r.ans), LINE - 1]; A.pose = 'wet'; A.mood = 'wet'; fx.boom(st, 'splash', AX(r.ans), LINE, { n: 34, size: 1.200 }); X.say(short ? 'Splash! Too short. The log is too far away.' : 'Splash! Zip flew right over the log.'); X.draw(); X.sk.after(1500, function () { if (tok === A.tok && !X.won()) X.say(near === 1 ? 'So close! Look at the acorns: five in a row.' : 'Look at the acorns. One full row is five.'); }); X.sk.after(2700, function () { if (tok !== A.tok || X.won()) return; reset(); X.say(X.askFor()); X.draw(); }); });
        },
        win: function () {
          fly(function () { sound('chop'); A.zip = [AX(r.ans), LINE - 6.500]; A.pose = 'yay'; A.wob = 0.1; A.bite = true; A.mood = 'yay'; fx.boom(st, 'splash', AX(r.ans), LINE + 2, { n: 12, size: 0.7 }); fx.boom(st, 'star', AX(r.ans), LINE - 12, { n: 18 }); fx.fly(st, X.pick(), [AX(r.ans), LINE - 6], [AX(r.ans), LINE - 14], { size: 10, high: 14, ms: 700 }); X.say('Right in the log! ' + sum(r) + ' = ' + r.ans + '.'); X.draw(); });
          if (X.index === X.total - 1) X.sk.after(1900, function () { fx.finale(X, ['#ffd23f', '#ff8a5c', '#8fd8f8']); });
        }
      };
    }
  };

  /* ============================================================ hop: a spring and a mushroom at ten. Take away within twenty */
  MODES.hop = {
    read: function (o, nm) {
      var up = !!o.up, v = o.back || o.up, t = o.trap; if (!Array.isArray(v) || !int(v[0], 11, 20) || !int(v[1], 1, 19)) fail('acorncatapult', nm + ' needs two numbers, the first from 11 to 20'); var r = { a: v[0], b: v[1], op: '−', ans: v[0] - v[1], up: up, show: !!o.show };
      if (up) { if (!int(r.ans, 1, 9) || r.b > 10 || !int(t, 1, 9) || t === r.ans) fail('acorncatapult', nm + ': `up` needs an answer from 1 to 9 and a `trap` that is another number of steps'); r.trap = t; r.lo = Math.max(0, r.b - 2); r.hi = Math.min(20, Math.max(r.a + 2, r.b + t)); return r; }
      if (r.b > 9 || r.ans < 1 || r.ans > 9 || !Array.isArray(t) || !int(t[0], 1, r.b) || !int(t[1], 0, 20) || t[1] === r.ans) fail('acorncatapult', nm + ': `back` goes from above ten to below ten, 9 steps at most, with a `trap` [first jump, log]'); r.trap = t; r.lo = Math.max(0, r.ans - 3); r.hi = r.a + 1; r.first = r.a - 10; return r;
    },
    data: function (G) { return { p: 0, x: G.r.up ? G.r.a : G.r.lo, set: 0 }; },
    say: function (G) { return G.r.up ? 'Press the spring just far enough to reach the log!' : 'Press the spring: first jump to the mushroom. Then park the log!'; },
    ask: function (G) { var r = G.r; return r.up ? sum(r) + '. How far is it from ' + r.b + ' up to ' + r.a + '?' : 'Zip is at ' + r.a + '. She goes back ' + r.b + '. Where does she land?'; },
    action: 'Let go!',
    win: function (G) { var r = G.r, k = r.a - 10; return r.up ? r.b + ' and ' + r.ans + ' make ' + r.a + '. So ' + sum(r) + ' = ' + r.ans + '.' : r.a + ' back ' + k + ' is 10. Back ' + (r.b - k) + ' more is ' + r.ans + '. ' + sum(r) + ' = ' + r.ans + '.'; },
    why: function (G) { var r = G.r; return r.up ? 'Think of adding: ' + r.b + ' and ' + r.ans + ' make ' + r.a + '.' : r.b + ' is ' + r.first + ' and ' + (r.b - r.first) + '. Back to 10 first, then ' + (r.b - r.first) + ' more: ' + r.ans + '.'; },
    how: function (G) { var r = G.r; return r.up ? ['Press the spring. One press is one step.', { at: r.ans, say: 'From ' + r.b + ' to ' + r.a + ' is ' + r.ans + ' steps.' }] : ['Press the spring. First we jump to the mushroom at 10.', { at: r.first, say: r.first + ' steps are used, ' + (r.b - r.first) + ' are left.' }, { at: r.first + 1, say: 'From 10 go ' + (r.b - r.first) + ' more. Park the log at ' + r.ans + '.' }]; },
    lesson: function (G) { var r = G.r, k = 10 - r.b; return r.up ? [r.a + ' and ' + r.b + ' are close. So go up from ' + r.b + '.', { at: Math.max(1, Math.min(r.ans, k)), say: r.b + ' and how many make ' + r.a + '?' }, { at: r.ans, say: r.b + ' and ' + r.ans + ' make ' + r.a + '. So ' + sum(r) + ' = ' + r.ans + '.' }] : ['Back ' + r.b + ' is a long way. Rest at 10 first.', { at: r.first, say: r.a + ' back to 10 is ' + r.first + '. ' + r.b + ' is ' + r.first + ' and ' + (r.b - r.first) + '.' }, { at: r.first + 1, say: 'Now ' + (r.b - r.first) + ' more from 10. That is ' + r.ans + '.' }]; },
    steps: function (G, slip) { var r = G.r, out = [], i, p = slip ? (r.up ? r.trap : r.trap[0]) : r.up ? r.ans : r.first, v = r.up ? 0 : (slip ? r.trap[1] : r.ans) - r.lo; for (i = 0; i < p; i++) out.push({ tap: 'press' }); if (v) out.push({ tap: v > 0 ? 'right' : 'left', times: Math.abs(v) }); return out; },
    check: function (r, d) { return r.up ? d.p === r.ans : d.x === r.ans && (d.p === r.first || d.p === r.b); }, trap: function (r, d) { return r.up ? d.p === r.trap : d.p === r.trap[0] && d.x === r.trap[1]; }, ready: function (r, d) { return d.p > 0 && (r.up || !!d.set); },
    scene: function (X, V) {
      var r = X.r, st = X.stage, d = X.d, dir = r.up ? 1 : -1, s0 = r.up ? r.b : r.a, W = 84 / (r.hi - r.lo), at = function (n) { return 8 + (n - r.lo) * W; }, HX = at(s0), TOP = 60, NOTCH = 2.500, max = r.up ? 9 : r.b, A = { go: 0, zip: null, turn: 0, pose: 'sit', mood: '', trails: [], sq: 0, spr: 0, bite: false, wob: 0, tok: 0 };
      var topY = function () { return TOP + (A.go ? A.spr : d.p * NOTCH); }, show = function () { return X.teach >= 2 || X.help || r.show; };
      var reset = function () { A.tok += 1; A.go = 0; A.zip = null; A.pose = 'sit'; A.turn = 0; A.mood = ''; A.trails = []; A.sq = 0; A.spr = 0; A.bite = false; A.wob = 0; };
      var squash = function (dv) { return function () { var v = d.p + dv; if (v < 0 || v > max || (r.up && s0 + v > r.hi)) { sound('no'); return; } reset(); A.pip = dv > 0; d.p = v; d.moved = true; sound(dv > 0 ? 'pop' : 'tick'); }; };
      var press = K.hot(X, 'press', HX, TOP - 5, 13, 13, 'Press the spring down one step', squash(1)), ease = K.hot(X, 'ease', HX, LINE + 3, 13, 10, 'Let the spring up one step', squash(-1)); press.el.style.transition = ease.el.style.transition = 'none';
      var SP = hold(X, { w: 17, h: 20, z: 14, tap: 'press', at: function () { return [HX, topY() - 6]; }, value: function () { return d.p; }, min: 0, max: function () { return max; }, want: function (x, y) { return Math.round((y + 6 - TOP) / NOTCH); }, inc: 'press', dec: 'ease' }), LG = null;
      if (!r.up) {
        var move = function (dv) { return function () { var v = d.x + dv; if (v < r.lo || v > r.hi) { sound('no'); return; } reset(); d.x = v; d.moved = true; d.set = 1; sound('tick'); }; };
        X.key('left', '◀', 13, 16, false, 'Slide the log one step back', move(-1), 5, 115, 12); X.key('right', '▶', 87, 16, false, 'Slide the log one step on', move(1), 5, 115, 12);
        LG = hold(X, { w: Math.min(17, W * 2.200), h: 15, at: function () { return [at(d.x), LINE - 1]; }, value: function () { return d.x; }, min: r.lo, max: function () { return r.hi; }, want: function (x) { return Math.round((x - 8) / W) + r.lo; }, inc: 'right', dec: 'left' });
      }
      var hi = function (n) { return 9 + n * 2.100; }, feet = function () { return LINE - 14.300; };
      // one jump: from (x0, y0) over n steps, then what comes next
      var jump = function (x0, y0, n1, y1, n, c, then) { var tok = A.tok, x1 = at(n1), t = { x0: x0, y0: y0, x1: x1, y1: y1, h: hi(n), q: 0, c: c }; A.trails.push(t); A.pose = 'fly'; run(X, 420 + n * 55, function (q) { if (tok !== A.tok) return; A.zip = arc(x0, y0, x1, y1, t.h, q); A.turn = -44 + 104 * q; t.q = q; X.draw(); }, function () { if (tok === A.tok) then(); }); };
      var launch = function (land) {
        reset(); var tok = A.tok, p = d.p, n1 = s0 + dir * p, way = r.up || p === r.b || n1 !== 10; A.go = 1; A.spr = p * NOTCH;
        run(X, 170, function (q) { if (tok !== A.tok) return; A.spr = p * NOTCH * (1 - q) - 4 * Math.sin(q * Math.PI); X.draw(); }, function () {
          if (tok !== A.tok) return; sound('pop'); fx.boom(st, 'ring', HX, TOP, { size: 0.8 }); A.spr = 0;
          if (way) jump(HX, TOP - 0.5, n1, LINE - 3, p, '#ffb347', function () { land(n1, false); });
          else jump(HX, TOP - 0.5, 10, feet(), p, '#ffb347', function () { sound('toot'); fx.boom(st, 'star', at(10), LINE - 14, { n: 12, size: 0.8 }); fx.note(st, at(10), LINE - 26, 'Boing!', '#ffe27a'); run(X, 260, function (q) { if (tok !== A.tok) return; A.sq = Math.sin(q * Math.PI); A.zip = [at(10), feet() + A.sq * 4.500]; A.turn = 0; X.draw(); }, function () { if (tok === A.tok) jump(at(10), feet(), r.ans, LINE - 3, r.b - p, '#7fd6ff', function () { land(r.ans, true); }); }); });
        });
      };
      return {
        draw: function () {
          var s = '', i, k, n1 = s0 + dir * d.p, left = r.b - d.p, far = Math.abs(HX - at(10)) , y = topY(), side = r.up ? -1 : 1;
          s += judges(X.index + (X.won() ? 1 : 0), A.mood, r.up ? 48 : 14, r.up ? 92 : 66, X.index === X.total - 1 ? X.pick() : '') + creek(r.lo, r.hi, at, X.won() ? (r.up ? r.a : r.ans) : null);
          // the steps she has: used ones orange, the rest blue
          if (r.up) { var real = A.mood === 'wet' ? s0 + d.p : r.a; s += P.plank(50, 33, 52, 10.500, '') + K.txt(36, 35.800, r.b + ' +', 7.400, '#4a2408') + D.rect(44, 28.600, 12, 8.800, '#fffdf4', 1.600, 'stroke="#7a4a2a" stroke-width=".6"') + K.txt(50, 35.700, d.p || '?', 7.400, '#d9480f') + K.txt(65, 35.800, '= ' + real, 7.400, real === r.a ? '#4a2408' : '#c2255c'); }
          else { var w = r.b * 6.200 + 6; s += D.rect(50 - w / 2, 27.600, w, 10, '#7a4a2a', 2) + D.rect(50 - w / 2, 27, w, 9.800, '#fff0cc', 2, 'stroke="#c98a52" stroke-width=".9"'); for (i = 0; i < r.b; i++) s += acorn(50 + (i - (r.b - 1) / 2) * 6.200, 31.700, 2.450, i < d.p ? '#ff8a1e' : '#4fa8ff', A.pip && i === d.p - 1 ? 'class="k-pop"' : ''); A.pip = false; if (d.p && d.p <= r.b) { var x9 = function (i) { return 50 + (i - (r.b - 1) / 2) * 6.200; }; s += D.path('M' + (x9(0) - 2) + ' 38.800v1.400H' + (x9(d.p - 1) + 2) + 'v-1.400', 'none', 'stroke="#e07a1a" stroke-width=".8"') + halo((x9(0) + x9(d.p - 1)) / 2, 46, d.p, 5.600, '#d9600a'); if (left && show()) s += D.path('M' + (x9(d.p) - 2) + ' 38.800v1.400H' + (x9(r.b - 1) + 2) + 'v-1.400', 'none', 'stroke="#2f86d8" stroke-width=".8"') + halo((x9(d.p) + x9(r.b - 1)) / 2, 46, left + ' left', 5, '#1f6fc0'); } }
          // the dotted path, only as help
          if (show() && d.p && !A.go && !X.won()) s += '<g opacity=".95">' + trail(HX, TOP, at(n1), n1 === 10 && !r.up ? feet() : LINE - 4, hi(d.p), '#ff9d2e') + '</g>';
          A.trails.forEach(function (t) { s += trail(t.x0, t.y0, t.x1, t.y1, t.h, t.c, t.q); });
          if (r.lo < 10 && r.hi > 10 && (!r.up || (r.a > 10 && r.b < 9))) s += shroom(at(10), LINE + 2.500, r.up ? 0 : A.sq, 'ten');
          if (r.up && r.a === 10) s += '';
          s += log(at(d.x), LINE - 1, A.bite ? '' : X.pick(), A.wob, 'class="' + (A.wob ? 'k-shake' : 'k-bob') + '"');
          if (!r.up && (X.teach >= 1 || X.help) && !X.won()) s += '<g class="k-glow">' + D.path('M' + (at(d.x) - 8.500) + ' ' + (LINE - 1) + 'l-2.400 -2v4zM' + (at(d.x) + 8.500) + ' ' + (LINE - 1) + 'l2.400 -2v4z', '#ffffff') + '</g>';
          // the spring on its stump, with a ruler that counts the presses
          s += P.crate(HX, LINE + 7, 12, 6, '#c98a52') + spring(HX, LINE + 1, LINE + 1 - y, 7, 6) + D.rect(HX - 6, y - 1, 12, 2.400, '#e4572e', 1.200, 'stroke="#8f1f28" stroke-width=".5"');
          var rx = HX + side * 9.200; for (i = 0; i <= max; i++) s += D.line(rx - 1.200, TOP + i * NOTCH, rx + 1.200, TOP + i * NOTCH, i <= d.p && d.p ? '#d9480f' : '#8a6a4a', i % 5 ? 0.45 : 0.8); s += D.line(rx, TOP, rx, TOP + max * NOTCH, '#8a6a4a', 0.4);
          if (d.p) s += D.circ(rx, TOP + d.p * NOTCH, 3.400, '#ff9d2e', 'stroke="#fff" stroke-width=".7"') + K.txt(rx, TOP + d.p * NOTCH + 1.700, d.p, 4.600, '#fff');
          if (!A.zip) s += zip(HX, y - 1, 0.88, { pose: X.won() ? 'yay' : 'sit', left: !r.up }); if (!d.p && X.started()) s += '<g class="k-bob">' + D.arrow(HX - side * 9, TOP - 14, HX - side * 9, TOP - 5, '#e4572e', 1.500) + '</g>';
          if (A.zip) s += zip(A.zip[0], A.zip[1] + (A.pose === 'wet' ? 6.500 : A.pose === 'fly' ? 3 : 0), 0.88, { pose: A.pose, left: !r.up, turn: A.pose === 'fly' ? A.turn : 0 }) + (A.pose === 'wet' ? D.path('M' + (A.zip[0] - 8) + ' ' + (LINE + 3) + 'q4 -2.600 8 0t8 0v5h-16z', season === 'snow' ? '#4f9fd0' : '#3f9fc4') : '');
          s += banks(0); var ans = r.up ? d.p : d.x, set = r.up ? d.p : d.set; s += P.plank(50, 115, 54, 11, '', 6) + K.txt(45, 117.600, sum(r) + ' =', 7, '#4a2408') + D.rect(61.500, 110.500, 12.500, 9, '#fffdf4', 1.600, 'stroke="#7a4a2a" stroke-width=".6"') + K.txt(67.700, 117.700, set || X.won() ? ans : '?', 7.600, '#d9480f');
          press.moveTo(HX, y - 7, { jump: true }); SP.place(); if (LG) LG.place(); V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var w = r.up ? r.ans : r.first; if (d.p !== w && !(!r.up && d.p === r.b)) return d.p < w ? [HX + 3, topY() + 1] : [HX + 3, LINE + 9]; if (!r.up && (d.x !== r.ans || !d.set)) return d.x < r.ans ? [90, 121] : [16, 121]; return null; },
        miss: function () {
          X.say('Wheee!'); launch(function (n, two) {
            var tok = A.tok; if (r.up || n !== d.x) { sound('no'); A.zip = [at(n), LINE - 1]; A.pose = 'wet'; A.mood = 'wet'; fx.boom(st, 'splash', at(n), LINE, { n: 34, size: 1.200 }); }
            else { A.zip = [at(n), LINE - 6.500]; A.pose = 'yay'; }
            X.say(r.up ? (d.p < r.ans ? 'Splash! ' + d.p + ' is not far enough. She is at ' + n + '.' : 'Splash! ' + d.p + ' is too far. She flew over it.') : !two && n === d.x && d.p < r.b ? 'That was only ' + d.p + ' steps. She has ' + (r.b - d.p) + ' left!' : two ? 'Boing! ' + (r.b - d.p) + ' more from 10. The log is not there!' : n === r.ans ? 'She landed. The log is not there!' : n > 10 ? 'Splash! She is at ' + n + '. Can you reach the mushroom at 10?' : 'Splash! She flew right over the mushroom.'); X.draw();
            X.sk.after(2300, function () { if (tok !== A.tok || X.won()) return; reset(); X.say(X.askFor()); X.draw(); });
          });
        },
        win: function () {
          launch(function (n) { sound('chop'); A.zip = [at(n), LINE - 6.500]; A.pose = 'yay'; A.wob = 0.1; A.bite = true; A.mood = 'yay'; fx.boom(st, 'splash', at(n), LINE + 2, { n: 12, size: 0.7 }); fx.boom(st, 'star', at(n), LINE - 12, { n: 18 }); fx.fly(st, X.pick(), [at(n), LINE - 6], [at(n), LINE - 14], { size: 10, high: 14, ms: 700 }); X.say('Right in the log! ' + sum(r) + ' = ' + r.ans + '.'); X.draw(); });
          if (X.index === X.total - 1) X.sk.after(2600, function () { fx.finale(X, ['#ffd23f', '#ff8a5c', '#8fd8f8']); });
        }
      };
    }
  };

  S.shell.add('acorncatapult', function (spec) {
    season = spec.season === 'snow' ? 'snow' : 'fall';
    var kindOf = function (o) { return o.add || o.take ? 'load' : o.back || o.up ? 'hop' : ''; }, cfg = {
      picks: ['🥧', '🍎', '🧀', '🍓', '🧁', '🍯'], pickKey: 'snacks', pickLabel: 'This snack goes in the log', lines: ['What is in the log for Zip?', 'Boing! Tap Zip 3 times.'], intro: 'Pick a snack for the log. Then try the spring!',
      host: '🐿️', hostLabel: 'Zip the squirrel', emoji: '🌰', done: 'Snack time for everybody!', last: 'Last flight! You can do it.', askSize: 4.600, cheerAt: [50, 52], finale: 4200,
      read: function (o, nm) { var k = kindOf(o); if (!k) fail('acorncatapult', nm + ' needs one of `add`, `take`, `back`, `up`'); var r = MODES[k].read(o, nm); r.kind = k === 'hop' ? (r.up ? 'up' : 'back') : r.op === '+' ? 'add' : r.ans ? 'take' : 'zero'; r.mode = k; return r; },
      action: function (G) { return MODES[G.r.mode].action; }, check: function (r, d) { return MODES[r.mode].check(r, d); }, trap: function (r, d) { return MODES[r.mode].trap(r, d); }, ready: function (r, d) { return MODES[r.mode].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 26, 100, 98, 3, true), st = X.stage, h, up = 0, draw;
        // the warm-up: three jumps on a spring, higher every time
        var toy = function () { return creek(0, 0, function () { return -20; }) + banks(0) + P.crate(50, LINE + 6, 22, 9, '#c98a52') + spring(50, LINE - 3, 18, 13, 5) + D.rect(39, LINE - 22.500, 22, 3, '#e4572e', 1.500, 'stroke="#8f1f28" stroke-width=".6"') + '<g class="' + (up ? '' : 'k-bob') + '">' + zip(50, LINE - 22 - up, 1.700, { pose: up > 1 ? 'yay' : 'sit' }) + '</g>'; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 54, x: 50, y: 62, label: 'Zip on a spring', hand: [60, 66], onTap: function (k) { sound('pop'); X.say(['Boing!', 'Boing, boing!', 'Woohooo!'][k - 1]); run(X, 420 + k * 120, function (q) { up = Math.sin(q * Math.PI) * (6 + k * 6); if (X.step() < 2) X.draw(); }); fx.boom(st, 'star', 50, 66, { n: 6 + k * 6 }); } });
        if (season === 'snow') fx.weather(st, 'snow', { rate: 0.7, z: 2 }); else fx.weather(st, 'leaves', { rate: 0.3, z: 2 });
        h = MODES[X.r.mode].scene(X, V); draw = h.draw; h.draw = function () { if (!X.started()) { V.set(toy()); return; } draw(); }; return h;
      }
    };
    ['data', 'say', 'ask', 'win', 'why', 'steps', 'lesson', 'how'].forEach(function (k) { cfg[k] = function (G, slip) { return MODES[G.r.mode][k](G, slip); }; });
    return K.build('acorncatapult', spec, cfg);
  });
})();
