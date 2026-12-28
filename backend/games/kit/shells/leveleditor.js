/* Sidekick game shell: leveleditor. Level Editor, a sunny pixel level you build with code blocks (grade 6). On core.js, look.js, pieces.js.
   The code is alive: the letter is a number that slides, and the platform moves to whatever the code says. 5 − y slides the opposite way to y − 5.
   A game of Level Editor mixes these kinds of round:
     code: 'y − 5', slip: '5 − y', v: 'y', at: [8, 11, 14], words: '5 less than y', tray: 'y 5 − +'      snap blocks into the code line. Run slides the letter and
                                                  drops one gem at each value: the platform has to be under every gem. hops: ['y', '−5'] draws the teaching arcs.
     code: '8 t', slip: '8 🎟️', v: 't', at: [1, 3, 4], story: 'A ticket costs 8 coins. You buy t.', real: '🎟️', tray: '8 t + 🎟️'     the letter counts things. A picture block is not
                                                  a number, so the meter stays dead.   made: 'the cost' names what the meter shows.
     parts: '3:coefficient x:variable + 7:constant', bars: '0-1:term', slip: 'p0 b0', pile: '3x 7'       drag name tags onto the parts (p0 is part 0, b0 is bar 0; the slip swaps two tags)
     cut: '2 a +5 b +9', terms: 3, slip: [0, 2]   chop the code into its terms. Joint 0 sits between piece 0 and piece 1. pile: '2a 5b 9'
     sum: 6, vals: [0, 1, 2, 3, 4, 5, 6]          x + y = 6: a stair for every pair that works. slip: all but the pair where x and y are the same number
     any: 'n + 5', set: 'any number', load: [2, 100, 0], out: [], v: 'n'      feed the letter every number it can be. slip: only one number
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky (day, cave, sunset, snow), play (false: no warm-up), runners (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, txt = K.txt;
  var CAPS = ['#ff4f5e', '#2f7bff', '#12b886', '#ff9f1c', '#9b5de5', '#8a5a3c'];
  // pixel art from strings: one letter is one pixel, runs of the same letter become one rect
  var pix = function (rows, x, y, u, map) { var s = ''; rows.forEach(function (row, j) { var i = 0; while (i < row.length) { var c = row.charAt(i), n = 1; while (row.charAt(i + n) === c) n += 1; if (map[c]) s += '<rect x="' + (x + i * u).toFixed(2) + '" y="' + (y + j * u).toFixed(2) + '" width="' + (n * u + 0.04).toFixed(2) + '" height="' + (u + 0.04).toFixed(2) + '" fill="' + map[c] + '"/>'; i += n; } }); return s; };
  var BODY = ['..CCCC...', '.CCCCCCC.', '.SSSKSK..', '.SSSSSS..', '..SSSS...'], POSE = { idle: ['.CCCCCC..', 'SCCCCCCS.', 'S.CCCC.S.', '..BB.BB..', '..BB.BB..', '.HHH.HHH.'], yay: ['SCCCCCCS.', 'SCCCCCCS.', '..CCCC...', '..BBBB...', '.BB..BB..', 'HH....HH.'], oops: ['.CCCCCC..', 'S.CCCC.S.', '.SCCCCS..', '..BBBB...', '.BBBBBB..', 'HH....HH.'] };
  // the runner stands on (x, y)
  var hero = function (x, y, u, c, pose) { return pix(BODY.concat(POSE[pose || 'idle']), x - 4.2 * u, y - 11 * u, u, { C: c, S: '#ffd3a8', K: '#1b2238', B: '#33416b', H: '#1b2238' }); };
  var cloud = function (x, y, u, o) { return '<g opacity="' + (o || 0.95) + '">' + pix(['...WWWW....', '.WWWWWWWW..', 'WWWWWWWWWWW', 'GGGGGGGGGGG'], x, y, u, { W: '#ffffff', G: '#d5ecfb' }) + '</g>'; };
  var gem = function (x, y, u, c) { return pix(['.AAA.', 'ABBBA', 'ABBCA', '.ACA.', '..A..'], x - 2.5 * u, y - 2.5 * u, u, { A: c || '#0ea5e9', B: '#ffffff', C: P.light(c || '#0ea5e9', 0.45) }); };
  var steps = function (y0, amp, c, seed) { var s = '', x = 0, r = seed; while (x < 100) { r = (r * 73 + 41) % 101; var w = 5 + r % 5, h = amp * (0.45 + (r % 50) / 90); s += D.rect(x, y0 - h, w + 0.1, 130, c); x += w; } return s; };
  var SKY = 'day', LAND = { day: ['#7fd0ff', '#c9efff', '#fff3cf', '#8ed081', '#5fb760', '#f1c48a', '#dca565'], sunset: ['#ff9e8f', '#ffc7a6', '#ffe29a', '#e59aa8', '#b86f93', '#f3b48b', '#d98f6a'], cave: ['#7fd0ff', '#f6dfb4', '#edcf9d', '#e3bd84', '#d5a969', '#e9c591', '#c9985a'], snow: ['#8fb8ff', '#cfe3ff', '#ffffff', '#c4dcf0', '#a7c8e4', '#eef6fc', '#cfe1f0'] };
  // the whole place, h tall, its stage starting at `top`
  function land(kind, h, top) {
    var L = LAND[kind] || LAND.day, g = P.grad([L[0], L[1], L[2]]), y = top + 71, s = g.def + D.rect(0, 0, 100, h, g.url), i, r = 7;
    if (kind === 'cave') { s += D.rect(0, top + 24, 100, h, L[1]) + '<g transform="translate(0 ' + (top + 24) + ')">' + pix(['GgGgGgGgGgGgGgGgGgGg', 'DDDDDDDDDDDDDDDDDDDD', 'D.DDD.DD..DDDD.DDD.D', '..DD...D...DD...D...', '..D........D........'], 0, 0, 5, { G: '#8ed081', g: '#79c06d', D: L[5] }).replace(/height="5.04"/g, 'height="2.6"').replace(/y="(\d+)\.00"/g, function (m, v) { return 'y="' + (v / 2).toFixed(2) + '"'; }) + '</g>'; for (i = 0; i < 9; i++) { r = (r * 73 + 41) % 101; s += '<g opacity=".5">' + gem(3 + (i % 2 ? 90 : 0) + r % 6, top + 44 + i * 9, 0.62, ['#0ea5e9', '#ff4f5e', '#12b886'][i % 3]) + '</g>'; } }
    else { s += D.rect(64, top + 27, 9, 9, kind === 'sunset' ? '#ff7a59' : '#ffd23f') + D.rect(62.4, top + 28.6, 12.2, 5.8, kind === 'sunset' ? '#ff7a59' : '#ffd23f') + D.rect(65.6, top + 25.4, 5.8, 12.2, kind === 'sunset' ? '#ff7a59' : '#ffd23f') + cloud(4, top - 20, 1.3, 0.8) + cloud(52, top - 12, 1.6, 0.7) + cloud(8, top + 28, 1.1, 0.9) + cloud(80, top + 38, 0.9, 0.8) + steps(y - 1, 26, L[3], 11) + steps(y + 1, 13, L[4], 29); }
    s += D.rect(0, y, 100, h - y, L[5]); for (i = 0; i < 46; i++) { r = (r * 73 + 41) % 101; s += D.rect((i * 13 + r) % 100, y + 5 + (i * 7) % (h - y - 6), 2.4, 1.2, L[6], 0, 'opacity=".45"'); }
    if (kind !== 'cave') for (i = 0; i < 20; i++) s += D.rect(i * 5, y, 5.05, 2.6 + (i * 3) % 4 * 0.5, i % 2 ? (kind === 'snow' ? '#ffffff' : '#6cc46a') : kind === 'snow' ? '#e6f2fb' : '#7ed07a');
    return s;
  }
  var T = K.look('leveleditor', { sound: 'pluck|-1', fx: 'coin', host: '🎮', sleek: { bg: ['#7fd0ff', '#c9efff'], acc: '#ff4f5e', acc2: '#2f6fed', light: true, pattern: 'none', crew: { style: 'curls', gear: 'phones', skin: '#c68a5e', hair: '#3b2419', top: '#ff9f1c' } }, art: function (p) { return land(SKY, p.T, p.top); } });

  /* ---- the little language: numbers, one letter, + − × ÷, brackets, and picture blocks that are not numbers */
  var isOp = function (t) { return /^[+−×÷]$/.test(t); }, isNum = function (t) { return /^\d+(\.\d+)?$/.test(t); }, isVar = function (t) { return /^[a-z]$/.test(t); }, split = function (s) { return String(s).trim().split(/\s+/); };
  function run(tokens, env) {   // -> a number, or null when the code cannot run
    var i = 0, bad = false, peek = function () { return tokens[i]; };
    var atom = function () { var t = tokens[i++]; if (t === undefined) { bad = true; return 0; } if (isNum(t)) return +t; if (isVar(t)) { if (env[t] == null) bad = true; return env[t] || 0; } if (t === '(') { var v = sum(); if (tokens[i++] !== ')') bad = true; return v; } bad = true; return 0; };
    var prod = function () { var v = atom(); while (!bad && peek() !== undefined) { var t = peek(); if (t === '×') { i += 1; v *= atom(); } else if (t === '÷') { i += 1; var q = atom(); if (!q) { bad = true; return 0; } v /= q; } else if (isVar(t) || t === '(') v *= atom(); else break; } return v; };
    var sum = function () { var v = peek() === '−' ? (i += 1, -prod()) : prod(); while (!bad && (peek() === '+' || peek() === '−')) { var t = tokens[i++], q = prod(); v = t === '+' ? v + q : v - q; } return v; };
    if (!tokens.length) return null; var out = sum(); return bad || i < tokens.length || !isFinite(out) ? null : K.nice(out);
  }
  var same = function (a, b, v, at) { return at.every(function (n) { var e = {}; e[v] = n; var p = run(a, e), q = run(b, e); return p !== null && p === q; }); };
  var pretty = function (list) { return list.map(function (t, i) { var a = list[i - 1]; return (i && isOp(t) || i && isOp(a) ? ' ' : '') + t; }).join('').trim(); };
  var hue = function (t) { return isNum(t) ? ['#2f6fed', '#fff'] : isVar(t) ? ['#ff4f5e', '#fff'] : isOp(t) ? ['#ffc53d', '#14181f'] : t === '(' || t === ')' ? ['#5b6785', '#fff'] : ['#ffffff', '#14181f']; };
  // one code block, w by h, with a snap at its left and its right
  var block = function (x, y, w, h, t, size, dim) { var c = hue(t); return '<g' + (dim ? ' opacity=".28"' : '') + '>' + D.rect(x, y + 0.9, w, h, P.dark(c[0], 0.4), 1.6) + D.rect(x, y, w, h, c[0], 1.6) + D.rect(x + 1, y + 0.8, w - 2, 1.1, '#ffffff', 0.5, 'opacity=".35"') + D.rect(x - 0.1, y + h * 0.36, 1.5, h * 0.28, '#1c2540', 0.5, 'opacity=".55"') + D.rect(x + w - 0.6, y + h * 0.36, 1.7, h * 0.28, c[0], 0.5) + (/[^\u0000-\u2fff]/.test(t) ? D.pic(t, x + w / 2, y + h / 2, h * 0.66) : txt(x + w / 2, y + h / 2 + (size || 6) * 0.35, t, size || 6, c[1])) + '</g>'; };
  var tile = function (w, h, t, size, dim) { return '<svg viewBox="-.6 -.6 ' + (w + 1.2) + ' ' + (h + 2) + '" style="width:100%;height:100%">' + block(0, 0, w, h - 0.6, t, size, dim) + '</svg>'; };
  // a thing you can drag into a zone or just tap; it always goes back to its place
  var supply = function (X, o) { var sp = X.g(X.stage.sprite({ id: o.id, html: o.html, w: o.w, h: o.h, x: o.x, y: o.y, z: 9, drag: true, kind: o.kind, data: { n: 0 }, label: o.label, tap: function () { X.stage._pick(null); if (Date.now() - sp.data.n < 350) return; X.act(function () { o.use(null); })(sp); } })); sp.use = o.use; return sp; };
  var landing = function (X, id, x, y, w, h, label, use) { return X.stage.zone({ id: id, x: x, y: y, w: w, h: h, look: 'ghost', label: label, showLabel: false, onDrop: function (sp) { sp.data.n = Date.now(); sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () { use(sp); })(sp); } }); };

  S.shell.add('leveleditor', function (spec) {
    var KINDS = { code: codeKind, parts: partsKind, cut: cutKind, sum: sumKind, any: anyKind }, of = function (r) { return KINDS[r.kind.split('/')[0]]; }; SKY = LAND[spec.sky] ? spec.sky : 'day';
    return K.build('leveleditor', spec, {
      picks: ['🔴', '🔵', '🟢', '🟠', '🟣', '🟤'], pickKey: 'runners', pickLabel: 'Give your runner this cap', lines: ['Pick a cap for your runner.', 'Test the jump button. Tap 3 times.'], intro: 'Pick a cap. Then test the jump button.', host: '🎮', hostLabel: 'The level designer', emoji: '🎮', done: 'Level published.', last: 'Last screen. No help this time.', askSize: 4, cheerAt: [50, 42],
      read: function (o, name) { var kind = o.code ? 'code' : o.parts ? 'parts' : o.cut ? 'cut' : o.sum ? 'sum' : o.any ? 'any' : ''; if (!kind) fail('leveleditor', name + ' needs one of code, parts, cut, sum, any'); var r = KINDS[kind].read(o, function (m) { fail('leveleditor', name + ': ' + m); }); r.kind = kind + (KINDS[kind].sort ? '/' + KINDS[kind].sort(r) : ''); return r; },
      data: function (G) { return of(G.r).data(G.r); }, say: function (G) { return of(G.r).say(G.r); }, ask: function (G) { return of(G.r).ask(G.r).replace(/([a-z0-9]) ([+−×÷=]) (?=[a-z0-9])/g, '$1\u00a0$2\u00a0'); }, action: function (G) { return G.r.kind === 'sum' ? 'Run the stairs' : 'Run'; }, win: function (G) { return of(G.r).win(G.r); }, why: function (G) { return of(G.r).why(G.r); },
      lesson: function (G) { return of(G.r).lesson(G.r); }, how: function (G) { return of(G.r).how(G.r); }, steps: function (G, slip) { return of(G.r).steps(G.r, slip); }, check: function (r, d) { return of(r).check(r, d); }, trap: function (r, d) { return of(r).trap(r, d); }, ready: function (r, d) { return of(r).ready ? of(r).ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, cap = function () { return CAPS[X.memo.kind]; }, jump = 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 64, h: 44, x: 50, y: 54, label: 'Jump', hand: [60, 68], onTap: function (n) { jump = n; fx.boom(st, 'smoke', 50, 72, { n: 10 }); fx.boom(st, 'coin', 50, 40, { n: 3 + n * 3 }); } });
        // the level so far: one little screen for every round that is done
        var map = K.view(X, 0, 113.5, 100, 10.5, 3), intro = K.view(X, 0, 26, 100, 98, 3, true), kind = of(X.r).scene(X, { cap: cap });
        var strip = function () { var s = D.rect(3, 114.6, 94, 8.4, 'rgba(255,255,255,.6)', 1.4), i, w = 94 / X.total; for (i = 0; i < X.total; i++) { var x = 3 + i * w, on = i < X.index || (i === X.index && X.won()); s += i === X.index ? D.rect(x + 0.5, 115.1, w - 1, 7.4, 'none', 1, 'stroke="' + T.acc + '" stroke-width=".7"') : ''; if (!on) { s += D.line(x + 3, 120.6, x + w - 3, 120.6, T.line, 0.6, 'stroke-dasharray="1.4 1.6"'); continue; } s += D.rect(x + 1.4, 119.8, w - 2.8, 2.2, '#6cc46a') + D.rect(x + 1.4 + (w - 8) * ((i * 37 % 50) / 60), 117.6, 5, 2.4, '#dca565') + gem(x + w * (0.35 + (i * 29 % 40) / 100), 117, 0.42, ['#0ea5e9', '#ff4f5e', '#12b886', '#ff9f1c', '#9b5de5'][i % 5]) + (i === X.index ? hero(x + w - 5, 119.9, 0.42, cap(), 'yay') : ''); } return s; };
        return {
          draw: function () { map.set(X.started() ? strip() : ''); intro.set(X.started() ? '' : D.rect(28, 76, 44, 5, '#dca565') + D.rect(28, 74.4, 44, 2.6, '#6cc46a') + D.rect(38, 71.6, 24, 3, X.step() === 1 ? T.acc : '#8c95ad', 1) + '<g class="' + (X.step() === 1 ? 'k-bob' : '') + '">' + hero(50, 71.6 - jump * 6, 2.2, cap(), jump ? 'yay' : 'idle') + '</g>'); if (X.started()) kind.draw(); },
          point: kind.point, miss: kind.miss, begin: function () { if (kind.begin) kind.begin(); },
          win: function () { kind.win(); if (X.index === X.total - 1) { X.sk.after(900, function () { X.say('Level published. ' + X.total + ' screens, zero bugs.'); }); fx.finale(X, [cap(), '#ffc53d', '#ffffff', '#2f6fed']); } }
        };
      }
    });
  });

  /* ---- code: snap blocks together, then Run slides the letter */
  var codeKind = {
    how: function (r) { return r.story ? ['The box on the left shows ' + r.v + ', a number that can change.', 'Snap blocks together. The meter shows what they make.', { at: r.code.length, say: 'The red dashed line is what the story says.' }] : ['The drone holds the letter ' + r.v + '. It can be any number.', 'Snap blocks together. The platform goes to that number.', { at: r.code.length, say: 'Run tries three numbers. The platform must catch all three gems.' }]; },
    sort: function (r) { return r.story ? 'story' : 'words'; },
    lesson: function (r) { var n = r.at[1], a = run(r.code, env(r, n)), b = run(r.slip, env(r, n)), code = pretty(r.code), cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }; if (r.story) return ['Pretend ' + r.v + ' is ' + n + '. ' + cap(r.made) + ': ' + a + '.', 'The same rule works for any number. That is ' + code + '.', 'The letter ' + r.v + ' holds a number. It is not the thing itself.']; return ['Pretend ' + r.v + ' is ' + n + '. Then ' + r.words + ' is ' + a + '.', 'Do the same with the letter: ' + code + '.', b === null || b === a ? 'Now it works for every ' + r.v + '.' : pretty(r.slip) + ' would be ' + String(Math.round(b * 100) / 100).replace('-', '−') + '. ' + (r.code.indexOf('(') >= 0 ? 'The brackets matter!' : 'Order matters!')]; },
    read: function (o, no) {
      var r = { v: o.v, code: split(o.code), slip: split(o.slip), tray: split(o.tray), at: o.at, words: o.words, story: o.story, real: o.real, made: o.made || 'the answer', hops: o.hops, wide: Math.max(split(o.code).length, split(o.slip).length) };
      if (!isVar(o.v || '') || !Array.isArray(o.at) || o.at.length !== 3) no('needs a letter `v` and three values in `at`'); if (run(r.code, env(r, o.at[0])) === null) no('the code does not run'); if (same(r.code, r.slip, r.v, r.at)) no('the slip gives the same numbers'); if (!o.words && !o.story) no('needs `words` or `story`');
      [r.code, r.slip].forEach(function (c) { if (!uses(r.tray, c)) no('the tray cannot build ' + c.join(' ')); }); r.vlo = o.vlo == null ? Math.min.apply(null, o.at) - 1 : o.vlo; r.vhi = o.vhi || Math.max.apply(null, o.at) + 1; if (r.story && r.vlo < 0) r.vlo = 0;
      var a = 0, b = r.vhi, k, q, p; for (k = r.vlo; k <= r.vhi; k++) { q = run(r.code, env(r, k)); p = run(r.slip, env(r, k)); a = Math.min(a, q, p == null ? 0 : Math.max(p, -10)); b = Math.max(b, q); } if (r.story) { a = 0; b = 1; for (k = r.vlo; k <= r.vhi; k++) b = Math.max(b, run(r.code, env(r, k))); } r.lo = Math.floor(a); r.hi = Math.ceil(b); r.step = [1, 2, 5, 10].filter(function (s) { return (r.hi - r.lo) / s <= (r.story ? 8 : 12); })[0] || 10; r.lo = Math.floor(r.lo / r.step) * r.step; r.hi = Math.ceil(r.hi / r.step) * r.step; return r;
    },
    data: function (r) { return { code: [], used: [], v: r.at[1] }; },
    say: function (r) { return r.story ? 'Snap blocks into the code. Then slide the number ' + r.v + '.' : 'Snap blocks into the code. The platform goes where the code says.'; },
    ask: function (r) { return r.story || 'Put the platform at ' + r.words + '.'; },
    win: function (r) { return r.story ? pretty(r.code) + ' works for any number ' + r.v + '.' : (/^[a-z] /.test(r.words) ? r.words : r.words.charAt(0).toUpperCase() + r.words.slice(1)) + ' is ' + pretty(r.code) + '.'; },
    why: function (r) { return r.story ? (r.slip.some(function (t) { return !isOp(t) && !isNum(t) && !isVar(t); }) ? 'A picture block is a thing, not a number. The letter ' + r.v + ' holds how many.' : 'Try it with ' + r.v + ' = ' + r.at[0] + '. Does your code match the story?') : 'Try it with ' + r.v + ' = ' + r.at[1] + '. Say the words again. What do you start from?'; },
    steps: function (r, slip) { return order(r.tray, slip ? r.slip : r.code).map(function (i) { return { tap: 't' + i }; }); },
    check: function (r, d) { return same(d.code, r.code, r.v, r.at); }, trap: function (r, d) { return d.code.join(' ') === r.slip.join(' ') || same(d.code, r.slip, r.v, r.at); }, ready: function (r, d) { return d.moved && d.code.length > 0; },
    scene: function (X, W) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 88, 3), n = r.tray.length, tw = Math.min(15, 94 / n - 1.4), tiles = [], sw = Math.min(13.2, 71.4 / r.wide), sx = 23.8, at = null, state = '', fell = false, x0 = 9, x1 = 91, u = (x1 - x0) / (r.hi - r.lo);
      var px = function (v) { return x0 + (v - r.lo) * u; }, now = function () { return at == null ? d.v : at; }, val = function () { return run(d.code, env(r, now())); }, goal = function (v) { return run(r.code, env(r, v)); };
      var edit = function () { at = null; state = ''; fell = false; d.moved = d.code.length > 0; };
      var put = function (i) { if (d.used.indexOf(i) >= 0 || d.code.length >= r.wide) { sound('no'); fx.shake(st, 0.4); return; } d.code = d.code.concat(r.tray[i]); d.used = d.used.concat(i); edit(); sound('pop'); if (val() !== null) sound('ding'); };
      var cut = function (j) { return function () { if (j >= d.code.length) { sound('tick'); return; } d.code = d.code.filter(function (t, k) { return k !== j; }); d.used = d.used.filter(function (t, k) { return k !== j; }); edit(); sound('chop'); }; };
      r.tray.forEach(function (t, i) { tiles.push(supply(X, { id: 't' + i, html: tile(tw, 12, t, 6.4), w: tw, h: 12.6, x: 50 + (i - (n - 1) / 2) * (tw + 1.4), y: 106, label: 'Block ' + t, use: function () { put(i); } })); });
      landing(X, 'line', 3, 83, 94, 15, 'The code line', function (sp) { put(+sp.id.slice(1)); });
      for (var j = 0; j < r.wide; j++) K.hot(X, 's' + j, sx + sw * (j + 0.5), 90.4, Math.max(9.6, sw - 0.6), 12, 'Take block ' + (j + 1) + ' out', cut(j));
      var shades = false; if (!r.story && (X.G.spec.sky || 'day') !== 'cave') K.hot(X, 'sun', 68.5, 31.6, 10, 10, 'The sun', function () { shades = !shades; sound(shades ? 'toot' : 'tick'); fx.boom(st, 'spark', 68.5, 31.6, { n: 12, colors: ['#ffd23f', '#ffffff'] }); });
      var slide = function (dv) { return function () { var v = now() + dv; if (v < r.vlo || v > r.vhi) { sound('no'); return; } at = null; state = ''; fell = false; d.v = v; sound('tick'); }; };
      X.key('vdown', r.story ? '−' : r.v + ' −', r.story ? 9.4 : 9, r.story ? 10.6 : 13, false, 'Make ' + r.v + ' smaller', slide(-1), r.story ? 5.4 : 4.4, 32, 10); X.key('vup', r.story ? '+' : r.v + ' +', r.story ? 42.6 : 91, r.story ? 10.6 : 13, false, 'Make ' + r.v + ' bigger', slide(1), r.story ? 5.4 : 4.4, 32, 10);
      K.touch(st, { x: r.story ? 4 : 16, y: r.story ? 38 : 26, w: r.story ? 44 : 68, h: r.story ? 42 : 54, z: 7, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.v; }, inc: 'vup', dec: 'vdown', want: r.story ? function (p) { return Math.max(r.vlo, Math.min(r.vhi, Math.round(r.vlo + (p - 8) / 36 * (r.vhi - r.vlo)))); } : function (p) { return Math.max(r.vlo, Math.min(r.vhi, Math.round(r.lo + (p - x0) / u))); } });
      var show = function (ok) { r.at.forEach(function (v, i) { X.sk.after(80 + i * 780, function () { if (state === 'stop') return; at = v; fell = false; var good = val() === goal(v); sound(good ? 'ding' : 'no'); state = good ? 'yay' : 'stop'; fell = !good; X.draw(); if (good) fx.boom(st, 'spark', r.story ? 74 : px(goal(v)), r.story ? 50 : 50, { n: 14, colors: ['#ffc53d', '#ffffff', W.cap()] }); else { fx.shake(st, 1); fx.boom(st, 'smoke', r.story ? 74 : px(goal(v)), 68, { n: 8 }); } if (i === 2 && ok) fx.boom(st, 'confetti', 50, 70, { n: 50 }); }); }); };
      return {
        draw: function () {
          var s = '', v = now(), y = val(), g = goal(v), teach = X.teach >= 2 || X.help || X.won(), i, c = W.cap();
          tiles.forEach(function (sp, k) { sp.set({ html: tile(tw, 12, r.tray[k], 6.4, d.used.indexOf(k) >= 0), w: tw, h: 12.6 }); });
          s += r.story ? meter(v, y, g, teach, c) : track(v, y, g, teach, c);
          // the code line
          s += D.rect(3, 83, 94, 14.6, '#1c2540', 2.4) + D.rect(3, 83, 94, 2, '#33416b', 1) + txt(12, 91.6, r.story ? 'meter' : 'platform', r.story ? 3.8 : 3.3, '#a9c4ff') + txt(21.8, 91.8, '=', 4, '#a9c4ff');
          for (i = 0; i < r.wide; i++) s += i < d.code.length ? '<g' + (i === d.code.length - 1 && !state ? ' class="k-pop"' : '') + '>' + block(sx + sw * i + 0.3, 85.4, sw - 0.6, 9.6, d.code[i], 5.6) + '</g>' : D.rect(sx + sw * i + 0.6, 85.6, sw - 1.2, 9.8, 'none', 1.4, 'stroke="#7f92c9" stroke-width=".5" stroke-dasharray="1.6 1.4"');
          V.set(s);
        },
        point: function () { if (X.teach < 2 && !(X.teach >= 1 && !d.moved) && !X.help) return null; var want = order(r.tray, r.code), k = d.used.length, ok = d.code.every(function (t, i) { return t === r.code[i]; }); if (!ok) return [sx + sw * (d.code.length - 0.4), 96]; return k < want.length ? [tiles[want[k]].x + 2, 113] : null; },
        miss: function () { state = ''; var bad = run(d.code, env(r, r.at[0])) === null; if (bad) { fell = true; state = 'stop'; var pic = d.code.some(function (t) { return !isOp(t) && !isNum(t) && !isVar(t) && t !== '(' && t !== ')'; }); X.say(pic ? 'The meter cannot count a picture. It needs a number.' : 'That code cannot run yet. Check the order of the blocks.'); } else { show(false); X.say('Watch the gems. The platform has to be there every time.'.replace('gems', r.story ? 'dashed line' : 'gems').replace('platform has to be there', r.story ? 'coins have to reach it' : 'platform has to be there')); } X.later(4600, function () { at = null; state = ''; fell = false; X.say(X.askFor()); }); },
        win: function () { state = ''; show(true); X.say(r.story ? 'Open! It works for every ' + r.v + '.' : 'Three gems. ' + pretty(r.code) + ' works every time.'); }
      };
      // the letter hangs over its number, the platform goes to the code's number
      function track(v, y, g, teach, c) {
        var s = '', i, q, up = 62, x = y == null ? null : Math.max(3, Math.min(97, px(y)));
        s += D.rect(0, 70, 100, 2.6, '#6cc46a') + D.rect(0, 72.6, 100, 9, '#f7ddb0', 0, 'opacity=".92"');
        for (i = 0; i <= Math.round((r.hi - r.lo) / r.step); i++) { q = r.lo + i * r.step; s += D.rect(px(q) - 0.25, 70, 0.5, 3.8, '#14181f') + txt(px(q), 79, String(q).replace('-', '−'), 3.6, '#14181f'); }
        s += D.line(px(v), 50, px(v), 70, '#ff4f5e', 0.6, 'stroke-dasharray="1.4 1.4"');
        if (teach) { if (r.hops) { var a = 0; r.hops.forEach(function (h, k) { var w = run(split(h), env(r, v)), b = a + w; if (Math.abs(w) > 0.01) s += D.path('M' + px(a) + ' 70Q' + (px(a) + px(b)) / 2 + ' ' + (70 - Math.min(16, 6 + Math.abs(px(b) - px(a)) * 0.3)) + ' ' + px(b) + ' 70', 'none', 'stroke="' + (k % 2 ? '#2f6fed' : '#ff4f5e') + '" stroke-width=".9" opacity=".85"') + D.circ(px(b), 70, 1, k % 2 ? '#2f6fed' : '#ff4f5e'); a = b; }); } s += D.rect(px(g) - 6.4, up, 12.8, 5, 'rgba(255,255,255,.5)', 1, 'stroke="#14181f" stroke-width=".5" stroke-dasharray="1.4 1.2"'); }
        if (shades) s += pix(['KKKKKKKKK', 'KWKK.KWKK', '.KKK..KKK'], 64, 30.4, 1, { K: '#14181f', W: '#ffffff' }) + pix(['K...K', '.KKK.'], 66.6, 34.4, 0.8, { K: '#c25a00' });
        // the drone that carries the letter
        s += '<g class="k-bob">' + D.rect(px(v) - 7.6, 41.2, 15.2, 8.2, '#ff4f5e', 1.6) + D.rect(px(v) - 7.6, 41.2, 15.2, 1.4, '#ffffff', 0.7, 'opacity=".4"') + D.rect(px(v) - 9, 39.2, 5, 1.2, '#1c2540', 0.6) + D.rect(px(v) + 4, 39.2, 5, 1.2, '#1c2540', 0.6) + txt(px(v), 47.2, r.v + ' = ' + v, 4.2, '#fff') + '</g>';
        if (at != null) s += '<g class="k-fall">' + gem(px(g), fell ? 66.6 : 49, 1.05) + '</g>';
        if (x == null) return s + D.rect(3, 64, 13, 5, '#8c95ad', 1) + txt(9.5, 67.8, '?', 4, '#fff') + hero(9.5, 64, 0.84, c, fell ? 'oops' : 'idle');
        return s + D.rect(x - 6.4, up, 12.8, 5.2, '#1c2540', 1) + D.rect(x - 6.4, up, 12.8, 1.6, '#ffc53d', 0.8) + txt(x, up + 4.6, String(K.nice(Math.round(y * 100) / 100)).replace('-', '−'), 3.4, '#fff') + hero(x, up, 0.84, c, fell ? 'oops' : state === 'yay' || X.won() ? 'yay' : 'idle');
      }
      // a story: how many on the left, the meter on the right. The dashed line is what the story says
      function meter(v, y, g, teach, c) {
        var s = '', i, top = Math.max(r.hi, 1), h = 40, by = 79, cols = v > 12 ? 5 : v > 6 ? 4 : 3, sz = v > 12 ? 7.4 : v > 6 ? 8.4 : 10, seen = teach || at != null, yy = y == null ? 0 : Math.max(0, Math.min(top, y));
        s += D.rect(4, 32, 44, 48, 'rgba(255,255,255,.86)', 2) + D.rect(15.6, 27.6, 20.8, 9.4, '#ff4f5e', 1.6) + txt(26, 34, r.v + ' = ' + v, 5, '#fff'); for (i = 0; i < Math.min(v, 25); i++) s += '<g class="k-pop">' + D.pic(r.real, 26 + (i % cols - (Math.min(cols, v) - 1) / 2) * (sz + 0.5), 47.4 + Math.floor(i / cols) * (sz * 0.9) + (v <= 6 ? 4 : 0), sz * 0.92) + '</g>';
        s += D.rect(64, by - h - 2, 20, h + 3, '#1c2540', 2.4) + D.rect(65.6, by - h, 16.8, h, '#33416b', 1.2) + D.rect(65.6, by - h * yy / top, 16.8, h * yy / top, '#ffc53d', 0.8); for (i = 1; i < yy && top <= 45; i++) s += D.line(66.4, by - h * i / top, 81.6, by - h * i / top, '#d99a16', 0.3);
        for (i = 0; i <= Math.round(top / r.step); i++) if (top - i * r.step > r.step * 0.4 || i * r.step === top) s += txt(62.4, by - h * i * r.step / top + 1.2, i * r.step, 3.1, T.ink, 'end');
        if (seen) s += D.line(60, by - h * g / top, 88, by - h * g / top, '#ff4f5e', 1, 'stroke-dasharray="2 1.4"');
        s += D.rect(86, 53, 12, 8, '#fff', 1.4, 'stroke="' + T.line + '" stroke-width=".4"') + txt(92, 58.6, y == null ? '?' : String(K.nice(Math.round(y * 100) / 100)).replace('-', '−'), 4.2, T.ink) + D.rect(74 - r.made.length * 1.04 - 2, 28.4, r.made.length * 2.08 + 4, 6.6, '#ffffff', 1.4) + txt(74, 32.9, r.made, 3.6, T.ink);
        return s + hero(54, 80, 0.86, c, fell ? 'oops' : state === 'yay' || X.won() ? 'yay' : 'idle') + (X.won() ? D.pic('🔓', 74, 58, 11, 'class="k-pop"') : '');
      }
    }
  };
  function env(r, v) { var e = {}; e[r.v] = v; return e; }
  function order(tray, code) { var used = []; return code.map(function (t) { for (var i = 0; i < tray.length; i++) if (tray[i] === t && used.indexOf(i) < 0) { used.push(i); return i; } return -1; }); }
  function uses(tray, code) { return order(tray, code).indexOf(-1) < 0; }

  /* ---- the heap under the code: letters are closed boxes, numbers are coins. '3x 7' or '4*n+2' (4 rows of n and 2) */
  function heap(str, y, lit) {   // lit: { n: how many, v: the letter, c: the coins, t: the whole piece }
    lit = lit === true ? { n: 1, v: 1, c: 1, t: 1 } : lit || {}; var s = '', H = 29, groups = String(str).split(' '), w = 94 / groups.length, m = /^(\d+)\*([a-z])\+(\d+)$/.exec(str), i, k;
    var bob = function (on, j) { return on && !fx.calm ? 'class="k-bob" style="animation-delay:-' + (j * 0.17).toFixed(2) + 's"' : ''; };
    var box = function (x, by, t, u, on, j, half) { return '<g ' + bob(on, j) + '>' + D.rect(x, by, (half ? 4.6 : 9.2) * u, 9.2 * u, '#ffc53d', u, 'stroke="#b57a10" stroke-width="' + 0.6 * u + '"') + D.rect(x + u, by + u, (half ? 2.6 : 7.2) * u, u, '#fff', 0.5, 'opacity=".6"') + (half ? '' : txt(x + 4.6 * u, by + 6.6 * u, t, 5.6 * u, '#8a4b00')) + '</g>'; }, coin = function (x, by, u, on, j) { return '<g ' + bob(on, j) + '>' + pix(['.AA.', 'ABBA', 'ABBA', '.AA.'], x, by, 1.05 * u, { A: '#d98a00', B: '#ffe28a' }) + '</g>'; };
    if (m) { var rh = H / m[1], u = rh / 10.4; for (i = 0; i < +m[1]; i++) { var yy = y + i * rh, ww = (10 + m[3] * 5) * u, xx = 50 - ww / 2; if (!i) s += D.rect(4, y - 0.6, 92, H + 0.6, 'rgba(255,255,255,.4)', 2) + txt(80, y + 11, m[1] + ' times', 4.2, '#1d4fc4') + txt(80, y + 17.4, '(' + m[2] + ' + ' + m[3] + ')', 4.6, T.ink); s += D.rect(xx - 2, yy,ww + 3, rh - 0.8, 'rgba(255,255,255,.66)', 1.2) + box(xx, yy + 0.3 * u, m[2], u * 0.96, lit.v, i); for (k = 0; k < +m[3]; k++) s += coin(xx + 10.4 * u + k * 5 * u, yy + 2.6 * u, u, lit.c, k); s += lit.n ? txt(xx - 5, yy + rh * 0.66, i + 1, 4, '#1d4fc4') : ''; } return s; }
    groups.forEach(function (g, j) { var neg = g.charAt(0) === '−', q = /^(\d*)([a-z]?)$/.exec(g.replace('−', '')), n = q[1] === '' ? 1 : +q[1], L = !!q[2], cw = L ? 10 : 5, best = 0, per = 1, c, x = 3 + w * j; for (c = 1; c <= n; c++) { var f = Math.min(1.7, (w - 6) / (c * cw), (H - 8) / (Math.ceil(n / c) * cw)); if (f > best + 0.001) { best = f; per = c; } } var u = best, tw = Math.min(per, n) * cw * u, th = Math.ceil(n / per) * cw * u, x0 = x + w / 2 - tw / 2 + 0.4 * u, y0 = y + (H - 6 - th) / 2 + 0.4 * u;
      s += D.rect(x + 0.8, y - 0.6, w - 1.6, H, 'rgba(255,255,255,.6)', 2, lit.t && L ? 'stroke="#7c4dff" stroke-width="1"' : '') + (neg ? '<g opacity=".42">' : ''); for (i = 0; i < n; i++) s += L ? box(x0 + (i % per) * cw * u, y0 + Math.floor(i / per) * cw * u, q[2], u, lit.v, i) : coin(x0 + (i % per) * cw * u, y0 + Math.floor(i / per) * cw * u, u, lit.c, i);
      if (neg) s += '</g>' + D.line(x + 5, y + H - 8, x + w - 5, y + 2.6, '#e03131', 1.4) + txt(x + w / 2, y + H - 2.6, 'take away ' + n + q[2], 3.6, '#c92a2a'); else s += lit.n && L ? txt(x + w / 2, y + H - 2.6, n + (n === 1 ? ' box of ' : ' boxes of ') + q[2], 3.6, '#1d4fc4') : lit.c && !L ? txt(x + w / 2, y + H - 2.6, 'always ' + n, 3.6, '#0b6b4b') : ''; });
    return s;
  }

  /* ---- parts: hang the right name on every part */
  var partsKind = {
    how: function (r) { return ['Every hook is one part of the code.', 'Drag each name tag to the part it names. Watch the boxes and coins.']; },
    sort: function (r) { return r.names.indexOf('factor') >= 0 ? 'factor' : 'names'; },
    lesson: function (r) { var w = r.want, at = function (name) { var z = Object.keys(w).filter(function (k) { return w[k] === name && k.charAt(0) === 'p'; })[0]; return z ? r.list[+z.slice(1)].t : ''; }, out = []; if (at('factor')) return ['Factors are things that multiply.', at('factor') + ' times all of the brackets. So those are the two factors.', 'Inside, ' + at('variable') + ' is the letter and ' + at('constant') + ' never changes.']; out.push('The ' + at('coefficient') + ' touches a letter. It says how many ' + at('variable') + '. Coefficient!'); out.push(at('constant') + ' has no letter. It never changes. Constant!'); out.push('The whole piece ' + at('coefficient') + at('variable') + ' is one term.'); return out; },
    read: function (o, no) {
      var x, list = split(o.parts).map(function (p) { var q = p.replace(/_/g, ' ').split(':'); return { t: q[0], name: q[1] || '' }; }), bars = o.bars ? split(o.bars).map(function (b) { var q = b.split(':'), m = q[0].split('-'); return { a: +m[0], b: +m[1], name: q[1] }; }) : [], W = 0;
      list.forEach(function (p) { p.w = isOp(p.t) || p.t === '(' || p.t === ')' ? 9 : 16; W += p.w; }); var space = Math.min(6, (92 - W) / Math.max(1, list.length - 1)); x = 50 - (W + space * (list.length - 1)) / 2; list.forEach(function (p) { p.x = x; x += p.w + space; });
      var want = {}, names = []; list.forEach(function (p, i) { if (p.name) want['p' + i] = p.name; }); bars.forEach(function (b, i) { b.x = list[b.a].x - 1; b.w = list[b.b].x + list[b.b].w + 1 - b.x; if (b.name) want['b' + i] = b.name; }); Object.keys(want).forEach(function (k) { if (names.indexOf(want[k]) < 0) names.push(want[k]); });
      var sw = split(o.slip); if (!want[sw[0]] || !want[sw[1]] || want[sw[0]] === want[sw[1]]) no('`slip` names two zones with different tags'); return { list: list, bars: bars, want: want, names: names.sort(), slip: sw, pile: o.pile, words: o.words || 'Hang every name tag on its part.', wins: o.win, whys: o.why };
    },
    data: function () { return { on: {} }; }, say: function () { return 'Drag each name tag onto the part it names.'; }, ask: function (r) { return r.words; }, win: function (r) { return r.wins || 'Every part has its name.'; }, why: function (r) { return r.whys || 'A term is a whole piece between plus signs. A coefficient is only the number in front.'; },
    steps: function (r, slip) { return Object.keys(r.want).map(function (z) { var name = !slip ? r.want[z] : z === r.slip[0] ? r.want[r.slip[1]] : z === r.slip[1] ? r.want[r.slip[0]] : r.want[z]; return { drag: 'n' + r.names.indexOf(name), to: z }; }); },
    check: function (r, d) { return Object.keys(r.want).every(function (z) { return d.on[z] === r.want[z]; }); }, trap: function (r, d) { return d.on[r.slip[0]] === r.want[r.slip[1]]; }, ready: function (r, d) { return Object.keys(r.want).every(function (z) { return d.on[z]; }); },
    scene: function (X, W) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 88, 3), n = r.names.length, tw = Math.min(29, 95 / n - 1.2), tags = [], off = false, HUES = { coefficient: '#2f6fed', variable: '#ff4f5e', constant: '#0b8f63', term: '#7c4dff', factor: '#d9480f' };
      var plate = function (x, y, w, name, more, dash) { var c = HUES[name] || '#1c2540'; return '<g ' + (more || '') + '>' + D.rect(x - w / 2, y, w, 6.6, dash ? 'rgba(255,255,255,.55)' : c, 1.4, dash ? 'stroke="' + c + '" stroke-width=".5" stroke-dasharray="1.4 1.2"' : '') + txt(x, y + 4.5, name, Math.min(3.5, w / name.length * 1.62), dash ? c : '#fff') + '</g>'; };
      r.names.forEach(function (name, i) { tags.push(supply(X, { id: 'n' + i, w: tw, h: 11, x: 50 + (i - (n - 1) / 2) * (tw + 1.2), y: 106, label: 'Name tag: ' + name, html: '<svg viewBox="0 0 ' + tw + ' 11" style="width:100%;height:100%">' + D.rect(0, 0.6, tw, 10, P.dark(HUES[name] || '#1c2540', 0.35), 2) + D.rect(0, 0, tw, 9.8, HUES[name] || '#1c2540', 2) + D.circ(tw / 2, 2, 0.8, '#fff', 'opacity=".8"') + txt(tw / 2, 7.4, name, Math.min(4.2, tw / name.length * 1.6), '#fff') + '</svg>', use: function () { var z = Object.keys(r.want).filter(function (k) { return !d.on[k]; })[0]; if (z && X.teach >= 2) hang(z, name); else { sound('tick'); X.say('Drag it onto a part of the code.'); } } })); });
      var hang = function (z, name) { off = false; d.on[z] = name; d.moved = true; sound('pop'); if (d.on[z] === r.want[z] && X.teach >= 1) sound('ding'); };
      Object.keys(r.want).forEach(function (z) { var b = z.charAt(0) === 'b', o = b ? r.bars[+z.slice(1)] : r.list[+z.slice(1)]; landing(X, z, b ? o.x : o.x + o.w / 2 - 10, b ? 52 : 27, b ? o.w : 20, b ? 11 : 24, b ? 'The whole piece' : 'Part ' + o.t, function (sp) { hang(z, r.names[+sp.id.slice(1)]); }); });
      return {
        draw: function () {
          var s = D.rect(3, 26, 94, 38.6, 'rgba(255,255,255,.72)', 2.4), lit = X.won(), k = 0, next = Object.keys(r.want).filter(function (z) { return !d.on[z]; })[0];
          var socket = function (z, x, y, w) { var name = d.on[z], bad = off && name !== r.want[z]; if (name) return plate(x, y, w, name, bad ? 'class="k-shake"' : 'class="k-pop"'); if (X.teach >= 2 && z === next) return plate(x, y, w, r.want[z], 'class="k-glow"', true); return D.rect(x - w / 2, y, w, 6.6, 'rgba(28,37,64,.10)', 1.4, 'stroke="#5b6785" stroke-width=".45" stroke-dasharray="1.4 1.2"') + txt(x, y + 4.6, '?', 3.8, '#5b6785'); };
          r.list.forEach(function (p, i) { var z = 'p' + i; if (r.want[z]) s += D.line(p.x + p.w / 2, 35, p.x + p.w / 2, 38.6, '#5b6785', 0.5) + socket(z, p.x + p.w / 2, 28.6, 20); s += p.w === 9 ? txt(p.x + 4.5, 47.6, p.t, 8, T.ink) : block(p.x, 38.6, p.w, 11.6, p.t, 7.4); });
          r.bars.forEach(function (b, i) { s += D.path('M' + b.x + ' 52v1.8h' + b.w + 'v-1.8', 'none', 'stroke="#1c2540" stroke-width=".8"') + socket('b' + i, b.x + b.w / 2, 56, Math.min(b.w, 24)); });
          var good = function (name) { return Object.keys(r.want).some(function (z) { return r.want[z] === name && d.on[z] === name; }); }; if (r.pile) s += heap(r.pile, 68.6, { n: good('coefficient') || (d.on.p0 === 'factor' && r.want.p0 === 'factor'), v: good('variable'), c: good('constant'), t: good('term') }); s += lit ? hero(92, 98, 0.8, W.cap(), 'yay') : ''; V.set(s); k += 1;
        },
        point: function () { if (X.teach < 2 && !X.help) return X.teach >= 1 && !d.moved ? [tags[0].x + 2, 113] : null; var z = Object.keys(r.want).filter(function (q) { return d.on[q] !== r.want[q]; })[0]; return z ? [tags[r.names.indexOf(r.want[z])].x + 2, 113] : null; },
        miss: function () { off = true; fx.shake(st, 0.8); X.say(d.on[r.slip[0]] === r.want[r.slip[1]] ? 'Those two tags swapped heads.' : 'Some tags hang on another part\'s hook.'); X.later(1700, function () { Object.keys(d.on).forEach(function (z) { if (d.on[z] !== r.want[z]) delete d.on[z]; }); off = false; sound('chop'); X.say('The right ones stay on. Hang the rest again.'); X.stage.changed(); }); },
        win: function () { fx.punch(st, 50, 46, 1.05); [0, 1, 2].forEach(function (i) { X.sk.after(i * 200, function () { sound('ding'); fx.boom(st, 'coin', 25 + i * 25, 80, { n: 8 }); }); }); fx.boom(st, 'confetti', 50, 60, { n: 46 }); X.say('Named and running.'); }
      };
    }
  };

  /* ---- cut: chop the code into its terms */
  var cutKind = {
    how: function () { return ['A number and the letter next to it are glued.', 'Swipe down where a new term starts, at a plus or a minus.']; },
    lesson: function (r) { var g = /^\d+$/.test(r.list[0]) && !/^[+−]/.test(r.list[1] || '+') ? r.list[0] + r.list[1] : pieces(r, r.right).filter(function (t) { return /[a-z]/.test(t); })[0].replace('−', ''); return [g + ' means ' + g.replace(/[a-z]/, '') + ' times ' + g.replace(/\d+/, '') + '. They are glued.', { at: 1, say: 'Chop before a plus or a minus. A new term starts there.' }, { at: r.right.length, say: 'That makes ' + r.n + ' terms: ' + pieces(r, r.right).join(', ') + '.' }]; },
    read: function (o, no) { var list = split(o.cut), right = []; list.forEach(function (t, i) { if (i && /^[+−]/.test(t)) right.push(i - 1); }); if (!Array.isArray(o.slip) || o.slip.join() === right.join() || list.length > 6) no('needs up to 6 pieces and a `slip` that cuts other joints'); return { list: list, right: right, slip: o.slip.slice().sort(), pile: o.pile, n: right.length + 1, whys: o.why }; },
    data: function () { return { cuts: [] }; }, say: function () { return 'Swipe down between blocks to chop. Each piece must be one whole term.'; }, ask: function () { return 'Chop the code into its terms.'; }, win: function (r) { return r.n + ' terms: ' + pieces(r, r.right).join(', ') + '.'; }, why: function (r) { return r.whys || 'A number and its letter are glued: they multiply. Chop only in front of a plus or a minus.'; },
    steps: function (r, slip) { return (slip ? r.slip : r.right).map(function (j) { return { tap: 'c' + j }; }); }, check: function (r, d) { return d.cuts.join() === r.right.join(); }, trap: function (r, d) { return d.cuts.join() === r.slip.join(); },
    scene: function (X, W) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 88, 3), n = r.list.length, w = Math.min(16.4, 86 / n), x0 = 50 - w * n / 2, near = 0, hop = -1, shut = false, sign = K.readout(X, 50, 106, 60, 9);
      var gx = function (i) { var k = 0; d.cuts.forEach(function (j) { if (j < i) k += 1; }); return x0 + i * w + (k - d.cuts.length / 2) * 2.6; };
      for (var j = 0; j < n - 1; j++) (function (j) { K.hot(X, 'c' + j, x0 + (j + 1) * w, 45, 9.8, 30, 'Chop between ' + r.list[j] + ' and ' + r.list[j + 1], function () { var at = d.cuts.indexOf(j), a = d.cuts.slice(); shut = false; if (at >= 0) { a.splice(at, 1); sound('tick'); } else { a.push(j); sound('chop'); fx.boom(st, 'spark', x0 + (j + 1) * w, 45, { n: 12, colors: ['#ffc53d', '#ffffff'] }); fx.shake(st, 0.35); } d.cuts = a.sort(function (p, q) { return p - q; }); d.moved = d.cuts.length > 0; }); })(j);
      K.touch(st, { x: 4, y: 28, w: 92, h: 36, z: 12, on: function () { return X.started() && !X.won(); }, start: function (p) { near = Math.max(0, Math.min(n - 2, Math.round((p[0] - x0) / w) - 1)); }, tap: function (x) { return Math.abs(x - x0 - (near + 1) * w) < 5 ? 'c' + near : null; }, get down() { return 'c' + near; }, get up() { return 'c' + near; }, get left() { return 'c' + near; }, get right() { return 'c' + near; } });
      return {
        draw: function () {
          var s = '', i, k = 0, teach = X.teach >= 2 || X.help; s += D.rect(3, 27, 94, 37, 'rgba(255,255,255,.72)', 2.4);
          for (i = 0; i < n; i++) { var x = gx(i), t = r.list[i], sg = /^[+−]/.test(t); if (i && d.cuts.indexOf(i - 1) >= 0) k += 1; s += '<g' + (shut ? ' class="k-shake"' : X.won() ? ' class="k-bob" style="animation-delay:-' + k * 0.3 + 's"' : '') + '>' + (sg ? blockSign(x, 38.4, w - 0.2, 13, t) : block(x, 38.4, w - 0.2, 13, t, 7)) + D.rect(x, 51.6, w - 0.2, 2, ['#6cc46a', '#7ed07a'][k % 2]) + '</g>'; }
          if (!X.won()) for (i = 0; i < n - 1; i++) { var c = gx(i + 1) - (d.cuts.indexOf(i) >= 0 ? 1.4 : 0.1), hot = teach && r.right.indexOf(i) >= 0 && d.cuts.indexOf(i) < 0; s += D.line(c, 32.6, c, 58, hot ? '#ff4f5e' : '#8c95ad', hot ? 0.9 : 0.4, 'stroke-dasharray="1.6 1.3"' + (hot ? ' class="k-glow"' : '')) + (d.cuts.indexOf(i) >= 0 ? '' : D.pic('✂️', c, 31.6, hot ? 6 : 4.4)); }
          if (r.pile) s += heap(r.pile, 68.6, X.won()); if (hop >= 0) s += hero(gx(0) + w / 2 + (gx(n - 1) - gx(0)) * hop / Math.max(1, d.cuts.length), 38, 0.9, W.cap(), 'yay'); V.set(s); sign.set(d.cuts.length + 1 + (d.cuts.length ? ' pieces' : ' piece'), '', 4.6);
        },
        point: function () { if (X.teach < 2 && !X.help) return X.teach >= 1 && !d.moved ? [x0 + (r.right[0] + 1) * w + 2, 60] : null; var miss = r.right.filter(function (j) { return d.cuts.indexOf(j) < 0; })[0], extra = d.cuts.filter(function (j) { return r.right.indexOf(j) < 0; })[0], j = extra != null ? extra : miss; return j == null ? null : [x0 + (j + 1) * w + 2, 60]; },
        miss: function () { shut = true; fx.shake(st, 1); var torn = d.cuts.some(function (j) { return r.right.indexOf(j) < 0; }); X.say(torn ? 'Ouch. You chopped a number off its letter.' : 'One piece still holds two terms.'); X.later(4200, function () { shut = false; X.say(X.askFor()); }); },
        win: function () { var k = 0; X.say(r.n + ' terms. The runner counts them.'); for (k = 0; k < r.n; k++) (function (k) { X.sk.after(150 + k * 430, function () { hop = k; sound('pop'); X.draw(); fx.note(st, gx(0) + w / 2 + (gx(n - 1) - gx(0)) * k / Math.max(1, d.cuts.length), 30, String(k + 1), '#ffc53d'); }); })(k); fx.boom(st, 'confetti', 50, 60, { n: 46 }); }
      };
    }
  };
  function blockSign(x, y, w, h, t) { return block(x, y, w, h, t.slice(1), 7) .replace(/<text /, '<g transform="translate(1.7 0)"><text ').replace(/<\/text>/, '</text></g>') + D.rect(x + 0.6, y + 1.8, 4.6, h - 3.6, '#ffc53d', 1) + txt(x + 2.9, y + h / 2 + 1.8, t.charAt(0), 5, '#14181f'); }
  function pieces(r, cuts) { var out = [''], i; r.list.forEach(function (t, i) { if (i && cuts.indexOf(i - 1) >= 0) out.push(''); out[out.length - 1] += t; }); for (i = 0; i < out.length; i++) out[i] = out[i].replace(/^\+/, ''); return out; }

  /* ---- sum: a stair for every pair with x + y = sum */
  var sumKind = {
    how: function (r) { return ['Across is x. Up is y.', 'Tap every square where x and y make ' + r.sum + '. Each one is a stair.']; },
    lesson: function (r) { var p = r.pairs[0], t = r.vals[r.pairs.filter(function (q) { return q[0] === q[1]; })[0][0]]; return ['x and y are two numbers. Together they make ' + r.sum + '.', 'If x is ' + r.vals[p[0]] + ', then y is ' + r.vals[p[1]] + '. When x grows, y shrinks.', 'In the middle both are ' + t + '. Same number, and that is fine!']; },
    read: function (o, no) { var v = o.vals; if (!Array.isArray(v) || v.length < 4 || v.length > 7) no('needs `vals`, 4 to 7 numbers'); var pairs = []; v.forEach(function (x, i) { v.forEach(function (y, j) { if (K.nice(x + y) === o.sum) pairs.push([i, j]); }); }); if (!pairs.some(function (p) { return p[0] === p[1]; })) no('one pair must be twins'); return { sum: o.sum, vals: v, pairs: pairs, words: o.words }; },
    data: function () { return { on: {}, n: 0 }; }, say: function () { return 'Tap a square to set x and y. A stair only holds where x + y is right.'; }, ask: function (r) { return r.words || 'x + y = ' + r.sum + '. Build a stair for every pair.'; }, win: function (r) { var t = r.vals[r.pairs.filter(function (p) { return p[0] === p[1]; })[0][0]]; return 'x and y may be the same number. ' + t + ' + ' + t + ' = ' + r.sum + '.'; }, why: function (r) { return 'Two letters can hold the same number. Try x and y equal.'; },
    steps: function (r, slip) { return r.pairs.filter(function (p) { return !slip || p[0] !== p[1]; }).map(function (p) { return { tap: 'q' + p[0] + '_' + p[1] }; }); }, check: function (r, d) { return d.n === r.pairs.length && r.pairs.every(function (p) { return d.on[p.join('_')]; }); }, trap: function (r, d) { return d.n === r.pairs.length - 1 && r.pairs.every(function (p) { return p[0] === p[1] ? !d.on[p.join('_')] : d.on[p.join('_')]; }); },
    scene: function (X, W) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 88, 3), n = r.vals.length, c = Math.min(13, 68.4 / n), x0 = 54 - c * n / 2, y0 = 95.4, sign = K.readout(X, 50, 107.2, 60, 11), last = null, crumb = null, at = -1, hole = false, loose = false;
      var cx = function (i) { return x0 + c * (i + 0.5); }, cy = function (j) { return y0 - c * (j + 0.5); };
      r.vals.forEach(function (x, i) { r.vals.forEach(function (y, j) { var id = i + '_' + j; K.hot(X, 'q' + id, cx(i), cy(j), c, c, 'x is ' + x + ', y is ' + y, function () { last = [x, y]; at = -1; hole = false; if (d.on[id]) { delete d.on[id]; d.n -= 1; d.moved = d.n > 0; sound('tick'); return; } if (K.nice(x + y) !== r.sum && (X.teach >= 1 || X.help)) { crumb = [i, j]; sound('no'); fx.boom(st, 'smoke', cx(i), cy(j), { n: 7, colors: ['#dca565', '#ffffff'] }); X.say(x + ' + ' + y + ' = ' + K.nice(x + y) + '. That stair falls.'); X.later(900, function () { crumb = null; }); return; } crumb = null; d.on[id] = 1; d.n += 1; d.moved = true; sound('pop'); if (i === j && K.nice(x + y) === r.sum) { sound('ding'); fx.boom(st, 'star', cx(i), cy(j), { n: 12, colors: ['#ffc53d', '#ffffff'] }); X.say('x is ' + x + ' and y is ' + y + '. Same number. It holds!'); } }); }); });
      var path = r.pairs.slice().sort(function (a, b) { return a[0] - b[0]; });
      var go = function () { hole = false; path.forEach(function (p, k) { X.sk.after(120 + k * 330, function () { if (hole) return; at = k; if (!d.on[p.join('_')]) { hole = true; sound('toot'); fx.boom(st, 'smoke', cx(p[0]), y0, { n: 12 }); fx.shake(st, 1); } else sound('tick'); X.draw(); }); }); };
      return {
        draw: function () {
          var s = D.rect(x0 - 1, y0 - c * n - 1, c * n + 2, c * n + 2, 'rgba(255,255,255,.66)', 1.6), i, j, teach = X.teach >= 2 || X.help;
          for (i = 0; i <= n; i++) s += D.line(x0 + i * c, y0 - c * n, x0 + i * c, y0, 'rgba(28,37,64,.16)', 0.3) + D.line(x0, y0 - i * c, x0 + c * n, y0 - i * c, 'rgba(28,37,64,.16)', 0.3);
          for (i = 0; i < n; i++) s += txt(cx(i), y0 + 4.6, r.vals[i], 3.6, '#c2183a') + txt(x0 - 3.2, cy(i) + 1.2, r.vals[i], 3.6, '#1d4fc4');
          s += D.rect(x0 - 12.6, y0 - 7.4, 7, 7, '#2f6fed', 1.4) + txt(x0 - 9.1, y0 - 2.2, 'y', 5, '#fff') + D.rect(x0 + c * n + 2, y0 - 1.6, 7, 7, '#ff4f5e', 1.4) + txt(x0 + c * n + 5.5, y0 + 3.4, 'x', 5, '#fff') + D.arrow(x0 - 9.1, y0 - 9, x0 - 9.1, y0 - 24, '#2f6fed', 0.8);
          r.pairs.forEach(function (p) { var id = p.join('_'); if (!d.on[id]) { if (teach && X.teach >= 2 || X.help && hole) s += D.rect(cx(p[0]) - c / 2 + 0.8, cy(p[1]) - c / 2 + 0.8, c - 1.6, c - 1.6, 'none', 1, 'stroke="#ff4f5e" stroke-width=".5" stroke-dasharray="1.3 1.2" class="k-glow"'); return; } var g = p[0] === p[1]; s += '<g class="k-pop">' + D.rect(cx(p[0]) - c / 2 + 0.3, cy(p[1]) - c / 2 + 0.3, c - 0.6, c - 0.6, g ? '#ffc53d' : '#dca565', 0.8) + D.rect(cx(p[0]) - c / 2 + 0.3, cy(p[1]) - c / 2 + 0.3, c - 0.6, c * 0.24, g ? '#fff0b3' : '#6cc46a', 0.6) + txt(cx(p[0]), cy(p[1]) + c * 0.3, r.vals[p[0]] + '+' + r.vals[p[1]], Math.min(3.4, c * (r.vals[1] % 1 || r.vals[1] - r.vals[0] < 1 ? 0.21 : 0.32)), '#14181f') + '</g>'; });
          Object.keys(d.on).forEach(function (id) { var p = id.split('_'), a = r.vals[p[0]], b = r.vals[p[1]]; if (K.nice(a + b) === r.sum) return; s += '<g class="' + (loose ? 'k-fall' : 'k-pop') + '">' + D.rect(cx(+p[0]) - c / 2 + 0.3, cy(+p[1]) - c / 2 + 0.3, c - 0.6, c - 0.6, '#dca565', 0.8) + D.rect(cx(+p[0]) - c / 2 + 0.3, cy(+p[1]) - c / 2 + 0.3, c - 0.6, c * 0.24, '#6cc46a', 0.6) + txt(cx(+p[0]), cy(+p[1]) + c * 0.3, a + '+' + b, Math.min(3.4, c * (r.vals[1] % 1 || r.vals[1] - r.vals[0] < 1 ? 0.21 : 0.32)), '#14181f') + '</g>'; });
          if (crumb) s += '<g class="k-shake" opacity=".8">' + D.rect(cx(crumb[0]) - c / 2 + 0.8, cy(crumb[1]) - c / 2 + 0.8, c - 1.6, c - 1.6, '#c9b08f', 0.8) + '</g>';
          var hp = at < 0 ? [x0 - 9, y0 - c * (n - 1) + (n > 5 ? 0 : 0)] : hole ? [cx(path[at][0]), y0] : [cx(path[at][0]), cy(path[at][1]) - c / 2]; s += (at < 0 ? D.rect(x0 - 14, y0 - c * (n - 1), 10, 2, '#6cc46a') : '') + hero(hp[0], hp[1], 0.78, W.cap(), hole ? 'oops' : X.won() ? 'yay' : 'idle') + D.pic('🚩', x0 + c * n + 5.4, y0 - 8, 8);
          V.set(s); sign.set(last ? last[0] + ' + ' + last[1] + ' = ' + K.nice(last[0] + last[1]) : 'x + y = ' + r.sum, X.teach >= 1 || X.help ? d.n + ' of ' + r.pairs.length + ' stairs' : d.n + (d.n === 1 ? ' stair' : ' stairs'), 4.4);
        },
        point: function () { if (X.teach < 2 && !(X.teach >= 1 && !d.moved)) return null; var p = path.filter(function (q) { return !d.on[q.join('_')]; })[0]; return p ? [cx(p[0]) + 2, cy(p[1]) + 6] : null; },
        miss: function () {
          var odd = Object.keys(d.on).filter(function (id) { var p = id.split('_'); return K.nice(r.vals[p[0]] + r.vals[p[1]]) !== r.sum; });
          if (odd.length) { var p = odd[0].split('_'), a = r.vals[p[0]], b = r.vals[p[1]]; loose = true; sound('toot'); fx.shake(st, 1); X.say(a + ' + ' + b + ' = ' + K.nice(a + b) + ', not ' + r.sum + '. ' + (odd.length > 1 ? 'Those stairs fall.' : 'That stair falls.')); odd.forEach(function (id) { var q = id.split('_'); fx.boom(st, 'smoke', cx(+q[0]), cy(+q[1]), { n: 8, colors: ['#dca565', '#ffffff'] }); }); X.later(1500, function () { odd.forEach(function (id) { if (d.on[id]) { delete d.on[id]; d.n -= 1; } }); loose = false; d.moved = d.n > 0; st.changed(); }); X.later(4200, function () { X.say(X.askFor()); }); return; }
          go(); X.say('Go, runner! Oh no. There is a hole in the stairs.'); X.later(5200, function () { at = -1; X.say(X.askFor()); }); },
        win: function () { go(); X.say('Every stair holds.'); X.sk.after(120 + path.length * 330, function () { fx.boom(st, 'confetti', x0 + c * n, 80, { n: 60 }); }); }
      };
    }
  };

  /* ---- any: feed the letter every number it can be */
  var anyKind = {
    how: function (r) { return ['The empty box is ' + r.v + '. A number goes in.', 'Load every number that fits. The code runs for each one.']; },
    lesson: function (r) { var all = r.all.length === r.load.length; return [r.v + ' is an empty box. A number goes in and the code runs.', r.v + ' is ' + r.set + '. So ' + r.load.slice(0, 3).join(', ') + ' all fit.', all ? 'Big, small, zero, with a point: all of them are numbers.' : 'You cannot have ' + r.all.filter(function (v) { return r.load.indexOf(v) < 0; }).join(' or ').replace(/-/g, '−') + ' of them. Leave those out.']; },
    read: function (o, no) { var out = o.out || [], all = o.load.concat(out); if (!isVar(o.v || '') || all.length < 4 || all.length > 6 || run(split(o.any), env(o, o.load[0])) === null) no('needs `v`, code that runs, and 4 to 6 numbers in `load` and `out`'); return { v: o.v, code: split(o.any), set: o.set, load: o.load, all: K.mix(all, 'tray' + all.join()), words: o.words }; },
    data: function () { return { on: [] }; }, say: function (r) { return 'Load every number that ' + r.v + ' can be. The code runs for each one.'; }, ask: function (r) { return r.words || r.v + ' is ' + r.set + '. Load every number that fits.'; }, win: function (r) { return r.v + ' is not one secret number. It can be ' + r.load.slice(0, 3).join(', ') + ' and more.'; }, why: function (r) { return r.v + ' is ' + r.set + '. More than one number fits. Load them all.'; },
    steps: function (r, slip) { return (slip ? r.load.slice(0, 1) : r.load).map(function (v) { return { tap: 'a' + r.all.indexOf(v) }; }); }, check: function (r, d) { return d.on.length === r.load.length && r.load.every(function (v) { return d.on.indexOf(v) >= 0; }); }, trap: function (r, d) { return d.on.length === 1 && r.load.indexOf(d.on[0]) >= 0; },
    scene: function (X, W) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 88, 3), n = r.all.length, tw = Math.min(14.8, 94 / n - 1.2), tiles = [], spit = [], shine = -1, nm = function (v) { return String(v).replace('-', '−'); };
      var cart = function (v, dim) { return '<svg viewBox="0 0 ' + tw + ' 12.6" style="width:100%;height:100%"><g' + (dim ? ' opacity=".3"' : '') + '>' + D.rect(0, 0.8, tw, 11.4, '#1a3f96', 1.6) + D.rect(0, 0, tw, 11.4, '#2f6fed', 1.6) + D.rect(1.4, 1.4, tw - 2.8, 6.8, '#fff', 0.8) + D.rect(tw / 2 - 3, 9.2, 6, 1.2, '#1a3f96', 0.6) + txt(tw / 2, 6.8, nm(v), Math.min(5, tw / String(v).length * 1.4), '#14181f') + '</g></svg>'; };
      var toggle = function (i) { var v = r.all[i], k = d.on.indexOf(v); spit = []; shine = -1; if (k >= 0) { d.on = d.on.filter(function (q) { return q !== v; }); sound('tick'); } else { d.on = d.on.concat(v); sound('pop'); fx.fly(st, '', [tiles[i].x, 106], [36, 40], { html: cart(v), size: 12, ms: 320, high: 6 }); fx.boom(st, 'spark', 36, 40, { n: 10, colors: ['#ffc53d', '#ffffff'] }); } d.moved = d.on.length > 0; };
      r.all.forEach(function (v, i) { tiles.push(supply(X, { id: 'a' + i, html: cart(v), w: tw, h: 12.6, x: 50 + (i - (n - 1) / 2) * (tw + 1.2), y: 106, label: 'Number ' + nm(v), use: function () { toggle(i); } })); }); landing(X, 'slot', 8, 27, 84, 28, 'The number slot', function (sp) { toggle(+sp.id.slice(1)); });
      return {
        draw: function () {
          var s = '', cur = d.on[d.on.length - 1], c = W.cap(); tiles.forEach(function (sp, i) { sp.set({ html: cart(r.all[i], d.on.indexOf(r.all[i]) >= 0), w: tw, h: 12.6 }); });
          // the console with a hole shaped like a number
          s += D.rect(8, 27, 84, 28, '#1c2540', 3) + D.rect(8, 27, 84, 2.6, '#33416b', 1.4) + txt(50, 34.6, r.v + ' is ' + r.set, 3.7, '#ffe28a'); var x = 50 - (r.code.length * 13) / 2 - 8; r.code.forEach(function (t, i) { if (t === r.v) { s += D.rect(x + i * 13, 38, 12.4, 13, cur == null ? '#0f1730' : '#fff', 1.4, 'stroke="#ff4f5e" stroke-width=".9"' + (cur == null ? ' stroke-dasharray="1.6 1.2"' : '')) + txt(x + i * 13 + 6.2, 46.6, cur == null ? r.v : nm(cur), cur == null ? 6 : Math.min(6, 15 / String(cur).length), cur == null ? '#ff8f99' : '#14181f'); } else s += block(x + i * 13, 38, 12.4, 12.4, t, 6); }); x += r.code.length * 13; s += txt(x + 3.4, 46.8, '=', 6, '#fff') + txt(x + 13, 46.8, cur == null ? '?' : nm(run(r.code, env(r, cur))), 6, '#7ef0b0');
          // one floating platform for every number that is loaded
          d.on.forEach(function (v, i) { var px = 18 + (i % 3) * 32, py = 67 + Math.floor(i / 3) * 18, bad = spit.indexOf(v) >= 0, t = pretty(r.code.map(function (q) { return q === r.v ? nm(v) : q; })) + ' = ' + nm(run(r.code, env(r, v))); s += '<g class="' + (bad ? 'k-shake' : i === d.on.length - 1 && !X.won() ? 'k-pop' : 'k-bob') + '" style="animation-delay:-' + i * 0.35 + 's">' + D.rect(px - 15, py, 30, 7.4, bad ? '#b9a7a0' : '#1c2540', 1.2) + D.rect(px - 15, py, 30, 1.8, bad ? '#8c95ad' : '#6cc46a', 0.8) + txt(px, py + 6, t, Math.min(3.5, 44 / t.length), '#fff') + (i <= shine ? gem(px, py - 4, 0.9) : '') + '</g>'; });
          if (!d.on.length) s += txt(50, 78, 'No number loaded. Nothing runs.', 3.8, T.ink); s += hero(shine >= 0 ? 18 + (shine % 3) * 32 + 7 : 95 - 3, shine >= 0 ? 67 + Math.floor(shine / 3) * 18 : 98, 0.7, c, X.won() ? 'yay' : 'idle'); V.set(s);
        },
        point: function () { if (X.teach < 2 && !(X.teach >= 1 && !d.moved) && !X.help) return null; var v = r.load.filter(function (q) { return d.on.indexOf(q) < 0; })[0]; return v == null ? null : [tiles[r.all.indexOf(v)].x + 2, 113]; },
        miss: function () { spit = d.on.filter(function (v) { return r.load.indexOf(v) < 0; }); fx.shake(st, 0.8); X.say(spit.length ? nm(spit[0]) + ' does not fit ' + r.set + '. The slot spits it out.' : 'It runs! But other numbers fit too.'); X.later(4200, function () { d.on = d.on.filter(function (v) { return spit.indexOf(v) < 0; }); d.moved = d.on.length > 0; spit = []; X.say(X.askFor()); X.stage.changed(); }); },
        win: function () { d.on.forEach(function (v, i) { X.sk.after(120 + i * 260, function () { shine = i; sound('tick'); X.draw(); }); }); fx.boom(st, 'confetti', 50, 60, { n: 50 }); X.say('One letter, ' + r.load.length + ' numbers. It could be more.'); }
      };
    }
  };
})();
