/* Sidekick game shell: flagshop. Flag Shop. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A loud little flag shop run by Nibbles, a goat who eats every flag that does not add up. Fractions of a flag are painted, never typed.
   Four jobs, one per round `kind`:
     kind: 'twice', a: [2, 3], b: [4, 5]             Roll yellow across 2/3 of the flag, roll blue down 4/5 of it. What is painted twice turns
                                                      green. Then the number tiles go on the tag: green boxes over all boxes.
                                                      trap: 'cross' (2 × 5 over 3 × 4)
     kind: 'patch', a: [1, 2], b: [3, 4], unit: 'foot'  Drag the corner to cut a patch 1/2 by 3/4 on a mat of 1 square foot. Its tiles go on a
                                                      strip that is 1 square foot long.             trap: 'add' (1/2 + 3/4, more than the whole mat)
     kind: 'banner', whole: 2, a: [1, 2], b: [1, 2], unit: 'yard'   A banner 2 1/2 yards long. Roll paint down 1/2 of EVERY piece, then lay the paint
                                                      on the yard strip: 1 1/4.                     trap: 'last' (only the last piece is halved)
     kind: 'model', a: [3, 4], b: [2, 3], given: true   Draw the model: cut, paint 3/4, cut the other way, glitter 2/3 of the PAINT.
                                                      given: the first coat is there already.       trap: 'whole' (2/3 of the whole flag)
   Round keys: kind, a, b, whole, unit, given, who (an emoji: the customer); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky (0 to 3: the colors of the poster wall), marks (six emoji), play, rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 0;
  // the poster wall: [ray, ray, drip, bench, bench edge]
  var WALLS = [['#ff5c43', '#ff7a4d', '#ffd23f', '#5a2a82', '#7b3fb0'], ['#0fae9f', '#1fc7b4', '#ff5d8f', '#123c5c', '#1c5680'], ['#2f8cff', '#4ea2ff', '#ffe14d', '#a12a5e', '#cc3f7c'], ['#4b22a8', '#5e2fc6', '#21e6c1', '#1b1450', '#2f2380']];
  var YEL = '#ffcf26', BLU = '#1e96ff', GRN = '#17b85c', CLOTH = '#fffaf0', INK = '#2a1746', RIM = '#d9cdb9';

  K.look('flagshop', { world: 'none|none|0||pluck|4', host: '🐐', fx: 'whoosh', art: function (p) {
    var w = WALLS[SKY], T = p.T, cy = p.top + 34, s = '<rect width="100" height="' + T + '" fill="' + w[0] + '"/>', i, a, b, r;
    for (i = 0; i < 14; i++) { a = i / 14 * 6.2832; b = a + 0.2244; s += D.poly([[50, cy], [50 + 170 * Math.cos(a), cy + 170 * Math.sin(a)], [50 + 170 * Math.cos(b), cy + 170 * Math.sin(b)]], w[1]); }
    // print dots that grow toward the corners, like an old poster
    for (i = 0; i < 13; i++) for (r = 0; r < 26; r++) { var x = i * 8.4 + (r % 2) * 4.2, y = r * 4.2, q = Math.hypot(x - 50, (y - cy) * 0.8); if (q > 44) s += D.circ(x, y, Math.min(1.7, (q - 44) * 0.045), 'rgba(255,255,255,.26)'); }
    // wet paint running down from the top
    var d = 'M0 0H100V9', xs = [97, 91, 84, 78, 71, 64, 57, 49, 42, 35, 28, 21, 14, 7, 0]; xs.forEach(function (x2, k) { var h = [17, 9, 24, 8, 13, 7, 19, 9, 11, 7, 22, 9, 15, 8, 12][k]; d += 'V' + h + 'q0 2.4 -2 2.4t-2 -2.4V9H' + Math.max(0, x2 - 5); }); s += '<path d="' + d + 'V0Z" fill="' + w[2] + '" stroke="none"/>';
    // the bench
    var by = p.top + 83; s += D.rect(0, by, 100, T - by, w[3]) + D.rect(0, by, 100, 1.6, w[4]);
    [[6, by + 7, YEL], [93, by + 24, BLU], [47, by + 32, GRN], [80, by + 5, '#ff5d8f'], [22, by + 27, '#ff5d8f']].forEach(function (c, k) { s += D.circ(c[0], c[1], 2.2, c[2], 'opacity=".8"') + D.circ(c[0] + 2.6, c[1] - 1.4, 0.8, c[2], 'opacity=".8"') + D.circ(c[0] - 2.4, c[1] + 1.8, 0.6 + k % 2 * 0.4, c[2], 'opacity=".8"'); });
    return s;
  } });

  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
  var fr = function (a, b) { return '{' + a + '/' + b + '}'; };
  // n boxes of size 1/m as a friendly number: 5, 4 -> 1 {1/4}
  var mixed = function (n, m) { var w = Math.floor(n / m), r = n % m, g = gcd(r, m); return r ? (w ? w + ' ' : '') + fr(r / g, m / g) : String(w); };
  // the same as a drawing, for signs
  var stack = function (x, y, n, m, size, c) { var w = Math.floor(n / m), r = n % m, s = ''; if (!r) return K.txt(x, y + size * 0.4, w, size * 1.4, c); if (w) s = K.txt(x - size * 0.7, y + size * 0.5, w, size * 1.4, c, 'end'); return s + D.frac(x + (w ? size * 0.5 : 0), y, r, m, size, c); };

  // a flag in the wind: thin upright slices, each a little higher or lower. cell(c, r) gives a color
  var wave = function (x, y, w, h, cols, rows, cell, mark, still) {
    var k = Math.max(1, Math.round((w < 20 ? 10 : 26) / cols)), n = cols * k, s = '', i, r, dw = w / n, id = 'fw' + Math.round(x * 7 + y * 13 + w);
    for (i = 0; i < n; i++) { var up = Math.sin(i / n * 7) * h * 0.035, sh = Math.cos(i / n * 7), g = ''; for (r = 0; r < rows; r++) g += D.rect(x + i * dw - 0.06, y + r * h / rows + up, dw + 0.12, h / rows + 0.05, cell(Math.floor(i / k), r)); g += D.rect(x + i * dw - 0.06, y + up, dw + 0.12, h, sh > 0 ? '#000000' : '#ffffff', 0, 'opacity="' + Math.abs(sh * 0.16).toFixed(3) + '"'); s += '<g ' + (still || fx.calm ? '' : 'class="k-bob" style="animation-duration:1.5s;animation-delay:-' + (3 - i * 1.5 / n * 1.2).toFixed(2) + 's"') + '>' + g + '</g>'; }
    return '<g id="' + id + '">' + s + (mark ? D.circ(x + w / 2, y + h / 2, h * 0.34, '#ffffff', 'opacity=".94"') + D.pic(mark, x + w / 2, y + h / 2, h * 0.5) : '') + '</g>';
  };
  var roller = function (x, y, len, c, down) { // a fat paint roller. down: it lies along the top and rolls downward
    var g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.2)], down ? '' : 'flat'); return g.def + (down ? D.path('M' + (x + len / 2) + ' ' + (y - 1) + 'v-2.6', 'none', 'stroke="#40345c" stroke-width="1.2"') + D.rect(x + len / 2 - 1.2, y - 7.6, 2.4, 4.6, '#ff5d8f', 1) + D.rect(x, y - 1.9, len, 3.8, g.url, 1.7) : D.path('M' + (x - 1) + ' ' + (y + len / 2) + 'h-2', 'none', 'stroke="#40345c" stroke-width="1.2"') + D.rect(x - 1.9, y, 3.8, len, g.url, 1.7));
  };
  // the face of a cutting key: a little flag with cuts down or across, and scissors
  var cutFace = function (row) { return '<svg viewBox="0 0 24 13" style="width:19cqw;height:10cqw;display:block"><rect x="3" y="1.500" width="13" height="10" rx=".600" fill="#ffcf26" stroke="#4a1c04" stroke-width=".700"/><path d="' + (row ? 'M3 4.800h13M3 8.200h13' : 'M7.300 1.500v10M11.700 1.500v10') + '" stroke="#4a1c04" stroke-width=".800" stroke-dasharray="1.500 1"/><text x="19.500" y="9.600" font-size="8" text-anchor="middle">✂️</text></svg>'; };
  // Nibbles himself, chewing. (x, y) is his chin; the scrap in his mouth has the color of the flag he ate
  var goat = function (x, y, s, c) {
    var g = P.grad(['#ffffff', '#ece6dc', '#cfc6b8'], 'ball'); return P.at(x, y, s, g.def + '<g class="k-pop"><path d="M-3.600 -13.600q-3.600 -1.400 -3.400 -5.600 3.800 1.200 6 5zM3.600 -13.600q3.600 -1.400 3.400 -5.600 -3.800 1.200 -6 5z" fill="#fff0cf" stroke="#d8c08c" stroke-width=".4"/><path d="M-6 -11q-5.600 -1.200 -7 3.200 3.800 3 7.400 .400zM6 -11q5.600 -1.200 7 3.200 -3.800 3 -7.400 .400z" fill="#b7a48c"/><path d="M-7 -8q0 -6.600 7 -6.600t7 6.600q0 3 -2 5 -1.400 3.600 -5 3.600t-5 -3.600q-2 -2 -2 -5z" fill="' + g.url + '"/><ellipse cx="0" cy="-2.600" rx="4.600" ry="3" fill="#ffffff"/><circle cx="-1.200" cy="-4" r=".500" fill="#8a6f63"/><circle cx="1.200" cy="-4" r=".500" fill="#8a6f63"/>' + '<circle cx="-3" cy="-8.400" r="1.500" fill="#2a1746"/><circle cx="3" cy="-8.400" r="1.500" fill="#2a1746"/><circle cx="-2.500" cy="-9" r=".500" fill="#fff"/><circle cx="3.500" cy="-9" r=".500" fill="#fff"/><path d="M-4.600 -10.800l2.600 -.700M4.600 -10.800l-2.600 -.700" stroke="#8a7a66" stroke-width=".600" stroke-linecap="round"/><g class="k-shake" style="animation-iteration-count:6;animation-duration:.35s"><path d="M-2.200 -1.800q2.200 1.200 4.400 0l1.600 4.600 -1.800 -.800 -1.200 1.800 -1.600 -1.600 -2 1z" fill="' + c + '"/><path d="M-2.600 -1.900q2.600 1.500 5.200 0" fill="none" stroke="#6b4a40" stroke-width=".600" stroke-linecap="round"/></g></g>');
  };
  var can = function (c, arrow) { var g = P.grad(['#cfd3e6', '#ffffff', '#a9afc9'], 'flat'); return '<svg viewBox="0 0 20 20" style="width:100%;height:100%;overflow:visible">' + g.def + D.oval(10, 18.6, 8.4, 1.5, 'rgba(20,0,40,.3)') + D.path('M3.4 5.4q6.600 -8 13.200 0', 'none', 'stroke="#8d93ad" stroke-width=".9"') + D.rect(2.6, 5, 14.8, 13.4, g.url, 1.4) + D.rect(2.6, 8.4, 14.8, 7, c, 0.4) + D.oval(10, 5, 7.4, 2, P.dark(c, 0.15)) + D.oval(10, 5, 6.4, 1.5, c) + D.path('M14 5.6v3.2q0 1 -1 1t-1 -1V6.500z', c) + D.path(arrow === 'down' ? 'M10 9.4v4.600M7.800 12l2.200 2.200 2.200 -2.200' : 'M6.600 11.900h6.400M10.800 9.700l2.200 2.200 -2.200 2.200', 'none', 'stroke="#ffffff" stroke-width="1.5"') + '</svg>'; };

  S.shell.add('flagshop', function (spec) {
    SKY = [0, 1, 2, 3].indexOf(spec.sky) < 0 ? 0 : spec.sky;
    return K.build('flagshop', spec, {
      picks: ['⭐', '⚡', '👑', '🍩', '🦄', '🦖'], pickKey: 'marks', pickLabel: 'Put this on every flag', lines: ['Pick a picture for your flags!', 'Splat! Tap the cloth 3 times!'], intro: 'Pick a picture for your flags. Then splat some paint!',
      host: '🐐', hostLabel: 'Nibbles the goat', emoji: '🚩', done: 'Every flag is flying!', last: 'Last flag. Nibbles is watching you.', askSize: 4.1, cheerAt: [50, 34],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, ok = function (f) { return Array.isArray(f) && int(f[0], 1, 9) && int(f[1], 2, 9) && f[0] < f[1]; };
        var kinds = { twice: 'cross', patch: 'add', banner: 'last', model: 'whole' }; if (!kinds[o.kind]) fail('flagshop', name + ' needs `kind`: twice, patch, banner or model'); if (!ok(o.a) || !ok(o.b)) fail('flagshop', name + ' needs `a` and `b`, fractions less than 1 such as [2, 3]');
        if (o.b[1] > 5 || o.a[1] > 8) fail('flagshop', name + ': at most 8 pieces across and 5 down'); if (o.kind === 'banner' && !int(o.whole, 1, 3)) fail('flagshop', name + ' needs `whole` (1 to 3)');
        var A = o.a[0], B = o.a[1], C = o.b[0], E = o.b[1], m = B * E, w = o.whole || 0;
        var r = { kind: o.kind, A: A, B: B, C: C, E: E, m: m, whole: w, unit: o.unit || (o.kind === 'banner' ? 'yard' : 'foot'), given: !!o.given, who: o.who || '🏰' };
        r.ans = o.kind === 'banner' ? (w * B + A) * C : A * C; r.slip = o.kind === 'patch' ? A * E + C * B : o.kind === 'banner' ? w * m + A * C : o.kind === 'model' ? C * B : 0;
        if (r.kind === 'twice' && A * E === A * C && B * C === m) fail('flagshop', name + ': crossing gives the same tag'); if (r.kind === 'patch' || r.kind === 'banner') { r.cap = Math.max(m, Math.ceil((r.slip + 1) / m) * m); if (r.cap > 40) fail('flagshop', name + ': the strip would need ' + r.cap + ' boxes. Pick smaller numbers'); }
        return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'model' ? { cols: r.given ? r.B : 1, rows: 1, coat: r.given ? K.nice(r.A) : 0, paint: r.given ? Array.apply(null, { length: r.A }).map(function (z, i) { return i; }) : [], glit: [], brush: r.given ? 'glitter' : 'paint' } : r.kind === 'banner' ? { rolls: Array.apply(null, { length: r.whole + 1 }).map(function () { return 0; }), n: 0 } : { a: 0, b: 0, n: 0, up: [], down: [] }; },
      say: function (G) { return { twice: 'Roll yellow across. Roll blue down. Then fill the tag!', patch: 'Drag the corner to cut the patch. Then lay its tiles on the strip!', banner: 'Pull paint down every piece. Then lay it on the strip!', model: G.r.given ? 'Cut the flag across. Then rub glitter on the paint!' : 'Cut it, paint it, cut it again, then rub on glitter!' }[G.r.kind]; },
      ask: function (G) { var r = G.r, a = fr(r.A, r.B), b = fr(r.C, r.E); return r.kind === 'twice' ? 'Paint ' + a + ' across and ' + b + ' down. How much is green?' : r.kind === 'patch' ? 'Cut a patch ' + a + ' ' + r.unit + ' by ' + b + ' ' + r.unit + '. How big is it?' : r.kind === 'banner' ? 'This banner is ' + r.whole + ' ' + a + ' ' + r.unit + 's. Paint ' + b + ' of it!' : (r.given ? a + ' of the flag is painted. Glitter ' : 'Paint ' + a + ' of the flag. Glitter ') + b + ' of the paint!'; },
      action: 'Fly it!',
      win: function (G) { var r = G.r, a = fr(r.A, r.B), b = fr(r.C, r.E), g = gcd(r.ans, r.m), low = g > 1 && r.ans % r.m ? ' That is the same as ' + mixed(r.ans, r.m) + '.' : ''; return r.kind === 'twice' ? 'Yes! ' + a + ' × ' + b + ' = ' + fr(r.ans, r.m) + '.' + low : r.kind === 'patch' ? 'Yes! ' + a + ' × ' + b + ' = ' + fr(r.ans, r.m) + ' square ' + r.unit + '.' + low : r.kind === 'banner' ? 'Yes! ' + b + ' of ' + r.whole + ' ' + a + ' is ' + mixed(r.ans, r.m) + (r.ans === r.m ? ' ' + r.unit + '.' : ' ' + r.unit + 's.') : 'Yes! ' + b + ' of ' + a + ' is ' + fr(r.ans, r.m) + ' of the flag.' + low; },
      why: function (G) { var r = G.r; return { twice: 'Green is ' + r.A + ' wide and ' + r.C + ' tall. All is ' + r.B + ' wide and ' + r.E + ' tall.', patch: r.slip > r.m ? 'That is more than the whole mat! Count only the tiles in your patch.' : 'Do not add the sides. Count the tiles in your patch!', banner: 'Every piece gets ' + fr(r.C, r.E) + ' painted. The whole ones too!', model: 'Glitter goes on ' + fr(r.C, r.E) + ' of the paint, not of the whole flag.' }[r.kind]; },
      how: function (G) {
        var r = G.r, a = fr(r.A, r.B), b = fr(r.C, r.E); if (r.kind === 'twice') return ['Tap the yellow can. Paint ' + a + ' of the flag across.', { at: r.A, say: 'Now the blue can. Paint ' + b + ' of the flag down.' }, { at: r.A + r.C, say: 'Green got both paints. Drag the top numbers to green.' }, { at: r.A + r.C + 2, say: 'Drag the bottom numbers to all: every box.' }];
        if (r.kind === 'patch') return ['The mat is 1 square ' + r.unit + '. Make the patch ' + a + ' wide.', { at: r.A, say: 'Now make it ' + b + ' tall.' }, { at: r.A + r.C, say: 'Put one tile on the strip for every tile in the patch.' }];
        if (r.kind === 'banner') return ['Pull paint down every piece: ' + b + ' of the way.', { at: (r.whole + 1) * r.C, say: 'Now put every pink box on the strip.' }];
        var c = r.given ? 0 : r.B + r.A; return (r.given ? [] : ['Cut ' + r.B + ' columns and paint ' + r.A + '.']).concat([{ at: c, say: (r.given ? 'Yellow is the paint. ' : '') + 'Cut the flag into ' + r.E + ' rows.' }, { at: c + r.E, say: 'Rub glitter on ' + (r.C === 1 ? '1 row' : r.C + ' rows') + ', only on the yellow.' }]);
      },
      lesson: function (G) {
        var r = G.r, a = fr(r.A, r.B), b = fr(r.C, r.E), n = r.A * r.C, m = r.m, u = r.unit;
        if (r.kind === 'twice') return ['The flag has ' + r.B + ' strips across. ' + a + ' means paint ' + r.A + '.', { at: r.A, say: 'It has ' + r.E + ' strips down. ' + b + ' means paint ' + r.C + '.' }, { at: r.A + r.C, say: 'Green is ' + r.A + ' wide and ' + r.C + ' tall: ' + r.A + ' × ' + r.C + ' = ' + n + '.' }, { at: r.A + r.C + 2, say: 'All the boxes: ' + r.B + ' × ' + r.E + ' = ' + m + '. Green is ' + n + ' of ' + m + '.' }];
        if (r.kind === 'patch') return ['The mat is 1 ' + u + ' wide. Go ' + a + ' of the way.', { at: r.A, say: 'Now go ' + b + ' of the way down.' }, { at: r.A + r.C, say: 'The mat is ' + r.B + ' × ' + r.E + ' = ' + m + ' tiles. The patch is ' + r.A + ' × ' + r.C + ' = ' + n + '.' }];
        if (r.kind === 'banner') return ['Every piece gets ' + b + ' painted. The whole ones too!', { at: (r.whole + 1) * r.C, say: 'Count the pink boxes: ' + r.ans + '. It takes ' + m + ' to make 1 ' + u + '.' }, { at: (r.whole + 1) * r.C + r.ans, say: r.ans + ' boxes are ' + mixed(r.ans, m) + '.' }];
        var c0 = r.given ? 0 : r.B + r.A; return (r.given ? [] : ['Cut the flag into ' + r.B + ' columns. Paint ' + r.A + '.']).concat([{ at: c0, say: (r.given ? 'The paint is ' + r.A + ' of ' + r.B + ' columns. ' : '') + 'Cut ' + r.E + ' rows to share the paint.' }, { at: c0 + r.E, say: b + ' of the paint is ' + (r.C === 1 ? '1 row' : r.C + ' rows') + '. Skip the bare cloth!' }, { at: c0 + r.E + n, say: n + ' boxes sparkle, out of ' + m + '.' }]);
      },
      steps: function (G, slip) {
        var r = G.r, out = [], i, j, tap = function (id, n) { while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } };
        if (r.kind === 'twice') { tap('across', r.A); tap('down', r.C); out.push({ drag: 't1', to: 'up1' }, { drag: slip ? 't4' : 't2', to: 'up2' }, { drag: 't3', to: 'low1' }, { drag: slip ? 't2' : 't4', to: 'low2' }); }
        else if (r.kind === 'patch') { tap('across', r.A); tap('down', r.C); tap('more', slip ? r.slip : r.ans); }
        else if (r.kind === 'banner') { for (i = 0; i <= r.whole; i++) tap('roll' + i, slip && i < r.whole ? r.E : r.C); tap('more', slip ? r.slip : r.ans); }
        else { if (!r.given) { tap('cutCol', r.B - 1); tap('coat', 1); for (i = 0; i < r.A; i++) tap('c' + i + 'r0', 1); } tap('cutRow', r.E - 1); tap('glitter', 1); for (j = 0; j < r.C; j++) for (i = 0; i < (slip ? r.B : r.A); i++) tap('c' + i + 'r' + j, 1); }
        return out;
      },
      check: function (r, d) {
        var same = function (a, x, y) { return a.length === 2 && ((a[0] === x && a[1] === y) || (a[0] === y && a[1] === x)); };
        if (r.kind === 'twice') return d.a === r.A && d.b === r.C && same(d.up, r.A, r.C) && same(d.down, r.B, r.E);
        if (r.kind === 'patch') return d.a === r.A && d.b === r.C && d.n === r.ans;
        if (r.kind === 'banner') return d.rolls.every(function (v) { return v === r.C; }) && d.n === r.ans;
        return d.paint.length * r.B === r.A * d.cols && d.glit.length * r.E === r.C * d.paint.length * d.rows && d.glit.every(function (g) { return d.paint.indexOf(Math.floor(g / 10)) >= 0; });
      },
      trap: function (r, d) {
        var same = function (a, x, y) { return a.length === 2 && ((a[0] === x && a[1] === y) || (a[0] === y && a[1] === x)); };
        if (r.kind === 'twice') return (same(d.up, r.A, r.E) && same(d.down, r.B, r.C)) || (same(d.up, r.B, r.C) && same(d.down, r.A, r.E)); if (r.kind === 'patch' || r.kind === 'banner') return d.n === r.slip;
        return d.paint.length * r.B === r.A * d.cols && d.glit.length * r.E === r.C * d.cols * d.rows;
      },
      ready: function (r, d) { return r.kind === 'twice' ? d.up.length === 2 && d.down.length === 2 : r.kind === 'model' ? d.glit.length > 0 : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, kind = r.kind, splats = [], ate = false, V = K.view(X, 0, 24, 100, 100, 3, true), flags = X.memo.flags || (X.memo.flags = []), fresh = -1;
        var show = function () { return X.teach >= 2 || X.help || X.won(); }, live = function () { return X.started() && !X.won(); }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
        var F = kind === 'model' ? { x: 17, y: 44, w: 76, h: 36 } : { x: 27, y: 45, w: 66, h: 35 }, M = { x: 16, y: 44, w: 37, h: 37 }, L = { x: 6, y: 90, w: 88, h: 7.6 };
        var bw = kind === 'banner' ? Math.min(33, 86 / (r.whole + r.A / r.B)) : 0, bx = 50 - bw * (r.whole + r.A / r.B) / 2, B = { y: 42, h: 32 };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 80, h: 44, x: 50, y: 60, label: 'A clean flag. Tap to splat paint', hand: [62, 68], onTap: function (n) { var at = [[36, 54], [63, 66], [49, 59]][n - 1], c = [YEL, BLU, '#ff5d8f'][n - 1]; splats.push([at[0], at[1], c]); fx.boom(st, 'splash', at[0], at[1], { colors: [c, P.light(c, 0.3), c], n: 34, size: 1.2 }); fx.shake(st, 0.5); } });
        var set = function (key, v) { if (d[key] === v) return; var up = v > d[key]; d[key] = v; d.moved = true; ate = false; sound(up ? 'pop' : 'tick'); };
        // the strip: how many boxes. less, more and a finger along it
        var strip = function () {
          var bit = kind === 'patch' ? 'tile' : 'box'; X.key('less', '− 1 ' + bit, 22, 30, false, 'One ' + bit + ' less', function () { if (d.n < 1) { sound('no'); return; } set('n', d.n - 1); }, 4.6, 110, 11); X.key('more', '+ 1 ' + bit, 78, 30, true, 'One ' + bit + ' more', function () { if (d.n >= r.cap) { sound('no'); return; } set('n', d.n + 1); fx.note(st, L.x + L.w * d.n / r.cap, L.y - 1, d.n, '#ffffff'); }, 4.6, 110, 11);
          K.touch(st, { x: 2, y: 86, w: 96, h: 16, z: 8, dir: 'h', on: live, at: function () { return [L.x + L.w * d.n / r.cap, L.y + L.h + 1.6]; }, value: function () { return d.n; }, want: function (x) { return clip(Math.round((x - L.x) / L.w * r.cap), 0, r.cap); }, set: function (v) { set('n', v); X.say(X.askFor()); X.draw(); st.changed(); } });
        };
        var bump = function (key, max) { return function () { var v = d[key] >= max ? 0 : d[key] + 1; if (!v) { sound('chop'); fx.boom(st, 'smoke', 60, 60, { n: 8 }); } set(key, v); }; };
        // pat Nibbles and see
        var pats = X.memo.pats || 0; K.hot(X, 'nibbles', 11, 15.5, 11, 12, 'Nibbles the goat. Pat him', function () { X.memo.pats = pats += 1; X.host.pop(); sound(pats % 5 ? 'toot' : 'chop'); X.say(['Baa! That tickles.', 'Baa! Is that hay?', 'Nibbles likes you. And your socks.', 'Nibbles is thinking about lunch.', 'Chomp! He ate the words. Burp.'][(pats - 1) % 5]); fx.boom(st, pats % 5 ? 'star' : 'confetti', 14, 18, { n: 16 }); X.later(2200, function () { X.say(X.askFor()); }); });
        var tiles = {}, sync = null, gusts = 0;
        // every flag that flies is a toy: a finger on it makes the wind blow. The ones on the line tell their number again
        var flap = function (id, k) { var g = V.sprite.el.querySelector('#' + id); if (g && g.animate && !fx.calm) { g.style.transformBox = 'fill-box'; g.style.transformOrigin = '0 50%'; g.animate([0, -9, 8, -6, 4, -2, 0].map(function (a, i) { return { transform: 'skewY(' + a * k + 'deg) scaleX(' + (i % 2 ? 1.05 : 0.97) + ')' }; }), { duration: 900, easing: 'ease-out' }); } };
        var wid = function (x, y, w) { return 'fw' + Math.round(x * 7 + y * 13 + w); }, spot = function (i) { var n = X.total, x = 5 + i * 90 / n + (90 / n - 14) / 2; return [x, 27.6 + Math.sin((x + 7) / 100 * Math.PI) * 2.3]; };
        st.el.addEventListener('click', function (e) {
          var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, i, q; if (X.demo) return;
          for (i = 0; i < X.total; i++) { q = spot(i); if (flags[i] && x > q[0] - 1.5 && x < q[0] + 15.5 && y > q[1] - 2 && y < q[1] + 9) { flap(wid(q[0], q[1], 14), 1.6); sound('air'); fx.boom(st, 'star', q[0] + 7, q[1] + 4, { n: 8, size: 0.6 }); fx.note(st, q[0] + 7, q[1] + 11, flags[i].say, '#ffffff'); return; } }
          if (X.won() && x > 20 && x < 88 && y > 40 && y < 82) { gusts += 1; flap(wid(21, 43, 66), 1.2); sound('air'); fx.boom(st, 'petal', x, y, { n: 12, size: 1.1, colors: ['#ffffff', '#ffd23f', '#ff5d8f'] }); if (gusts === 3) X.say('Whoa, windy! Hold on to your goat.'); if (gusts === 8) { X.host.pop(); X.say('Nibbles is a kite now. Thank you.'); fx.fly(st, '🐐', [11, 15.5], [92, 40], { size: 11, high: 26, spin: 720, ms: 1300 }); } }
        });
        if (kind === 'twice') {
          X.g(st.sprite({ id: 'across', html: can(YEL, 'side'), w: 15, h: 15, x: 11, y: 52.5, z: 10, label: 'Yellow paint. Tap to paint one more strip across', tap: X.act(bump('a', r.B)) })); X.g(st.sprite({ id: 'down', html: can(BLU, 'down'), w: 15, h: 15, x: 11, y: 71, z: 10, label: 'Blue paint. Tap to paint one more strip down', tap: X.act(bump('b', r.E)) }));
          var ax = null, p0 = [0, 0], a0 = 0, b0 = 0;
          K.touch(st, { x: 20, y: 36, w: 78, h: 47, z: 8, on: live, relative: true, start: function (p) { p0 = p; ax = null; a0 = d.a; b0 = d.b; }, value: function () { return ax === 'h' ? d.a : ax === 'v' ? 100 + d.b : 0; },
            want: function (x, y) { var dx = x - p0[0], dy = y - p0[1]; if (!ax) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 3) return 0; ax = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v'; } return ax === 'h' ? clip(dx < 0 && !a0 ? 0 : Math.round((x - F.x) / F.w * r.B + (dx > 0 ? 0.3 : -0.3)), 0, r.B) : 100 + clip(dy < 0 && !b0 ? 0 : Math.round((y - F.y) / F.h * r.E + (dy > 0 ? 0.3 : -0.3)), 0, r.E); },
            set: function (v) { if (v >= 100) set('b', v - 100); else set('a', v); X.say(X.askFor()); X.draw(); st.changed(); } });
          [[1, r.A, 12, 92.5, YEL], [2, r.C, 31, 92.5, BLU], [3, r.B, 12, 106.5, YEL], [4, r.E, 31, 106.5, BLU]].forEach(function (t) { tiles[t[0]] = X.g(st.sprite({ id: 't' + t[0], html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:2.4cqw;background:' + t[4] + ';color:' + (t[4] === YEL ? INK : '#fff') + ';font:700 7cqw/1 Fredoka,sans-serif;box-shadow:0 .9cqw 0 ' + P.dark(t[4], 0.3) + ',inset 0 .5cqw 0 rgba(255,255,255,.4)">' + t[1] + '</div>', w: 10.6, h: 10.6, x: t[2], y: t[3], z: 12, drag: true, value: t[1], label: 'Number ' + t[1] })); });
          [['up1', 60.5, 92.5], ['up2', 77.5, 92.5], ['low1', 60.5, 106.5], ['low2', 77.5, 106.5]].forEach(function (z) { var q = st.zone({ id: z[0], x: z[1] - 6.2, y: z[2] - 6.2, w: 12.4, h: 12.4, capacity: 1, swap: true, showLabel: false, label: z[0].charAt(0) === 'u' ? 'Tag, top: green boxes' : 'Tag, bottom: all boxes', pad: 0.4 }); q.el.style.cssText += ';background:none;border:0;box-shadow:none'; });
          sync = function () { var get = function (a, b) { return [a, b].map(function (id) { var z = st.zones[id]; return z.count ? z.values()[0] : null; }).filter(function (v) { return v != null; }); }, u = get('up1', 'up2'), l = get('low1', 'low2'); if (u.join() === d.up.join() && l.join() === d.down.join()) return; if (u.length + l.length > d.up.length + d.down.length) sound('chop'); d.up = u; d.down = l; d.moved = true; ate = false; if (!X.won()) X.say(X.askFor()); X.draw(); };
          st.on('change', sync);
        }
        if (kind === 'patch') {
          X.key('across', '↔', 66, 13, false, 'Make the patch one step wider', bump('a', r.B), 6, 48, 11.4); X.key('down', '↕', 66, 13, false, 'Make the patch one step taller', bump('b', r.E), 6, 74, 11.4);
          K.touch(st, { x: 7, y: 36, w: 50, h: 49, z: 8, on: live, value: function () { return d.a * 10 + d.b; }, want: function (x, y) { return clip(Math.round((x - M.x) / M.w * r.B), 0, r.B) * 10 + clip(Math.round((y - M.y) / M.h * r.E), 0, r.E); }, set: function (v) { var up = v > d.a * 10 + d.b; d.a = Math.floor(v / 10); d.b = v % 10; d.moved = true; ate = false; sound(up ? 'pop' : 'tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
          strip();
        }
        if (kind === 'banner') {
          d.rolls.forEach(function (z, i) { var w = i < r.whole ? bw : bw * r.A / r.B; K.hot(X, 'roll' + i, bx + i * bw + w / 2, B.y + B.h / 2, w - 0.6, B.h, 'Piece ' + (i + 1) + '. Tap to paint one more strip down', function () { roll(i, d.rolls[i] >= r.E ? 0 : d.rolls[i] + 1); }); });
          var roll = function (i, v) { if (d.rolls[i] === v) return; var up = v > d.rolls[i]; d.rolls = d.rolls.slice(); d.rolls[i] = v; d.moved = true; ate = false; sound(up ? 'pop' : 'tick'); }, on = -1;
          var piece = function (x) { return clip(Math.floor((x - bx) / bw), 0, r.whole); };
          K.touch(st, { x: 3, y: 36, w: 94, h: 44, z: 11, on: live, relative: true, start: function (p) { p0 = p; on = -1; }, value: function () { return on < 0 ? -1 : on * 10 + d.rolls[on]; }, want: function (x, y) { if (on < 0 && Math.hypot(x - p0[0], y - p0[1]) < 1.6) return -1; on = piece(x); return on * 10 + clip(Math.round((y - B.y) / B.h * r.E), 0, r.E); }, set: function (v) { roll(Math.floor(v / 10), v % 10); X.say(X.askFor()); X.draw(); st.changed(); } });
          // a plain tap on a piece is a press on its own button
          st.el.addEventListener('pointerup', function (e) { if (!live() || on >= 0 || !e.target.classList || !e.target.classList.contains('lk-touch')) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u; if (y > 36 && y < 80) { var sp = st.sprites['roll' + piece(x)]; if (sp) sp.el.click(); } });
          strip();
        }
        var cells = [], glow = function (g) { var i = d.glit.indexOf(g); return i >= 0; };
        if (kind === 'model') {
          var wipe = function () { d.glit = []; ate = false; d.moved = true; };
          var brush = function (c, w, on2) { if (d.brush === 'paint') { if (r.given) return; var i = d.paint.indexOf(c); if (on2 === (i >= 0)) return; d.paint = d.paint.slice(); if (i >= 0) { d.paint.splice(i, 1); sound('tick'); } else { d.paint.push(c); d.paint.sort(); sound('pop'); } wipe(); return; } var g = c * 10 + w, j = d.glit.indexOf(g); if (on2 === (j >= 0)) return; d.glit = d.glit.slice(); if (j >= 0) { d.glit.splice(j, 1); sound('tick'); } else { d.glit.push(g); fresh = g; sound('pop'); fx.boom(st, 'star', F.x + (c + 0.5) * F.w / d.cols, F.y + (w + 0.5) * F.h / d.rows, { n: 7, size: 0.7, colors: ['#fff', '#ffe14d', '#ff9ad5'] }); } d.moved = true; ate = false; };
          for (var ci = 0; ci < 8; ci++) for (var ri = 0; ri < 5; ri++) (function (c, w) { cells.push([c, w, K.hot(X, 'c' + c + 'r' + w, 50, 60, 9.6, 9.6, 'Box ' + (c + 1) + ' across, ' + (w + 1) + ' down', function () { brush(c, w); })]); cells[cells.length - 1][2].el.style.transition = 'none'; })(ci, ri);
          var place = function () { if (!X.started()) return; cells.forEach(function (q) { var on3 = q[0] < d.cols && q[1] < d.rows; if (on3) { q[2].set({ html: '<div class="lk-hot"></div>', w: Math.max(9.6, F.w / d.cols - 0.4), h: Math.max(9.6, F.h / d.rows - 0.4) }); q[2].moveTo(F.x + (q[0] + 0.5) * F.w / d.cols, F.y + (q[1] + 0.5) * F.h / d.rows, { jump: true }); q[2].show(); } else q[2].hide(); }); };
          var cutCol = function (v) { if (r.given || v === d.cols) { if (r.given) sound('no'); return; } d.cols = v; d.paint = []; wipe(); sound('chop'); }, cutRow = function (v) { if (v === d.rows) return; d.rows = v; wipe(); sound('chop'); };
          var kc = X.key('cutCol', cutFace(false), 13, 21, false, 'Cut one more column', function () { cutCol(d.cols >= 8 ? 1 : d.cols + 1); }, 5, 109, 12); X.key('cutRow', cutFace(true), 37.5, 21, false, 'Cut one more row', function () { cutRow(d.rows >= 5 ? 1 : d.rows + 1); }, 5, 109, 12);
          kc.set({ html: '<div style="width:100%;height:100%;opacity:' + (r.given ? 0.35 : 1) + '">' + K.tile(cutFace(false), false, 5) + '</div>', w: 21, h: 12 });
          var kp = X.key('coat', '', 62.5, 21, false, 'Use the paint', function () { if (r.given) { sound('no'); return; } d.brush = 'paint'; sound('tick'); }, 5, 109, 12), kg = X.key('glitter', '', 87, 21, false, 'Use the glitter', function () { d.brush = 'glitter'; sound('tick'); }, 5, 109, 12);
          var mode = null, lastC = -1, at = function (x, y) { return x < F.x || x > F.x + F.w || y < F.y || y > F.y + F.h ? lastC : Math.floor((x - F.x) / F.w * d.cols) * 10 + Math.floor((y - F.y) / F.h * d.rows); };
          K.touch(st, { x: F.x - 1, y: F.y - 1, w: F.w + 2, h: F.h + 2, z: 11, on: live, start: function () { mode = null; lastC = -1; }, value: function () { return lastC; }, want: at, set: function (v) { lastC = v; var c = Math.floor(v / 10), w = v % 10; if (mode === null) mode = d.brush === 'paint' ? d.paint.indexOf(c) < 0 : !glow(v); brush(c, w, mode); X.say(X.askFor()); X.draw(); st.changed(); } });
          // the two combs: slide one to change how many pieces
          K.touch(st, { x: 3, y: F.y - 2, w: 13, h: F.h + 4, z: 8, on: live, value: function () { return d.rows; }, want: function (x, y) { return clip(Math.round((y - F.y) / F.h * 4) + 1, 1, 5); }, set: function (v) { cutRow(v); X.draw(); st.changed(); } });
          K.touch(st, { x: F.x, y: 34, w: F.w, h: 8.6, z: 8, on: function () { return live() && !r.given; }, value: function () { return d.cols; }, want: function (x) { return clip(Math.round((x - F.x) / F.w * 7) + 1, 1, 8); }, set: function (v) { cutCol(v); X.draw(); st.changed(); } });
        }

        // ---- the drawing
        var cloth = function (x, y, w, h) { return D.rect(x + 0.8, y + 1.2, w, h, 'rgba(25,0,45,.32)', 0.8) + D.rect(x, y, w, h, CLOTH, 0.6); };
        var grid = function (x, y, w, h, c, q, col, wd) { var s = '', i; for (i = 1; i < c; i++) s += D.line(x + w * i / c, y, x + w * i / c, y + h, col || 'rgba(42,23,70,.55)', wd || 0.45); for (i = 1; i < q; i++) s += D.line(x, y + h * i / q, x + w, y + h * i / q, col || 'rgba(42,23,70,.55)', wd || 0.45); return s; };
        var wet = function (x, y, w, h, c) { return w > 0 && h > 0 ? D.rect(x, y, w, h, c) + D.path('M' + (x + 1.5) + ' ' + (y + h * 0.2) + 'h' + Math.max(0.5, w - 4) + 'M' + (x + 2.5) + ' ' + (y + h * 0.62) + 'h' + Math.max(0.5, w - 7), 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".28"') : ''; };
        // bites out of a corner, when Nibbles did not like it
        var bitten = function (x, y, w, h, inner) { if (!ate) return inner; return '<mask id="bite"><rect x="0" y="0" width="100" height="130" fill="#fff"/><g fill="#000"><circle cx="' + (x + w) + '" cy="' + (y + h) + '" r="6"/><circle cx="' + (x + w - 6.4) + '" cy="' + (y + h + 0.6) + '" r="4.2"/><circle cx="' + (x + w + 0.4) + '" cy="' + (y + h - 6.8) + '" r="4"/></g></mask><g mask="url(#bite)">' + inner + '</g>' + goat(x + w - 1, y + h + (kind === 'patch' ? 0.6 : 7), kind === 'patch' ? 0.9 : 1, kind === 'twice' ? BLU : '#ff3f9b'); };
        var rope = function () { // the flags that are done, on a line across the shop
          var s = D.path('M0 26.4Q50 32 100 26.4', 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".95"'), i, n = X.total; for (i = 0; i < n; i++) { var x = 5 + i * 90 / n + (90 / n - 14) / 2, y = 27.6 + Math.sin((x + 7) / 100 * Math.PI) * 2.3, f = flags[i]; if (!f) continue; s += D.line(x + 1, y - 0.6, x + 1, y + 1, '#fff', 0.8) + D.line(x + 13, y - 0.6, x + 13, y + 1, '#fff', 0.8) + wave(x, y, 14, 7.2, f.c, f.r, function (c, q) { return f.p[c * 10 + q] || CLOTH; }, f.mark); } return s;
        };
        // the pattern of this round's flag, as colors
        var pattern = function () {
          var p = {}, c, q, i; if (kind === 'model') { for (c = 0; c < d.cols; c++) for (q = 0; q < d.rows; q++) p[c * 10 + q] = glow(c * 10 + q) ? '#ff4fa3' : d.paint.indexOf(c) >= 0 ? '#ffcf26' : CLOTH; return { c: d.cols, r: d.rows, p: p }; }
          if (kind === 'banner') { for (i = 0; i <= r.whole; i++) for (q = 0; q < r.E; q++) p[i * 10 + q] = q < d.rolls[i] ? '#ff4fa3' : CLOTH; return { c: r.whole + 1, r: r.E, p: p }; }
          for (c = 0; c < r.B; c++) for (q = 0; q < r.E; q++) p[c * 10 + q] = kind === 'patch' ? ((c + q) % 2 ? '#ffd23f' : '#ff4f86') : c < r.A && q < r.C ? GRN : c < r.A ? YEL : q < r.C ? BLU : CLOTH; return kind === 'patch' ? { c: r.A, r: r.C, p: p } : { c: r.B, r: r.E, p: p };
        };
        var stripArt = function (col) { // the strip of boxes: one whole after another
          var s = '', i, u = L.w / r.cap, on3 = d.n, wh = r.cap / r.m; s += D.rect(L.x - 1.2, L.y - 1.2, L.w + 2.4, L.h + 2.4, 'rgba(255,255,255,.16)', 1.6) + D.rect(L.x, L.y, L.w, L.h, '#fffaf0', 0.6);
          for (i = 0; i < on3; i++) s += D.rect(L.x + i * u + 0.12, L.y + 0.12, u - 0.24, L.h - 0.24, i >= r.m && kind === 'patch' ? '#ff5d43' : col, 0.4, i === on3 - 1 && fresh === -2 ? 'class="k-pop"' : ''); for (i = 1; i < r.cap; i++) s += D.line(L.x + i * u, L.y, L.x + i * u, L.y + L.h, 'rgba(42,23,70,.35)', 0.25);
          for (i = 0; i <= wh; i++) s += D.line(L.x + i * r.m * u, L.y - 2.2, L.x + i * r.m * u, L.y + L.h + 0.6, i ? '#ffe14d' : '#ffffff', 1); for (i = 1; i <= wh; i++) s += K.txt(L.x + i * r.m * u + (i === wh ? 0.8 : 0), L.y - 3.4, kind === 'patch' ? (i > 1 ? i : '1 square ' + r.unit) : i > 1 ? (wh > 3 && i < wh ? i : i + ' ' + r.unit + 's') : wh > 3 ? 1 : '1 ' + r.unit, wh > 2 ? 3.3 : 3.7, '#ffe14d', i === wh ? 'end' : 'middle'); return s;
        };
        var sparkle = function (x, y, w, h, k) { var s = '', i; for (i = 0; i < 6; i++) s += D.circ(x + w * ((i * 37 + k * 11) % 90 + 5) / 100, y + h * ((i * 53 + k * 29) % 84 + 8) / 100, 0.4 + (i % 3) * 0.16, i % 2 ? '#ffffff' : '#ffe14d'); return s; };
        var paint = {
          twice: function () {
            var cw = F.w / r.B, ch = F.h / r.E, s = '', i, j, a = d.a, b = d.b, k = 0;
            var f = cloth(F.x, F.y, F.w, F.h) + wet(F.x, F.y, a * cw, F.h, YEL) + wet(F.x, F.y, F.w, b * ch, BLU) + wet(F.x, F.y, a * cw, b * ch, GRN) + grid(F.x, F.y, F.w, F.h, r.B, r.E);
            if (a && b && show()) for (j = 0; j < b; j++) for (i = 0; i < a; i++) { k += 1; f += K.txt(F.x + (i + 0.5) * cw, F.y + (j + 0.5) * ch + 1.6, k, Math.min(5, ch * 0.62), '#ffffff'); }
            s += bitten(F.x, F.y, F.w, F.h, f); s += D.rect(F.x + a * cw - 1.9 + (a ? 0 : -1), F.y - 1, 3.8, F.h + 2, 'none') + roller(F.x + a * cw, F.y - 1, F.h + 2, YEL, false) + D.path('M' + (F.x + a * cw) + ' ' + (F.y - 1) + 'v-2.4h3.400v-1.600', 'none', 'stroke="#40345c" stroke-width="1"') + D.rect(F.x + a * cw + 2.2, F.y - 9, 2.6, 4.6, '#ff5d8f', 1.1) + roller(F.x - 1, F.y + b * ch, F.w + 2, BLU, true).replace(/<path[^>]*stroke-width="1.2"[^>]*\/>/, '').replace(/<rect[^>]*#ff5d8f[^>]*\/>/, '') + D.path('M' + (F.x + F.w + 1) + ' ' + (F.y + b * ch) + 'h2v2', 'none', 'stroke="#40345c" stroke-width="1"') + D.rect(F.x + F.w + 1.8, F.y + b * ch + 1.8, 2.6, 4.6, '#ff5d8f', 1.1);
            return s;
          },
          patch: function () {
            var cw = M.w / r.B, ch = M.h / r.E, s = D.rect(M.x - 8, M.y - 8.6, M.w + 10, M.h + 10.4, '#0b6e66', 2) + D.rect(M.x, M.y, M.w, M.h, '#10897f') + grid(M.x, M.y, M.w, M.h, 10, 10, 'rgba(255,255,255,.16)', 0.2) + K.txt(M.x + M.w / 2, M.y + M.h - 2.2, 'mat: 1 square ' + r.unit, 3.5, 'rgba(255,255,255,.85)'), i, a = d.a, b = d.b, k = 0, j;
            s += grid(M.x, M.y, M.w, M.h, r.B, r.E, 'rgba(255,255,255,.7)', 0.35) + D.rect(M.x, M.y, M.w, M.h, 'none', 0, 'stroke="#ffffff" stroke-width=".8"');
            var f = a && b ? D.rect(M.x + 0.6, M.y + 0.9, a * cw, b * ch, 'rgba(0,30,30,.4)') + D.rect(M.x, M.y, a * cw, b * ch, '#ff5d8f') + D.path('M' + (M.x + 1) + ' ' + (M.y + 1) + 'h' + (a * cw - 2) + 'v' + (b * ch - 2) + 'h' + (2 - a * cw) + 'z', 'none', 'stroke="#fff" stroke-width=".4" stroke-dasharray="1.2 .9" opacity=".8"') : ''; if (a && b && show()) { f += grid(M.x, M.y, a * cw, b * ch, a, b, 'rgba(255,255,255,.85)', 0.35); for (j = 0; j < b; j++) for (i = 0; i < a; i++) { k += 1; f += K.txt(M.x + (i + 0.5) * cw, M.y + (j + 0.5) * ch + 1.7, k, 4.8, '#ffffff'); } } s += f;
            for (i = 1; i <= r.B; i++) s += D.line(M.x + i * cw, M.y - 1.6, M.x + i * cw, M.y, '#fff', 0.5) + (i < r.B ? D.frac(M.x + i * cw, M.y - 5.2, i, r.B, 3.1, i === a ? '#ffe14d' : '#ffffff') : K.txt(M.x + i * cw - 0.4, M.y - 2.8, '1', 3.6, i === a ? '#ffe14d' : '#ffffff')); for (i = 1; i <= r.E; i++) s += D.line(M.x - 1.6, M.y + i * ch, M.x, M.y + i * ch, '#fff', 0.5) + (i < r.E ? D.frac(M.x - 4.4, M.y + i * ch - 0.8, i, r.E, 3.1, i === b ? '#ffe14d' : '#ffffff') : K.txt(M.x - 4.4, M.y + i * ch, '1', 3.6, i === b ? '#ffe14d' : '#ffffff'));
            s = bitten(M.x - 8, M.y - 8.6, M.w + 10, M.h + 10.4, s); if (!X.won()) s += D.circ(M.x + a * cw, M.y + b * ch, 3.1, '#ffffff', 'stroke="#ff5d8f" stroke-width="1"') + D.path('M' + (M.x + a * cw - 1.1) + ' ' + (M.y + b * ch - 1.1) + 'l2.200 2.200m0 -1.600v1.600h-1.600', 'none', 'stroke="#ff2f73" stroke-width=".8"');
            // the price tag
            s += D.path('M75 45l3.600 -5h15.400q2 0 2 2v39q0 2 -2 2h-17q-2 0 -2 -2z', '#fffaf0', 'style="filter:drop-shadow(0 1px 0 rgba(20,0,40,.35))"') + D.circ(80, 43.4, 1.3, '#0b6e66') + K.txt(85.6, 50, 'size', 3.6, '#7a6a92'); s += d.n ? stack(85.6, 58, show() || d.n < r.m || d.n % r.m ? d.n : d.n, d.n > r.m ? r.m : r.m, 6, d.n > r.m ? '#e0321c' : INK) : K.txt(85.6, 61, '?', 9, '#b9acc9'); s += K.txt(85.6, 71.4, 'square', 3.9, INK) + K.txt(85.6, 75.8, r.unit, 3.9, INK);
            return s + stripArt('#ff5d8f');
          },
          banner: function () {
            var s = D.path('M0 39.4H100', 'none', 'stroke="#ffffff" stroke-width=".8"'), i, j, ch = B.h / r.E, f = '', k = 0, c, per;
            for (i = 0; i <= r.whole; i++) { var w = i < r.whole ? bw : bw * r.A / r.B, x = bx + i * bw, v = d.rolls[i]; per = i < r.whole ? r.B : r.A; f += D.rect(x + 0.5, B.y + 1, w - 0.6, B.h, 'rgba(30,0,40,.3)', 0.5) + D.rect(x + 0.3, B.y, w - 0.6, B.h, CLOTH, 0.5) + wet(x + 0.3, B.y, w - 0.6, v * ch, '#ff3f9b'); for (j = 1; j < r.E; j++) f += D.line(x + 0.3, B.y + j * ch, x + w - 0.3, B.y + j * ch, 'rgba(42,23,70,.5)', 0.4); if (show() || v) for (j = 1; j < per; j++) f += D.line(x + j * bw / r.B, B.y, x + j * bw / r.B, B.y + B.h, 'rgba(42,23,70,.32)', 0.3, 'stroke-dasharray="1 .9"');
              if (show()) for (j = 0; j < v; j++) for (c = 0; c < per; c++) { k += 1; f += K.txt(x + (c + 0.5) * bw / r.B, B.y + (j + 0.5) * ch + 1.4, k, 4.2, '#ffffff'); }
              f += D.rect(x + 1.2, B.y - 4.2, 1.6, 4.6, '#ffe14d', 0.5) + (w > 9 ? D.rect(x + w - 2.8, B.y - 4.2, 1.6, 4.6, '#ffe14d', 0.5) : ''); s += ''; }
            s += bitten(bx, B.y, bw * (r.whole + r.A / r.B), B.h, f); for (i = 0; i <= r.whole; i++) { var w2 = i < r.whole ? bw : bw * r.A / r.B, x2 = bx + i * bw; s += roller(x2 + 0.6, B.y + d.rolls[i] * ch, w2 - 1.2, '#ff3f9b', true).replace(/<path[^>]*stroke-width="1.2"[^>]*\/>/, '').replace(/<rect[^>]*#ff5d8f[^>]*\/>/, '') + (i < r.whole ? K.txt(x2 + w2 / 2, B.y + B.h + 5, '1', 4.6, '#ffffff') : D.frac(x2 + w2 / 2, B.y + B.h + 4.2, r.A, r.B, 3.2, '#ffffff')); }
            return s + stripArt('#ff3f9b');
          },
          model: function () {
            var cw = F.w / d.cols, ch = F.h / d.rows, f = cloth(F.x, F.y, F.w, F.h), s = '', i, j, k = 0; d.paint.forEach(function (c) { f += wet(F.x + c * cw, F.y, cw, F.h, YEL); });
            d.glit.forEach(function (g) { var c = Math.floor(g / 10), q = g % 10, bare = d.paint.indexOf(c) < 0; f += '<g ' + (g === fresh ? 'class="k-pop"' : '') + '>' + D.rect(F.x + c * cw, F.y + q * ch, cw, ch, bare ? '#ffb3da' : '#ff3f9b', 0, bare ? 'opacity=".8"' : '') + sparkle(F.x + c * cw, F.y + q * ch, cw, ch, g) + '</g>'; }); f += grid(F.x, F.y, F.w, F.h, d.cols, d.rows, 'rgba(42,23,70,.8)', 0.55);
            if (X.teach >= 2 && d.rows === r.E && !d.glit.length) for (i = 0; i < r.A; i++) for (j = 0; j < r.C; j++) f += D.rect(F.x + i * cw + 1, F.y + j * ch + 1, cw - 2, ch - 2, 'none', 0.8, 'stroke="#ff3f9b" stroke-width=".7" stroke-dasharray="1.4 1.1" class="k-glow"');
            s += bitten(F.x, F.y, F.w, F.h, f);
            // two combs. Every tooth is a cut
            s += D.rect(6, F.y - 1, 6, F.h + 2, '#40345c', 2.6) + D.rect(7, F.y, 1.4, F.h, '#ffffff', 0.7, 'opacity=".2"'); for (i = 1; i < d.rows; i++) s += D.poly([[11.4, F.y + i * ch - 1.7], [16.8, F.y + i * ch], [11.4, F.y + i * ch + 1.7]], '#ffe14d'); s += D.circ(9, F.y + (d.rows - 1) / 4 * F.h, 3.4, '#ffe14d', 'stroke="#fff" stroke-width=".7"') + K.txt(9, F.y + (d.rows - 1) / 4 * F.h + 1.7, d.rows, 4.6, INK);
            if (!r.given) { s += D.rect(F.x - 1, 35, F.w + 2, 5.2, '#40345c', 2.4) + D.rect(F.x, 35.8, F.w, 1.2, '#ffffff', 0.6, 'opacity=".2"'); for (i = 1; i < d.cols; i++) s += D.poly([[F.x + i * cw - 1.7, 39.6], [F.x + i * cw, 44.2], [F.x + i * cw + 1.7, 39.6]], '#ffe14d'); s += D.circ(F.x + (d.cols - 1) / 7 * F.w, 37.6, 3.4, '#ffe14d', 'stroke="#fff" stroke-width=".7"') + K.txt(F.x + (d.cols - 1) / 7 * F.w, 39.3, d.cols, 4.6, INK); }
            // what the picture says so far
            var all = d.cols * d.rows, pn = d.paint.length * d.rows; s += D.rect(17, 86, 76, 13, 'rgba(255,255,255,.14)', 3) + D.rect(20, 89.2, 6.4, 6.4, YEL, 1) + K.txt(28.6, 94.4, 'paint: ' + pn, 4.6, '#ffffff', 'start') + D.rect(50, 89.2, 6.4, 6.4, '#ff3f9b', 1) + sparkle(50, 89.2, 6.4, 6.4, 3) + K.txt(58.6, 94.4, 'glitter: ' + d.glit.length + ' of ' + all, 4.4, '#ffffff', 'start');
            return s;
          }
        };
        var tag = function () { // the tag of a 'twice' round, with four places for tiles
          var s = '', ok = d.up.length === 2, ok2 = d.down.length === 2, box = function (x, y) { return D.rect(x - 5.9, y - 5.9, 11.8, 11.8, 'rgba(42,23,70,.08)', 2.4, 'stroke="#b8a9cf" stroke-width=".6" stroke-dasharray="1.6 1.2"'); };
          s += K.txt(21.5, 101, '×', 7, '#ffffff') + D.line(6.4, 99.5, 17.6, 99.5, '#ffffff', 0.9) + D.line(25.4, 99.5, 36.6, 99.5, '#ffffff', 0.9);
          s += D.path('M38.500 99.500l5.600 -13.700h51.900q2 0 2 2v23.600q0 2 -2 2h-51.900z', '#fffaf0') + D.circ(43.4, 99.5, 1.2, '#5a2a82') + D.line(54.6, 99.5, 84.4, 99.5, INK, 0.8);
          s += D.rect(47.6, 88, 4.6, 4.6, GRN, 0.8) + K.txt(49.4, 96.2, 'green', 3.1, '#0d8a41') + D.rect(47.6, 101.8, 4.6, 4.6, '#ffffff', 0.4, 'stroke="' + INK + '" stroke-width=".5"') + D.line(49.9, 101.8, 49.9, 106.4, INK, 0.4) + D.line(47.6, 104.1, 52.2, 104.1, INK, 0.4) + K.txt(50, 110, 'all', 3.6, INK);
          s += box(60.5, 92.5) + box(77.5, 92.5) + box(60.5, 106.5) + box(77.5, 106.5) + K.txt(69, 94.4, '×', 5, INK) + K.txt(69, 108.4, '×', 5, INK); s += K.txt(91, 94.8, ok ? d.up[0] * d.up[1] : '?', 6, ok ? '#0d8a41' : '#b8a9cf') + D.line(86.6, 99.5, 95.4, 99.5, INK, 0.8) + K.txt(91, 108.8, ok2 ? d.down[0] * d.down[1] : '?', 6, ok2 ? INK : '#b8a9cf'); return s;
        };
        var draw = function () {
          var s = rope(), i, f; if (kind === 'model') { kp.set({ html: '<div style="width:100%;height:100%;opacity:' + (r.given ? 0.35 : 1) + '">' + K.tile('🖌️', d.brush === 'paint' && !r.given, 7) + '</div>', w: 21, h: 12 }); kg.set({ html: K.tile('✨', d.brush === 'glitter', 7), w: 21, h: 12 }); place(); }
          if (!X.started()) { s += D.line(14, 39, 14, 116, '#e9d9b8', 1.8) + D.circ(14, 38, 2, '#ffe14d') + D.rect(15, 42, 72, 38, 'rgba(25,0,45,.3)', 1) + D.rect(14, 40.6, 72, 38, CLOTH, 0.8); splats.forEach(function (p) { s += '<g>' + D.circ(p[0], p[1], 9.5, p[2]) + [0, 1, 2, 3, 4, 5, 6].map(function (k) { var a = k * 0.9 + p[0]; return D.circ(p[0] + Math.cos(a) * (10 + k % 3), p[1] + Math.sin(a) * (8 + k % 2 * 3), 1 + (k * 7) % 3, p[2]); }).join('') + '</g>'; }); if (X.step() === 1) s += D.pic(X.pick(), 50, 60, 17); }
          else if (X.won()) { f = pattern(); s += D.line(20, 40, 20, 84, '#e9d9b8', 1.8) + D.circ(20, 39, 2.2, '#ffe14d') + wave(21, 43, 66, 35, f.c, f.r, function (c, q) { return f.p[c * 10 + q] || CLOTH; }, X.pick()) + (kind === 'twice' ? tag() : kind === 'model' ? '' : stripArt(kind === 'patch' ? '#ff5d8f' : '#ff3f9b')); if (kind === 'model') s += D.rect(24, 85, 52, 16, 'rgba(255,255,255,.95)', 3) + D.frac(38, 92, r.ans, r.m, 5.4, INK) + K.txt(57, 94.8, 'sparkles', 5, '#d61f7c'); }
          else { s += paint[kind](); if (kind === 'twice') s += tag(); }
          V.set(s); fresh = -1;
        };
        var hint = { // where the hand points
          twice: function () { if (d.a !== r.A) return [15, 58]; if (d.b !== r.C) return [15, 77]; if (X.teach < 2) return null; return d.up.length < 2 ? [d.up.length ? 34 : 15, 97] : d.down.length < 2 ? [d.down.length ? 34 : 15, 111] : null; },
          patch: function () { return d.a !== r.A || d.b !== r.C ? [M.x + d.a * M.w / r.B + 3, M.y + d.b * M.h / r.E + 5] : d.n < r.ans ? [82, 116] : d.n > r.ans ? [26, 116] : null; },
          banner: function () { var i; for (i = 0; i <= r.whole; i++) if (d.rolls[i] !== r.C) return [bx + i * bw + (i < r.whole ? bw / 2 : bw * r.A / r.B / 2) + 2, B.y + d.rolls[i] * B.h / r.E + 6]; return d.n < r.ans ? [82, 116] : d.n > r.ans ? [26, 116] : null; },
          model: function () { if (d.cols !== r.B) return [17, 115]; if (d.paint.length !== r.A) return d.brush === 'paint' ? [F.x + (d.paint.length + 0.5) * F.w / d.cols + 2, 62] : [66, 115]; if (d.rows !== r.E) return [41, 115]; if (d.brush !== 'glitter') return [91, 115]; var i, j; for (j = 0; j < r.C; j++) for (i = 0; i < r.A; i++) if (!glow(i * 10 + j)) return [F.x + (i + 0.5) * F.w / d.cols + 2, F.y + (j + 0.5) * F.h / d.rows + 5]; return null; }
        };
        return {
          draw: draw,
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? hint[kind]() : null; },
          miss: function () {
            ate = true; fx.boom(st, 'dust', 86, 82, { n: 16, colors: ['#fffaf0', '#ffd23f', '#ff5d8f'] }); var painted = kind === 'twice' ? d.a === r.A && d.b === r.C : kind === 'patch' ? d.a === r.A && d.b === r.C : true;
            X.say(!painted ? 'Chomp! Nibbles ate it. Check the paint and the size.' : kind === 'twice' ? 'Chomp! That tag does not match. Count the green boxes!' : kind === 'patch' ? (d.n > r.m ? 'Bigger than the whole mat? Nibbles laughed, then ate it.' : 'Chomp! The strip and the patch do not match.') : kind === 'banner' ? (d.rolls.some(function (v) { return v !== r.C; }) ? 'Chomp! Every piece needs the same share of paint.' : 'Chomp! Count all the pink boxes again.') : d.glit.some(function (g) { return d.paint.indexOf(Math.floor(g / 10)) < 0; }) ? 'Achoo! Glitter fell off the bare cloth.' : 'Chomp! Count the painted boxes again.');
            X.later(4400, function () { ate = false; X.say(X.askFor()); });
          },
          win: function () {
            var f = pattern(), lw = gcd(r.ans, r.m), wl = Math.floor(r.ans / r.m), rs = r.ans % r.m, c = kind === 'twice' ? [YEL, BLU, GRN] : ['#ff3f9b', '#ffe14d', '#ffffff']; f.mark = X.pick(); f.say = rs ? (wl ? wl + ' ' : '') + rs / lw + '/' + r.m / lw : String(wl); X.sk.after(1500, function () { flags[X.index] = f; X.draw(); fx.boom(st, 'spark', 5 + X.index * 90 / X.total + 45 / X.total, 31, { n: 14 }); });
            Object.keys(tiles).forEach(function (k) { tiles[k].lock(); }); ['across', 'down', 'less', 'more', 'cutCol', 'cutRow', 'coat', 'glitter'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); fx.boom(st, 'confetti', 54, 62, { n: 70, colors: c.concat(['#ffffff', '#ff5d8f']) }); fx.punch(st, 54, 60, 1.08); X.say(X.index === X.total - 1 ? 'Nibbles salutes you. With his mouth full.' : ['Up it goes! Nibbles did not even lick it.', 'Look at it fly! Next flag, please.', 'So pretty that Nibbles cried a bit.', 'Perfect! Nibbles only sniffed it.'][X.index % 4]);
            if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#ff5d8f', '#1e96ff', '#17b85c', '#ffffff']);
          }
        };
      }
    });
  });
})();
