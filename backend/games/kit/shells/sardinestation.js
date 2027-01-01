/* Sidekick game shell: sardinestation. Sardine Station: rush hour under the sea. It sits on core.js, look.js, pieces.js.
   The subway cars are sardine tins, and every tin holds the same number of sardines (the divisor). Otto the octopus runs the station in white gloves.
     kind: 'rush', fish: 2448, tin: 24          swipe off the ten-decker train (100 tins), the train of 10 tins and single tins until nobody waits. Each track
                                                counts its trains, and the counts drop into tomorrow's order as digits: 1 and 2. Nobody took the 10 train, so its place
                                                closes up and reads 12. Drag Puff the pufferfish in: he puffs up as a 0 and shoves the 1 over to the hundreds, 102.
                                                The answer needs a 0 in it (up to 999). The trap makes itself: the answer with its zeros dropped
                                                or an answer from 11 to 99 without a 0: then Puff has to stay home (trap: 24 written as 204; give the round another tag)
     kind: 'sleep', fish: 672, tin: 16, first: 40       the night train, drawn to scale: a tin is a column of 16 beds. 40 tins (640 beds) stand there already and
                                                32 sardines wait. Pull Otto at the tail: 2 tins more, 40 + 2.   trap: 40 − 2
     kind: 'sleep', fish: 784, tin: 16, first: 50       too long: 800 beds, 16 are empty. Push one tin off, 50 − 1.   trap: 50 + 1
     kind: 'sleep', fish: 875, tin: 25          no train yet: hook on tens first, then the rest (30 + 5 and 40 − 5 are both fine).   trap: the rest the other way round
   Round keys: kind, fish (to 9,999), tin (11 to 60; 11 to 30 for sleep), first (tens); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), caps (six emoji for Otto), night (true: the lights are out), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#1d2f4a', GOLD = '#f2b632', dark = false, serial = 0;
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var com = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }, tins = function (n) { return com(n) + (n === 1 ? ' tin' : ' tins'); };

  // ---- Otto. (x, y) is where his arms touch the ground. grab: [x, y] in his own units, where one glove holds on
  var otto = function (x, y, s, mood, cap, grab) {
    var a = P.grad(['#ffb3c7', '#f0668f', '#c93b6e'], 'ball'), wow = mood === 'wow', yay = mood === 'yay', t = a.def, glove = function (gx, gy) { return D.circ(gx, gy, 1.500, '#ffffff', 'stroke="#c9d2e4" stroke-width=".3"') + D.circ(gx + 0.900, gy - 1.100, 0.600, '#ffffff'); };
    [[-8.500, -1.200, -5], [-4.600, 0.300, -3], [4.600, 0.300, 3], [8.500, -1.200, 5]].forEach(function (q, i) { t += D.path('M' + q[2] * 0.700 + ' -5q' + (q[2] * 0.200) + ' 4 ' + (q[0] - q[2] * 0.700) + ' ' + (q[1] + 5), 'none', 'stroke="' + (i % 2 ? '#d94c7d' : '#e65a88') + '" stroke-width="2.300"') + glove(q[0], q[1]); });
    if (grab) t += D.path('M-3 -7Q' + f2(grab[0] * 0.500) + ' ' + f2(grab[1] - 5) + ' ' + f2(grab[0]) + ' ' + f2(grab[1]), 'none', 'stroke="#e65a88" stroke-width="2.200"') + glove(grab[0], grab[1]);
    if (yay) t += D.path('M-4 -8q-6 -1 -7 -7M4 -8q6 -1 7 -7', 'none', 'stroke="#e65a88" stroke-width="2.200"') + glove(-11, -15.500) + glove(11, -15.500);
    t += D.path('M-6.200 -5.500q-2.600 -11.500 6.200 -12t6.200 12q-3 2.600 -6.200 2.600t-6.200 -2.600z', a.url) + D.oval(-4.300, -7.200, 1.100, 0.700, '#ff8aa8') + D.oval(4.300, -7.200, 1.100, 0.700, '#ff8aa8');
    [-2.200, 2.200].forEach(function (e) { t += D.oval(e, -9.600, 1.700, 2, '#ffffff') + (yay ? D.path('M' + (e - 1) + ' -9.300q1 -1.500 2 0', 'none', 'stroke="#2a1838" stroke-width=".7"') : D.circ(e + 0.300, -9.300, wow ? 0.600 : 1, '#2a1838') + D.circ(e, -9.800, 0.350, '#ffffff')); });
    t += wow ? D.oval(0, -5.800, 0.900, 1.100, '#7a1f45') : D.path('M-1.500 -6.400q1.500 1.700 3 0', yay ? '#7a1f45' : 'none', 'stroke="#7a1f45" stroke-width=".6"');
    t += D.path('M-5.800 -14.200q5.800 -2.400 11.600 0l.8 -3.300q-6.600 -3.800 -13.200 0z', '#23407a') + D.path('M-6 -13.900q6 -2.700 12 0l.3 1.200q-6.300 -2.400 -12.600 0z', '#16294f') + D.circ(0, -16.600, 1, '#ffd23f') + (cap ? D.pic(cap, 0, -20, 5) : '');
    return P.at(x, y, s, t);
  };
  // ---- Puff, who is a 0 when he puffs up. k 0 flat to 1 round
  var puff = function (x, y, r, k, num, more) {
    var g = P.grad(['#fff2a6', '#ffce3d', '#e89a1c'], 'ball'), t = g.def, i, a, ry = r * (0.620 + 0.380 * k), c = Math.cos, n = Math.sin;
    for (i = 0; i < 14; i++) { a = i / 14 * 6.283; t += D.poly([[c(a - 0.130) * r * 0.950, n(a - 0.130) * ry * 0.950], [c(a) * r * (1.050 + 0.170 * k), n(a) * ry * (1.050 + 0.170 * k)], [c(a + 0.130) * r * 0.950, n(a + 0.130) * ry * 0.950]], '#d98a14'); }
    t += D.path('M' + f2(r * 0.950) + ' 0l' + f2(r * 0.500) + ' ' + f2(-r * 0.380) + 'q-' + f2(r * 0.200) + ' ' + f2(r * 0.380) + ' 0 ' + f2(r * 0.760) + 'z', '#f0a020') + D.oval(0, 0, r, ry, g.url) + D.oval(0, r * 0.200 * k, r * 0.680, ry * 0.700, '#fffaf0');
    t += D.circ(-r * 0.520, -ry * 0.560, r * 0.200, '#ffffff') + D.circ(r * 0.520, -ry * 0.560, r * 0.200, '#ffffff') + D.circ(-r * 0.490, -ry * 0.530, r * 0.110, '#2a1838') + D.circ(r * 0.490, -ry * 0.530, r * 0.110, '#2a1838') + (num ? K.txt(0, r * 0.720, '0', r * 1.450, INK) : D.oval(0, -ry * 0.080, r * 0.150, r * 0.110, '#c9502e'));
    return P.at(x, y, 1, '<g ' + (more || '') + '>' + t + '</g>');
  };
  // ---- one sardine w long and h high, for patterns, and a big one for jokes
  var fish = function (x, y, w, h, c) { return D.path('M' + f2(x + w * 0.700) + ' ' + f2(y + h * 0.500) + 'L' + f2(x + w * 0.960) + ' ' + f2(y + h * 0.140) + 'V' + f2(y + h * 0.860) + 'z', c) + D.oval(x + w * 0.420, y + h * 0.500, w * 0.380, h * 0.400, c) + D.oval(x + w * 0.420, y + h * 0.660, w * 0.300, h * 0.200, '#ffffff', 'opacity=".6"') + D.circ(x + w * 0.190, y + h * 0.400, h * 0.110, '#14233d'); };
  var pal = function (x, y, s, c, prop, more) { return P.at(x, y, s, '<g ' + (more || '') + '>' + fish(-5, -2.500, 10, 5, c || '#7fa6cf') + (prop ? D.pic(prop, -3, -3.600, 4) : '') + '</g>'); };
  var pattern = function (x, y, w, h, body) { serial += 1; return { id: 'url(#sd' + serial + ')', def: '<defs><pattern id="sd' + serial + '" patternUnits="userSpaceOnUse" x="' + f2(x) + '" y="' + f2(y) + '" width="' + w.toFixed(3) + '" height="' + h.toFixed(3) + '">' + body + '</pattern></defs>' }; };
  // the heap of sardines that wait, jumbled, some of them with a hat. How high it is shows how many of `all` are still there
  var HATS = ['🎩', '👑', '🧢', '🎓'], crowd = function (x, y, w, h, n, all, z) {
    if (n <= 0) return ''; z = z || 1; serial += 1; var id = 'sdf' + serial, cx = 6.200 * z, cy = 2.900 * z, cols = Math.floor(w / cx), rows = Math.floor(h / cy), k = Math.max(Math.min(n, 3), Math.min(cols * rows, Math.round(n / all * cols * rows))), i, c, r, s = '<defs>' + ['#6f9ac8', '#8fb8dd', '#a9cbe6', '#5f8abb'].map(function (q, j) { return '<g id="' + id + j + '">' + fish(-4.200, -2, 8.400, 4, P.dark(q, 0.350)) + fish(-4.100, -2, 8, 3.700, q) + '</g>'; }).join('') + '</defs>', px, py;
    for (i = k - 1; i >= 0; i--) { r = Math.floor(i / cols); c = i % cols; px = x + (c + 0.500 + (r % 2 ? 0.350 : 0)) * cx * (w / (cols * cx)); py = y + h - (r + 0.550) * cy + ((i * 7) % 5 - 2) * 0.180 * z; s += '<use href="#' + id + (i * 5 + r) % 4 + '" transform="translate(' + f2(Math.min(x + w - 2 * z, px)) + ' ' + f2(py) + ') rotate(' + ((i * 37) % 41 - 20) + ') scale(' + ((i * 3 + r) % 5 < 2 ? -z : z) + ' ' + z + ')"/>' + ((i * 11 + r) % 9 === 4 ? D.pic(HATS[(i + r) % 4], px - 1.500 * z, py - 2.700 * z, 3.600 * z) : ''); }
    return s;
  };

  K.look('sardinestation', { world: 'none|none|0||bubble|1', host: '🐙', fx: 'whoosh', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="' + (dark ? '#2c3a72' : '#bdeaf0') + '"/>' + P.at(50, 83, 3.900, otto(0, 0, 1, mood === 'oh' ? 'wow' : mood === 'yay' ? 'yay' : 'happy')) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(dark ? ['#141c46', '#24306a', '#1a2352'] : ['#2f9fae', '#79cfd0', '#4bb1ba']), s = g.def + D.rect(0, 0, 100, T, g.url), i, j, c = dark ? '#ffffff' : '#ffffff', o = dark ? '.05' : '.16';
    for (j = 0; j < T / 5; j++) for (i = -1; i < 11; i++) s += D.rect(i * 10 + (j % 2) * 5 + 0.300, j * 5 + 0.300, 9.400, 4.400, c, 0.500, 'opacity="' + o + '"');
    // round windows with the sea outside
    [[12, 13, 9], [88, 13, 9], [50, 9, 7]].forEach(function (q, k) { var w = P.grad(dark ? ['#0b1436', '#1c3a72'] : ['#0f6fa8', '#57c2e6']); s += w.def + D.circ(q[0], q[1], q[2] + 1.600, dark ? '#59659c' : '#f3dfae') + D.circ(q[0], q[1], q[2], w.url) + P.fish(q[0] + (k ? -1 : 1), q[1] + 1, 0.500, ['#ff9f43', '#ff6f91', '#ffd23f'][k], k % 2).replace('class="k-bob"', '') + D.path('M' + (q[0] - q[2] * 0.600) + ' ' + (q[1] - q[2] * 0.300) + 'q1.500 -3.500 5 -4', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".7"'); });
    s += D.rect(24, 1.500, 52, 1, dark ? '#59659c' : '#f3dfae') + D.rect(0, t + 21, 100, T, dark ? '#10183a' : '#1f5f70', 0, 'opacity=".55"');
    return s;
  } });

  // the 0s sit after a track: slot 0 is before everything, slot 1 after the hundreds, 2 after the tens, 3 after the ones
  var cardsOf = function (d) { var out = [], i, k; for (k = 0; k < d.z[0]; k++) out.push({ v: 0, slot: 0 }); for (i = 0; i < 3; i++) { if (d.n[i]) out.push({ v: d.n[i], slot: i + 1, track: i }); for (k = 0; k < d.z[i + 1]; k++) out.push({ v: 0, slot: i + 1 }); } return out; };
  var wrote = function (d) { return cardsOf(d).map(function (c) { return c.v; }).join(''); }, W = [100, 10, 1], NAME = ['hundreds', 'tens', 'ones'];
  var gone = function (r, d) { return (d.n[0] * 100 + d.n[1] * 10 + d.n[2]) * r.tin; };

  var KIND = {};
  // -------------------------------------------------------------------- rush hour: send full trains, then write how many tins that was
  KIND.rush = {
    read: function (r, o, no) { r.ans = o.fish / o.tin; if (r.ans % 1 || r.ans < 10 || r.ans > 999 || r.ans > 99 && String(r.ans).indexOf('0') < 0) no('needs a `fish` ÷ `tin` that is a whole number from 10 to 999 with a 0 in it, or one from 11 to 99'); r.none = String(r.ans).indexOf('0') < 0; r.trap = r.none ? Math.floor(r.ans / 10) + '0' + r.ans % 10 : String(r.ans).replace(/0/g, ''); },
    data: function () { return { n: [0, 0, 0], z: [0, 0, 0, 0], hist: [] }; },
    say: 'Swipe off full trains until nobody waits. Is a place empty? Then Puff can hold it.', ask: function (r) { return com(r.fish) + ' sardines, ' + r.tin + ' in a tin. How many tins?'; }, action: 'Order for tomorrow!',
    win: function (r) { var a = String(r.ans).split('').map(Number), w = a.length === 3 ? NAME : NAME.slice(1); return com(r.fish) + ' ÷ ' + r.tin + ' = ' + r.ans + '. ' + (r.none ? 'Every place has its digit. No 0 needed!' : 'The 0 says: no ' + w.filter(function (q, i) { return a[i] === 0; }).join(', no ') + '.'); },
    why: function (r) { if (r.none) return 'Tens and ones both have a digit already. With a 0 in between, ' + r.ans + ' grows to ' + r.trap + '.'; var z = String(r.ans).length === 3 && String(r.ans)[1] === '0' ? 'tens' : 'ones'; return 'No ' + z + '? That place still needs a 0. Without it, ' + r.ans + ' shrinks to ' + r.trap + '.'; },
    tell: function (r, d) { var t = wrote(d); if (t === r.trap || t === String(r.ans)) return null; return +t === r.ans ? 'A 0 at the front holds nothing. Send Puff home.' : 'The order says ' + tins(+t) + '. Look which train nobody took.'; },
    how: function () { return ['Swipe a train and it leaves, if it is full.', { at: 1, say: 'The counts drop into the order. Is a place missing?' }]; },
    lesson: function (r) {
      var a = [Math.floor(r.ans / 100), Math.floor(r.ans / 10) % 10, r.ans % 10], out = [], k = 0, left = r.fish; W.forEach(function (w, i) { if (i === 0 && !a[0]) return; if (a[i]) { left -= a[i] * w * r.tin; out.push({ at: k, say: a[i] + (w === 1 ? ' single' : ' × ' + w) + (a[i] * w === 1 ? ' tin' : ' tins') + '. ' + (left ? com(left) + ' still wait.' : 'Nobody waits.') }); k += a[i]; } else if (i < 2 && left) out.push({ at: k, say: '10 tins need ' + com(10 * r.tin) + ' sardines. Too many! So 0 tens.' }); });
      return out.slice(0, 3).concat([{ at: k, say: r.none ? 'No place is empty. Puff can stay home: ' + r.ans + '.' : 'Puff holds the empty place: ' + r.ans + ', not ' + r.trap + '.' }]);
    },
    steps: function (r, slip) { var a = [Math.floor(r.ans / 100), Math.floor(r.ans / 10) % 10, r.ans % 10], out = []; a.forEach(function (v, i) { if (v) out.push({ tap: 't' + W[i], times: v }); }); if (r.none) { if (slip) out.push({ tap: 'seam1' }); } else if (!slip) String(r.ans).split('').forEach(function (c, i) { if (c === '0') out.push({ tap: 'seam' + i }); }); return out; },
    check: function (r, d) { return wrote(d) === String(r.ans) && gone(r, d) === r.fish; }, trap: function (r, d) { return wrote(d) === r.trap && gone(r, d) === r.fish; }, ready: function (r, d) { return gone(r, d) === r.fish; }
  };
  // -------------------------------------------------------------------- the night train: a first chunk of tens, and the rest: more, or too much?
  KIND.sleep = {
    read: function (r, o, no) { r.ans = o.fish / o.tin; r.first = o.first || 0; if (r.ans % 1 || r.ans < 11 || r.ans > 59 || r.ans % 10 === 0 || o.tin > 30) no('needs a `fish` ÷ `tin` from 11 to 59 that does not end in 0, and tins up to 30'); if (r.first && (r.first % 10 || Math.abs(r.ans - r.first) > 9)) no('needs a `first` in tens, less than 10 tins away'); r.t = r.first || Math.floor(r.ans / 10) * 10; r.trap = 2 * r.t - r.ans; r.max = Math.ceil(r.ans / 10) * 10 + 9; },
    data: function (r) { return { t: r.first, u: 0 }; },
    say: function (r) { return r.first ? 'Pull Otto: more tins, or fewer. One bed for each sardine.' : 'Hook on tens. Then pull Otto for the rest.'; },
    ask: function (r) { return com(r.fish) + ' sleepy sardines, ' + r.tin + ' in a tin. ' + (r.first ? r.first + ' tins are here.' : 'How many tins?'); }, action: 'Good night!',
    win: function (r, d) { var t = d ? d.t : r.t, u = r.ans - t, e = r.tin * t; return r.tin + ' × ' + t + ' = ' + com(e) + ', ' + r.tin + ' × ' + Math.abs(u) + ' = ' + Math.abs(u) * r.tin + '. ' + t + (u < 0 ? ' − ' : ' + ') + Math.abs(u) + ' = ' + r.ans + ' tins.'; },
    why: function (r) { return r.ans > r.t ? 'The rest still needs beds too. Add those tins, do not take them away.' : 'Those beds are empty. That is too much train, so take tins off.'; },
    tell: function (r, d) { var v = d.t + d.u, off = Math.abs(v - r.ans) * r.tin; if (v === 2 * d.t - r.ans) return d.t < r.ans ? 'After ' + d.t + ' tins, ' + com(r.fish - d.t * r.tin) + ' still wait. They need more tins!' : d.t + ' tins had empty beds. That was too much already!'; return tins(v) + ' of ' + r.tin + ' are ' + com(v * r.tin) + ' beds. ' + com(off) + (v < r.ans ? ' sardines have no bed.' : ' beds are empty.'); },
    how: function (r) { return r.first ? ['Look: does somebody wait, or are beds empty?', { at: 1, say: 'Pull Otto to add tins. Push him to take some off.' }] : ['Hook on ten tins at a time.', { at: r.t / 10, say: 'Then pull or push Otto for the rest.' }]; },
    lesson: function (r) { var t = r.t, u = r.ans - t, k = r.first ? 0 : t / 10; return [{ at: k, say: t + ' tins of ' + r.tin + ' make ' + com(t * r.tin) + ' beds.' }, { at: k, say: u > 0 ? u * r.tin + ' sardines still wait. That is ' + tins(u) + ' of ' + r.tin + '.' : -u * r.tin + ' beds are empty. That is ' + tins(-u) + ' too many.' }, { at: k + Math.abs(u), say: 'So ' + t + (u > 0 ? ' + ' : ' − ') + Math.abs(u) + ' = ' + r.ans + '.' }]; },
    steps: function (r, slip) { var out = [], u = (r.ans - r.t) * (slip ? -1 : 1); if (!r.first) out.push({ tap: 'more10', times: r.t / 10 }); out.push({ tap: u > 0 ? 'more1' : 'less1', times: Math.abs(u) }); return out; },
    check: function (r, d) { return d.t + d.u === r.ans; }, trap: function (r, d) { return d.t !== r.ans && d.t + d.u === 2 * d.t - r.ans; }, ready: function (r, d) { return d.t > 0 && d.moved; }
  };

  S.shell.add('sardinestation', function (spec) {
    dark = !!spec.night; var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('sardinestation', spec, {
      picks: ['🎩', '👑', '🌺', '🍌', '🧀', '🚨'], pickKey: 'caps', pickLabel: 'Otto wears this on his cap', lines: ['What goes on Otto\'s cap?', 'Stuff them in! Tap 3 times.'], intro: 'Pick something for Otto\'s cap. Then open the station!', pickY: 104,
      host: '🐙', hostLabel: 'Otto', emoji: '🐟', done: 'Every sardine found a tin!', last: 'Last one. You can do it!', askSize: 4.150, cheerAt: [50, 40],
      read: function (o, nm) { var no = function (t) { fail('sardinestation', nm + ' ' + t); }, r = { kind: o.kind, fish: o.fish, tin: o.tin }; if (!KIND[o.kind]) no('needs `kind`: rush or sleep'); if (!int(o.fish, 100, 9999) || !int(o.tin, 11, 60)) no('needs `fish` (100 to 9,999) and `tin` (11 to 60)'); KIND[o.kind].read(r, o, no); return r; },
      like: function (r) { return r.kind + (r.kind === 'rush' ? '' : !r.first ? 'own' : r.first < r.ans ? 'more' : 'less'); }, height: function (G) { return G.r.kind === 'rush' ? 121 : 116; },
      data: function (G) { return KIND[G.r.kind].data(G.r); }, say: of('say'), ask: of('ask'), action: of('action'), why: of('why'), how: of('how'), lesson: of('lesson'), win: of('win'),
      tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var toy = function (k) { var i, s = ''; for (i = 0; i < 3 - k; i++) s += pal(-17 + i * 5, -13 - (i % 2) * 5, 0.900, ['#6f9ac8', '#8fb8dd', '#9cc3d8'][i], '', 'class="k-bob"'); s += otto(15, 12, 1.250, k === 3 ? 'yay' : 'happy', X.pick(), k < 3 ? [-10, -9] : null); s += D.rect(-26, -2, 28, 14, GOLD, 3, 'stroke="#b27a12" stroke-width=".8"') + D.rect(-24, 0, 24, 10, '#fff3cf', 2); for (i = 0; i < 3 + k * 2; i++) s += pal(-22 + (i * 3.400) % 21, 4 + (i % 2) * 4, 0.620, ['#6f9ac8', '#8fb8dd'][i % 2], i % 3 ? '' : '🎩'); return '<svg viewBox="-30 -22 60 38" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + s + (k === 3 ? D.rect(-26, -2, 28, 14, GOLD, 3, 'opacity=".9" stroke="#b27a12" stroke-width=".8"') + K.txt(-12, 7, 'FULL!', 6, '#7a4a08') : '') + D.circ(-20, 13, 2, '#33415f') + D.circ(-4, 13, 2, '#33415f') + '</svg>'; };
        X.play({ html: toy(0), w: 78, h: 50, x: 50, y: 66, label: 'A sardine tin', hand: [36, 74], onTap: function (k, sp) { sp.set({ html: toy(k), w: 78, h: 50 }); fx.boom(X.stage, 'bubble', 34, 60, { n: 8 + k * 6 }); } });
        var V0 = K.view(X, 0, 24, 100, 90, 3, true), sc = (X.r.kind === 'rush' ? rush : sleep)(X), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? otto(50, 88, 2.500, 'happy') + pal(16, 82, 1.500, '#8fb8dd', '🎩', 'class="k-bob"') + pal(84, 80, 1.500, '#6f9ac8', '', 'class="k-bob"') : ''); if (X.step() === 2) draw(); };
        sc.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 78, h: 50 }); }; return sc;
      }
    });
  });

  // ==================================================================== the picture of rush hour
  function rush(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 94, 3), T = K.view(X, 0, 48, 58, 52, 4), F = K.view(X, 0, 98, 100, 23, 13), FL = K.view(X, 0, 24, 100, 78, 12), ROW = [79.500, 89.200, 98.900], out = false, mood = 'happy', off = [0, 0, 0], pulled = -1, run = null, drag = null, TW = 5, TH = 2.900;
    var left = function () { return r.fish - gone(r, d); }, CY = 112, SP = 14.500, CX = 46;
    var seamAt = function (i, n) { return CX + (i - n / 2) * SP; }, slotOf = function (cards, i) { return i ? cards[i - 1].slot : 0; };
    var tidy = function () { out = false; mood = 'happy'; };
    // ---- trains
    var ease = function () { if (fx.calm) { off = [0, 0, 0]; return; } if (run) return; run = true; var last = 0; window.requestAnimationFrame(function go(t) { if (!st.el.isConnected) { run = null; return; } var dt = last ? Math.min(0.050, (t - last) / 1000) : 0.016, on = false; last = t; off = off.map(function (v, i) { if (i === pulled || !v) return v; on = true; if (v > 0.100 && leaving[i]) { v += dt * 190; if (v > 60) { leaving[i] = false; v = -62; } return v; } v += (0 - v) * Math.min(1, dt * 9); return Math.abs(v) < 0.300 ? 0 : v; }); trains(); if (on) window.requestAnimationFrame(go); else run = null; }); }, leaving = [false, false, false];
    var depart = function (i) { return function () {
      tidy(); var w = W[i], need = w * r.tin, have = left(); if (have < need) { sound('no'); off[i] = 5; ease(); X.say(have ? 'Only ' + com(have) + ' sardines for ' + com(need) + ' beds. It stays!' : 'Nobody waits any more. Look at the order!'); return; }
      if (d.n[i] >= 9) { sound('no'); X.say('Ten of these? Take the bigger train!'); return; }
      d.n[i] += 1; d.hist.push(i); d.moved = true; sound(i ? 'pop' : 'ding'); leaving[i] = true; if (!off[i]) off[i] = 1; ease(); fx.boom(st, 'bubble', 46, ROW[i] - 4, { n: i === 0 ? 26 : i === 1 ? 14 : 6 }); if (i === 0) fx.shake(st, 0.8); if (X.teach >= 1 || X.help) fx.note(st, 66, 38, '−' + com(need), '#ffe27a');
    }; };
    W.forEach(function (w, i) { K.hot(X, 't' + w, 30, i ? ROW[i] - 4 : 64, 54, i ? 9.600 : 30, w === 1 ? 'Send one tin' : 'Send the train with ' + w + ' tins', depart(i)); });
    var rowOf = function (y) { return y < 80.500 ? 0 : y < 90.200 ? 1 : 2; };
    var pad = K.touch(st, { x: 1, y: 48, w: 57, h: 52, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { return 't' + W[rowOf(y)]; } }), x0 = 0;
    if (pad) { pad.addEventListener('pointerdown', function (e) { if (!X.started() || X.won()) return; var p = st.toUnits(e.clientX, e.clientY); pulled = rowOf(p.y); x0 = p.x; }); pad.addEventListener('pointermove', function (e) { if (pulled < 0 || leaving[pulled]) return; off[pulled] = Math.max(0, Math.min(26, st.toUnits(e.clientX, e.clientY).x - x0)); trains(); }); ['pointerup', 'pointercancel'].forEach(function (n) { pad.addEventListener(n, function () { pulled = -1; ease(); }); }); }
    // ---- the order: seams between the digits where Puff fits in
    var full = function () { return cardsOf(d).length >= 4; };
    [0, 1, 2, 3, 4].forEach(function (i) { K.hot(X, 'seam' + i, 50, CY, 9.600, 12, 'Put a 0 here', function () { tidy(); var c = cardsOf(d); if (!c.length || i > c.length) { sound('no'); return; } if (full()) { sound('no'); X.say('No more room in the order!'); return; } d.z[slotOf(c, i)] += 1; d.moved = true; sound('toot'); fx.boom(st, 'bubble', seamAt(i, c.length), CY, { n: 14 }); fx.boom(st, 'ring', seamAt(i + 0.500, c.length + 1), CY, { colors: ['#ffce3d'], size: 0.900 }); }, 12); });
    [0, 1, 2, 3].forEach(function (i) { K.hot(X, 'out' + i, 50, CY, 9.600, 9.600, 'Send Puff home', function () { tidy(); var c = cardsOf(d)[i]; if (!c || c.v) return; d.z[c.slot] -= 1; sound('air'); fx.boom(st, 'bubble', 88, CY, { n: 6 }); }, 14); });
    K.hot(X, 'puff', 88.500, CY, 14, 12, 'Puff the pufferfish, he is a 0', function () { sound('toot'); fx.boom(st, 'bubble', 88, 104, { n: 9 }); X.say('Pull me to the place that nobody took!'); }, 10);
    var hold = K.touch(st, { x: 80, y: 104, w: 19, h: 16, z: 15, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { return x > 78 && y > 98 ? 'puff' : target(x, y); } });
    var target = function (x, y) { var c = cardsOf(d), n = c.length, k; if (!n) return 'puff'; if (y < 100 && x > 54) { k = rowOf(y); if (d.n[k]) return 'puff'; return 'seam' + c.filter(function (q) { return q.slot <= k; }).length; } if (y < 96 || x > 80) return 'puff'; return 'seam' + Math.max(0, Math.min(n, Math.round((x - CX) / SP + n / 2))); };
    if (hold) { hold.addEventListener('pointerdown', function (e) { if (X.started() && !X.won()) { var p = st.toUnits(e.clientX, e.clientY); drag = [p.x, p.y]; order(); } }); hold.addEventListener('pointermove', function (e) { if (!drag) return; var p = st.toUnits(e.clientX, e.clientY); drag = [p.x, p.y]; order(); }); ['pointerup', 'pointercancel'].forEach(function (n) { hold.addEventListener(n, function () { drag = null; order(); }); }); }
    X.key('undo', '↩', 7.500, 12, false, 'Bring the last train back', function () { tidy(); if (!d.hist.length) { sound('no'); return; } d.n[d.hist.pop()] -= 1; d.moved = d.hist.length > 0; if (!d.hist.length) d.z = [0, 0, 0, 0]; sound('tick'); }, 5, CY, 11);

    function trains() {
      var s = '<clipPath id="sdt' + X.index + '"><rect x="0" y="48" width="57.5" height="52"/></clipPath>', i, q, x;
      var body = function (x, y, cols, rows) { q = pattern(x, y, TW, TH, D.rect(0.150, 0.150, TW - 0.300, TH - 0.300, GOLD, 0.800, 'stroke="#b27a12" stroke-width=".25"') + D.rect(0.700, 0.700, TW - 1.400, TH - 1.300, '#fff3cf', 0.400) + [0, 1, 2].map(function (k) { return D.circ(1.250 + k * 1.250, 1.600, 0.560, ['#6f9ac8', '#8fb8dd', '#5f8abb'][k]) + D.circ(1.100 + k * 1.250, 1.450, 0.150, '#14233d'); }).join('')); var t = q.def + D.rect(x, y, cols * TW, rows * TH, q.id), k; for (k = 0; k < cols; k += cols > 1 ? 1 : 2) t += D.circ(x + k * TW + 1.300, y + rows * TH + 0.200, 0.650, '#1c2743') + D.circ(x + k * TW + 3.700, y + rows * TH + 0.200, 0.650, '#1c2743'); return t; };
      if (X.step() < 2) { T.set(''); return; } s += '<g clip-path="url(#sdt' + X.index + ')">';
      for (i = 0; i < 3; i++) { x = 4 + off[i]; s += '<g opacity="' + (!X.won() && (X.demo || X.help) && left() < W[i] * r.tin && !off[i] ? 0.600 : 1) + '">' + body(x, ROW[i] - 1.200 - (i ? 1 : 10) * TH, i === 2 ? 1 : 10, i ? 1 : 10) + '</g>'; }
      T.set(s + '</g>');
    }
    // ---- tomorrow's order: digits and Puffs, with the names of the places while there is help
    function order() {
      var c = cardsOf(d), n = c.length, s = '', i, x, help = X.demo || X.help || X.won(), near = drag ? target(drag[0], drag[1]) : '', w = Math.max(3, n) * SP + 2;
      if (X.step() < 2) { F.set(''); return; }
      s += D.rect(CX - w / 2, 101.600, w, 17.600, '#fffdf2', 2.400, 'stroke="' + (dark ? '#59659c' : '#b27a12') + '" stroke-width=".7"'); if (!n) s += K.txt(CX, 112, 'Tomorrow: ? tins', 4.600, '#6c7a92');
      for (i = 0; i < n; i++) { x = seamAt(i + 0.500, n); s += c[i].v ? D.rect(x - 5.400, 106.700, 10.800, 10.600, GOLD, 1.800, 'stroke="#b27a12" stroke-width=".5"') + K.txt(x, 115.500, c[i].v, 9.500, INK) : puff(x, CY, 5.200, 1, true, 'class="k-pop"'); if (help && !left() && n - 1 - i < 3) s += D.text(x, 105, NAME[2 - (n - 1 - i)], 3.100, INK, 'middle', '#fffdf2'); }
      if (/^seam/.test(near)) { x = seamAt(+near.slice(4), n); s += D.line(x, 105.500, x, 118, '#e89a1c', 1.400, 'class="k-glow"'); }
      if (!X.won()) s += drag ? puff(drag[0], drag[1] - 3, 5, /^seam/.test(near) ? 0.700 : 0.200, true) : puff(88, CY + 1, 5, 0.150, true, 'class="k-bob"');
      F.set(s);
    }
    var board = function (i) {
      var y = i ? ROW[i] - 8.700 : 50.500, h = i ? 8.900 : 28, w = W[i], mid = y + h / 2, help = X.teach >= 1 || X.help, v = d.n[i], none = (out || X.won()) && !v && !(i === 0 && r.ans < 100);
      return D.rect(59.500, y, 38.500, h, dark ? '#0b1230' : '#15394a', 1.600, 'stroke="' + (dark ? '#59659c' : '#f3dfae') + '" stroke-width=".6"') + K.txt(62, mid + (help ? 0.200 : 1.600), tins(w), 4.300, '#ffffff', 'start') + (help ? K.txt(62, mid + 3.500, com(w * r.tin) + ' beds', 2.900, '#9fe0e6', 'start') : '')
        + D.rect(86.500, mid - 4, 9.500, 8, v ? '#ffe27a' : none ? '#ff9d5c' : '#2b566b', 1.200) + (v || none ? K.txt(91.300, mid + 2.700, v, 7.400, INK, 'middle', none ? ' class="k-glow"' : '') : '');
    };
    return {
      draw: function () {
        var s = '', i, n = left(), c = cardsOf(d), v = +wrote(d) || 0, lamps = X.memo.lamps || 0, show = out && !X.won(), wait = r.fish - v * r.tin, over = v - r.ans;
        for (i = 0; i < lamps; i++) s += D.line(60 - i * 11, 24, 60 - i * 11, 26, '#f3dfae', 0.500) + P.glow(60 - i * 11, 28.500, 7, '#ffe27a', 0.700) + puff(60 - i * 11, 28.500, 2.700, 1, false);
        // the platform, who waits, the sign
        s += D.rect(0, 45.500, 100, 2.500, '#e8dcc0') + D.rect(0, 47.200, 100, 0.900, '#ffce3d'); if (!show) s += crowd(3, 27, 64, 18.300, n, r.fish);
        s += otto(84, 46.300, 0.780, X.won() ? 'yay' : mood, X.pick()) + D.rect(70, 25.200, 28, 8.600, '#fffdf2', 1.800, 'stroke="#b27a12" stroke-width=".6"') + K.txt(84, 31.300, com(show ? Math.max(0, wait) : n) + ' wait', com(n).length > 4 ? 4.900 : 5.400, INK);
        // the tunnel and the tracks
        s += D.rect(0, 48.300, 58, 52, dark ? '#0a1029' : '#123340'); ROW.forEach(function (y) { s += D.rect(0, y, 58, 0.700, '#9fb0c4') + D.rect(0, y + 0.700, 58, 0.500, '#5b6b80'); }); s += D.rect(56.500, 48.300, 43.500, 52, dark ? '#1a2352' : '#2b7584') + D.rect(56.500, 48.300, 1.600, 52, '#f3dfae');
        for (i = 0; i < 3; i++) s += board(i);
        var q = ''; if (show && v) {
          if (over < 0) q = D.rect(0, 26, 100, 75, dark ? '#1a2352' : '#2b7584') + crowd(0, 25, 100, 76, wait, Math.max(wait, r.fish * 0.900), 1.300) + D.path('M35 38q-3 -9 3 -10t6 6', 'none', 'stroke="#e65a88" stroke-width="3.400" class="k-shake"') + D.circ(44.500, 34, 2.500, '#ffffff', 'class="k-shake"') + P.at(62, 34, 1.700, '<g class="k-bob">' + D.path('M-5.800 0q5.800 -2.400 11.600 0l.8 -3.300q-6.600 -3.800 -13.200 0z', '#23407a') + D.circ(0, -2.400, 1, '#ffd23f') + '</g>') + P.plank(50, 62, 70, 15, 'Only ' + tins(v) + (v === 1 ? ' came' : ' came'), 6.600);
          else { q = D.rect(0, 48.300, 58, 52, dark ? '#0a1029' : '#123340'); for (i = 0; i < 6; i++) q += D.rect(4 + (i % 2) * 27, 53 + Math.floor(i / 2) * 15, 24, 11, GOLD, 2.200, 'stroke="#b27a12" stroke-width=".6"') + D.rect(6 + (i % 2) * 27, 55 + Math.floor(i / 2) * 15, 20, 7, '#5a4312', 1.400); q += pal(16, 59, 0.900, '#8fb8dd', '', 'class="k-shake"') + D.text(29, 71, 'Hello? hello... ello', 4.600, INK, 'middle', '#fffdf2'); }
        }
        FL.set(q);
        V.set(s); trains(); order();
        for (i = 0; i < 5; i++) { var a = st.sprites['seam' + i], b = st.sprites['out' + i]; if (a) { if (c.length && i <= c.length && c.length < 4 && !X.won()) { a.moveTo(seamAt(i, c.length), CY, { jump: true }); a.show(); } else a.hide(); } if (b) { if (c[i] && !c[i].v && !X.won()) { b.moveTo(seamAt(i + 0.500, c.length), CY, { jump: true }); b.show(); } else b.hide(); } }
      },
      point: function () { if (!X.help && !X.demo && (!X.teach || d.moved)) return null; var n = left(), t = wrote(d), a = String(r.ans), i; if (n) { i = n >= 100 * r.tin ? 0 : n >= 10 * r.tin ? 1 : 2; return [i === 2 ? 14 : 34, (i ? ROW[i] - 2 : 66) + 4]; } for (i = 0; i < a.length; i++) if (t[i] !== a[i]) return a[i] === '0' ? [seamAt(i, t.length) + 2, CY + 5] : null; return null; },
      miss: function () { var v = +wrote(d) || 0, wait = r.fish - v * r.tin; out = true; mood = 'wow'; if (wait > 0) { X.say('Next day ' + tins(v) + (v === 1 ? ' comes. ' : ' come. ') + com(wait) + ' sardines wait!'); fx.shake(st, 1.4); fx.boom(st, 'splash', 50, 50, { n: 40, size: 1.300 }); sound('toot'); } else if (wait < 0) { X.say('Next day ' + tins(v) + ' come. ' + com(v - r.ans) + ' are empty!'); fx.boom(st, 'dust', 30, 80, { n: 14 }); } else X.say('Puff is holding a place for nobody.'); X.later(6500, function () { tidy(); X.say(X.askFor()); }); },
      win: function () { tidy(); if (!X.demo) X.memo.lamps = (X.memo.lamps || 0) + 1; X.say(['Puff held the place. Everybody rides!', 'PFFFT! That is a very good 0.', 'Doors closing. Mind your tails!'][X.index % 3]); leaving = [true, true, true]; off = [1, 1, 1]; ease(); fx.boom(st, 'bubble', 50, 105, { n: 26 }); fx.boom(st, 'star', CX, CY, { n: 20 }); X.sk.after(350, function () { sound('toot'); }); if (X.solo) fx.finale(X, ['#ffce3d', '#f0668f', '#8fdcff', '#ffffff']); }
    };
  }

  // ==================================================================== the picture of the night train
  function sleep(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 92, 3), out = false, mood = 'happy', C = Math.min(83 / r.max, 33 / r.tin), X0 = 5.500, BOT = 82, H = r.tin * C, seen = d.t + d.u, busy = false, KY = 108.500, own = !r.first;
    var tidy = function () { out = false; mood = 'happy'; };
    var ease = function () { if (fx.calm) { seen = d.t + d.u; return; } if (busy) return; busy = true; window.requestAnimationFrame(function go() { if (!st.el.isConnected) { busy = false; return; } var to = d.t + d.u; seen += (to - seen) * 0.250; if (Math.abs(seen - to) < 0.030) { seen = to; busy = false; } else window.requestAnimationFrame(go); paint(); }); };
    var tail = function () { return X0 + seen * C; };
    var by = function (u, t) { return function () { tidy(); if (t) { if (d.t + t < 10 || (d.t + t) * r.tin >= r.fish + 10 * r.tin) { sound('no'); X.say(t > 0 ? 'That is far too long. The tunnel is full!' : 'Hook on ten tins first.'); return; } d.t += t; d.u = 0; d.moved = true; sound('ding'); fx.boom(st, 'spark', X0 + d.t * C, BOT - H / 2, { n: 14 }); } else { if (!d.t) { sound('no'); X.say('First hook on ten tins.'); return; } if (Math.abs(d.u + u) > 9) { sound('no'); X.say('Nine at a time is plenty.'); return; } d.u += u; d.moved = true; sound(u > 0 ? 'pop' : 'chop'); if (u < 0 && d.u < 0) fx.fly(st, '', [X0 + (d.t + d.u) * C, BOT - H / 2], [108, BOT - H], { html: '<svg viewBox="0 0 6 14" style="width:100%">' + D.rect(1, 1, 4, 12, GOLD, 1, 'stroke="#b27a12" stroke-width=".6"') + '</svg>', size: 8, ms: 520, high: 14 }); } ease(); }; };
    X.key('less1', '− 1 tin', own ? 62.500 : 27, own ? 22.500 : 44, true, 'Take one tin off', by(-1), 4.800, KY, 11.500); X.key('more1', '+ 1 tin', own ? 87 : 74, own ? 22.500 : 44, true, 'Hook on one more tin', by(1), 4.800, KY, 11.500);
    if (own) { X.key('less10', '− 10', 12.500, 21, false, 'Take ten tins off', by(0, -10), 4.800, KY, 11.500); X.key('more10', '+ 10', 36.500, 23, true, 'Hook on ten tins', by(0, 10), 4.800, KY, 11.500); }
    var from = 0, x0 = 0; K.touch(st, { x: 2, y: 42, w: 97, h: 44, z: 11, relative: true, dir: 'h', on: function () { return X.started() && !X.won() && d.t > 0; }, start: function (p) { from = d.u; x0 = p[0]; }, value: function () { return d.u; }, want: function (x) { return Math.max(-9, Math.min(9, from + Math.round((x - x0) / 4.600))); }, inc: 'more1', dec: 'less1', at: function () { return [Math.min(94, tail() + 5), BOT - H - 3]; } });
    var grid = function (x, n, on, c) { if (n <= 0) return ''; var q = pattern(x, BOT - H, C, C, D.rect(C * 0.080, C * 0.080, C * 0.840, C * 0.840, on ? '#6fa5dc' : '#1c2547', C * 0.200) + (on ? D.rect(C * 0.080, C * 0.080, C * 0.840, C * 0.300, '#ffffff', C * 0.120) + D.circ(C * 0.500, C * 0.400, C * 0.210, '#2f5f9a') : '')); return q.def + D.rect(x, BOT - H, n * C, H, c, 0.400) + D.rect(x, BOT - H, n * C, H, q.id); };
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var s = '', i, won = X.won(), show = out || won, help = X.demo || X.help || won, v = d.t + d.u, chunk = d.t * r.tin, rest = r.fish - chunk, u = Math.abs(d.u), xt = tail(), nBed = Math.min(v, r.ans), more = r.fish - v * r.tin;
      // the platform and who waits after the first chunk. Nothing moves in this sign while the tins are being pulled: that is the thinking
      s += D.rect(0, 41.200, 100, 1.400, '#ffce3d') + D.rect(0, 42.600, 100, 45, '#0a1029', 0, 'opacity=".55"'); var wait = show ? Math.max(0, more) : Math.max(0, rest);
      s += crowd(3, 27, 50, 14, wait, r.fish); if (!wait && !won) s += pal(16, 38, 0.900, '#8fb8dd', '', 'class="k-bob"') + K.txt(23, 35, '?', 5, '#ffffff');
      var sign = won ? 'Zzz... zzz...' : show ? (more > 0 ? com(more) + ' have no bed!' : com(-more) + ' empty beds!') : !d.t ? com(r.fish) + ' wait' : help && d.u ? (more > 0 ? com(more) + ' still wait' : more < 0 ? com(-more) + ' beds are empty' : 'one bed each') : rest > 0 ? com(rest) + ' still wait' : com(-rest) + ' beds are empty';
      s += D.rect(56, 27.500, 41.500, 10.500, '#fffdf2', 1.800, 'stroke="' + (rest < 0 && d.t && !show ? '#ff9d5c' : '#59659c') + '" stroke-width=".8"') + K.txt(76.800, 34.300, sign, sign.length > 15 ? 4.200 : 4.900, INK);
      // the train to scale: one column is one tin
      s += D.rect(0, BOT + 2, 100, 0.800, '#9fb0c4'); for (i = 0; i < 4; i++) s += D.path('M' + (i * 26 - 2) + ' ' + (BOT + 2) + 'V54q0 -9 12 -10.500 12 1.500 12 10.500V' + (BOT + 2), 'none', 'stroke="#2c3a72" stroke-width="1.200" opacity=".7"'); [12, 38, 64, 90].forEach(function (x, k) { s += D.line(x, 42.600, x, 45, '#59659c', 0.500) + P.glow(x, 48, 9, k % 2 ? '#ffb3e6' : '#9fe8ff', 0.550) + D.pic('🪼', x, 48, 6); });
      if (d.t) {
        var a = Math.min(d.t, seen); s += D.rect(X0 - 0.800, BOT - H - 1.600, seen * C + 1.600, H + 3, '#c98a17', 1.200);
        if (show) s += grid(X0, nBed, true, GOLD) + grid(X0 + nBed * C, v - nBed, false, '#1a2352'); else s += grid(X0, a, help && rest >= 0, '#8a6a1e') + (seen > d.t ? grid(X0 + d.t * C, seen - d.t, false, '#2f9f6a') : '') + (help && rest < 0 ? grid(X0, Math.min(seen, r.ans), true, GOLD) : '');
        for (i = 10; i <= Math.max(d.t, v); i += 10) if (i <= seen + 0.100) s += D.line(X0 + i * C, BOT - H - 1.200, X0 + i * C, BOT + 1, '#ffffff', 0.500, 'opacity=".9"');
        if (seen < d.t) s += D.rect(X0 + seen * C + 0.800, BOT - H, (d.t - seen) * C - 0.800, H, 'rgba(255,157,92,.16)', 0.600, 'stroke="#ff9d5c" stroke-width=".5" stroke-dasharray="1.200 1"');
        for (i = 0; i < seen; i += 2) s += D.circ(X0 + (i + 1) * C, BOT + 1.800, 0.900, '#1c2743', 'stroke="#9fb0c4" stroke-width=".3"');
        for (i = 0; i < Math.max(d.t, v); i += 10) if (i + 4 < seen) s += P.at(X0 + i * C + 5 * C, BOT - H - 2.400, 0.900, D.rect(-3.600, -1.700, 7.200, 3.400, '#e9eef6', 1.700, 'stroke="#8f9cb8" stroke-width=".4"') + D.path('M-1.200 .2a1.200 1.200 0 1 1 1.200 1', 'none', 'stroke="#8f9cb8" stroke-width=".5"') + D.line(3.600, 0, 5.400, 0, '#c98a17', 0.800) + D.circ(6.300, 0, 1.100, 'none', 'stroke="#c98a17" stroke-width=".7"'));
        s += D.text(X0 + Math.min(d.t, seen) * C / 2, BOT - H / 2 + 2, tins(d.t), 6, INK, 'middle', '#ffffff') + D.text(X0 - 0.600, BOT - H / 2 + 1.400, r.tin, 4, '#ffffff', 'middle', '#141c46');
      } else s += K.txt(50, 66, 'No train yet', 6, '#8fa0d8');
      s += otto(Math.min(93, xt + 8), BOT + 1.500, 0.720, won ? 'yay' : mood, X.pick(), won || !d.t ? null : [-9, -9]);
      if (won) for (i = 0; i < 6; i++) s += D.text(14 + i * 14, BOT - H - 4 - (i % 2) * 5, 'z', 5 + (i % 3) * 1.500, '#ffffff', 'middle', '#3a4a8c');
      if (out && !won) { if (more > 0) for (i = 0; i < Math.min(7, Math.ceil(more / r.tin) + 2); i++) s += pal(10 + i * 9, BOT - H - 6 - (i % 2) * 2.400, 0.800, ['#6f9ac8', '#8fb8dd', '#9cc3d8'][i % 3], i % 3 === 1 ? '🧳' : '', 'class="k-shake"'); else s += pal(X0 + (nBed + (v - nBed) / 2) * C, BOT - H / 2, 1.200, '#ff9d5c', '🎩', 'class="k-bob"') + D.text(Math.max(30, xt - 14), BOT - H - 9, 'Echo! echo... cho', 4.400, INK, 'middle', '#fffdf2'); }
      // the working, line by line
      s += D.rect(4, 87.500, 92, 13, '#fffdf2', 2, 'stroke="#59659c" stroke-width=".6"'); if (d.t) {
        s += K.txt(27, 92.600, r.tin + ' × ' + d.t + ' = ' + com(chunk), 4.300, '#a06a00') + K.txt(27, 98.300, u ? r.tin + ' × ' + u + ' = ' + u * r.tin : '', 4.300, d.u < 0 ? '#c8501a' : '#1d7a4c') + D.line(49, 89, 49, 99, '#c9cfe0', 0.400) + K.txt(72, 96.400, d.t + (u ? (d.u < 0 ? ' − ' : ' + ') + u + ' = ' + (help || won ? v : '?') : ' and ?'), 7, INK);
      } else s += K.txt(50, 96, com(r.fish) + ' ÷ ' + r.tin + ' = ?', 6.500, INK);
      V.set(s);
    }
    return {
      draw: function () { ease(); paint(); },
      point: function () { if (!X.help && !X.demo) return X.teach && !d.moved && d.t ? [Math.min(94, tail() + 5) + 2, BOT - H + 3] : null; if (!d.t || d.t * r.tin <= r.fish - 10 * r.tin) return [40, KY + 6]; var v = d.t + d.u; return v < r.ans ? [own ? 90 : 78, KY + 6] : v > r.ans ? [own ? 66 : 30, KY + 6] : null; },
      miss: function () { var v = d.t + d.u, more = r.fish - v * r.tin; out = true; mood = 'wow'; sound('toot'); fx.shake(st, 1); X.say(more > 0 ? com(more) + ' sardines sleep on the roof tonight!' : 'So empty in there. One sardine tap dances!'); fx.boom(st, 'bubble', 50, 55, { n: 20 }); X.later(6500, function () { tidy(); if (v !== r.ans) d.u = 0; X.say(X.askFor()); }); },
      win: function () { tidy(); X.say(['Shhh! ' + com(r.fish) + ' tiny snores.', 'Lids shut. Sweet dreams!', 'Otto tucks in all the tails.'][X.index % 3]); fx.boom(st, 'star', 50, 60, { n: 24 }); X.sk.after(300, function () { sound('ding'); fx.boom(st, 'bubble', 30, 70, { n: 14 }); }); if (X.solo) fx.finale(X, ['#ffce3d', '#8fdcff', '#f0668f', '#ffffff']); }
    };
  }
})();
