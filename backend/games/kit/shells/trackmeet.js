/* Sidekick game shell: trackmeet. Track Meet, a sunny stadium where the data are runners (grade 6). It sits on core.js, look.js, pieces.js.
   The number line is painted on the track. The round key `kind` picks what the hands do:
     kind: "dots"   Send the runners one by one to their mark. Marks are evenly spaced, and a number nobody ran keeps its mark.
                    { vals: [2, 3, 3, 4, 4, 4, 6], step: 1 }      the trap is built in: the marks close up over the numbers nobody has
     kind: "bins"   Slide the hurdles so that every bin is equally wide, then let the runners drop in.
                    { lo: 0, hi: 30, walls: [10, 20], start: [5, 25], trap: [10, 25], vals: [...], snap: 5 }
     kind: "bars"   The bins are set. Raise every bar to the number of runners in it. { lo: 10, w: 10, n: 4, vals: [...], trap: [2, 3, 1, 1] }
     kind: "box"    The runners stand in order. Plant the flags: median, Q1, Q3 (flags: 5 adds min and max) and a box plot draws itself.
                    { vals: [2, 4, 5, 7, 8, 10, 12] }             the trap is built in: the box goes from min to max
     kind: "crew"   Film the race: aim the spotlight at the center, stretch the frame over the spread, pick the shape. One after the other: the next thing comes when the last one is placed.
                    { name: "Test scores", vals: [...], lo: 66, hi: 100, tick: 5, near: 2, parts: ["center"] }          only the spotlight. Start with this one.
                    { ..., parts: ["center", "spread"] }                                                                then the frame too
                    { ..., shape: "tail right", shapes: ["one hill", "tail right", "flat"] }                            all three. The right shape is never the first one
                    The trap is built in: the spotlight sits on the highest value.
     kind: "tags"   Drag a pace car to every cluster, a tumbleweed to every empty stretch and the helicopter to an outlier.
                    { vals: [...], lo: 66, hi: 100, tick: 5, segs: [["car", 70, 80], ["weed", 82, 96], ["heli", 98, 98]], props: ["car", "weed", "heli"], trap: { car0: 75, weed0: 90 } }
   Round keys: the ones above; name (what the numbers are); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), badges (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice;
  var RED = '#d62246', BLUE = '#1d5bd6', TRACK = '#c4513a', DEEP = '#8c2f1e', WHITE = '#ffffff', NIGHT = '#16243f', KIT = ['#e63950', '#1d5bd6', '#f2a51f', '#138a72', '#8a4fc7', '#ef6f2e', '#2f9fd8', '#c2387a', '#5b7a1f', '#3b4a63'], SKIN = ['#8d5a3b', '#f0c3a0', '#c68a5e', '#5e3a26', '#e2ab82'];

  var T = K.look('trackmeet', { sound: 'chip|-5', fx: 'whoosh', host: '🏁', sleek: { bg: ['#dff3ff', '#ffd9b0'], acc: RED, acc2: BLUE, light: true, pattern: 'none', crew: { style: 'cap', gear: 'none', skin: '#c68a5e', hair: '#26202e', top: BLUE } }, art: function (p) {
    // morning light over a stadium: stands full of seats, two floodlights, flags, mown grass, a red track
    var s = '', y = p.top, H = p.T, i, j, sky = P.grad(['#9fd8ff', '#dff3ff', '#fff0d2']), st = P.grad(['#5f7fb5', '#3e5a8e']), gr = P.grad(['#7ccf62', '#4fa648']), tr = P.grad(['#d1604a', '#b8452f']);
    s += sky.def + st.def + gr.def + tr.def + '<rect width="100" height="' + H + '" fill="' + sky.url + '"/>' + P.sun(86, y - 6, 4, '#ffd23f') + P.cloud(20, y - 9, 0.9) + P.cloud(62, y - 12, 0.6);
    s += D.path('M0 ' + (y + 6) + 'Q50 ' + (y - 6) + ' 100 ' + (y + 6) + 'V' + (y + 40) + 'H0Z', st.url) + D.path('M0 ' + (y + 6) + 'Q50 ' + (y - 6) + ' 100 ' + (y + 6) + 'v1.6Q50 ' + (y - 4.4) + ' 0 ' + (y + 7.6) + 'Z', '#ffffff');
    for (j = 0; j < 9; j++) for (i = 0; i < 34; i++) { var x = 1.5 + i * 3, k = (x - 50) / 50, yy = y + 4.6 + k * k * 6 + j * 3.4; s += D.rect(x - 1, yy, 2, 1.7, ['#7f9ccf', '#6d8bc0', '#8fabd9'][(i * 7 + j * 3) % 3], 0.5); }
    [[7, 1], [93, -1]].forEach(function (q) { s += D.rect(q[0] - 0.6, y - 9, 1.2, 40, '#55657f') + D.rect(q[0] - 4.6, y - 14, 9.2, 5.6, '#3b4a63', 0.8); for (i = 0; i < 6; i++) s += D.circ(q[0] - 3 + (i % 3) * 3, y - 12.6 + Math.floor(i / 3) * 2.8, 1, '#fff6cf'); });
    [[28, '#e63950'], [41, '#f2a51f'], [54, '#138a72'], [67, '#8a4fc7']].forEach(function (q) { s += P.flag(q[0], y + 1.2 + Math.pow((q[0] - 50) / 50, 2) * 6, 0.6, q[1]); });
    s += D.rect(0, y + 36, 100, H, gr.url); for (i = 0; i < 7; i++) if (i % 2) s += D.rect(i * 14.3, y + 36, 14.3, H, 'rgba(255,255,255,.1)');
    s += D.rect(0, y + 34.6, 100, 2, '#ffffff') + D.rect(0, y + 36.4, 100, 0.6, 'rgba(0,0,0,.18)') + D.rect(0, y + 79, 100, H, tr.url); [79, 97.6, 114].forEach(function (a) { s += D.rect(0, y + a, 100, 0.7, 'rgba(255,255,255,.85)'); });
    return s;
  } });

  function tween(X, ms, step, end) { if (fx.calm) { step(1); if (end) end(); return; } var w = X.wave, t0 = Date.now(); (function go() { if (X.wave !== w) return; var k = Math.min(1, (Date.now() - t0) / ms); step(k); if (k < 1) X.sk.after(30, go); else if (end) end(); })(); }
  var tx = function (x, y, t, s, c, a) { return K.txt(x, y, t, s, c || NIGHT, a); }, onTrack = function (x, y, t, s, a) { return D.text(x, y, t, s, WHITE, a, DEEP); }, fitS = function (t, w, most) { return Math.min(most, w / Math.max(1, String(t).length) / 0.57); };
  // a runner from the side. ph: where the legs are. A runner facing us, with a number on the chest
  function run(x, y, s, i, ph) { var c = KIT[i % KIT.length], k = SKIN[(i * 3) % 5], leg = function (o) { var a = Math.sin(ph + o) * 0.95, kx = Math.sin(a) * 4.4, ky = -8 + Math.cos(a) * 4.4, b = a - 0.35 - 0.95 * Math.max(0, Math.cos(ph + o)), fx1 = kx + Math.sin(b) * 4.2, fy = ky + Math.cos(b) * 4.2; return '<path d="M0 -8L' + nice(kx) + ' ' + nice(ky) + 'L' + nice(fx1) + ' ' + nice(fy) + '" fill="none" stroke="' + k + '" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/><path d="M' + nice(fx1 - 0.4) + ' ' + nice(fy) + 'l2.200 .2" stroke="#ffffff" stroke-width="1.500" stroke-linecap="round"/>'; }, arm = function (o) { var a = Math.sin(ph + o) * 0.9; return '<path d="M1 -13.400L' + nice(1 + Math.sin(a) * 3) + ' ' + nice(-13.4 + Math.cos(a) * 3) + 'l' + nice(2 * Math.cos(a * 0.6)) + ' ' + nice(-1 + Math.sin(a)) + '" fill="none" stroke="' + k + '" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/>'; }; return P.at(x, y, s, D.oval(0, 0.6, 5, 0.8, 'rgba(60,15,8,.3)') + leg(Math.PI) + arm(0) + '<path d="M-1.700 -7.600L-.4 -14.400q1.600 -1 3 0L2 -7.600z" fill="' + c + '"/><path d="M-1.900 -8.400h4l.5 2.400h-5z" fill="' + P.dark(c, 0.35) + '"/>' + leg(0) + arm(Math.PI) + D.circ(1.9, -17, 2.3, k) + '<path d="M-.5 -17.600q.2 -2.600 2.600 -2.500 2.300 .1 2.300 2z" fill="#26202e"/>' + D.rect(-0.5, -18, 4.7, 0.9, WHITE, 0.4)); }
  function stand(x, y, s, i, num, up) { var c = KIT[i % KIT.length], k = SKIN[(i * 3) % 5]; return P.at(x, y, s, D.oval(0, 0.4, 4.4, 0.8, 'rgba(20,50,20,.3)') + '<path d="M-1.400 -5v4.600M1.400 -5v4.600" stroke="' + k + '" stroke-width="1.500" stroke-linecap="round"/><path d="M-2.300 -.3h1.600M.7 -.3h1.600" stroke="#fff" stroke-width="1.200" stroke-linecap="round"/><path d="M' + (up ? '-3 -10.500l-1.800 -4M3 -10.500l1.800 -4' : '-3 -10.500l-1 4M3 -10.500l1 4') + '" stroke="' + k + '" stroke-width="1.300" stroke-linecap="round"/><path d="M-3.300 -11.400q3.300 -1.200 6.600 0l-.6 6.800h-5.400z" fill="' + c + '"/>' + D.circ(0, -13.8, 2.3, k) + '<path d="M-2.300 -14.200a2.300 2.300 0 0 1 4.600 0z" fill="#26202e"/>' + (num == null ? '' : D.rect(-2.9, -10.6, 5.8, 4.2, WHITE, 0.6) + tx(0, -7.2, num, String(num).length > 2 ? 2.4 : 3.2))); }
  var dot = function (x, y, r, c, t) { return D.circ(x, y + r * 0.12, r, P.dark(c, 0.35)) + D.circ(x, y, r, c) + D.circ(x - r * 0.32, y - r * 0.36, r * 0.24, WHITE, 'opacity=".75"') + (t == null ? '' : tx(x, y + r * 0.46, t, Math.min(r * 1.4, r * 2.7 / String(t).length), WHITE)); };
  var bib = function (x, y, w, t, c, on) { return D.rect(x - w / 2, y - 3.6, w, 7.2, on ? '#ffffff' : 'rgba(255,255,255,.35)', 1.2, 'stroke="' + c + '" stroke-width=".7"') + tx(x, y + 1.7, t, fitS(t, w - 1.6, 4.4), on ? NIGHT : 'rgba(22,36,63,.45)'); };
  var plate = function (x, y, w, h, c) { return D.rect(x, y + 0.7, w, h, 'rgba(22,36,63,.25)', 1.6) + D.rect(x, y, w, h, c || 'rgba(255,255,255,.94)', 1.6); };
  var med = function (v) { var s = v.slice().sort(function (a, b) { return a - b; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }, sorted = function (v) { return v.slice().sort(function (a, b) { return a - b; }); };
  // a number line painted on the track, with the runners as dots stacked on it. mark(value) -> color
  function field(r, o) { var x = o.x, y = o.y, i, s = D.rect(x(r.lo) - 2, y, x(r.hi) - x(r.lo) + 4, 0.9, WHITE, 0.4), h = {}, R = o.r; for (i = Math.ceil(r.lo / r.tick) * r.tick; i <= r.hi; i += r.tick) s += D.rect(x(i) - 0.3, y - 1.2, 0.6, 3.2, WHITE) + onTrack(x(i), y + 6.4, i, 3.8); sorted(r.v).forEach(function (v, j) { h[v] = (h[v] || 0) + 1; var hop = o.hop && !fx.calm ? ' class="k-bob" style="animation-duration:.5s;animation-delay:-' + (j * 0.13).toFixed(2) + 's"' : ''; s += '<g' + hop + '>' + dot(x(v), y - R * 0.9 - (h[v] - 1) * R * 2 - 0.4, R, o.mark ? o.mark(v) : KIT[j % KIT.length]) + '</g>'; }); return s; }

  var KIND = {};
  /* ================================================================ dots */
  KIND.dots = {
    read: function (o, nm) { var v = o.vals, st = o.step || 1; if (!Array.isArray(v) || v.length < 4 || v.length > 12) fail('trackmeet', nm + ' (dots) needs vals, 4 to 12 numbers'); var a = Math.min.apply(null, v), b = Math.max.apply(null, v), n = Math.round((b - a) / st) + 1, uniq = sorted(v).filter(function (q, i, L) { return !i || q !== L[i - 1]; }), ans = v.map(function (q) { return Math.round((q - a) / st); }), trap = v.map(function (q) { return uniq.indexOf(q); }); if (n > 8) fail('trackmeet', nm + ': at most 8 marks, got ' + n); if (ans.join() === trap.join()) fail('trackmeet', nm + ': leave a number in the middle that nobody has'); return { kind: 'dots', v: v, a: a, st: st, n: Math.min(8, n + 1), ans: ans, trap: trap, top: b, name: o.name || '' }; },
    data: function () { return { at: [] }; },
    say: function () { return 'Slide the runner to the right mark and let go. The marks are evenly spaced.'; },
    ask: function () { return 'Make a dot plot. Send every runner to the mark for that number.'; },
    action: 'Take the photo',
    how: function () { return ['The next runner waits on the left and wears a number.', 'Bring each one to the mark for that number.']; },
    lesson: function (r) { var s = sorted(r.v), m = 0, i; for (i = 0; i < r.n && !m; i++) if (s.indexOf(r.a + i * r.st) < 0) m = r.a + i * r.st; return ['The marks go up by ' + r.st + ': ' + r.a + ', ' + (r.a + r.st) + ', ' + (r.a + 2 * r.st) + ', ' + (r.a + 3 * r.st) + '. Every number has a mark.', 'Nobody wears ' + m + '. Its mark stays, but it stays empty.', 'So each runner stands on the mark for their own number.']; },
    win: function (r) { return 'Every number keeps its place on the line, even one that nobody has.'; },
    why: function (r) { return 'A number line never skips. Leave an empty mark for a number nobody has.'; },
    steps: function (r, slip) { return (slip ? r.trap : r.ans).map(function (c) { return { tap: 'm' + c }; }); },
    check: function (r, d) { return d.at.join() === r.ans.join(); }, trap: function (r, d) { return d.at.join() === r.trap.join(); }, ready: function (r, d) { return d.at.length === r.v.length; },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, dx = 84 / r.n, cx = function (i) { return 8 + (i + 0.5) * dx; }, R = Math.min(3.3, dx * 0.34), hover = -1, shown = false, ph = 0, num = function (i) { return r.a + i * r.st; };
      for (var i = 0; i < r.n; i++) (function (c) { K.hot(X, 'm' + c, cx(c), 74, dx, 34, 'Mark ' + (c + 1), function () { if (d.at.length >= r.v.length) { sound('no'); X.say('Everybody is out. Take the photo!'); return; } d.at.push(c); d.moved = true; shown = false; hover = -1; sound('pop'); fx.boom(st, 'dust', cx(c), 82, { n: 6 }); }); })(i);
      var el = K.touch(st, { x: 3, y: 42, w: 94, h: 52, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x) { hover = -1; return 'm' + Math.max(0, Math.min(r.n - 1, Math.floor((x - 8) / dx))); } });
      if (el) ['pointerdown', 'pointermove'].forEach(function (ev) { el.addEventListener(ev, function (e) { if (ev === 'pointermove' && !e.buttons) return; var b = st.el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100, c = Math.max(0, Math.min(r.n - 1, Math.floor((x - 8) / dx))); if (c !== hover && d.at.length < r.v.length) { hover = c; ph += 1.3; sound('tick'); X.draw(); } }); });
      X.key('undo', '↩ Call one back', 30, 46, false, 'Call the last runner back', function () { if (!d.at.length) { sound('no'); return; } d.at.pop(); shown = false; sound('tick'); }, 4.2, 107); X.key('clear', 'Start over', 77, 34, false, 'Everybody back to the start', function () { d.at.length = 0; shown = false; sound('tick'); }, 4.2, 107);
      return {
        draw: function () {
          var s = '', i, n = r.v.length, w = Math.min(10.5, 88 / n), h = {}, won = X.won(), all = X.teach >= 2 || X.help || shown || won, next = d.at.length;
          s += plate(4, 38.4, 92, 9.6); r.v.forEach(function (v, j) { s += bib(50 + (j - (n - 1) / 2) * w, 43.2, w - 1, v, KIT[j % KIT.length], j >= next || won); }); if (next < n) s += D.poly([[50 + (next - (n - 1) / 2) * w - 1.6, 50.8], [50 + (next - (n - 1) / 2) * w + 1.6, 50.8], [50 + (next - (n - 1) / 2) * w, 48.6]], RED);
          s += D.rect(6, 84, 88, 0.9, WHITE, 0.4); for (i = 0; i < r.n; i++) { if (i === hover) s += D.rect(cx(i) - dx / 2 + 0.4, 52, dx - 0.8, 32, 'rgba(255,255,255,.35)', 1.4); s += D.rect(cx(i) - 0.35, 82.4, 0.7, 4, WHITE); if (i === 0 || all) s += onTrack(cx(i), 92.6, num(i), 4.6); else s += D.circ(cx(i), 91, 0.7, 'rgba(255,255,255,.8)'); }
          d.at.forEach(function (c, j) { h[c] = (h[c] || 0) + 1; var bad = shown && !won && r.ans[j] !== c; s += '<g' + (j === next - 1 && !won ? ' class="k-pop"' : bad ? ' class="k-shake"' : '') + '>' + dot(cx(c), 82 - R - (h[c] - 1) * R * 2.04, R, KIT[j % KIT.length], r.v[j]) + '</g>'; });
          if (next < n && X.started()) s += run(hover >= 0 ? cx(hover) : 7.4, 83.4, hover >= 0 ? 0.85 : 0.8, next, hover >= 0 ? ph : 0.6) + bib(hover >= 0 ? cx(hover) + 1 : 8.6, hover >= 0 ? 62 : 63.4, 8, r.v[next], KIT[next % KIT.length], true);
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || shown) return null; for (var i = 0; i < d.at.length; i++) if (d.at[i] !== r.ans[i]) return [32, 112]; return d.at.length < r.v.length ? [cx(r.ans[d.at.length]), 86] : null; },
        miss: function () { shown = true; var i, j = -1; for (i = 0; i < r.v.length; i++) if (d.at[i] !== r.ans[i]) { j = i; break; } fx.shake(st, 0.8); X.say(j < 0 ? 'Count again.' : 'That mark is ' + num(d.at[j]) + ', but the runner wears ' + r.v[j] + '.'); X.later(6000, function () { shown = false; X.say(X.askFor()); }); },
        win: function () { fx.flash(st, 'rgba(255,255,255,.9)'); fx.punch(st, 50, 74, 1.08); fx.boom(st, 'confetti', 50, 80, { n: 46, colors: KIT }); X.say(X.index === X.total - 1 ? 'That photo goes on the wall.' : 'Click! A perfect dot plot.'); }
      };
    }
  };

  /* ================================================================ bins */
  KIND.bins = {
    read: function (o, nm) { var w = o.walls, sn = o.snap || 5, B = [o.lo].concat(w || []).concat([o.hi]), g = B[1] - B[0]; if (!Array.isArray(w) || w.length < 2 || w.length > 3 || !Array.isArray(o.start) || !Array.isArray(o.trap) || !Array.isArray(o.vals) || B.some(function (b, i) { return i && b - B[i - 1] !== g; })) fail('trackmeet', nm + ' (bins) needs lo, hi, 2 or 3 equally spaced walls, start, trap and vals'); return { kind: 'bins', lo: o.lo, hi: o.hi, w: w, from: o.start, trap: o.trap, v: o.vals, sn: sn, tick: o.tick || 10, name: o.name || '' }; },
    data: function (r) { return { w: r.from.slice() }; },
    say: function () { return 'Drag the hurdles. Every bin must be equally wide. Then open the gate.'; },
    ask: function () { return 'Slide the hurdles until all the bins are the same width.'; },
    action: 'Open the gate',
    how: function () { return ['The hurdles cut the number line into bins.', 'Move them until every bin is equally wide.']; },
    lesson: function (r) { var n = r.w.length + 1, t = r.hi - r.lo; return ['From ' + r.lo + ' to ' + r.hi + ' is ' + t + ' long. Share it by ' + n + ' bins.', t + ' ÷ ' + n + ' = ' + t / n + ', so every bin is ' + t / n + ' wide.', 'The hurdles go at ' + r.w.slice(0, -1).join(', ') + ' and ' + r.w[r.w.length - 1] + '.']; },
    win: function (r) { return 'Every bin is ' + (r.w[0] - r.lo) + ' wide, and the bars touch. That is a histogram.'; },
    why: function () { return 'A wide bin catches more runners just because it is wide. Equal bins are fair.'; },
    steps: function (r, slip) { var w = slip ? r.trap : r.w, o = [], order = w.map(function (q, i) { return i; }); if (w[0] > r.from[0]) order.reverse(); order.forEach(function (i) { var n = Math.round((w[i] - r.from[i]) / r.sn); if (n) o.push({ tap: 'ABC'[i] + (n > 0 ? 'r' : 'l'), times: Math.abs(n) }); }); return o; },
    check: function (r, d) { return d.w.join() === r.w.join(); }, trap: function (r, d) { return d.w.join() === r.trap.join(); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, n = r.w.length, q = null, hold = 0, x = function (v) { return 8 + 84 * (v - r.lo) / (r.hi - r.lo); }, kw = 94 / (n * 2);
      var set = function (i, v) { var a = i ? d.w[i - 1] : r.lo, b = i < n - 1 ? d.w[i + 1] : r.hi; if (v <= a || v >= b) return false; d.w[i] = v; d.moved = true; hold = i; q = null; return true; };
      for (var i = 0; i < n; i++) (function (i) { [-1, 1].forEach(function (s, j) { X.key('ABC'[i] + (j ? 'r' : 'l'), j ? 'ABC'[i] + ' ▶' : '◀ ' + 'ABC'[i], 3 + (i * 2 + j + 0.5) * kw, kw - 1, false, 'Hurdle ' + 'ABC'[i] + (j ? ' right' : ' left'), function () { sound(set(i, d.w[i] + s * r.sn) ? 'pop' : 'no'); }, 4.2, 107); }); })(i);
      K.touch(st, { x: 3, y: 54, w: 94, h: 40, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && !X.busy; }, start: function (p) { var b = 1e9; d.w.forEach(function (w, i) { var z = Math.abs(x(w) - p[0]); if (z < b) { b = z; hold = i; } }); }, at: function () { return q != null ? null : [x(d.w[hold]), 74]; }, value: function () { return d.w[hold]; }, want: function (px) { return Math.round((r.lo + (px - 8) / 84 * (r.hi - r.lo)) / r.sn) * r.sn; }, set: function (v) { if (set(hold, v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
      var open = function (end) { q = 0; tween(X, 1300, function (k) { q = k; X.draw(); }, end); };
      return {
        draw: function () {
          var s = '', i, B = [r.lo].concat(d.w).concat([r.hi]), show = X.teach >= 2 || X.help || X.won() || q != null, h = {}, cnt = {}, most = 1, unit, g = B[1] - B[0], eq = B.every(function (b, i) { return !i || b - B[i - 1] === g; });
          // the runners wait on the gate, right above their times
          s += plate(4, 38, 92, 18.4, 'rgba(255,255,255,.55)'); for (i = r.lo; i <= r.hi; i += r.tick) s += D.rect(x(i) - 0.25, 50, 0.5, 2, NIGHT) + tx(x(i), 55.6, i, 3.5); s += D.rect(7, 49.4, 86, 1.1, q == null ? RED : 'rgba(214,34,70,.25)', 0.5);
          r.v.forEach(function (v) { for (var b = 0; b < B.length - 1; b++) if (v >= B[b] && v < B[b + 1]) { cnt[b] = (cnt[b] || 0) + 1; most = Math.max(most, cnt[b]); } }); unit = Math.min(5.6, 27 / most);
          for (i = 0; i < B.length - 1; i++) { var wd = B[i + 1] - B[i], X0 = x(B[i]), X1 = x(B[i + 1]); s += D.rect(X0, 57.6, X1 - X0, 32.8, eq && show ? 'rgba(94,224,160,.32)' : ['rgba(255,255,255,.3)', 'rgba(255,255,255,.18)'][i % 2]); if (q === 1) s += D.rect(X0 + 0.15, 90 - (cnt[i] || 0) * unit, X1 - X0 - 0.3, (cnt[i] || 0) * unit, KIT[i], 0.4, 'stroke="#ffffff" stroke-width=".5"') + (cnt[i] ? tx((X0 + X1) / 2, 88.8 - (cnt[i] - 1) * unit / 2, cnt[i], 4.6, WHITE) : ''); if (show) s += (X1 - X0 > 7 ? D.arrow((X0 + X1) / 2 - 2, 60.8, X0 + 1.4, 60.8, NIGHT, 0.4) + D.arrow((X0 + X1) / 2 + 2, 60.8, X1 - 1.4, 60.8, NIGHT, 0.4) : '') + tx((X0 + X1) / 2, 65.8, wd + ' wide', Math.min(3.6, (X1 - X0) / 4.4), eq ? '#0c6b45' : NIGHT); }
          var seen = {}; r.v.slice().sort(function (a, b) { return a - b; }).forEach(function (v, j) { h[v] = (h[v] || 0) + 1; var b = 0; while (v >= B[b + 1]) b += 1; seen[b] = (seen[b] || 0) + 1; var y0 = 47 - (h[v] - 1) * 4, t = q == null ? 0 : Math.max(0, Math.min(1, q * 1.6 - j * 0.04)), y1 = 90 - (seen[b] - 0.5) * unit; if (q !== 1) s += dot(x(v) + ((x(B[b]) + x(B[b + 1])) / 2 - x(v)) * Math.max(0, t * 2 - 1), y0 + (y1 - y0) * t * t, 2, KIT[j % KIT.length]); });
          s += D.rect(7, 90, 86, 0.9, WHITE, 0.4); d.w.forEach(function (w, i) { var X1 = x(w); s += D.rect(X1 - 0.5, 57.4, 1, 33, i === hold && X.started() && q == null ? RED : NIGHT, 0.4) + D.rect(X1 - 3.6, 57, 7.2, 2.2, WHITE, 0.5, 'stroke="' + NIGHT + '" stroke-width=".4"') + D.rect(X1 - 3.6, 57, 2.4, 2.2, RED, 0.4) + D.rect(X1 + 1.2, 57, 2.4, 2.2, RED, 0.4) + (q == null ? D.circ(X1, 84.6, 2.5, NIGHT) + tx(X1, 86, 'ABC'[i], 3.6, WHITE) : '') + onTrack(X1, 95.6, w, 3.8); }); s += onTrack(8, 95.6, r.lo, 3.8) + onTrack(92, 95.6, r.hi, 3.8);
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || q != null) return null; for (var i = 0; i < n; i++) if (d.w[i] !== r.w[i]) return [3 + (i * 2 + (d.w[i] < r.w[i] ? 1 : 0) + 0.5) * kw, 112]; return null; },
        miss: function () { open(function () { fx.shake(st, 0.9); sound('no'); }); X.say('Look at the widths. One bin is bigger than the others.'); X.later(6000, function () { q = null; X.say(X.askFor()); }); },
        win: function () { open(function () { fx.boom(st, 'dust', 50, 90, { n: 20 }); fx.boom(st, 'confetti', 50, 80, { n: 40, colors: KIT }); }); X.say('Equal bins! And in they go.'); }
      };
    }
  };

  /* ================================================================ bars */
  KIND.bars = {
    read: function (o, nm) { var n = o.n, i, ans = []; if (!(n >= 3 && n <= 5) || !Array.isArray(o.vals) || o.vals.length > 14 || typeof o.lo !== 'number' || !(o.w > 0) || !Array.isArray(o.trap) || o.trap.length !== n) fail('trackmeet', nm + ' (bars) needs lo, w, n (3 to 5 bins), vals (up to 14) and trap'); for (i = 0; i < n; i++) ans.push(o.vals.filter(function (v) { return v >= o.lo + i * o.w && v < o.lo + (i + 1) * o.w; }).length); if (ans.reduce(function (a, b) { return a + b; }, 0) !== o.vals.length || ans.join() === o.trap.join() || Math.max.apply(null, ans.concat(o.trap)) > 7) fail('trackmeet', nm + ': every value needs a bin, bars go to 7, and trap must differ from ' + ans.join()); return { kind: 'bars', lo: o.lo, w: o.w, n: n, v: o.vals, ans: ans, trap: o.trap, name: o.name || '' }; },
    data: function (r) { return { h: r.ans.map(function () { return 0; }), col: 0 }; },
    say: function () { return 'Drag every bar up to the number of runners in its bin.'; },
    ask: function () { return 'Build the histogram. How many runners go in each bin?'; },
    action: 'Send them in',
    how: function (r) { return ['Every bar stands on a bin, such as ' + r.lo + ' to ' + (r.lo + r.w - 1) + '.', 'Raise it by 1 for each runner who belongs in that bin.']; },
    lesson: function (r) { return ['The first bin holds ' + r.lo + ' up to ' + (r.lo + r.w - 1) + '. ' + (r.lo + r.w) + ' starts the next bin.', 'Count the runners in each bin: ' + r.ans.join(', ') + '.', 'Each bar is as tall as its count. The bars touch.']; },
    win: function (r) { return 'The bars touch because the numbers run on with no break.'; },
    why: function (r) { return 'Look at the edge. ' + (r.lo + r.w) + ' starts a new bin, so it does not belong to the one before.'; },
    steps: function (r, slip) { var w = slip ? r.trap : r.ans, o = []; w.forEach(function (n, i) { if (i) o.push({ tap: 'next' }); if (n) o.push({ tap: 'more', times: n }); }); return o; },
    check: function (r, d) { return d.h.join() === r.ans.join(); }, trap: function (r, d) { return d.h.join() === r.trap.join(); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, W = 84 / r.n, x = function (i) { return 8 + i * W; }, yb = 88.4, u = 4.4, q = null, put = function (i, v) { d.col = i; d.h[i] = v; d.moved = true; q = null; };
      X.key('prev', '◀', 11, 16, false, 'The bin to the left', function () { d.col = Math.max(0, d.col - 1); sound('tick'); }, 4.6, 107); X.key('less', '− 1', 36, 26, false, 'Lower', function () { if (!d.h[d.col]) { sound('no'); return; } put(d.col, d.h[d.col] - 1); sound('tick'); }, 4.6, 107); X.key('more', '+ 1', 64, 26, false, 'Higher', function () { if (d.h[d.col] >= 7) { sound('no'); return; } put(d.col, d.h[d.col] + 1); sound('pop'); }, 4.6, 107); X.key('next', '▶', 89, 16, false, 'The bin to the right', function () { d.col = Math.min(r.n - 1, d.col + 1); sound('tick'); }, 4.6, 107);
      K.touch(st, { x: 5, y: 56, w: 90, h: 38, z: 8, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return q != null ? null : [x(d.col + 0.5), yb - d.h[d.col] * u]; }, value: function () { return d.col * 100 + d.h[d.col]; }, want: function (px, y) { return Math.max(0, Math.min(r.n - 1, Math.floor((px - 8) / W))) * 100 + Math.max(0, Math.min(7, Math.round((yb - y) / u))); }, set: function (v) { put(Math.floor(v / 100), v % 100); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      var send = function (end) { q = 0; tween(X, 1400, function (k) { q = k; X.draw(); }, end); };
      return {
        draw: function () {
          var s = '', i, k, n = r.v.length, per = n > 7 ? Math.ceil(n / 2) : n, w = Math.min(11, 88 / per), show = X.teach >= 2 || X.help || X.won(), seen = {}, bin = function (v) { return Math.floor((v - r.lo) / r.w); };
          s += plate(4, 37.6, 92, n > 7 ? 17.2 : 9.6); r.v.forEach(function (v, j) { var row = Math.floor(j / per), c = j % per, m = row ? n - per : per; s += bib(50 + (c - (m - 1) / 2) * w, 42 + row * 8.2, w - 1, v, show ? KIT[bin(v)] : NIGHT, true); });
          for (i = 0; i < r.n; i++) { if (i === d.col && !X.won()) s += D.rect(x(i), 56.6, W, yb - 56.6, 'rgba(255,255,255,.3)'); for (k = 1; k <= 7; k++) s += D.line(x(i) + 0.6, yb - k * u, x(i + 1) - 0.6, yb - k * u, 'rgba(255,255,255,.4)', 0.25); if (d.h[i]) s += D.rect(x(i) + 0.15, yb - d.h[i] * u, W - 0.3, d.h[i] * u, P.light(KIT[i], q == null ? 0 : 0.45), 0.4, 'stroke="#ffffff" stroke-width=".5"'); if (d.h[i] && q == null) s += tx(x(i + 0.5), yb - d.h[i] * u + 4, d.h[i], 4.2, WHITE); s += onTrack(x(i + 0.5), 94.8, (r.lo + i * r.w) + ' to ' + (r.lo + (i + 1) * r.w - 1), Math.min(4, W / 4.6)); }
          s += D.rect(6, yb, 88, 0.9, WHITE, 0.4) + D.rect(7.6, 56.6, 0.6, yb - 56.6, WHITE); for (k = 2; k <= 6; k += 2) s += D.text(6.4, yb - k * u + 1.1, k, 3, WHITE, 'end', '#3b7d38');
          if (q != null) sorted(r.v).forEach(function (v, j) { var b = bin(v); seen[b] = (seen[b] || 0) + 1; var t = Math.max(0, Math.min(1, q * 1.7 - j * 0.05)), y = 50 + (yb - (seen[b] - 0.5) * u - 50) * t * t; if (t > 0) s += dot(x(b + 0.5), y, u * 0.44, seen[b] > d.h[b] ? RED : KIT[b], v); });
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || q != null) return null; for (var i = 0; i < r.n; i++) if (d.h[i] !== r.ans[i]) { if (X.teach < 2 && !X.help && d.moved) return null; return i === d.col ? [d.h[i] < r.ans[i] ? 67 : 39, 112] : [i > d.col ? 90 : 12, 112]; } return null; },
        miss: function () { var j = 0; while (d.h[j] === r.ans[j]) j += 1; send(function () { fx.shake(st, 0.9); sound('no'); }); X.say('The bin ' + (r.lo + j * r.w) + ' to ' + (r.lo + (j + 1) * r.w - 1) + ' really gets ' + r.ans[j] + '. Your bar says ' + d.h[j] + '.'); X.later(6200, function () { q = null; X.say(X.askFor()); }); },
        win: function () { send(function () { fx.boom(st, 'confetti', 50, 74, { n: 46, colors: KIT }); }); X.say('Every runner fits. Look at that shape!'); }
      };
    }
  };

  /* ================================================================ box */
  var FLAG = { min: ['min', '#3b4a63'], q1: ['Q1', '#138a72'], med: ['median', RED], q3: ['Q3', '#138a72'], max: ['max', '#3b4a63'] };
  KIND.box = {
    read: function (o, nm) { var v = o.vals, n = v && v.length; if (!Array.isArray(v) || n < 5 || n > 9) fail('trackmeet', nm + ' (box) needs vals, 5 to 9 numbers'); v = sorted(v); var h = Math.floor(n / 2), pos = { min: 0, max: n - 1, med: (n - 1) / 2, q1: (h - 1) / 2, q3: n - 1 - (h - 1) / 2 }, five = o.flags === 5, ks = five ? ['min', 'q1', 'med', 'q3', 'max'] : ['q1', 'med', 'q3']; return { kind: 'box', v: v, n: n, pos: pos, ks: ks, half: h, name: o.name || '' }; },
    data: function (r) { var d = { f: {} }; r.ks.forEach(function (k) { d.f[k] = -1; }); return d; },
    say: function () { return 'Drag the flags to the runners. The median goes first, right in the middle.'; },
    ask: function (r) { return r.ks.length === 5 ? 'Plant all five flags. The box plot draws itself.' : 'Plant the median, then Q1 and Q3 in the middle of each half.'; },
    action: 'Blow the horn',
    how: function () { return ['They stand from smallest to largest. The median goes in the middle.', 'Q1 and Q3 go in the middle of each half.']; },
    lesson: function (r) { var g = function (k) { return KIND.box.at(r, r.pos[k]); }; return ['They stand in order. The middle is the median: ' + g('med') + '.', 'Each half has ' + r.half + ' runners. Its middle is Q1, ' + g('q1') + ', or Q3, ' + g('q3') + '.', 'The box goes from ' + g('q1') + ' to ' + g('q3') + '. That is the middle half.']; },
    win: function (r) { var g = function (k) { return KIND.box.at(r, r.pos[k]); }; return 'Min ' + g('min') + ', Q1 ' + g('q1') + ', median ' + g('med') + ', Q3 ' + g('q3') + ', max ' + g('max') + '. The box holds the middle half.'; },
    why: function () { return 'The box does not go from end to end. It goes from Q1 to Q3, the middle half.'; },
    at: function (r, p) { return p % 1 ? nice((r.v[p - 0.5] + r.v[p + 0.5]) / 2) : r.v[p]; },
    xy: function (r, p) { return 50 + (p - (r.n - 1) / 2) * Math.min(13, 86 / r.n); },
    steps: function (r, slip) { return r.ks.slice().sort(function (a, b) { return (b === 'med') - (a === 'med'); }).map(function (k) { var p = slip && k === 'q1' ? 0 : slip && k === 'q3' ? r.n - 1 : r.pos[k]; return { drag: 'f_' + k, toXY: [KIND.box.xy(r, p), 58] }; }); },
    check: function (r, d) { return r.ks.every(function (k) { return d.f[k] === r.pos[k]; }); }, trap: function (r, d) { return d.f.q1 === 0 && d.f.q3 === r.n - 1; }, ready: function (r, d) { return r.ks.every(function (k) { return d.f[k] >= 0; }); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, xy = function (p) { return KIND.box.xy(r, p); }, val = function (p) { return KIND.box.at(r, p); }, lo = r.v[0], hi = r.v[r.n - 1], x = function (v) { return 9 + 82 * (v - lo) / (hi - lo); }, sp = {}, jump = false, grow = 0, step = Math.min(13, 86 / r.n), home = function (k) { return 50 + (r.ks.indexOf(k) - (r.ks.length - 1) / 2) * (r.ks.length === 5 ? 19 : 28); };
      var art = function (k, on, high) { var f = FLAG[k], w = on ? 13 : 17, t = f[0]; return '<svg viewBox="0 0 ' + w + ' 11" style="width:100%;height:100%;display:block;overflow:visible">' + (high ? '' : D.rect(on ? w / 2 - 0.35 : 1.2, 0.6, 0.9, on ? 13 : 10, '#5a4636', 0.3)) + '<path d="M' + (on ? 0.2 : 2) + ' .6h' + (on ? w - 0.4 : w - 2.6) + 'v6.400h-' + (on ? w - 0.4 : w - 2.6) + 'z" fill="' + f[1] + '" stroke="#ffffff" stroke-width=".5" stroke-linejoin="round"/>' + tx(on ? w / 2 : w / 2 + 0.7, 5.3, t, t.length > 3 ? (on ? 3.1 : 3.6) : 4, WHITE) + '</svg>'; };
      var zone = st.zone({ id: 'line', x: 2, y: 38, w: 96, h: 36, look: 'ghost', layout: 'free', label: 'The line of runners', showLabel: false, onDrop: function (s) { if (X.won()) return; var k = s.id.slice(2), p = Math.max(0, Math.min(r.n - 1, Math.round((s.x - xy(0)) / step * 2) / 2)); d.f[k] = p; d.moved = true; X.wave += 1; grow = 0; jump = false; sound('pop'); X.say(X.askFor()); X.draw(); var a = grow; tween(X, 350, function (q) { grow = a + (1 - a) * q; X.draw(); }); } });
      r.ks.forEach(function (k) { sp[k] = X.g(st.sprite({ id: 'f_' + k, html: art(k, false), w: 17, h: 11, x: home(k), y: 107, z: 14, drag: true, label: 'The flag ' + FLAG[k][0] })); });
      st.on('change', function () { var ch = false; r.ks.forEach(function (k) { if (!sp[k].zone && d.f[k] >= 0) { d.f[k] = -1; ch = true; } }); if (ch) X.draw(); });
      return {
        draw: function () {
          var s = '', names = '', i, won = X.won(), show = X.teach >= 2 || X.help || won, F = d.f, all = r.ks.every(function (k) { return F[k] >= 0; }), got = {}; r.ks.forEach(function (k) { got[k] = F[k]; }); if (r.ks.length === 3) { got.min = 0; got.max = r.n - 1; }
          if (r.ks.every(function (k) { return F[k] < 0; })) s += plate(28, 41, 44, 6.6, 'rgba(255,255,255,.8)') + tx(50, 45.6, 'smallest to largest', 3.6);
          // the two halves on each side of the median light up
          if (F.med >= 0 && show) { var L = Math.ceil(F.med) - 1, R = Math.floor(F.med) + 1; if (L >= 0) s += D.rect(xy(0) - step * 0.46, 53, xy(L) - xy(0) + step * 0.92, 21, 'rgba(19,138,114,.34)', 2); if (L >= 0) names += D.text((xy(0) + xy(L)) / 2, 73.2, 'lower half: ' + (L + 1), 3.3, WHITE, 'middle', '#0d5c4b'); if (R < r.n) s += D.rect(xy(R) - step * 0.46, 53, xy(r.n - 1) - xy(R) + step * 0.92, 21, 'rgba(29,91,214,.34)', 2); if (R < r.n) names += D.text((xy(R) + xy(r.n - 1)) / 2, 73.2, 'upper half: ' + (r.n - R), 3.3, WHITE, 'middle', '#163f8f'); }
          r.v.forEach(function (v, j) { var inb = all && j >= F.q1 && j <= F.q3; s += '<g' + (jump && !fx.calm ? ' class="k-bob" style="animation-duration:.4s"' : '') + '>' + stand(xy(j), 69, 0.94, j, v, won || jump && inb) + '</g>'; });
          // strings from the flags down to the real number line, and the box between Q1 and Q3
          ['min', 'q1', 'med', 'q3', 'max'].forEach(function (k) { if (!(got[k] >= 0)) return; var a = xy(got[k]), b = x(val(got[k])); s += D.line(a, 69.8, b, k === 'min' || k === 'max' ? 79 : 75.6, FLAG[k][1], 0.5, 'stroke-dasharray="1.200 1" opacity=".9"'); });
          s += D.rect(7, 88, 86, 0.8, WHITE, 0.4); for (i = lo; i <= hi; i++) { var every = hi - lo > 14 ? 5 : hi - lo > 9 ? 2 : 1; s += D.rect(x(i) - 0.25, 87, 0.5, 2.4, WHITE); if ((i - lo) % every === 0) s += onTrack(x(i), 94.6, i, 3.6); }
          if (got.min >= 0) s += D.rect(x(val(got.min)) - 0.4, 76.4, 0.8, 7.2, NIGHT); if (got.max >= 0) s += D.rect(x(val(got.max)) - 0.4, 76.4, 0.8, 7.2, NIGHT);
          var a1 = F.q1 >= 0 ? x(val(F.q1)) : null, a3 = F.q3 >= 0 ? x(val(F.q3)) : null; if (a1 != null && a3 != null) { var l = Math.min(a1, a3), w = Math.abs(a3 - a1), k = fx.calm ? 1 : grow || 1; if (got.min >= 0) s += D.line(x(val(got.min)), 80, l, 80, NIGHT, 0.7); if (got.max >= 0) s += D.line(l + w, 80, x(val(got.max)), 80, NIGHT, 0.7); s += D.rect(l, 80 - 5 * k, w, 10 * k, 'rgba(255,210,63,.92)', 0.6, 'stroke="' + NIGHT + '" stroke-width=".8"'); } else [a1, a3].forEach(function (a) { if (a != null) s += D.rect(a - 0.45, 75, 0.9, 10, '#138a72'); });
          if (F.med >= 0) s += D.rect(x(val(F.med)) - 0.6, 75, 1.2, 10, RED);
          V.set(s + names);
          r.ks.forEach(function (k) { var on = d.f[k] >= 0; if (!on) sp[k].set({ html: art(k, false), w: 17, h: 11 }); if (on) { var same = r.ks.filter(function (j) { return d.f[j] === d.f[k]; }).indexOf(k), near = r.ks.filter(function (j) { return j !== k && d.f[j] >= 0 && Math.abs(d.f[j] - d.f[k]) * step < 12 && r.ks.indexOf(j) < r.ks.indexOf(k); }).length; sp[k].set({ html: art(k, true, same || near), w: 13, h: 11 }); sp[k].moveTo(xy(d.f[k]), 47.6 - (same ? same * 7.4 : near * 7.4)); } else if (!sp[k].zone) { sp[k].setHome(home(k), 107); sp[k].moveTo(home(k), 107); } });
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || jump) return null; var o = ['med', 'q1', 'q3', 'min', 'max'].filter(function (k) { return r.ks.indexOf(k) >= 0 && d.f[k] !== r.pos[k]; })[0]; return o ? [sp[o].x, sp[o].y] : null; },
        miss: function () { jump = true; grow = 1; fx.shake(st, 0.8); var a = d.f, c = Math.floor(a.q3) - Math.ceil(a.q1) + 1; X.say(a.med !== r.pos.med ? 'The median is not in the middle. Count in from both ends.' : a.q1 === 0 && a.q3 === r.n - 1 ? 'All ' + r.n + ' runners are in the box. It should hold only the middle half.' : 'Split each half again. Its middle is where Q1 or Q3 goes.'); if (c) sound('no'); X.later(6200, function () { jump = false; X.say(X.askFor()); }); },
        win: function () { jump = true; grow = 1; fx.punch(st, 50, 80, 1.08); fx.boom(st, 'confetti', 50, 78, { n: 46, colors: KIT }); X.say(X.index === X.total - 1 ? 'Five numbers, one clean picture.' : 'The box holds the middle half!'); }
      };
    }
  };

  /* ================================================================ crew: center, spread and shape */
  var CURVE = { 'one hill': function (t) { return Math.exp(-Math.pow((t - 0.5) / 0.2, 2)); }, 'tail right': function (t, p) { p = p || 0.2; return Math.exp(-Math.pow((t - p) / 0.15, 2)) * 0.86 + (t > p ? 0.13 * (1 - (t - p) * 0.5) * Math.min(1, (t - p) * 8) : 0); }, 'tail left': function (t, p) { return CURVE['tail right'](1 - t, p); }, flat: function (t) { return 0.55 * Math.min(1, t * 14, (1 - t) * 14); }, 'two hills': function (t) { return 0.85 * (Math.exp(-Math.pow((t - 0.2) / 0.12, 2)) + Math.exp(-Math.pow((t - 0.8) / 0.12, 2))); } };
  // how many things to show in this round: 1 center, 2 and spread, 3 and shape. An example shows just what its round asks for
  var ALL = ['center', 'spread', 'shape'], partsOf = function (r, G) { var o = G.demo && G.spec.rounds[G.index]; return o && o.kind === 'crew' ? Math.min(r.shape ? 3 : 2, o.parts ? o.parts.length : 3) : r.parts; };
  KIND.crew = {
    read: function (o, nm) { var v = o.vals, n = o.parts ? o.parts.length : 3; if (!Array.isArray(v) || !(o.hi > o.lo) || !(o.tick > 0)) fail('trackmeet', nm + ' (crew) needs vals, lo, hi and tick'); if (!n || ALL.slice(0, n).join() !== (o.parts || ALL).join()) fail('trackmeet', nm + ': parts is ["center"], ["center", "spread"] or left out'); if (n > 2 && (!CURVE[o.shape] || !Array.isArray(o.shapes) || o.shapes.indexOf(o.shape) < 1)) fail('trackmeet', nm + ' (crew) needs shape and shapes (the right one not first)'); var a = Math.min.apply(null, v), b = Math.max.apply(null, v), m = med(v), near = o.near || 1; if (Math.abs(b - m) <= near) fail('trackmeet', nm + ': the highest value must be away from the center'); return { kind: 'crew', parts: n, v: v, lo: o.lo, hi: o.hi, tick: o.tick, a: a, b: b, m: m, near: near, shape: n > 2 ? o.shape : '', shapes: n > 2 ? o.shapes : [], slack: Math.max(0.5, (o.hi - o.lo) / 60), name: o.name || '' }; },
    data: function (r, G) { return { n: partsOf(r, G), did: [0, 0, 0, 0], c: Math.round((r.lo + r.hi) / 2), lo: r.lo, hi: r.hi, s: 0 }; },
    // which things are out: the frame comes when the light is placed, the shapes come when both corners are
    out: function (d) { return d.n > 1 && d.did[0] ? d.n > 2 && d.did[1] && d.did[2] ? 3 : 2 : 1; },
    say: function (r, G) { return ['Drag the spotlight over the crowd.', 'First the spotlight. Then the frame.', 'Spotlight, frame, shape. One after the other.'][partsOf(r, G) - 1]; },
    ask: function (r, G) { return (r.name ? r.name + '. ' : '') + (partsOf(r, G) < 2 ? 'Where are most of them? Shine the light there.' : 'Light up the center first.'); },
    action: 'Roll the camera',
    how: function (r, G) { return ['Find the crowd. Shine the light there: that is the center.', { at: 1, say: 'The blue corners go to the lowest and the highest.' }, { at: 3, say: 'Then find the shape that covers the dots.' }].slice(0, partsOf(r, G)); },
    lesson: function (r, G) { return ['Most of them are near ' + nice(r.m) + '. That is the center.', { at: 1, say: 'The lowest is ' + r.a + ', the highest is ' + r.b + '. That is the spread.' }, { at: 3, say: r.shape === 'one hill' ? 'High in the middle, low on both sides: one hill.' : r.shape === 'tail right' ? 'One is far out on the right. That makes a tail right.' : r.shape === 'tail left' ? 'One is far out on the left. That makes a tail left.' : 'The white shape should cover the dots.' }].slice(0, partsOf(r, G)); },
    win: function (r, G) { return ['Most of them are near ' + nice(r.m) + '. That is the center.', 'Center near ' + nice(r.m) + ', spread from ' + r.a + ' to ' + r.b + '.', 'Center near ' + nice(r.m) + ', spread from ' + r.a + ' to ' + r.b + ', shape: ' + r.shape + '.'][partsOf(r, G) - 1]; },
    why: function (r) { return r.b + ' is only the highest value. Where are most of the runners?'; },
    steps: function (r, slip, G) { var n = partsOf(r, G), x = function (v) { return KIND.crew.x(r, v); }, o = [{ drag: 'spot', toXY: [x(slip ? r.b : Math.round(r.m)), 42] }]; if (n > 1) o.push({ drag: 'fl', toXY: [x(r.a), 92] }, { drag: 'fr', toXY: [x(r.b), 92] }); if (n > 2) o.push({ tap: 'shape', times: r.shapes.indexOf(r.shape) }); return o; },
    x: function (r, v) { return 9 + 82 * (v - r.lo) / (r.hi - r.lo); },
    check: function (r, d) { return !!d.did[0] && Math.abs(d.c - r.m) <= r.near && (d.n < 2 || Math.abs(d.lo - r.a) <= r.slack && Math.abs(d.hi - r.b) <= r.slack) && (d.n < 3 || r.shapes[d.s] === r.shape); }, trap: function (r, d) { return Math.abs(d.c - r.b) <= r.slack; },
    ready: function (r, d) { return !!d.did[0] && (d.n < 2 || !!(d.did[1] && d.did[2])) && (d.n < 3 || !!d.did[3]); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, C = KIND.crew, x = function (v) { return C.x(r, v); }, inv = function (px) { return Math.max(r.lo, Math.min(r.hi, Math.round(r.lo + (px - 9) / 82 * (r.hi - r.lo)))); }, R = Math.min(2.3, 82 / (r.hi - r.lo) * 0.62 + 0.7), film = false, sp = {}, u = 82 / (r.hi - r.lo), cart = x(d.c);
      var line = function () { return ['', X.askFor(), 'Now the spread. Frame everyone, from the lowest to the highest.', 'Now the shape. Which white shape covers the dots?'][C.out(d)]; };
      // something was placed. When that calls for the next thing, it comes in with a ring
      var placed = function (i) { var was = C.out(d), now; d.did[i] = 1; d.moved = true; X.wave += 1; film = false; now = C.out(d); X.say(line()); if (now > was) { sound('ding'); if (now === 2) [x(d.lo), x(d.hi)].forEach(function (q) { fx.boom(st, 'ring', q, 92, { n: 3, colors: [BLUE, '#ffffff'] }); }); else fx.boom(st, 'spark', 50, 107, { n: 18, colors: ['#ffffff', '#ffe27a'] }); } else sound('pop'); };
      st.zone({ id: 'set', x: 1, y: 36, w: 98, h: 62, look: 'ghost', layout: 'free', label: 'The track', showLabel: false, onDrop: function (s) { if (X.won()) return; var v = inv(s.x), from = cart; if (s.id === 'spot') d.c = v; if (s.id === 'fl') d.lo = Math.min(v, d.hi - 1); if (s.id === 'fr') d.hi = Math.max(v, d.lo + 1); placed(s.id === 'spot' ? 0 : s.id === 'fl' ? 1 : 2); if (s.id === 'spot') tween(X, 380, function (k) { cart = from + (x(d.c) - from) * k; X.draw(); }); X.draw(); } });
      var lamp = '<svg viewBox="0 0 12 11" style="width:100%;height:100%;overflow:visible">' + D.rect(0.4, 0.4, 11.2, 3.4, NIGHT, 1) + '<path d="M2.600 3.800h6.800l1.600 6h-10z" fill="' + RED + '" stroke="#fff" stroke-width=".5"/>' + D.oval(6, 9.8, 5, 1, '#fff6c9') + '</svg>', cam = function (left) { return '<svg viewBox="0 0 11 11" style="width:100%;height:100%;overflow:visible">' + D.rect(0.5, 0.5, 10, 10, BLUE, 2.4, 'stroke="#fff" stroke-width=".7"') + '<path d="' + (left ? 'M7.200 2.600h-3.600v6h3.600' : 'M3.800 2.600h3.600v6h-3.600') + '" fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
      sp.spot = X.g(st.sprite({ id: 'spot', html: lamp, w: 12, h: 11, x: x(d.c), y: 42, z: 14, drag: true, zone: 'set', label: 'The spotlight: the center' })); sp.fl = X.g(st.sprite({ id: 'fl', html: cam(true), w: 10, h: 10, x: x(d.lo), y: 92, z: 13, drag: true, zone: 'set', label: 'Left edge of the frame' })); sp.fr = X.g(st.sprite({ id: 'fr', html: cam(false), w: 10, h: 10, x: x(d.hi), y: 92, z: 13, drag: true, zone: 'set', label: 'Right edge of the frame' }));
      var next = X.key('shape', 'Next shape ▶', 74, 44, false, 'Show another shape', function () { d.s = (d.s + 1) % r.shapes.length; placed(3); }, 4.2, 107), SR = K.readout(X, 27, 107, 46, 11.6);
      // the camera cart rolls along under the light
      var dolly = function (px) { return P.at(px, 116, 1, D.oval(0, 1.8, 11, 1.2, 'rgba(60,15,8,.3)') + stand(-5, -3.4, 0.86, 1) + D.line(5, -3.6, 2.6, -8.4, '#55657f', 0.8) + D.line(5, -3.6, 7.4, -8.4, '#55657f', 0.8) + D.line(5, -3.6, 5, -9, '#55657f', 0.8) + D.circ(3, -14.8, 2, NIGHT) + D.circ(7.4, -14.8, 2, NIGHT) + D.circ(3, -14.8, 0.7, WHITE) + D.circ(7.4, -14.8, 0.7, WHITE) + D.poly([[1, -11.8], [-2.4, -13.6], [-2.4, -9.2], [1, -10.4]], '#55657f') + D.rect(0.8, -13.4, 9, 5.2, '#2c3a57', 1.1) + D.circ(8.2, -11.8, 0.8, film ? '#ff5a6e' : '#7c8bb0', film ? 'class="k-glow"' : '') + D.rect(-9.6, -3.8, 19.2, 2.6, BLUE, 1.1) + D.rect(-9.6, -3.8, 19.2, 0.8, 'rgba(255,255,255,.4)', 0.4) + [-6, 6].map(function (q) { return D.circ(q, 0, 2, NIGHT) + D.circ(q, 0, 0.8, WHITE); }).join('')); };
      return {
        draw: function () {
          var s = '', i, t, won = X.won(), out = C.out(d), pts = [], f = CURVE[r.shapes[d.s]], yb = 78, xa = x(r.a), xb = x(r.b), q0 = (r.m - r.a) / (r.b - r.a), peak = r.shape === r.shapes[d.s] && /tail/.test(r.shape) ? Math.max(0.12, Math.min(q0, 1 - q0)) : 0;
          [[sp.fl, out > 1], [sp.fr, out > 1], [next, out > 2], [SR.sprite, out > 2]].forEach(function (q) { q[0][q[1] ? 'show' : 'hide'](); });
          if (out > 2) { for (i = 0; i <= 40; i++) { t = i / 40; pts.push([xa - 3 + (xb - xa + 6) * t, yb - 26 * f(t, peak)]); } s += D.path('M' + nice(xa - 3) + ' ' + yb + 'L' + pts.map(function (p) { return nice(p[0]) + ' ' + nice(p[1]); }).join('L') + 'L' + nice(xb + 3) + ' ' + yb + 'Z', 'rgba(255,255,255,.5)', 'stroke="#ffffff" stroke-width=".8"'); } else s += dolly(Math.max(12, Math.min(88, cart)));
          s += P.beam(x(d.c), 46, x(d.c), yb, Math.max(9, r.near * 2 * u), '#fff3a0') + field(r, { x: x, y: yb, r: R, hop: film, mark: function (v) { return Math.abs(v - d.c) <= r.near && v ? '#f2a51f' : out > 1 && (v < d.lo || v > d.hi) ? '#8b93a3' : BLUE; } });
          // the camera frame. In a round about the center only, it snaps round everybody when the picture is taken
          if (out > 1 || won) { var L = x(out > 1 ? d.lo : r.a) - 2.4, Rr = x(out > 1 ? d.hi : r.b) + 2.4, c = won ? '#ffffff' : NIGHT; [[L, 50, 1, 1], [Rr, 50, -1, 1], [L, 79.4, 1, -1], [Rr, 79.4, -1, -1]].forEach(function (q) { s += D.path('M' + nice(q[0] + q[2] * 5) + ' ' + q[1] + 'H' + nice(q[0]) + 'V' + (q[1] + q[3] * 5), 'none', 'stroke="' + c + '" stroke-width="1.100"'); }); }
          if (out > 1) { s += D.line(x(d.lo), 80, x(d.lo), 87, BLUE, 0.6) + D.line(x(d.hi), 80, x(d.hi), 87, BLUE, 0.6); if (Rr - L > 40) s += plate((L + Rr) / 2 - 16, 89, 32, 6.2) + tx((L + Rr) / 2, 93.4, d.lo + ' to ' + d.hi, 3.8, BLUE); }
          var cx0 = x(d.c) > 68 ? x(d.c) - 29.6 : x(d.c) + 6.6; s += plate(cx0, 38.6, 23, 6.2) + tx(cx0 + 11.5, 43, 'center ' + d.c, 3.6, RED);
          V.set(s); if (out > 2) SR.set(r.shapes[d.s], 'shape', 4.6); sp.spot.moveTo(x(d.c), 42); sp.fl.moveTo(x(d.lo), 92); sp.fr.moveTo(x(d.hi), 92);
        },
        point: function () { var out = C.out(d), fresh = !d.did[[0, 1, 3][out - 1]]; if (!(X.teach >= 2 || X.help || (X.teach >= 1 && fresh)) || film) return null; if (Math.abs(d.c - r.m) > r.near) return [x(d.c), 42]; if (out > 1 && Math.abs(d.lo - r.a) > r.slack) return [x(d.lo), 92]; if (out > 1 && Math.abs(d.hi - r.b) > r.slack) return [x(d.hi), 92]; return out > 2 && r.shapes[d.s] !== r.shape ? [78, 112] : null; },
        miss: function () { film = true; fx.shake(st, 0.7); X.say(Math.abs(d.c - r.b) <= r.slack && Math.abs(r.b - r.m) > r.near ? 'You lit up one runner. Where is the crowd of runners?' : Math.abs(d.c - r.m) > r.near ? 'The light misses the middle of the pack.' : d.lo > r.a + r.slack || d.hi < r.b - r.slack ? 'Somebody is cut off. Show everyone.' : Math.abs(d.lo - r.a) > r.slack || Math.abs(d.hi - r.b) > r.slack ? 'Too much empty track in the frame. Pull it in.' : 'The white shape does not match the dots.'); X.later(6000, function () { film = false; X.say(line()); }); },
        win: function () { film = true; fx.flash(st, 'rgba(255,255,255,.85)'); fx.boom(st, 'confetti', 50, 70, { n: 46, colors: KIT }); X.say(X.index === X.total - 1 ? 'Center, spread, shape. That is the whole story.' : ['Great shot! You found the crowd.', 'Great shot! Nobody is cut off.', 'Great shot! The whole story is in it.'][d.n - 1]); }
      };
    }
  };

  /* ================================================================ tags: clusters, empty stretches, outliers */
  var PROP = { car: ['cluster', '#1d5bd6'], weed: ['empty stretch', '#a8713c'], heli: ['outlier', RED] };
  KIND.tags = {
    read: function (o, nm) { if (!Array.isArray(o.vals) || !Array.isArray(o.segs) || !Array.isArray(o.props) || !o.trap || !(o.hi > o.lo) || !(o.tick > 0)) fail('trackmeet', nm + ' (tags) needs vals, lo, hi, tick, segs, props and trap'); var n = {}, ids = o.props.map(function (p) { n[p] = (n[p] || 0) + 1; return p + (n[p] - 1); }), sol = {}, used = {}; o.segs.forEach(function (s) { var k = s[0], c = used[k] || 0; used[k] = c + 1; if (ids.indexOf(k + c) < 0) fail('trackmeet', nm + ': not enough props for ' + k); sol[k + c] = (s[1] + s[2]) / 2; }); return { kind: 'tags', v: o.vals, lo: o.lo, hi: o.hi, tick: o.tick, segs: o.segs, ids: ids, sol: sol, trap: o.trap, name: o.name || '' }; },
    x: function (r, v) { return 8 + 84 * (v - r.lo) / (r.hi - r.lo); },
    // which stretch a prop stands in: the nearest one
    seg: function (r, v) { var b = -1, bd = 1e9; r.segs.forEach(function (s, i) { var q = v < s[1] ? s[1] - v : v > s[2] ? v - s[2] : 0; if (q < bd) { bd = q; b = i; } }); return b; },
    data: function (r) { var d = { p: {} }; r.ids.forEach(function (k) { d.p[k] = null; }); return d; },
    say: function () { return 'Drag the props onto the track. A prop you do not need stays home.'; },
    ask: function () { return 'Mark the clusters, the empty stretches and any outlier.'; },
    action: 'Send the report',
    how: function () { return ['The car marks a cluster. The tumbleweed marks an empty stretch.', 'The helicopter flies to anyone who is all alone.']; },
    lesson: function (r) { var h = r.segs.filter(function (s) { return s[0] === 'heli'; })[0], c = r.segs.filter(function (s) { return s[0] === 'car'; }); return ['Dots close together are a cluster, like ' + c[0][1] + ' to ' + c[0][2] + '.', 'Track with no dots at all is an empty stretch.', h ? 'One dot is far from everyone, at ' + h[1] + '. That is the outlier.' : 'Nobody stands alone here. The helicopter stays home.']; },
    win: function (r) { var n = { car: 0, weed: 0, heli: 0 }; r.segs.forEach(function (s) { n[s[0]] += 1; }); return n.car + (n.car > 1 ? ' clusters' : ' cluster') + ', ' + n.weed + ' empty stretch' + (n.weed > 1 ? 'es' : '') + (n.heli ? ', and ' + n.heli + ' outlier far from the rest.' : ', and no outlier.'); },
    why: function (r) { return r.segs.some(function (s) { return s[0] === 'heli'; }) ? 'One runner is far from everybody else. That is an outlier, and it counts.' : 'Two groups with nothing between them are two clusters.'; },
    steps: function (r, slip) { var w = slip ? r.trap : r.sol; return Object.keys(w).map(function (k) { return { drag: k, toXY: [KIND.tags.x(r, w[k]), k.indexOf('heli') ? 72 : 60] }; }); },
    check: function (r, d) { var hit = {}, ok = true; r.ids.forEach(function (k) { var v = d.p[k]; if (v == null) return; var s = KIND.tags.seg(r, v); if (r.segs[s][0] !== k.slice(0, -1) || hit[s]) ok = false; hit[s] = 1; }); return ok && Object.keys(hit).length === r.segs.length; },
    trap: function (r, d) { return r.ids.every(function (k) { var a = d.p[k], b = r.trap[k]; return a == null ? b == null : b != null && KIND.tags.seg(r, a) === KIND.tags.seg(r, b); }); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, x = function (v) { return KIND.tags.x(r, v); }, R = Math.min(2.4, 84 / (r.hi - r.lo) * 0.6 + 0.8), sp = {}, ph = 0, yb = 80, sent = false, n = r.ids.length, home = function (i) { return 50 + (i - (n - 1) / 2) * Math.min(25, 94 / n); };
      var art = function (k, big) { var t = k.slice(0, -1), w = Math.min(23, 92 / n), s = ''; if (t === 'car') s = P.car(w / 2, 8.6, 0.62, '#f2a51f') + D.rect(w / 2 - 1.8, 0.8, 3.6, 1.2, '#e63950', 0.4); if (t === 'weed') { s = D.circ(w / 2, 4.6, 4.2, 'rgba(201,154,90,.55)'); for (var i = 0; i < 11; i++) s += D.path('M' + nice(w / 2 + 4.4 * Math.cos(i * 0.9)) + ' ' + nice(4.6 + 4.4 * Math.sin(i * 0.9)) + 'Q' + nice(w / 2 + 3 * Math.cos(i * 2.3 + 1)) + ' ' + nice(4.6 + 3 * Math.sin(i * 2.3 + 1)) + ' ' + nice(w / 2 + 4.3 * Math.cos(i * 0.9 + 2.2)) + ' ' + nice(4.6 + 4.3 * Math.sin(i * 0.9 + 2.2)), 'none', 'stroke="' + ['#8a5f2c', '#a8743a', '#6e4a20'][i % 3] + '" stroke-width=".55"'); } if (t === 'heli') s = D.path('M' + (w / 2 - 1) + ' 5.600h-7l-1 -2.600', 'none', 'stroke="#b01936" stroke-width="1.300"') + D.oval(w / 2 + 0.6, 5.6, 4.4, 2.9, RED) + D.oval(w / 2 + 2.4, 5, 2, 1.6, '#cfeeff') + D.rect(w / 2 - 6, 1, 13, 0.7, '#3b4a63', 0.3) + D.rect(w / 2 + 0.2, 1, 0.8, 2, '#3b4a63') + D.rect(w / 2 - 3, 9, 7, 0.6, '#3b4a63', 0.3); return '<svg viewBox="0 0 ' + w + ' 13.500" style="width:100%;height:100%;overflow:visible">' + (big ? '' : D.rect(0.2, -0.8, w - 0.4, 15, 'rgba(255,255,255,.9)', 1.8)) + s + (big ? '' : (t === 'weed' && w < 22 ? tx(w / 2, 11, 'empty', 2.9, PROP[t][1]) + tx(w / 2, 13.7, 'stretch', 2.9, PROP[t][1]) : tx(w / 2, 13, PROP[t][0], Math.min(3.4, (w - 1) / PROP[t][0].length / 0.55), PROP[t][1]))) + '</svg>'; };
      st.zone({ id: 'road', x: 2, y: 37, w: 96, h: 60, look: 'ghost', layout: 'free', label: 'The track', showLabel: false, onDrop: function (s) { if (X.won()) return; var v = Math.max(r.lo, Math.min(r.hi, r.lo + (s.x - 8) / 84 * (r.hi - r.lo))), k = s.id; d.p[k] = nice(v); d.moved = true; X.wave += 1; sent = false; var g = r.segs[KIND.tags.seg(r, v)], t = k.slice(0, -1); sound(g[0] === t ? 'pop' : 'tick'); X.say(t === 'weed' && g[0] !== 'weed' ? 'The tumbleweed bowls them over! Hey!' : t === 'heli' && g[0] === 'car' ? 'So much wind. That is a whole pack.' : t === 'heli' && g[0] === 'weed' ? 'Nobody down there. Keep looking.' : t === 'car' && g[0] === 'weed' ? 'The pace car is all alone out here.' : X.askFor()); X.draw(); } });
      r.ids.forEach(function (k, i) { var w = Math.min(23, 92 / n); sp[k] = X.g(st.sprite({ id: k, html: art(k), w: w, h: 13.5, x: home(i), y: 107.4, z: 14, drag: true, label: 'Prop for a ' + PROP[k.slice(0, -1)][0] })); });
      st.on('change', function () { var ch = false; r.ids.forEach(function (k) { if (!sp[k].zone && d.p[k] != null) { d.p[k] = null; ch = true; } }); if (ch) { sent = false; X.draw(); } });
      return {
        draw: function () {
          var s = '', won = X.won(), used = {}, bowled = {}; r.ids.forEach(function (k) { if (d.p[k] == null) return; var g = KIND.tags.seg(r, d.p[k]), t = k.slice(0, -1), sg = r.segs[g]; used[g] = k; if (t !== 'car' && sg[0] !== t) bowled[g] = 1; var ok = sg[0] === t, a = x(sg[1]) - (t === 'weed' ? -2.6 : 3.4), b = x(sg[2]) + (t === 'weed' ? -2.6 : 3.4); if (ok || won) { var c = PROP[t][1]; s += D.rect(a, 50, b - a, 30, t === 'weed' ? 'rgba(201,154,90,.3)' : t === 'heli' ? 'rgba(214,34,70,.2)' : 'rgba(29,91,214,.2)', 2.4, 'stroke="' + c + '" stroke-width=".7" stroke-dasharray="2 1.200"'); } });
          s += field(r, { x: x, y: yb, r: R, mark: function (v) { var g = KIND.tags.seg(r, v); return used[g] && r.segs[g][0] === 'heli' ? RED : used[g] ? BLUE : '#3b4a63'; }, hop: won || Object.keys(bowled).length > 0 || sent });
          if (won) r.segs.forEach(function (g) { var m = (x(g[1]) + x(g[2])) / 2, t = PROP[g[0]][0], w = t.length * 1.9 + 3; m = Math.max(4 + w / 2, Math.min(96 - w / 2, m)); var hi9 = g[0] === 'heli' || g[0] === 'weed' && x(g[2]) - x(g[1]) < 24; s += plate(m - w / 2, hi9 ? 36.8 : 43, w, 5.4) + tx(m, hi9 ? 40.6 : 46.8, t, 3.2, PROP[g[0]][1]); });
          s += plate(4, 90.4, 92, 6, 'rgba(255,255,255,.85)') + tx(50, 94.6, r.name || 'finish times', 3.5); V.set(s);
          r.ids.forEach(function (k, i) { var on = d.p[k] != null, w = Math.min(23, 92 / n), t = k.slice(0, -1); sp[k].set({ html: art(k, on), w: w, h: 13.5 }); if (on) { var hx = x(d.p[k]); sp[k].moveTo(hx, t === 'heli' ? 54 : t === 'weed' ? 75 : 60); } else if (!sp[k].zone) { sp[k].setHome(home(i), 107.4); sp[k].moveTo(home(i), 107.4); } });
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || sent) return null; var bad = r.ids.filter(function (k) { return d.p[k] != null && r.segs[KIND.tags.seg(r, d.p[k])][0] !== k.slice(0, -1); })[0]; if (bad) return [sp[bad].x, sp[bad].y]; var miss = Object.keys(r.sol).filter(function (k) { return d.p[k] == null; })[0]; return miss ? [sp[miss].x, sp[miss].y] : null; },
        miss: function () { sent = true; fx.shake(st, 0.7); var hit = {}, left; r.ids.forEach(function (k) { if (d.p[k] != null) { var g = KIND.tags.seg(r, d.p[k]); if (r.segs[g][0] === k.slice(0, -1)) hit[g] = 1; } }); left = r.segs.filter(function (s, i) { return !hit[i]; })[0]; X.say(!left ? 'One prop is not needed. Send it home.' : left[0] === 'heli' ? 'Someone is out at ' + left[1] + ' all alone. Did you see?' : left[0] === 'weed' ? 'A whole stretch of track is empty. Mark it.' : 'There is another pack without a car.'); X.later(6000, function () { sent = false; X.say(X.askFor()); }); },
        win: function () { fx.boom(st, 'confetti', 50, 72, { n: 46, colors: KIT }); fx.punch(st, 50, 68, 1.06); X.say(X.index === X.total - 1 ? 'You see the whole field at a glance.' : 'Spotted! Nobody hides from you.'); }
      };
    }
  };

  S.shell.add('trackmeet', function (spec) {
    var of = function (f) { return function (G) { var v = KIND[G.r.kind][f]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('trackmeet', spec, {
      picks: ['⚡', '🔥', '🐢', '🦩', '🌵', '🚀'], pickKey: 'badges', pickLabel: 'Pick this badge', lines: ['Pick your team badge.', 'Warm up! Tap 3 times.'], intro: 'Pick your team badge. Then warm up!', host: '🏁', hostLabel: 'The coach', emoji: '🏁', done: 'What a meet.', last: 'Final heat. No help this time.', askSize: 4, cheerAt: [50, 46],
      read: function (o, name, spec) { var k = KIND[o.kind || spec.kind]; if (!k) fail('trackmeet', name + ' needs kind: ' + Object.keys(KIND).join(', ')); return k.read(o, name); },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: of('lesson'), how: of('how'), steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip, G); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { var f = KIND[r.kind].ready; return f ? f(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, CR = K.view(X, 0, 24, 100, 13, 3, true), V = K.view(X, 0, 26, 100, 72, 4, true), taps = 0, ph = 0.7, sweat = 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 56, x: 50, y: 66, label: 'The runner', hand: [58, 72], onTap: function (n) { taps = n; sweat = 1; fx.boom(st, 'dust', 48, 92, { n: 10 + n * 4 }); (function go(k) { ph += 0.42; X.draw(); if (k < 14 + n * 4 && !fx.calm && X.step() === 1) X.sk.after(30, function () { go(k + 1); }); })(0); } });
        var H = KIND[X.r.kind].scene(X, {}, V), draw = H.draw, win = H.win;
        H.draw = function () {
          // the stands fill up, round after round, and jump up on a win
          var n = 5 + X.index * 5 + (X.won() ? 6 : 0), s = ''; if (X.index > 1) s += P.crowd(2, 30.4, 96, Math.min(24, n), X.won(), 5); s += P.crowd(X.index ? 1 : 20, 33.4, X.index ? 98 : 60, Math.min(26, n + 2), X.won(), 9); CR.set(s);
          if (X.started()) { draw(); return; }
          V.set(P.glow(50, 70, 34, '#fff6c9', 0.7) + D.oval(50, 91, 22, 3, 'rgba(60,15,8,.25)') + run(48, 90, 2.5, 0, ph) + (X.step() ? D.pic(X.pick(), 50.6, 62.4, 7) : '') + (sweat && X.step() === 1 ? D.poly([[62, 44], [63.4, 47.4], [60.6, 47.4]], '#4fb9e0') + D.poly([[66, 50], [67.2, 53], [64.8, 53]], '#4fb9e0') : '') + (X.step() ? onTrack(50, 96.6, ['Lane 1: you', 'Knees up!', 'Knees higher!', ''][taps], 4) : onTrack(50, 96.6, 'Lane 1: you', 4)));
        };
        H.win = function () { win(); sound('toot'); if (X.index === X.total - 1) fx.finale(X, KIT); };
        return H;
      }
    });
  });
})();
