/* Sidekick game shell: copycat. Copy Cat: a grumpy office cat and his copier. It sits on core.js, look.js, pieces.js.
   5 × 7 is 5 sheets with 7 mice on each. One sheet hangs on the line already. Pull the lid down: every slam makes one more sheet with just as many mice.
   Then everybody in the office takes one sheet. Too many sheets? The mice hop off the paper and run off with his hat. Too few? Somebody has none.
     kind: 'copy', n: 5, size: 7                  one sheet of 7 hangs there. 4 slams make it 5 sheets. The trap (5 more slams, 6 sheets) makes itself.
     kind: 'copy', n: 4, size: 6, blank: true     the first sheet is empty: stamp 6 things on it first
     kind: 'copy', n: 5, size: 3, have: 3         3 sheets hang there. Make it 5
     kind: 'copy', n: 1, size: 8, have: 2         one sheet too many: feed it to the shredder
     kind: 'form', n: 4, size: 6                  the sheets are there. Stamp the order that makes them: 4 × 6 = 24. Then the copier does what the form says. The
                                                  trap is 6 × 4 = 24: six sheets of 4, and nobody has the right one. size may be 0 and 1
     kind: 'form', n: 4, size: 6, wrote: true     Copy Cat filled the form in already, the other way round. The child mends it. wrote: 'right': he had it right
   Round keys: kind, n (sheets, 1 to 8), size (on each, 0 to 9), blank, have, wrote, what (mouse, fish, frog, chick, bug, octopus, duck, bee); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), ties (six emoji the cat likes), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2b2f45', heads = 0;
  var WHAT = { mouse: ['🐭', 'mouse', 'mice'], fish: ['🐟', 'fish', 'fish'], frog: ['🐸', 'frog', 'frogs'], chick: ['🐥', 'chick', 'chicks'], bug: ['🐞', 'bug', 'bugs'], octopus: ['🐙', 'octopus', 'octopuses'], duck: ['🦆', 'duck', 'ducks'], bee: ['🐝', 'bee', 'bees'] };
  var CREW = ['🐮', '🐷', '🦊', '🐰', '🐻', '🐨', '🐵', '🐼'];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };
  var name = function (r, k) { return WHAT[r.what][k === 1 ? 1 : 2]; }, sheets = function (n) { return n + (n === 1 ? ' sheet' : ' sheets'); };

  // ---- Copy Cat: orange, round, and not in the mood. (x, y) is the middle of his bottom edge, 34 tall at size 1
  var cat = function (x, y, s, mood, o) {
    o = o || {}; var g = P.grad(['#ffc27a', '#f59a45', '#d97a2a'], 'ball'), t = g.def, wow = mood === 'wow', yay = mood === 'yay', i;
    t += D.path('M9 -3q9 1 8 -9 -.6 -6 -4 -6', 'none', 'stroke="#d97a2a" stroke-width="3.600"') + D.path('M13.300 -18q-2 .4 -2 2.200', 'none', 'stroke="#fff3e0" stroke-width="3"') + D.oval(0, 0, 12, 1.600, 'rgba(20,20,50,.22)');
    t += D.path('M-10 0q-2 -13 4 -18h12q6 5 4 18 -10 2 -20 0z', g.url) + D.oval(0, -6, 5.600, 6.400, '#fff3e0') + D.oval(-5.500, -0.8, 4, 1.900, '#ffd9a8') + D.oval(5.500, -0.8, 4, 1.900, '#ffd9a8');
    t += D.path('M-1.600 -16h3.200l-.7 2.200 1.500 7 -2.400 2.400 -2.400 -2.400 1.500 -7z', '#3f6fd8', 'stroke="#274a9c" stroke-width=".4"');
    t += D.path('M-10.500 -24l-1 -9.500 8 4.500zM10.500 -24l1 -9.500 -8 4.500z', '#f59a45', 'stroke="#f59a45" stroke-width="1"') + D.path('M-9.600 -26.500l-.7 -4.800 4.200 2.600zM9.600 -26.500l.7 -4.800 -4.200 2.600z', '#ffb3b8') + D.oval(0, -22.500, 12, 9.200, g.url);
    for (i = -1; i <= 1; i++) t += D.line(i * 2.300, -31, i * 1.800, -28.300, '#c4661f', 1.200); t += D.line(-11.600, -22.500, -9.400, -22.300, '#c4661f', 1) + D.line(11.600, -22.500, 9.400, -22.300, '#c4661f', 1) + D.line(-11.400, -20.200, -9.300, -20.300, '#c4661f', 1) + D.line(11.400, -20.200, 9.300, -20.300, '#c4661f', 1);
    [-4.700, 4.700].forEach(function (e, k) { var q = k ? -1 : 1; if (yay) { t += D.path('M' + (e - 2) + ' -23q2 -2.800 4 0', 'none', 'stroke="' + INK + '" stroke-width="1"'); return; } t += D.circ(e, -23.400, wow ? 3.100 : 2.600, '#eaff9e') + D.oval(e + (o.look || 0), -23.300, wow ? 0.7 : 0.9, wow ? 1 : 2, INK); if (!wow) t += D.path('M' + (e - 3.200) + ' ' + (-23.900 - q * 1) + 'q3.200 -4 6.400 0l0 ' + q * 2 + 'z', '#e88d38') + D.line(e - 3, -23.900 - q, e + 3, -23.900 + q, INK, 0.7); });
    t += D.oval(-3, -18, 3.700, 2.700, '#fff3e0') + D.oval(3, -18, 3.700, 2.700, '#fff3e0') + D.path('M-1.300 -20.300h2.600l-1.300 1.600z', '#ff8fa0') + (wow ? D.oval(0, -16.400, 1.500, 1.900, '#7a2b3c') : D.path(yay ? 'M-3.400 -18q3.400 3.800 6.800 0' : 'M-2.800 -16.800q2.800 -1.700 5.600 0', yay ? '#7a2b3c' : 'none', 'stroke="' + INK + '" stroke-width=".6"')) + [-1, 1].map(function (k) { return D.line(k * 6, -18.300, k * 14, -19.500, '#fff3e0', 0.4) + D.line(k * 6, -17.300, k * 14, -16.500, '#fff3e0', 0.4); }).join('');
    if (o.hat) t += D.pic(o.hat, 0, -34, 9); if (o.paw) t += D.path('M-8 -13q-7 0 -11 ' + o.paw, 'none', 'stroke="#f59a45" stroke-width="4.600"') + D.circ(-19.500, -13 + o.paw, 2.700, '#fff3e0'); if (o.mug) t += D.pic('☕', 9.500, -9, 8);
    return P.at(x, y, s, o.more ? '<g ' + o.more + '>' + t + '</g>' : t);
  };
  // a sheet of paper with n things in tidy rows of three. (x, y) is its middle, 15 wide and 18 tall
  var sheet = function (x, y, n, e, o) {
    o = o || {}; var cols = n < 5 ? 2 : 3, rows = Math.ceil(n / cols), i, s = '', z = n < 5 ? 5.700 : 4.300, dx = n < 5 ? 6 : 4.500, dy = n < 5 ? 6.400 : 4.900;
    s += D.rect(-7.200, -8.500, 15, 18, 'rgba(40,40,80,.2)', 0.8) + D.path('M-7.500 -9h12l3 3v15h-15z', o.tint || '#ffffff', 'stroke="' + (o.edge || '#c9cfe0') + '" stroke-width="' + (o.edge ? 1 : 0.4) + '"') + D.path('M4.500 -9v3h3z', '#dfe4f0');
    for (i = 0; i < n; i++) s += D.pic(e, ((i % cols) - (Math.min(cols, n - Math.floor(i / cols) * cols) - 1) / 2) * dx, 0.6 + (Math.floor(i / cols) - (rows - 1) / 2) * dy, z);
    return P.at(x, y, 1, o.more ? '<g ' + o.more + '>' + s + '</g>' : s);
  };
  var peg = function (x, y) { return D.rect(x - 0.8, y - 11.400, 1.600, 4, '#ff7a59', 0.5); };
  // the copier. open: how far the lid is up (0 to 1). glow: the light runs under it. show: what stands on its screen
  var copier = function (open, glow, show, o) {
    o = o || {}; var a = P.grad(['#eef2fa', '#c4cde2']), b = P.grad(['#8fa0c4', '#6a7aa3']), s = a.def + b.def, an = -open * 34;
    s += D.oval(31, 112.500, 27, 2, 'rgba(20,20,50,.25)') + D.rect(6, 89, 50, 23, b.url, 3) + D.rect(9, 97, 44, 5, '#4f5d85', 1.400) + D.rect(9, 104.500, 44, 5, '#4f5d85', 1.400) + D.rect(27, 98.600, 8, 1.600, '#c4cde2', 0.8) + D.rect(27, 106.100, 8, 1.600, '#c4cde2', 0.8) + D.rect(4, 84, 54, 8, a.url, 2.400, 'stroke="#9aa7c7" stroke-width=".5"');
    s += D.rect(8, 82.600, 32, 2.200, glow ? '#d6ffb0' : '#bfe9f2', 0.8) + (glow ? P.glow(24, 82, 26, '#d8ff8a', 0.95) : '');
    s += '<g transform="rotate(' + an.toFixed(1) + ' 7 83)">' + D.rect(5, 77.500, 38, 5.200, a.url, 2, 'stroke="#9aa7c7" stroke-width=".6"') + D.rect(38.500, 78.700, 6.500, 2.800, '#ff7a59', 1.200) + '</g>';
    s += D.rect(43, 71.500, 21, 13, '#33405f', 2, 'stroke="#eef2fa" stroke-width="1"') + K.txt(53.500, 80, show, String(show).length > 5 ? 5.400 : 6.600, '#c8ffb8') + D.circ(53, 88, 1.300, '#58d68d') + D.circ(49, 88, 1.300, '#ffc93c');
    return s;
  };
  var shredder = function (x, y, shake) { return D.oval(x, y + 0.4, 9, 1.500, 'rgba(20,20,50,.25)') + D.path('M' + (x - 7) + ' ' + (y - 13) + 'h14l-1.500 13h-11z', '#5fb7a8', 'stroke="#3f8f83" stroke-width=".5"') + D.rect(x - 8.500, y - 18.500, 17, 6.500, '#33405f', 2) + D.rect(x - 6, y - 17.300, 12, 1.400, '#11182b', 0.6) + [-4, -1.300, 1.300, 4].map(function (k) { return D.path('M' + (x + k - 1) + ' ' + (y - 14.300) + 'l1 2 1 -2z', '#ffffff'); }).join('') + D.circ(x - 3, y - 7.500, 1.200, '#ffffff') + D.circ(x + 3, y - 7.500, 1.200, '#ffffff') + D.circ(x - 3, y - 7.300, 0.6, INK) + D.circ(x + 3, y - 7.300, 0.6, INK) + D.path('M' + (x - 2) + ' ' + (y - 4.600) + 'q2 ' + (shake ? 2.600 : 1.300) + ' 4 0', shake ? '#7a2b3c' : 'none', 'stroke="' + INK + '" stroke-width=".5"'); };

  K.look('copycat', { world: 'none|none|0||wood|0', host: '🐱', fx: 'thud', face: function (mood) { var id = 'ccf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#bfe8dc"/><g clip-path="url(#' + id + ')">' + P.at(50, 121, 3.250, cat(0, 0, 1, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm', {})) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(['#cdeee2', '#a9ddcd']), f = P.grad(['#e8b65c', '#cf9540']), s = g.def + f.def + D.rect(0, 0, 100, T, g.url), i;
    for (i = 0; i < 10; i++) s += D.rect(i * 10 + 4, 0, 2.600, T, '#ffffff', 0, 'opacity=".16"');
    // a window with blinds, a clock that is always at five, and a chart that goes down
    s += D.rect(6, 2, 25, 20, '#8fd8ff', 1.200, 'stroke="#ffffff" stroke-width="1.600"') + P.cloud(17, 13, 0.6); for (i = 0; i < 4; i++) s += D.rect(6, 3 + i * 2.500, 25, 1.300, '#ffffff', 0.3, 'opacity=".85"');
    s += D.circ(47, 11, 6.500, '#ffffff', 'stroke="#33405f" stroke-width="1.200"') + D.line(47, 11, 47, 6.600, INK, 0.7) + D.line(47, 11, 48.700, 13.900, INK, 1) + D.rect(62, 3, 17, 16, '#ffffff', 1, 'stroke="#c98f57" stroke-width="1.200"') + D.path('M64 6l4 3 3 -1.500 6 8', 'none', 'stroke="#e4572e" stroke-width="1"');
    s += D.rect(0, t + 92, 100, T, f.url) + D.rect(0, t + 90.500, 100, 2.200, '#ffffff', 0, 'opacity=".8"'); for (i = 0; i < 26; i++) s += D.circ((i * 37 + 9) % 100, t + 97 + (i * 13) % 34, 0.7, '#b57f2f', 'opacity=".5"');
    return s + D.pic('🪴', 94, t + 85, 12);
  } });

  // ---- where sheet number i hangs: five on a line, and the second line starts at the right, clear of the lid
  var spot = function (i) { return [i < 5 ? 12 + i * 19 : 88 - (i - 5) * 19, i < 5 ? 38.500 : 61]; };
  var ropes = function (n) { var s = D.path('M0 28.500Q50 31 100 28.500', 'none', 'stroke="#8a6a4a" stroke-width=".7"'); return s + (n > 5 ? D.path('M0 51Q50 53.500 100 51', 'none', 'stroke="#8a6a4a" stroke-width=".7"') : ''); };
  // everybody who works here takes one sheet
  var crew = function (i, sad) { var q = spot(i); return D.circ(q[0] + 6.500, q[1] + 8, 4.500, '#ffffff', 'stroke="' + (sad ? '#ff7a59' : '#58c08a') + '" stroke-width="1"') + D.pic(CREW[i % 8], q[0] + 6.500, q[1] + 8, 7, sad ? 'class="k-shake"' : 'class="k-bob"'); };
  var hop = function (X, from, e, k, n) { for (var i = 0; i < n; i++) (function (i) { X.sk.after(i * 90, function () { fx.fly(X.stage, e, from, [i % 2 ? 108 : -8, 96 + (i * 7) % 20], { size: 7, ms: 900 + i * 60, high: 16, spin: i % 3 ? 0 : 1 }); }); })(i); };
  // all the animals that got loose today look out from under the picture
  var loose = function (X, y) { return (X.memo.loose || []).map(function (e, i) { return D.pic(e, 14 + (i % 5) * 8.500, y + Math.floor(i / 5) * 7.500, 6, 'class="k-bob" style="animation-delay:-' + i * 0.37 + 's"'); }).join(''); };
  var free = function (X, r) { X.memo.loose = (X.memo.loose || []).concat([WHAT[r.what][0], WHAT[r.what][0]]).slice(0, 10); };

  var KIND = {
    // ------------------------------------------------------------------ slam the lid until there are n sheets in all
    copy: {
      read: function (o, no) { var have = o.have || 1; if (!int(o.n, 1, 8) || !int(o.size, 1, 9)) no('needs `n` (sheets, 1 to 8) and `size` (on each, 1 to 9)'); if (!int(have, 1, 6) || have === o.n || have + o.n > 10) no('needs `have` that is not n, and at most 10 sheets with n more'); if (o.blank && have !== 1) no('starts with one sheet when it is `blank`'); return { n: o.n, size: o.size, have: have, blank: !!o.blank, trap: have + o.n, sort: o.blank ? 'blank' : have > o.n ? 'shred' : have > 1 ? 'have' : 'plain' }; },
      data: function (r) { return { s: r.have, m: r.blank ? 0 : r.size }; }, height: 115, action: 'Hand them out!',
      say: function (r) { return r.blank ? 'Tap the empty sheet to stamp on it. Then copy it with the lid.' : r.sort === 'shred' ? 'Pull the lid to copy. Feed the shredder to take one away.' : 'Pull the lid down. Every slam makes one more sheet.'; },
      ask: function (r) { return r.blank ? 'The boss wants ' + r.n + ' × ' + r.size + ' ' + name(r) + '. Start with the first sheet!' : 'The boss wants ' + r.n + ' × ' + r.size + ' ' + name(r) + '. ' + (r.have === 1 ? 'One sheet hangs here.' : r.have + ' sheets hang here.'); },
      win: function (r) { return sheets(r.n) + ' of ' + r.size + ': ' + r.n + ' × ' + r.size + ' = ' + r.n * r.size + ' ' + name(r, r.n * r.size) + '.'; },
      why: function (r) { return r.n + ' × ' + r.size + ' is ' + sheets(r.n) + ' in all. Count the ' + (r.have === 1 ? 'first one' : r.have + ' that hung there') + ' too!'; },
      tell: function (r, d) { return KIND.copy.trap(r, d) ? null : d.m !== r.size ? 'Look at the second number: ' + r.size + ' on every sheet.' : d.s > r.n ? 'Too many! ' + r.n + ' × ' + r.size + ' is ' + sheets(r.n) + ' in all.' : 'Too few! ' + r.n + ' × ' + r.size + ' is ' + sheets(r.n) + ' in all.'; },
      how: function (r) { return r.blank ? ['Stamp ' + r.size + ' ' + name(r, r.size) + ' on the first sheet.', { at: r.size + 1, say: 'Now slam the lid. It copies the whole sheet.' }] : r.sort === 'shred' ? ['The shredder eats one sheet.', { at: 1, say: 'Only ' + sheets(r.n) + ' may hang there.' }] : ['Every slam copies the whole sheet.', { at: 1, say: 'Stop when ' + r.n + ' sheets hang there.' }]; },
      lesson: function (r) { var k = r.blank ? r.size : 0, l = [r.n + ' × ' + r.size + ' means ' + sheets(r.n) + ' with ' + r.size + ' on each.']; if (r.n < r.have) return l.concat([{ at: 1, say: 'Count what hangs there. ' + r.n + ' and no more!' }]); return l.concat([{ at: k + 1, say: r.have === 1 ? 'The first sheet counts too: 1, 2 ...' : r.have + ' hang there already. Count on: ' + (r.have + 1) + ' ...' }, { at: k + r.n - r.have, say: 'Stop at ' + r.n + '. That makes ' + r.n * r.size + ' ' + name(r) + '.' }]); },
      steps: function (r, slip) { var out = [], to = slip ? r.trap : r.n; if (r.blank) out.push({ tap: 'first', times: r.size }); if (to > r.have) out.push({ tap: 'lid', times: to - r.have }); if (to < r.have) out.push({ tap: 'shred', times: r.have - to }); return out; },
      check: function (r, d) { return d.s === r.n && d.m === r.size; }, trap: function (r, d) { return d.s === r.trap && d.m === r.size; }, ready: function (r, d) { return d.moved && d.m > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, e = WHAT[r.what][0], open = 1, glow = false, out = false, busy = null, bite = 0, mood = 'calm', wig = false, paw = 0;
        var back = function () { out = false; mood = 'calm'; wig = false; }, box = function () { return '<svg viewBox="-9 -10 18 20" style="width:100%;height:100%">' + sheet(0, 0, d.m, e) + '</svg>'; };
        var snap = function () { if (busy) busy(); glow = true; busy = tween(X, 420, function (k) { open = k < 0.35 ? 1 - k / 0.35 : (k - 0.35) / 0.65; paw = open < 0.5 ? 9 : 0; glow = k < 0.8; paint(); }, function () { open = 1; glow = false; paw = 0; paint(); }); };
        var slam = function () {
          if (r.blank && !d.m) { sound('toot'); snap(); fx.boom(st, 'smoke', 30, 80, { n: 6 }); X.say('Nothing to copy yet! Stamp on the first sheet.'); return; } if (d.s >= 10) { sound('no'); X.say('The line is full!'); return; } if (out) back(); d.s += 1; d.moved = true; sound('chop'); var q = spot(d.s - 1); snap();
          fx.shake(st, 0.5); fx.fly(st, '', [30, 86], q, { html: box(), size: 19, ms: 440, high: 12 }); fx.boom(st, 'spark', 24, 82, { n: 12, colors: ['#d8ff8a', '#ffffff'] }); if (X.help || X.demo) fx.note(st, q[0], q[1], d.s, '#33405f');
        };
        var shred = function () { if (d.s <= 1) { if (r.blank && d.m) { d.m -= 1; d.moved = d.m > 0; sound('tick'); fx.boom(st, 'dust', 12, 38, { n: 6 }); return; } sound('no'); X.say('Yuck! Leave him the last sheet.'); return; } if (out) back(); var q = spot(d.s - 1); d.s -= 1; d.moved = d.s !== r.have || r.blank; sound('toot'); bite = 1; fx.fly(st, '', q, [89, 98], { html: box(), size: 17, ms: 380, high: 6, then: function () { fx.boom(st, 'confetti', 89, 104, { n: 22, colors: ['#ffffff', '#e8ecf6', '#c9cfe0'] }); } }); X.sk.after(700, function () { bite = 0; paint(); }); };
        K.hot(X, 'lid', 25, 74, 40, 18, 'The lid of the copier. It makes one more sheet', slam); K.hot(X, 'shred', 89, 104, 17, 20, 'The shredder. It takes one sheet away', shred, 12);
        if (r.blank) K.hot(X, 'first', 12, 38.500, 16, 19, 'Stamp one more on the first sheet', function () { if (d.s > 1) { sound('no'); X.say('It is copied already. Shred the copies first!'); return; } if (d.m >= 9) { sound('no'); X.say('No room for more!'); return; } if (out) back(); d.m += 1; d.moved = true; sound('pop'); fx.boom(st, 'ink', 12, 38, { n: 5 }); if (X.teach >= 1 || X.help) fx.note(st, 22, 36, d.m, '#33405f'); }, 12);
        // the finger pulls the lid down by its red handle
        K.touch(st, { x: 1, y: 27, w: 98, h: 32, z: 9, on: function () { return X.started() && !X.won() && d.s > 1; }, down: 'shred', right: 'shred', left: 'shred', tap: function () { return null; } });   // a sheet pulled off the line goes to the shredder
        K.touch(st, { x: 3, y: 60, w: 42, h: 27, z: 11, on: function () { return X.started() && !X.won(); }, down: 'lid', up: 'lid', left: 'lid', right: 'lid', tap: 'lid' });
        var paint = function () {
          var s = ropes(Math.max(d.s, out ? r.n : 0)), i, q, n = d.s, help = X.help || X.demo || X.won(), done = out || X.won();
          for (i = 0; i < n; i++) { q = spot(i); s += sheet(q[0], q[1], out && i >= r.n ? 0 : d.m, e, { edge: r.blank && !d.m ? '#ff9f43' : null, more: done && i >= r.n ? 'class="k-shake"' : '' }) + peg(q[0], q[1]); if (help && !done) s += D.circ(q[0] - 6.500, q[1] - 8, 2.700, '#33405f') + K.txt(q[0] - 6.500, q[1] - 6.700, i + 1, 3.800, '#ffffff'); }
          if (r.blank && !d.m && !done) s += K.txt(12, 41, 'tap', 4.600, '#e8762b', 'middle', ' class="k-glow"');
          if (done) for (i = 0; i < r.n; i++) { if (i >= n) { q = spot(i); s += D.rect(q[0] - 7.500, q[1] - 9, 15, 18, 'rgba(255,255,255,.25)', 1, 'stroke="#ff7a59" stroke-width=".8" stroke-dasharray="1.600 1.200"') + K.txt(q[0], q[1] + 2.600, '?', 9, '#ff7a59'); } s += crew(i, i >= n || d.m !== r.size); }
          s += copier(open, glow, r.n + ' × ' + r.size, {}) + loose(X, 96) + cat(72.500, 113, 0.800, mood, { hat: wig ? '' : X.pick(), paw: paw, look: -0.7 }) + shredder(90, 113, bite);
          V.set(s);
        };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo && (!X.teach || d.moved)) return null; if (r.blank && d.s === 1 && d.m < r.size) return [15, 43]; return d.s < r.n ? [38, 66] : d.s > r.n ? [92, 107] : null; },
          miss: function () { var more = d.s - r.n; out = true; mood = 'wow'; if (d.m !== r.size) X.say('Everybody wanted ' + r.size + ' on a sheet. They got ' + d.m + '!'); else if (more > 0) { X.say(more === 1 ? 'One sheet is left. The ' + name(r) + ' hop off and run!' : sheets(more) + ' are left. The ' + name(r) + ' hop off and run!'); hop(X, spot(d.s - 1), e, 0, Math.min(10, more * r.size)); wig = true; fx.fly(st, X.pick(), [72, 86], [110, 70], { size: 9, ms: 1200, high: 14 }); fx.shake(st, 1); } else X.say(-more === 1 ? 'Oh no, somebody has no sheet!' : -more + ' of us have no sheet!'); X.later(5600, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; for (var i = 0; i < r.n; i++) (function (i) { X.sk.after(200 + i * 160, function () { sound('pop'); fx.boom(st, 'spark', spot(i)[0], spot(i)[1], { n: 10 }); }); })(i); X.sk.after(500 + r.n * 160, function () { hop(X, [50, 45], e, 0, 9); free(X, r); paint(); }); } };
      }
    },
    // ------------------------------------------------------------------ write the order that makes just these sheets
    form: {
      read: function (o, no) { if (!int(o.n, 2, 8) || !int(o.size, 0, 9) || o.n === o.size) no('needs `n` (sheets, 2 to 8) and `size` (on each, 0 to 9), not the same'); var a = [o.n, o.size, o.n * o.size, o.n + o.size], t = [], more = [10, 12, 8, 2, 15, 1]; a.concat(more).forEach(function (v) { if (t.length < 5 && t.indexOf(v) < 0) t.push(v); }); t.sort(function (p, q) { return p - q; }); return { n: o.n, size: o.size, all: o.n * o.size, stamps: t, wrote: o.wrote || '', sort: o.wrote ? 'wrote' : o.size === 0 ? 'none' : o.size === 1 ? 'one' : 'plain' }; },
      data: function (r) { return { v: r.wrote === 'right' ? [r.n, r.size, r.all] : r.wrote ? [r.size, r.n, r.all] : [-1, -1, -1] }; }, height: 121, action: 'Copy that!',
      say: function () { return 'Stamp the form so that the copier makes just these sheets.'; },
      ask: function (r) { return r.wrote ? 'Copy Cat wrote this order. Will it make just these sheets?' : 'Write the order that makes these sheets again!'; },
      win: function (r) { return sheets(r.n) + ' with ' + r.size + ' on each: ' + r.n + ' × ' + r.size + ' = ' + r.all + '.'; },
      why: function (r) { return r.size + ' × ' + r.n + ' makes ' + sheets(r.size) + ' of ' + r.n + '. We need ' + sheets(r.n) + ' of ' + r.size + '!'; },
      tell: function (r, d) { var v = d.v; return KIND.form.trap(r, d) ? null : v[0] === r.n && v[1] === r.size ? 'The order is right. Now count everything on the sheets!' : 'First how many sheets, then how many on each one.'; },
      how: function (r) { return ['Drag a stamp to the first box: how many sheets?', { at: 1, say: 'Second box: how many on one sheet?' }, { at: 2, say: 'Last box: how many in all?' }]; },
      lesson: function (r) { return ['Count the sheets first: ' + r.n + '.', { at: 1, say: 'Now look at one sheet: ' + r.size + ' on it.' }, { at: 2, say: r.n + ' × ' + r.size + ' is ' + (r.size ? Array(r.n + 1).join(r.size + ' + ').slice(0, -3) + ' = ' + r.all : 'nothing at all: 0') + '.' }]; },
      steps: function (r, slip) { return (slip ? [r.size, r.n, r.all] : [r.n, r.size, r.all]).map(function (v, i) { return { drag: 's' + r.stamps.indexOf(v), to: 'box' + i }; }); },
      check: function (r, d) { return (r.wrote !== 'right' || !!(d.moved || d.went)) && d.v[0] === r.n && d.v[1] === r.size && d.v[2] === r.all; }, trap: function (r, d) { return d.v[0] === r.size && d.v[1] === r.n && d.v[2] === r.all; }, ready: function (r, d) { return d.v.every(function (q) { return q >= 0; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, e = WHAT[r.what][0], BX = [20, 50, 80], BY = 86, out = false, mood = 'calm', back = function () { out = false; mood = 'calm'; };
        BX.forEach(function (x, k) { st.zone({ id: 'box' + k, x: x - 12, y: BY - 10, w: 24, h: 20, look: 'ghost', layout: 'free', label: ['How many sheets', 'How many on each', 'How many in all'][k], showLabel: false, accepts: 'stamp', onDrop: function (sp) { sp.home(); if (X.won() || !X.started()) return; X.act(function () { if (out) back(); d.v[k] = sp.value; d.moved = true; sound('chop'); fx.shake(st, 0.6); fx.boom(st, 'dust', x, BY + 6, { n: 10, colors: ['#5b6fd6', '#8b9bf0'] }); })(); } }).el.style.opacity = 0; });
        r.stamps.forEach(function (v, i) { X.g(st.sprite({ id: 's' + i, html: '<svg viewBox="-8.500 -10.500 17 21" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 9.800, 7, 1, 'rgba(20,20,50,.25)') + D.circ(0, -7.300, 3.300, '#d98a4a') + D.oval(-1, -8.400, 1, 0.7, '#ffd9b0') + D.path('M-1.800 -5h3.600l1.400 4.200h-6.400z', '#b5703c') + D.rect(-7.800, -1.200, 15.600, 10.600, '#c23b5a', 1.600) + D.rect(-6.800, -0.4, 13.600, 8.800, '#fff1f3', 1.200) + K.txt(0, 6.700, v, 7.600, '#4256c9') + '</svg>', w: 17, h: 21, x: 12 + i * 19, y: 109, z: 15, drag: true, kind: 'stamp', value: v, label: 'Stamp ' + v })); });
        var paint = function () {
          var s = '', i, q, a = out ? d.v[0] : r.n, b = out ? d.v[1] : r.size, m = Math.max(a, r.n), help = X.teach >= 1 || X.help || X.won(); s += ropes(Math.min(10, m));
          for (i = 0; i < Math.min(10, m); i++) { q = spot(i); if (i < a) s += sheet(q[0], q[1], Math.min(9, b), e, { more: out ? 'class="k-pop"' : '' }) + peg(q[0], q[1]); else s += D.rect(q[0] - 7.500, q[1] - 9, 15, 18, 'rgba(255,255,255,.25)', 1, 'stroke="#ff7a59" stroke-width=".8" stroke-dasharray="1.600 1.200"') + K.txt(q[0], q[1] + 2.600, '?', 9, '#ff7a59'); if (i < r.n && (out || X.won())) s += crew(i, out && (i >= a || b !== r.size)); }
          s += D.rect(3.500, 74, 94, 24, 'rgba(40,40,80,.2)', 2) + D.rect(3, 73, 94, 24, '#fffdf2', 2, 'stroke="#d9c79a" stroke-width=".6"') + D.rect(3, 73, 94, 3, '#8fa3e8', 1.500);
          BX.forEach(function (x, k) { var v = d.v[k]; s += D.rect(x - 9.500, 78, 19, 14, v < 0 ? '#f3f5fd' : '#ffffff', 1.400, 'stroke="#8fa3e8" stroke-width=".8"' + (v < 0 ? ' stroke-dasharray="1.800 1.400"' : '')) + (v < 0 ? '' : '<g transform="rotate(' + [-4, 3, -3][k] + ' ' + x + ' 85)">' + K.txt(x, 89, v, 10.500, '#4256c9') + '</g>') + (help ? K.txt(x, 95.700, ['sheets', 'on each', 'in all'][k], 3.400, '#5a6078') : ''); });
          s += K.txt(35, 88, '×', 9, INK) + K.txt(65, 88, '=', 9, INK); if (r.n <= 5 && !(out && a > 5)) s += cat(82, 73.500, 0.530, mood, { hat: X.pick(), look: -0.6 }) + copierSmall(30, 73.500);
          V.set(s);
        };
        var copierSmall = function (x, y) { return D.rect(x - 11, y - 10, 22, 10, '#8fa0c4', 1.400) + D.rect(x - 12, y - 12.500, 24, 3.600, '#eef2fa', 1.200) + D.rect(x - 11.500, y - 15, 18, 2.600, '#c4cde2', 1) + D.rect(x - 8, y - 6.500, 16, 2, '#4f5d85', 0.7) + (X.won() ? P.glow(x, y - 12, 14, '#d8ff8a', 0.9) : ''); };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo) return X.teach >= 2 && !d.moved ? [BX[0] + 3, BY + 3] : null; var w = [r.n, r.size, r.all], i; for (i = 0; i < 3; i++) if (d.v[i] !== w[i]) return [15 + r.stamps.indexOf(w[i]) * 19, 113]; return null; },
          miss: function () { var v = d.v; if (v[0] === r.n && v[1] === r.size) { mood = 'wow'; X.say('Right sheets! But ' + v[2] + ' ' + name(r, v[2]) + ' in all? Count again.'); } else { out = true; mood = 'wow'; X.say(v[0] === 0 ? '0 sheets? The line is empty!' : 'The form says ' + sheets(v[0]) + ' with ' + v[1] + ' on each. Oh no!'); fx.shake(st, 0.8); for (var i = r.n; i < Math.min(10, v[0]); i++) hop(X, spot(i), e, 0, 2); } X.draw(); X.later(6400, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; for (var i = 0; i < r.n; i++) (function (i) { X.sk.after(200 + i * 160, function () { sound('pop'); fx.boom(st, 'spark', spot(i)[0], spot(i)[1], { n: 10 }); if (r.size) fx.note(st, spot(i)[0], spot(i)[1], (i + 1) * r.size, '#33405f'); }); })(i); X.sk.after(600 + r.n * 160, function () { if (r.size) hop(X, [50, 45], e, 0, 9); }); } };
      }
    }
  };

  S.shell.add('copycat', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('copycat', spec, {
      picks: ['🎩', '👑', '🎀', '🌸', '🧢', '🍄'], pickKey: 'ties', pickLabel: 'Copy Cat wears this', lines: ['Pick a hat for Copy Cat!', 'Pet him 3 times. He hates it!'], intro: 'Pick a hat for Copy Cat. Then pet him!',
      host: '🐱', hostLabel: 'Copy Cat', emoji: '🐱', done: 'All copied! Nap time.', last: 'Last one. You can do it!', askSize: 4.150, cheerAt: [50, 50],
      read: function (o, nm) { var no = function (t) { fail('copycat', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: copy or form'); if (o.what && !WHAT[o.what]) no('knows these: ' + Object.keys(WHAT).join(', ')); r = k.read(o, no); r.kind = o.kind; r.what = o.what || 'mouse'; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) { if (X.r.wrote === 'right' && !X.demo) { var D0 = X.d, see = function (e) { if (!X.stage.el.isConnected) { document.removeEventListener('click', see, true); return; } if (e.target.closest && e.target.closest('.sk-check')) D0.went = true; }; document.addEventListener('click', see, true); } if ((X.r.wrote) && !X.demo) X.sk.after(80, function () { if (X.started() && !X.won()) X.stage.changed(); });
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, toy = function (m) { return '<svg viewBox="-24 -42 48 46" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + cat(0, 0, 1.050, m, { hat: X.pick() }) + '</svg>'; };
        X.play({ html: toy('calm'), w: 58, h: 56, x: 50, y: 66, label: 'Copy Cat', hand: [57, 58], onTap: function (k, s) { if (k < 3) s.set({ html: toy(k < 3 ? (k % 2 ? 'wow' : 'calm') : 'yay'), w: 58, h: 56 }); sound(k < 3 ? 'toot' : 'ding'); fx.boom(X.stage, 'dust', 50, 60, { n: 6 + k * 4, colors: ['#f59a45', '#ffd9a8'] }); fx.punch(X.stage, 50, 66, 1.030); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? cat(50, 92, 1.400, 'calm', {}) : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy('calm'), w: 58, h: 56 }); };
        H.win = function () { win(); if (X.solo) fx.finale(X, ['#ffb057', '#8fa3e8', '#58c08a', '#ff7a59']); };
        return H;
      }
    });
  });
})();
