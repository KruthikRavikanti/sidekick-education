/* Sidekick game shell: bubblewrap. Bubble Wrap Post, a post office where everybody mails THEMSELVES (kindergarten and grade 1). It sits on core.js, look.js, pieces.js.
     job: 'pop', n: 30                 a guest is stuck in a parcel with 100 bubbles, ten in a row. Sweep a finger along a row: ten pops, one ten.
                                       30 is three rows. The slip hears "thirteen" for "thirty": one row and 3 bubbles, and only the hat comes out.
     job: 'pop', line: [30, 40, 0, 60]     the same, but one number is missing on the line (0): pop that many
     job: 'tag', line: [12, 13, 0, 15], tiles: [1, 4, 5]     the next number for the wrapping machine. The left hook makes strips of ten bubbles,
                                       the right hook makes single ones. The slip hangs 41 for 14: a giant bubble ball rolls out of the door.
     from: 13 (pop)                    the sleepy postmaster popped 13 already, the child pops the rest. hung: true (tag): he hung 41 himself, the child mends it. hung: 'right': he had it right
   line: 3 to 6 numbers. pop: whole tens from 20 to 90. tag: 10 to 20, but not 11 (it looks the same both ways). tiles: the two digits and one more.
     n: 13 (13 to 19)                  one row and 3 more, the other half of the mix-up. trap: three rows, 30
   Round keys: job, n, line, tiles, from, hung, who (an emoji: the guest); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a2c3a';
  K.look('bubblewrap', { world: 'none|none|0||bubble|2', host: '🐨', fx: 'bell', art: function (p) {
    var T0 = p.T, y = p.top + 68, w = P.grad(['#ffe3c2', '#ffd0b0']), f = P.grad(['#c98457', '#9c5c3c']), s = w.def + f.def + '<rect width="100" height="' + T0 + '" fill="' + w.url + '"/>', i, j;
    for (i = 0; i < 13; i++) s += D.rect(i * 8, 0, 4, y, '#ffffff', 0, 'opacity=".16"');
    // a wall of pigeonholes full of letters and one sleeping mouse
    s += D.rect(2, p.top - 1, 96, 27, '#a8623f', 2) + D.rect(3.4, p.top + 0.4, 93.2, 24.2, '#7d432c', 1.4); for (j = 0; j < 3; j++) for (i = 0; i < 11; i++) { var x = 4.2 + i * 8.4, q = p.top + 1.2 + j * 7.9; s += D.rect(x, q, 7.6, 7, '#5f3122', 0.7); if (p.rnd() > 0.28) s += '<g transform="rotate(' + (p.rnd() * 14 - 7).toFixed(1) + ' ' + (x + 4) + ' ' + (q + 4) + ')">' + D.rect(x + 1.3, q + 2.2, 5, 3.8, ['#fffdf6', '#ffd9e2', '#d9efff', '#fff2b8'][Math.floor(p.rnd() * 4)], 0.4) + D.path('M' + (x + 1.3) + ' ' + (q + 2.4) + 'l2.500 1.900 2.500 -1.900', 'none', 'stroke="#c98a6a" stroke-width=".35"') + '</g>'; }
    s += '<rect y="' + y + '" width="100" height="' + (T0 - y) + '" fill="' + f.url + '"/>' + D.rect(0, y, 100, 2, '#e8ab7c'); for (i = 0; i < 5; i++) s += D.line(0, y + 9 + i * 9, 100, y + 9 + i * 9, 'rgba(90,40,20,.22)', 0.4);
    return s;
  } });
  var DEFS = '<defs><radialGradient id="bwB" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#d3efff"/><stop offset="1" stop-color="#83c4ee"/></radialGradient></defs>';
  var bub = function (x, y, r, more) { return D.circ(x, y, r, 'url(#bwB)', 'stroke="#5fa8d6" stroke-width=".3" ' + (more || '')) + D.oval(x - r * 0.32, y - r * 0.4, r * 0.3, r * 0.2, '#ffffff'); };
  var flat = function (x, y, r) { return D.circ(x, y, r, 'rgba(255,255,255,.16)', 'stroke="rgba(120,180,215,.6)" stroke-width=".3" stroke-dasharray=".9 .7"') + D.path('M' + (x - r * 0.4) + ' ' + y + 'l' + r * 0.3 + ' ' + -r * 0.3 + ' ' + r * 0.25 + ' ' + r * 0.45 + ' ' + r * 0.3 + ' ' + -r * 0.35, 'none', 'stroke="rgba(255,255,255,.8)" stroke-width=".35"'); };
  // a paper number on a string. miss: the empty one
  var paper = function (x, y, t, k, on) { return D.line(x, y - 5.6 * k, x, y - 3.6 * k, '#8a5a3c', 0.5) + D.path('M' + (x - 5 * k) + ' ' + (y - 2.4 * k) + 'l' + 2 * k + ' ' + -1.8 * k + 'h' + 6 * k + 'l' + 2 * k + ' ' + 1.8 * k + 'v' + 6 * k + 'h' + -10 * k + 'z', t ? (on ? '#ffe06b' : '#fffdf4') : 'rgba(255,255,255,.35)', 'stroke="' + (t ? '#c98a5a' : '#ff5d73') + '" stroke-width="' + (t ? 0.45 : 0.8) + '"' + (t ? '' : ' stroke-dasharray="1.4 1"')) + K.txt(x, y + 2.5 * k, t || '?', 5.4 * k, t ? INK : '#ff5d73'); };
  var HELLO = { '🦙': 'Surprise! I mailed myself!', '🐙': 'Eight arms, one stamp!', '🦛': 'It was cozy in there!', '🐘': 'Is this Grandma’s house?', '🦒': 'Finally! My neck!', '🐷': 'Express piggy!', '🦁': 'Roar mail!', '🐸': 'Ribbit! Return to sender?' };

  S.shell.add('bubblewrap', function (spec) {
    return K.build('bubblewrap', spec, {
      picks: ['🎩', '🎀', '🧢', '🎈', '🌼', '👑'], pickKey: 'hats', pickLabel: 'The guest gets this', lines: ['Pick a present!', 'Pop, pop, pop! Tap 3 times.'], intro: 'Pick a present. Then pop 3 bubbles.', host: '🐨', hostLabel: 'The sleepy postmaster', emoji: '📦', done: 'Everybody is here. Party!', last: 'Last parcel! You can do it!', askSize: 4.6, cheerAt: [50, 40],
      like: function (r) { return r.job + (r.job === 'pop' && r.line ? 'line' : ''); },
      read: function (o, name) {
        var no = function (t) { fail('bubblewrap', name + ' ' + t); }, L = o.line, at = L ? L.indexOf(0) : -1, step = o.job === 'pop' ? 10 : 1, n = o.n, i; if (!/^(pop|tag)$/.test(o.job)) no('needs `job`: pop or tag');
        if (L) { if (!Array.isArray(L) || L.length < 3 || L.length > 6 || at < 0 || L.lastIndexOf(0) !== at) no('needs `line`: 3 to 6 numbers with one 0 for the missing one'); n = at ? L[at - 1] + step : L[1] - step; for (i = 0; i < L.length; i++) if (i !== at && L[i] !== n + (i - at) * step) no('has a `line` that does not count on by ' + step); } else if (o.job === 'tag') no('needs `line`');
        if (o.job === 'pop' && !L && n > 12 && n < 20 && o.from == null) return { from: 0, job: 'pop', n: n, t: n % 10 * 10, teen: n % 10, at: -1, who: o.who || '🦙' };
        if (o.job === 'pop') { if (!(n % 10 === 0 && n >= 20 && n <= 90)) no('needs a whole ten from 20 to 90'); if (o.from != null && !(o.from % 1 === 0 && o.from > 0 && o.from < n)) no('needs `from`: how many are popped already, fewer than the ten it wants'); return { from: o.from || 0, job: 'pop', n: n, t: 10 + n / 10, line: L, at: at, who: o.who || '🦙' }; }
        if (!(n >= 10 && n <= 20 && n !== 11)) no('needs a missing number from 10 to 20, not 11'); var a = Math.floor(n / 10), b = n % 10, q = o.tiles; if (!Array.isArray(q) || q.length !== 3 || q.indexOf(a) < 0 || q.indexOf(b) < 0 || q[0] === q[1] || q[1] === q[2] || q[0] === q[2]) no('needs `tiles`: three different digits, with ' + a + ' and ' + b);
        return { hung: o.hung || '', job: 'tag', n: n, a: a, b: b, t: b * 10 + a, line: L, at: at, tiles: q, who: o.who || '🦙' };
      },
      data: function (G) { var b = [], i; for (i = 0; i < (G.r.from || 0); i++) b.push(i); return G.r.job === 'pop' ? { b: b } : { l: -1, r: -1 }; },
      say: function (G) { return G.r.job === 'pop' ? 'Sweep your finger along a row. Pop!' : G.r.hung ? 'Look at the two hooks. Change them if you like.' : 'Hang two numbers on the hooks.'; },
      ask: function (G) { var r = G.r; return r.hung ? 'Koala hung these two. Are they right for the missing number?' : r.from ? 'It says ' + r.n + '. Koala popped ' + r.from + ' and fell asleep. Pop the rest!' : r.job === 'tag' ? 'Which number is missing? Hang it on the machine!' : r.line ? 'Which number is missing? Pop that many!' : 'Pop ' + r.n + ' bubbles. Who is in there?'; },
      action: function (G) { return G.r.job === 'pop' ? 'Come out!' : 'Wrap it!'; },
      win: function (G) { var r = G.r, i, s = ''; if (r.teen) return r.n + ' is one ten and ' + r.teen + '. ' + r.t + ' is ' + r.teen + ' tens.'; if (r.job === 'tag') return r.n === 20 ? '18, 19, 20! Two strips of ten.' : (r.n - 1) + ', ' + r.n + '! One ten' + (r.b ? ' and ' + r.b + ' more.' : '.'); for (i = 10; i <= r.n; i += 10) s += (s ? ', ' : '') + i; return s + '!'; },
      why: function (G) { var r = G.r; return r.teen ? 'That is ' + r.t + ': ' + r.teen + ' tens. ' + r.n + ' is one ten and ' + r.teen + '!' : r.job === 'pop' ? 'That is ' + r.t + ': one ten and ' + r.n / 10 + '. ' + r.n + ' is ' + r.n / 10 + ' tens!' : 'That is ' + (r.b ? r.t : '0' + r.a) + '! For ' + r.n + ', the ' + r.a + ' goes first.'; },
      tell: function (G, d) { var r = G.r; if (r.job === 'tag') { var v = d.l * 10 + d.r; return v === r.t || v === r.n ? null : 'That is ' + v + '. Count along the line.'; } var k = d.b.length; return k === r.t ? null : r.teen ? (k < r.n ? 'Still stuck! ' : 'Whoa, too many! ') + 'One row is ten. Then ' + r.teen + ' more.' : k < r.n ? 'Still stuck! Pop some more tens.' : 'Whoa, too many! Pop only ' + (r.line ? 'the missing number.' : r.n + '.'); },
      how: function (G) { var r = G.r; return r.teen ? ['One row is ten bubbles.', { at: 1, say: 'Then pop single ones: ' + r.teen + ' more.' }] : r.job === 'pop' ? ['One row is ten bubbles.', 'Sweep along a row. Pop!', { at: 1, say: r.n > 20 ? 'Count the rows: 10, 20, 30.' : 'Count the rows: 10, 20.' }] : ['Look at the line. One number is missing.', 'Hang its two numbers on the machine.']; },
      lesson: function (G) {
        var r = G.r, i, c = ''; if (r.teen) return [r.n + ' is one ten and ' + r.teen + '.', { at: 1, say: 'One row. Now ' + r.teen + ' single ones.' }, { at: r.teen + 1, say: 'Ten and ' + r.teen + ': ' + r.n + '!' }]; if (r.job === 'pop') { for (i = 10; i <= r.n; i += 10) c += (c ? ', ' : '') + i; return [r.line ? 'Count the tens. The missing one is ' + r.n + '.' : r.n + ' means ' + r.n / 10 + ' tens.', { at: 1, say: 'Every row is one more ten.' }, { at: r.n / 10, say: c + '!' }]; }
        return [(r.at ? 'After ' + (r.n - 1) + ' comes ' + r.n + '.' : 'Before ' + (r.n + 1) + ' comes ' + r.n + '.'), 'The first hook makes tens: ' + r.a + '.', { at: 1, say: 'Then ' + (r.b ? r.b + ' more.' : '0 more.') + ' ' + r.n + '!' }];
      },
      steps: function (G, slip) { var r = G.r; return r.teen ? (slip ? [{ tap: 'row', times: r.teen }] : [{ tap: 'row' }, { tap: 'one', times: r.teen }]) : r.job === 'pop' ? (slip ? (r.from ? [{ tap: 'row' }, { tap: 'undo' }].concat(r.t > r.from ? [{ tap: 'one', times: r.t - r.from }] : []) : [{ tap: 'row' }, { tap: 'one', times: r.n / 10 }]) : [{ tap: 'row', times: r.n / 10 - Math.floor(r.from / 10) }]) : r.hung === 'right' && !G.demo ? [{ drag: 'd' + r.a, to: 'h2' }].concat(slip ? [] : [{ drag: 'd' + r.a, to: 'h1' }]) : [{ drag: 'd' + (slip ? r.b : r.a), to: 'h1' }, { drag: 'd' + (slip ? r.a : r.b), to: 'h2' }]; },
      check: function (r, d) { return r.job === 'pop' ? d.b.length === r.n : d.l === r.a && d.r === r.b && (r.hung !== 'right' || !!(d.moved || d.went)); },
      trap: function (r, d) { return r.job === 'pop' ? d.b.length === r.t : d.l === r.b && d.r === r.a; },
      ready: function (r, d) { return r.job === 'pop' ? d.b.length > 0 : d.l >= 0 && d.r >= 0; },
      scene: function (X) { if (X.r.hung === 'right' && !X.demo) { var D0 = X.d, see = function (e) { if (!X.stage.el.isConnected) { document.removeEventListener('click', see, true); return; } if (e.target.closest && e.target.closest('.sk-check')) D0.went = true; }; document.addEventListener('click', see, true); } return X.r.job === 'pop' ? pop(X) : machine(X); }
    });
  });

  /* ---- what both jobs share: the guests who came out already, and the warm-up */
  function base(X) {
    var got = X.memo.got || (X.memo.got = []);
    var toy = function (n) { var s = DEFS + D.pic('📦', 0, 4, 34), i; for (i = 0; i < 3; i++) s += i < n ? flat(i * 9 - 9, -14, 4.2) : bub(i * 9 - 9, -14, 4.2); return '<svg viewBox="-20 -24 40 46" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + s + (n === 3 ? D.pic(X.pick(), 0, -4, 10) : '') + '</svg>'; };
    X.play({ html: toy(0), w: 48, h: 54, x: 50, y: 66, label: 'Bubble wrap', hand: [50, 60], onTap: function (n, sp) { sp.set({ html: toy(n), w: 48, h: 54 }); fx.boom(X.stage, 'bubble', 40 + n * 5, 46, { n: 8 }); } });
    return {
      shelf: function (x, y, k) { return got.map(function (e, i) { return D.pic(e, x + (i % 2) * k * 0.92, y - Math.floor(i / 2) * k * 0.95, k); }).join(''); },
      came: function (e) { if (!X.demo) got.push(e); }, peek: function (x, y, k) { return got.slice(0, 4).map(function (e, i) { return D.pic(e, x + i * k * 1.05, y, k); }).join(''); }
    };
  }
  var hello = function (e) { return HELLO[e] || 'Surprise! I mailed myself!'; };

  /* ---- pop: a parcel with ten rows of ten */
  function pop(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), Q = 5.9, x0 = 11.5, y0 = 41, R = 2.7, V = K.view(X, 0, 24, 100, 80, 3), live = function () { return X.started() && !X.won(); }, hist = [], up = 0, open = 0, mood = '', at = function (i) { return [x0 + (i % 10) * Q, y0 + Math.floor(i / 10) * Q]; };
    var has = function (i) { return d.b.indexOf(i) >= 0; }, inRow = function (k) { return d.b.filter(function (i) { return Math.floor(i / 10) === k; }).length; }, full = function () { var o = [], k; for (k = 0; k < 10; k++) if (inRow(k) === 10) o.push(k); return o; };
    var calmDown = function () { up = 0; mood = ''; }, add = function (list, quiet) { list = list.filter(function (i) { return !has(i); }); if (!list.length) return false; calmDown(); d.b = d.b.concat(list); d.moved = true; hist.push(list); if (!quiet) { list.forEach(function (i, k) { X.sk.after(k * 28, function () { if (k % 2 === 0) sound('pop'); fx.boom(st, 'bubble', at(i)[0], at(i)[1], { n: 1, size: 0.7 }); }); }); } return true; };
    var said = function (row) { var f = full(), k = f.indexOf(row); if (k >= 0) { sound('ding'); if (X.help || X.demo) fx.note(st, 73, y0 + row * Q, (k + 1) * 10, '#ffe06b'); } };
    var icon = function (n) { var s = DEFS, i; if (n === 10) for (i = 0; i < 10; i++) s += bub(i * 3 - 13.5, 0, 1.42); else s += bub(0, 0, 3.2); return '<svg viewBox="-16 -4 32 8" style="width:100%;height:100%;overflow:visible">' + s + '</svg>'; };
    var row = X.key('row', '', 31, 46, false, 'Pop one row of ten', function () { var k, l; for (k = 0; k < 10; k++) if (inRow(k) < 10) break; if (k === 10) { sound('no'); return; } l = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (c) { return k * 10 + c; }); add(l); said(k); }, 4.6, 110, 12), single = X.key('one', '', 66, 18, false, 'Pop one bubble', function () { var i; for (i = 0; i < 100; i++) if (!has(i)) break; if (i === 100) { sound('no'); return; } add([i]); said(Math.floor(i / 10)); }, 4.6, 110, 12);
    [[row, 10, 38], [single, 1, 14]].forEach(function (q) { var pic = X.g(st.sprite({ html: icon(q[1]), w: q[2], h: 9, x: q[0].x, y: 110, z: 10, label: 'Bubbles' })); pic.el.style.pointerEvents = 'none'; });
    X.key('undo', '↩', 88, 16, false, 'Blow the last ones up again', function () { if (!hist.length) { sound('no'); return; } var l = hist.pop(); calmDown(); d.b = d.b.filter(function (i) { return l.indexOf(i) < 0; }); d.moved = d.b.length > r.from; sound('tick'); }, 5, 110);
    if (r.from && !X.demo) X.sk.after(60, function () { if (live()) st.changed(); });
    // the finger: it stays in the row where it began until that row is all popped, so nobody pops the next row by accident
    var lock = -1, was = null, first = -1, moved = false, el = K.touch(st, { x: x0 - 4, y: y0 - 4, w: 9 * Q + 8, h: 9 * Q + 8, z: 11, on: live, start: function (p) { lock = Math.max(0, Math.min(9, Math.round((p[1] - y0) / Q))); was = p[0]; moved = false; var c = Math.round((p[0] - x0) / Q); first = c >= 0 && c < 10 && has(lock * 10 + c) ? lock * 10 + c : -1; }, value: function () { return NaN; },
      want: function (px, py) { var k = Math.max(0, Math.min(9, Math.round((py - y0) / Q))), a, b, c, l = []; if (Math.abs(px - was) > 1.5) moved = true; if (k !== lock && inRow(lock) === 10) { lock = k; was = px; } a = Math.min(was, px); b = Math.max(was, px); for (c = 0; c < 10; c++) { var x = x0 + c * Q; if (x > a - Q * 0.5 && x < b + Q * 0.5 && !has(lock * 10 + c)) l.push(lock * 10 + c); } was = px; if (l.length && (first < 0 || moved)) { var n = full().length; add(l); if (full().length > n) said(lock); X.say(X.askFor()); X.draw(); st.changed(); } return null; } });
    if (el) el.addEventListener('pointerup', function () { if (first >= 0 && !moved && live() && has(first)) { calmDown(); d.b = d.b.filter(function (i) { return i !== first; }); hist = []; d.moved = true; sound('tick'); X.draw(); st.changed(); } first = -1; });
    return {
      draw: function () {
        var s = DEFS, i, f = full(), show = X.help || X.demo || X.won(), W = 9 * Q, cx = x0 + W / 2, cy = y0 + W / 2, big = 50 + open * 6;
        // the numbers on the line, or the label on the parcel
        if (r.line) { s += D.path('M3 25.200Q50 27.600 97 25.200', 'none', 'stroke="#8a5a3c" stroke-width=".7"'); r.line.forEach(function (v, k) { s += paper(50 + (k - (r.line.length - 1) / 2) * Math.min(18, 94 / r.line.length), 30.6, v || (X.won() ? r.n : 0), 0.86, k === r.at && X.won()); }); }
        s += D.oval(cx, y0 + W + 5.4, 34, 2.6, 'rgba(60,25,10,.28)') + D.rect(x0 - 5, y0 - 5, W + 10, W + 10, '#d8a06c', 2.6, 'stroke="#a86f42" stroke-width=".8"') + D.rect(x0 - 3.4, y0 - 3.4, W + 6.8, W + 6.8, '#fff3dc', 1.8);
        // the guest is really in there. Every popped bubble shows a bit more
        s += '<g class="' + (mood === 'stuck' && !fx.calm ? 'k-shake' : '') + '">' + D.pic(r.who, cx, cy + 2 - up, big) + (open || up ? D.pic(X.pick(), cx, cy - big * 0.42 - up, 13) : '') + '</g>';
        for (i = 0; i < 100; i++) { var q = at(i); if (open && !has(i)) continue; s += has(i) || open ? (open ? '' : flat(q[0], q[1], R)) : bub(q[0], q[1], R); }
        // a little flag at every row that is all popped
        f.forEach(function (k, j) { var y = y0 + k * Q; s += D.line(x0 + W + 4, y, x0 + W + 8, y, '#8a5a3c', 0.5) + D.rect(x0 + W + 7.4, y - 2.6, 9.6, 5.2, '#ffe06b', 1.2, 'stroke="#e0a02a" stroke-width=".35"') + (show ? K.txt(x0 + W + 12.2, y + 1.6, (j + 1) * 10, 4.2, INK) : D.circ(x0 + W + 12.2, y, 1.1, '#e0a02a')); });
        if (!r.line) s += '<g transform="rotate(-6 88 34)">' + D.rect(75, 27, 23, 11, '#fffdf4', 1.6, 'stroke="#c98a5a" stroke-width=".5"') + D.pic('📮', 80.2, 32.4, 7.6) + K.txt(90.4, 35.2, r.n, 7.6, '#e4472f') + '</g>';
        s += B.shelf(87.6, 99.4, 8); if (mood) s += '<g class="k-pop">' + D.poly([[73, 63], [73, 69], [67, 68]], '#ffffff') + D.rect(71.5, 60, 27, 11, '#ffffff', 5, 'stroke="#c98a5a" stroke-width=".5"') + K.txt(85, 67.3, mood === 'stuck' ? 'Mmmpf!' : 'Whoops!', 5.4, '#e4472f') + '</g>';
        V.set(s);
      },
      point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [x0 + 3, y0 + 5] : null; if (r.teen && d.b.length >= 10 && d.b.length < r.n) return [68, 116]; return d.b.length < r.n && d.b.length % 10 === 0 ? [36, 116] : d.b.length === r.n ? null : [91, 116]; },
      miss: function () { var few = d.b.length < r.n; mood = few ? 'stuck' : 'whoops'; up = few ? 5 : 16; fx.shake(st, 0.8); sound('toot'); fx.boom(st, few ? 'smoke' : 'bubble', x0 + 4.5 * Q, y0, { n: 14 }); X.sk.after(700, function () { if (mood && !X.won()) { up = few ? 1 : 3; X.draw(); } }); X.later(5200, calmDown); },
      win: function () {
        mood = ''; var left = [], k, step = fx.calm ? 0 : 150, n = 0; for (k = 0; k < 10; k++) if (inRow(k) < 10) left.push(k); hist = [];
        left.forEach(function (k2, j) { X.sk.after(350 + j * step, function () { for (var c = 0; c < 10; c++) if (!has(k2 * 10 + c)) d.b = d.b.concat([k2 * 10 + c]); n += 1; sound(j % 2 ? 'pop' : 'tick'); fx.boom(st, 'bubble', x0 + 4.5 * Q, y0 + k2 * Q, { n: 6 }); X.draw(); }); });
        X.sk.after(500 + left.length * step, function () { open = 1; sound('ding'); X.say(hello(r.who)); fx.boom(st, 'confetti', x0 + 4.5 * Q, 70, { n: 60 }); fx.punch(st, 40, 66, 1.08); X.draw(); }); B.came(r.who); if (X.solo) X.sk.after(1600, function () { fx.finale(X); });
      },
      begin: function () { X.draw(); }
    };
  }

  /* ---- tag: two hooks on a wrapping machine */
  function machine(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), V = K.view(X, 0, 24, 100, 98, 3), H = [[20, 60], [36, 60]], go = null, clock = 0, zs = [], live = function () { return X.started() && !X.won(); }, HOME = [78, 74];
    H.forEach(function (h, i) { zs[i] = st.zone({ id: 'h' + (i + 1), x: h[0] - 7.2, y: h[1] - 8, w: 14.4, h: 17, look: 'ghost', capacity: 1, swap: true, accepts: 'digit', pad: 0, showLabel: false, z: 6, label: i ? 'The hook for single bubbles' : 'The hook for strips of ten', onDrop: function (sp) { sp.pop(); sound('ding'); } }); });
    var tiles = {}; r.tiles.forEach(function (v, i) { tiles[v] = X.g(st.sprite({ id: 'd' + v, html: '<svg viewBox="0 0 13 15" style="width:100%;height:100%;overflow:visible"><path d="M6.500 .2v2.400" stroke="#8a5a3c" stroke-width=".8"/><rect x=".6" y="2.900" width="11.800" height="12" rx="3" fill="#a8623f"/><rect x=".6" y="2.200" width="11.800" height="11.800" rx="3" fill="#ffb84d" stroke="#d9862a" stroke-width=".5"/><rect x="2" y="3.200" width="9" height="1.400" rx=".7" fill="#ffffff" opacity=".5"/>' + K.txt(6.5, 11.6, v, 9, INK) + '</svg>', w: 13, h: 15, x: 28 + i * 22, y: 110, z: 14, drag: true, kind: 'digit', value: v, label: 'The number ' + v })); });
    st.on('change', function () { if (!live()) return; var a = zs[0].count ? zs[0].sprites[0].value : -1, b = zs[1].count ? zs[1].sprites[0].value : -1; if (a === d.l && b === d.r) return;
      // one hung number carried to the other hook: the two change places
      if (d.l >= 0 && d.r >= 0 && a < 0 && b === d.l) { a = d.r; tiles[a].place(zs[0]); } else if (d.l >= 0 && d.r >= 0 && b < 0 && a === d.r) { b = d.l; tiles[b].place(zs[1]); }
      go = null; d.l = a; d.r = b; d.moved = a >= 0 || b >= 0; X.say(X.askFor()); X.draw(); });
    var num = function () { return Math.max(0, d.l) * 10 + Math.max(0, d.r); };
    // n bubbles round the guest, in a sunflower spiral, so 41 is really a bigger ball than 14
    var spiral = function (i) { var a = i * 2.39996, q = 2.55 * Math.sqrt(i + 0.6); return [Math.cos(a) * q, Math.sin(a) * q]; };
    var ball = function (n) { var s = '', i, rr = 2.35; for (i = 0; i < n; i++) { var p = spiral(i), low = n <= 20; s += bub(p[0] * (low ? 1.15 : 1), low ? p[1] * 0.62 + 8 : p[1], rr); } return s; };
    var scene = function () {
      var s = DEFS, i, t = go ? go.t : 0, n = go ? go.n : 0, on = go ? Math.min(n, Math.floor(Math.max(0, t - 0.4) * Math.max(16, n / 1.1))) : 0, x = HOME[0], y = HOME[1], turn = 0, k; if (go && !go.good && n > 20 && t > 1.9) { k = Math.min(1, (t - 1.9) / 1.2); x += k * k * 62; turn = k * 400; }
      s += D.path('M3 27.500Q50 31 97 27.500', 'none', 'stroke="#8a5a3c" stroke-width=".7"');
      r.line.forEach(function (v, j) { var w = X.won(); s += paper(50 + (j - (r.line.length - 1) / 2) * Math.min(20, 94 / r.line.length), 34, v || (w ? r.n : 0), 1.1, j === r.at && w); });
      s += B.peek(11, 43.6, 9.4);   // whoever came out already looks over the machine
      // the machine: a big friendly box with two hooks, a face and a pipe
      s += D.oval(29, 95.4, 27, 2.4, 'rgba(60,25,10,.28)') + D.path('M50 60h9q6 0 6 6v4', 'none', 'stroke="#b7484f" stroke-width="7"') + D.path('M50 60h9q6 0 6 6v4', 'none', 'stroke="#ff8a8f" stroke-width="4.200"') + D.rect(4, 47, 48, 48, '#c4484f', 5) + D.rect(4, 46, 48, 47, '#ff7d82', 5) + D.rect(7, 48.6, 42, 2.4, '#ffffff', 1.2, 'opacity=".45"');
      for (i = 0; i < 2; i++) { var h = H[i]; s += D.rect(h[0] - 7.4, h[1] - 8, 14.8, 17, '#8c2f3a', 3) + D.path('M' + h[0] + ' ' + (h[1] - 8) + 'v2.600q0 1.600 1.600 1.600', 'none', 'stroke="#ffe9c9" stroke-width="1"'); }
      // what each hook makes: a strip of ten, or one bubble
      s += D.rect(12.4, 71, 15.2, 5.6, '#fff3dc', 1.4) + D.rect(28.4, 71, 15.2, 5.6, '#fff3dc', 1.4); for (i = 0; i < 10; i++) s += bub(13.6 + i * 1.42, 73.8, 0.72); s += bub(36, 73.8, 1.7);
      s += D.circ(20, 83, 2.4, '#ffffff') + D.circ(36, 83, 2.4, '#ffffff') + D.circ(20.5 + (go ? 0.8 : 0), 83.2, 1.1, INK) + D.circ(36.5 + (go ? 0.8 : 0), 83.2, 1.1, INK) + D.path(go && !go.good ? 'M24.500 88.500q3.500 -2.400 7 0' : 'M24 87q4 3.400 8 0', 'none', 'stroke="' + INK + '" stroke-width="1"');
      // the guest on the mat, and the bubbles
      s += D.oval(HOME[0], 92, 17, 2.8, '#7ac5b4') + D.oval(HOME[0], 91.4, 17, 2.6, '#9ee0cf'); s += '<g transform="translate(' + x.toFixed(2) + ' ' + (y + (n > 20 && go ? 0 : 4)).toFixed(2) + ') rotate(' + turn.toFixed(1) + ')">' + D.pic(r.who, 0, n > 20 && go ? 0 : -3, 27) + (X.won() && t > 1.5 ? D.pic(X.pick(), 0, -18, 10) : '') + ball(on) + (n > 20 && on === n ? D.circ(-3, -1, 2.2, '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + D.circ(3, -1, 2.2, '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + D.circ(-3, -1, 0.9, INK) + D.circ(3, -1, 0.9, INK) : '') + '</g>';
      if (go && on > 0) s += D.rect(60, 41.5, 36, 8.6, INK, 2.4) + K.txt(78, 47.8, on + (on === 1 ? ' bubble' : ' bubbles'), 5, '#ffe06b'); return s;
    };
    if (r.hung && !X.demo) { d.l = r.hung === 'right' ? r.a : r.b; d.r = r.hung === 'right' ? r.b : r.a; tiles[d.l].place(zs[0]); tiles[d.r].place(zs[1]); X.sk.after(60, function () { st.changed(); }); }
    var last = 0, beep = 0, run = function (now) { if (!go || !st.el.isConnected) return; var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; go.t += dt; clock += dt; beep += dt; if (beep > 0.09 && go.t > 0.4 && go.t < 1.6) { beep = 0; sound('pop'); } if (!go.rolled && !go.good && go.n > 20 && go.t > 1.9) { go.rolled = true; sound('toot'); fx.shake(st, 1.2); fx.boom(st, 'smoke', 80, 90, { n: 20 }); } V.set(scene()); if (go.t < 3.4) requestAnimationFrame(run); };
    var start = function (good) { go = { t: 0, n: num(), good: good }; last = 0; sound('chop'); if (fx.calm) { go.t = good ? 3 : 1.8; V.set(scene()); } else requestAnimationFrame(run); };
    return {
      draw: function () { V.set(scene()); },
      point: function () { if (go) return null; if (!X.help && !X.demo) return X.teach && !d.moved ? [H[0][0] + 2, H[0][1] + 5] : null; if (d.l === r.a && d.r === r.b) return null; var v = d.l !== r.a ? r.a : r.b, i = r.tiles.indexOf(v); return d.l === v ? [H[0][0] + 2, H[0][1] + 5] : d.r === v ? [H[1][0] + 2, H[1][1] + 5] : [28 + i * 22 + 2, 116]; },
      miss: function () { start(false); X.later(5600, function () { go = null; }); },
      win: function () { start(true); B.came(r.who); X.sk.after(1700, function () { X.say(hello(r.who)); fx.boom(st, 'confetti', HOME[0], 60, { n: 50 }); }); if (X.solo) X.sk.after(1900, function () { fx.finale(X); }); },
      begin: function () { X.draw(); }
    };
  }
})();
