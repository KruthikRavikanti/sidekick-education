/* Sidekick game shell: pixelpets. Pixel Pets. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A wooden toy with a 10 by 10 screen. The whole screen is 1. A tall bar (one column) is a tenth, one pixel is a hundredth.
   When the round is checked, the very pixels the child lit hop together into a pet made of exactly that many pixels.
     { tenths: 3 }                 light 3/10 of the screen in pixels: 30.             trap: 3  (3 pixels)
     { hund: 40 }                  40/100, but this screen only lights whole bars: 4.  trap: 100 (hundredths of the screen)
     { add: [3, 4] }               3/10 + 4/100. Drop bars and pixels. 10 pixels click into a bar.   trap: 7 (3 pixels and 4 pixels)
     { across: 0.6, down: 0.4 }    0.6 x 0.4. Pull the corner of the light, then hop the point into place.   trap: 1 (one digit after the point)
     { of: [2, 3] }                0.2 of 0.3. Pull the light down, then stamp the lit part with bars or pixels.   trap: 60 (6 bars)
   Round keys: one of the five above, trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky (sunset, day, night, candy), hearts (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;

  // a sky made of big square pixels. Each game picks its own time of day with the key `sky`
  var SKIES = { sunset: [['#2f2562', '#3f2f78', '#5a3a8c', '#7d479b', '#a855a0', '#d0659c', '#ee7f93', '#ffa089', '#ffc08c', '#ffdca0'], '#5b4b9a', '#3d8f7f', '#6fd0a0', '#2a6f69', '#328078', '#ffd6e8', '#fff0a8', '#ffd166'],
    day: [['#3a9be0', '#4aa9e8', '#5db7ee', '#74c5f3', '#8dd2f6', '#a6def8', '#bfe8f7', '#d6f1f2', '#eaf7e6', '#fff6d0'], '#8fc9b0', '#58a95c', '#9be07a', '#3f8f57', '#4b9e62', '#ffffff', '#fff6b0', '#ffd23f'],
    night: [['#0b1030', '#0f1840', '#142250', '#1a2e60', '#203b70', '#264a7e', '#2d5a8a', '#356b94', '#3f7d9c', '#4c90a2'], '#1f3c66', '#1c5a63', '#2f8f86', '#123c4a', '#174856', '#4a6a94', '#f4f7ff', '#cfdcf5'],
    candy: [['#7a2f7f', '#96398c', '#b34596', '#cd569f', '#e36aa8', '#f283b2', '#fa9dbf', '#fdb6cc', '#ffcedb', '#ffe6e6'], '#c46bb8', '#6a55b5', '#a98df0', '#4a3b8c', '#56469c', '#fff0f7', '#ffffff', '#ffe3a8'] }, SKY = SKIES.sunset;
  K.look('pixelpets', { world: 'sky|none|0||chip|0', host: '🤖', fx: 'zing', face: function (m) {
    // Pip, a pet made of 78 pixels
    var s = '', rows = ['.p......p.', 'ppp....ppp', 'pppppppppp', 'pppppppppp', 'pppppppppp', 'pppwwwwppp', 'ppwwkkwwpp', 'ppwwwwwwpp', '.pppppppp.'], i, j, u = 9, q = function (x, y, w, h, c) { return D.rect(5 + x * u, 9 + y * u, w * u - 0.6, h * u - 0.6, c, 1.4); };
    rows.forEach(function (r, y) { for (i = 0; i < 10; i++) if (r.charAt(i) !== '.') s += q(i, y, 1, 1, r.charAt(i) === 'w' ? '#fff3e0' : r.charAt(i) === 'k' ? '#ff7aa8' : y < 2 || i === 0 ? '#5cc9f5' : (i + y) % 2 ? '#36b9f0' : '#42c0f3'); });
    [2, 7].forEach(function (x) { if (m === 'yay') s += q(x - 0.5, 3.5, 0.6, 0.6, '#1b1740') + q(x + 0.2, 2.8, 0.7, 0.7, '#1b1740') + q(x + 1, 3.5, 0.6, 0.6, '#1b1740'); else { j = m === 'oh' ? 2.2 : 1.8; s += q(x - 0.1, 2.6, 1.2, j, '#ffffff') + q(x + 0.25, m === 'oh' ? 3 : 3, 0.7, j - 0.7, '#1b1740'); } });
    s += m === 'yay' ? q(4, 7, 2, 0.8, '#8a2b4a') : m === 'oh' ? q(4.4, 7, 1.2, 1.1, '#8a2b4a') : q(4, 7.1, 2, 0.4, '#8a2b4a'); return s + q(0.4, 5, 1, 0.8, '#ff9ec2') + q(8.6, 5, 1, 0.8, '#ff9ec2');
  }, art: function (p) {
    var T = p.T, q = 2.5, B = Math.round(T * 0.76 / q) * q, s = '', i, x, y, h, sky = SKY[0], bh = Math.ceil(B / 10 / q) * q, R = function (a, b, w, c, e, o) { return '<rect x="' + a + '" y="' + b + '" width="' + (w + 0.06) + '" height="' + Math.max(0, c + 0.06) + '" fill="' + e + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; };
    for (i = 0; i < 10; i++) { s += R(0, i * bh, 100, bh, sky[i]); if (i < 9) for (x = (i % 2) * q; x < 100; x += q * 2) s += R(x, i * bh + bh - q, q, q, sky[i + 1]); }
    for (i = 0; i < 26; i++) s += R(Math.floor(p.rnd() * 40) * q, Math.floor(p.rnd() * 14) * q, 0.8, 0.8, '#ffffff', 0.4 + p.rnd() * 0.6);
    for (y = -5; y < 5; y++) for (x = -5; x < 5; x++) if (Math.pow(x + 0.5, 2) + Math.pow(y + 0.5, 2) < 24 && !(y > 0 && y % 2)) s += R(12.5 + x * q, B - 25 + y * q, q, q, y < 0 ? SKY[7] : SKY[8]);
    var cloud = function (cx, cy, c) { return R(cx, cy, 15, q, c) + R(cx + q, cy - q, 10, q, c) + R(cx + 5, cy - 5, 5, q, c); }; s += cloud(2.5, B * 0.4, SKY[6]) + cloud(80, B * 0.34, SKY[6]) + cloud(85, B * 0.64, SKY[6]);
    for (i = 0; i < 40; i++) { h = Math.round(4 + 3 * Math.sin(i * 0.32) + 2 * Math.sin(i * 0.9)); s += R(i * q, B - 10 - h * q, q, h * q + 12, SKY[1]); }
    for (i = 0; i < 40; i++) { h = Math.round(3 + 2 * Math.sin(i * 0.5 + 2) + (i % 7 === 0 ? 1 : 0)); s += R(i * q, B - h * q, q, h * q + 5, SKY[2]) + R(i * q, B - h * q, q, q * 0.5, SKY[3]); }
    s += R(0, B, 100, T - B, SKY[4]); for (y = 0; y < (T - B) / 5; y++) for (x = 0; x < 20; x++) if ((x + y) % 2) s += R(x * 5, B + y * 5, 5, 5, SKY[5]);
    [[2.5, B - 2.5], [90, B]].forEach(function (t) { s += R(t[0] + q, t[1] - 5, q, 7.5, '#7a4a2a') + R(t[0], t[1] - 12.5, 7.5, 7.5, '#4fb86a') + R(t[0] + q, t[1] - 15, q, q, '#7ee08a'); });
    return s;
  } });

  var PAL = [['#ff7aa8', '#ffd9e6', '#ffd166'], ['#36c5f0', '#d3f5ff', '#ffb02e'], ['#ffd23f', '#fff6cf', '#ff8a5c'], ['#5fd97a', '#dcffd9', '#ffd166'], ['#b58bff', '#ece0ff', '#ffd166'], ['#ff9a4d', '#ffe6d0', '#fff08a']];
  // the pets: name, rows from the top (a body, b light part, c bright part), eyes [column, row]. A pet of n pixels is the biggest one that fits, and the rest become stars.
  var PETS = [['slime', '...aa...../..aaaa....', [3, 1, 4, 1]], ['guppy', '..aaa...../c.aaaa..../..aaa.....', [4, 1]], ['worm', '......a.../.aa..aaa../aaaa.aaa../a..aaa....', [6, 1, 7, 1]], ['frog', '.aa..aa.../.aaaaaa.../.abbbba.../aaaaaaaa../aa....aa..', [2, 0, 5, 0]], ['chick', '...aaa..../..aaaaa.../.caaaaa.../...aaaaaa./...aaaaa../....aaa.../....c.c...', [3, 1]], ['snail', '....ccc.../...cbbbc.a/...cbcbc.a/...cbbbcaa/aaaaaaaaa.', [9, 1]], ['crab', 'aa......aa/a...aa...a/aa.aaaa.aa/.aaaaaaaa./..aaaaaa../.a.a..a.a.', [4, 2, 5, 2]], ['duck', '..aaa...../.aaaaa..../caaaaa...a/..aaa..aaa/..aaaaaaaa/..aabbbaa./...aaaaa../....c.c...', [2, 1]], ['turtle', '..ccccc.../.ccbcbcc../ccbcbccaaa/ccccccccaa/aaaaaaaaa./.aa...aa..', [8, 2]], ['bunny', '..a..a..../..a..a..../..aaaa..../.aaaaaa.../.aaaaaa.../..abba..../.aaaaaaa.b/.aaaaaaabb/.aaaaaaab./.aa...aa..', [2, 3, 5, 3]], ['dino', '....aaaaa./....aaaaaa/....aaaaaa/....aaa.../c..aaaaaa./cc.aabba../.ccaabba../..caaaaa../...aaaaa../...aa.aa..', [6, 1]], ['cat', 'a....a..../aa..aa..../aaaaaa...a/aaaaaa...a/aabbaa..aa/.aaaaaaaa./.aaaaaaaa./.aaaaaaa../.aa..aaa../.aa...aa..', [1, 3, 4, 3]], ['ghost', '...aaaa.../..aaaaaa../.aaaaaaaa./.aaaaaaaa./.aabbbbaa./.aaaaaaaa./.aaaaaaaa./.aaaaaaaa./.aa.aa.aa.', [3, 3, 6, 3]], ['whale', '...b.b..../....b...../..aaaaaa.a/.aaaaaaaaa/aaaaaaaaaa/aaaaaaaaaa/aaaaaaaaaa/aaaaaaaaa./.bbbbbbbb./..bbbbbb..', [2, 4]], ['owl', '.a......a./.aaaaaaaa./aaaaaaaaaa/abbaaaabba/abbaccabba/aaaaccaaaa/.aabbbbaa./.aabbbbaa./.aaaaaaaa./...cc.cc..', [2, 3, 7, 3]], ['bear', 'aa......aa/aaaaaaaaaa/aaaaaaaaaa/aaaaaaaaaa/aaabbbbaaa/aaabccbaaa/aaabbbbaaa/aaaaaaaaaa/.aaaaaaaa./..aaaaaa..', [2, 3, 7, 3]], ['robot', 'aaaaaaaaaa/aaaaaaaaaa/aabbbbbbaa/aabbbbbbaa/aabbbbbbaa/aaaaaaaaaa/aaccccccaa/aaaaaaaaaa/.aaaaaaaa./.aaa..aaa.', [3, 3, 6, 3]], ['giant', 'aaaaaaaaaa/aaaaaaaaaa/aaaaaaaaaa/aaaaaaaaaa/aaaaaaaaaa/aaaaaaaaaa/aabbbbbbaa/aaabbbbaaa/aaaaaaaaaa/aaaaaaaaaa', [2, 3, 7, 3]]];
  var pet = function (n) {
    var i, best = null, at = [], rows, off, used = {}, eyes = []; for (i = 0; i < PETS.length; i++) { var k = PETS[i][1].replace(/[^abc]/g, '').length; if (k <= n) best = PETS[i]; }
    if (!best) { [[3, 9], [4, 9], [5, 9], [2, 9], [4, 8]].slice(0, n).forEach(function (c) { at.push([c[0], c[1], 'a']); }); return { name: 'speck', at: at, eyes: n > 1 ? [[3, 9], [4, 9]] : [[3, 9]] }; }
    rows = best[1].split('/'); off = 10 - rows.length; rows.forEach(function (row, r) { for (i = 0; i < 10; i++) if (row.charAt(i) !== '.') { at.push([i, r + off, row.charAt(i)]); used[i + ',' + (r + off)] = 1; } });
    for (i = 0; i < best[2].length; i += 2) eyes.push([best[2][i], best[2][i + 1] + off]);
    // the pixels that are left over sparkle round the pet, corners first
    [[0, 0], [9, 0], [2, 1], [7, 1], [9, 3], [0, 3], [1, 5], [9, 5], [8, 2], [4, 0], [6, 0], [0, 7], [9, 8], [3, 2], [5, 2], [0, 9], [9, 9], [8, 8], [1, 8], [0, 1], [9, 1], [1, 0], [8, 0], [2, 3], [7, 3]].forEach(function (c) { if (at.length < n && !used[c.join()]) { at.push([c[0], c[1], 's']); used[c.join()] = 1; } });
    for (i = 0; at.length < n && i < 100; i++) if (!used[(i % 10) + ',' + Math.floor(i / 10)]) at.push([i % 10, Math.floor(i / 10), 's']);
    return { name: best[0], at: at, eyes: eyes };
  };
  var px = function (x, y, u, c, more) { return '<g ' + (more || '') + '>' + D.rect(x + u * 0.06, y + u * 0.06, u * 0.88, u * 0.88, c, u * 0.14) + D.rect(x + u * 0.16, y + u * 0.14, u * 0.62, u * 0.16, '#ffffff', u * 0.08, 'opacity=".5"') + '</g>'; };
  var tone = function (ch, c) { return ch === 'b' ? c[1] : ch === 'c' ? c[2] : ch === 's' ? '#fff6b0' : c[0]; };
  // a pet drawn at x, y. from(i): where pixel i was before, so it can hop over
  var drawPet = function (n, x, y, u, c, from) {
    var g = pet(n), s = ''; g.at.forEach(function (a, i) { var f = from && from(i); s += px(x + a[0] * u, y + a[1] * u, u, tone(a[2], c), f ? 'class="pp-hop" style="--dx:' + (f[0] - x - a[0] * u).toFixed(1) + 'px;--dy:' + (f[1] - y - a[1] * u).toFixed(1) + 'px;animation-delay:' + (i * 0.009).toFixed(3) + 's"' : ''); });
    g.eyes.forEach(function (e) { s += D.rect(x + (e[0] + 0.3) * u, y + (e[1] + 0.18) * u, u * 0.42, u * 0.6, '#1b1740', u * 0.1, from ? 'class="pp-eye"' : ''); }); return s;
  };
  // the same pet without its stars, standing on y, big enough to be seen when it walks about
  var walker = function (n, y, c) { var g = pet(n), l = g.at.filter(function (a) { return a[2] !== 's'; }), top = Math.min.apply(null, l.map(function (a) { return a[1]; })), x0 = Math.min.apply(null, l.map(function (a) { return a[0]; })), x1 = Math.max.apply(null, l.map(function (a) { return a[0]; })) + 1, u = Math.min(2, 9.4 / (10 - top)), mx = -(x0 + x1) / 2 * u, s = ''; l.forEach(function (a) { s += D.rect(mx + a[0] * u, y - (10 - a[1]) * u, u * 0.96, u * 0.96, tone(a[2], c), u * 0.12); }); g.eyes.forEach(function (e) { s += D.rect(mx + (e[0] + 0.28) * u, y - (10 - e[1] - 0.16) * u, u * 0.45, u * 0.64, '#1b1740', u * 0.1); }); return s; };
  var CSS = '<style>.pp-hop{animation:pphop .8s cubic-bezier(.4,0,.2,1) backwards}@keyframes pphop{from{transform:translate(var(--dx),var(--dy))}50%{transform:translate(calc(var(--dx)*.5),calc(var(--dy)*.5 - 9px))}}.pp-walk{animation:ppwalk linear infinite}@keyframes ppwalk{0%{transform:translate(-14px,0)}49.9%{transform:translate(114px,0)}50%{transform:translate(114px,0) scale(-1,1)}100%{transform:translate(-14px,0) scale(-1,1)}}.pp-eye{animation:ppeye .2s 1.5s backwards}@keyframes ppeye{from{opacity:0}}</style>';
  // a stacked fraction for the number sign, and a small one for a key
  var fr = function (a, b) { return '<span style="display:inline-grid;text-align:center;line-height:1.02;vertical-align:middle"><span style="border-bottom:.45cqw solid;padding:0 .8cqw">' + a + '</span><span style="padding:0 .8cqw">' + b + '</span></span>'; };
  var icon = function (bar) { return '<svg viewBox="0 0 10 10" style="width:8cqw;height:8cqw;vertical-align:-2.2cqw">' + (bar ? D.rect(3.4, 0.2, 3.2, 9.6, '#ff9e5e', 0.6) + D.rect(4, 0.8, 0.8, 8, '#fff', 0.4, 'opacity=".6"') : D.rect(3.2, 3.2, 3.6, 3.6, '#36c5f0', 0.6) + D.rect(3.9, 3.8, 1.6, 0.8, '#fff', 0.4, 'opacity=".7"')) + '</svg>'; };
  // the digits of n hundredths with p digits after the point: 24, 1 is 2.4 and 24, 2 is 0.24
  var point = function (n, p) { var t = String(n); while (t.length <= p) t = '0' + t; return [t.slice(0, t.length - p), t.slice(t.length - p)]; };

  // a dragged thing also sends a click when it is let go. still(sprite) is true only for a real tap
  var still = function (sp) { var x = 0, y = 0, far = false, on = false; sp.el.addEventListener('pointerdown', function (e) { x = e.clientX; y = e.clientY; far = false; on = true; }); sp.el.addEventListener('pointermove', function (e) { if (on && Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 7) far = true; }); sp.el.addEventListener('pointerup', function () { on = false; }); sp.still = function () { return !far; }; return sp; };
  // every sum has a reason: what Pip is making, and what is a bit of what
  var RUGS = ['rug', 'blanket', 'poster', 'banner', 'kite', 'flag'], BITS = [
    function (a, b) { return a + ' of the cake is left. Pip eats ' + b + ' of that. How much cake?'; },
    function (a, b) { return a + ' of a yard is grass. Rain wets ' + b + ' of that. How much yard?'; },
    function (a, b) { return a + ' of a wall is blue. Pip licks ' + b + ' of that. How much wall?'; },
    function (a, b) { return a + ' of a pizza is cheesy. Pip eats ' + b + ' of that. How much pizza?'; },
    function (a, b) { return a + ' of a pond is deep. Ducks fill ' + b + ' of that. How much pond?'; }];

  S.shell.add('pixelpets', function (spec) {
    SKY = SKIES[spec.sky] || SKIES.sunset; var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
    return K.build('pixelpets', spec, {
      picks: ['🩷', '💙', '💛', '💚', '💜', '🧡'], pickKey: 'hearts', pickLabel: 'Pixels in this color', lines: ['Pick your pixel color!', 'Tap the egg 3 times!'], intro: 'Pick your pixel color. Then tap the egg!',
      host: '🤖', hostLabel: 'Pip the pixel cat', emoji: '👾', done: 'Your pixel pets are all awake!', last: 'Last pet. You can do it!', askSize: 4.4, cheerAt: [50, 36],
      read: function (o, name) {
        var kind = o.tenths != null ? 'paint' : o.hund != null ? 'bars' : o.add ? 'mix' : o.across != null ? 'films' : o.of ? 'stamp' : '', r = { kind: kind, trap: o.trap };
        if (kind === 'paint') { if (!int(o.tenths, 1, 10)) fail('pixelpets', name + ': `tenths` is 1 to 10'); r.t = o.tenths; r.ans = o.tenths * 10; if (r.trap == null) r.trap = o.tenths; }
        else if (kind === 'bars') { if (!int(o.hund, 10, 100) || o.hund % 10) fail('pixelpets', name + ': `hund` is 10 to 100 in tens'); r.ans = o.hund; if (r.trap == null) r.trap = o.hund === 100 ? 10 : 100; if (r.trap % 10) fail('pixelpets', name + ': the `trap` must be whole bars'); }
        else if (kind === 'mix') { if (!int(o.add[0], 1, 9) || !int(o.add[1], 1, 99) || o.add[0] * 10 + o.add[1] > 100) fail('pixelpets', name + ': `add` is [tenths, hundredths], 1 whole at most'); r.t = o.add[0]; r.h = o.add[1]; r.ans = r.t * 10 + r.h; if (r.trap == null) r.trap = r.t + r.h; }
        else if (kind === 'films') { r.a = Math.round(o.across * 10); r.b = Math.round(o.down * 10); if (!int(r.a, 1, 30) || !int(r.b, 1, 20)) fail('pixelpets', name + ': `across` is 0.1 to 3 and `down` is 0.1 to 2'); r.ans = r.a * r.b; r.W = Math.ceil(r.a / 10); r.H = Math.ceil(r.b / 10); if (r.trap == null) r.trap = 1; if (r.trap === 2) fail('pixelpets', name + ': the point belongs before 2 digits, so `trap` is 0, 1 or 3'); return r; }
        else if (kind === 'stamp') { r.b = o.of[0]; r.a = o.of[1]; if (!int(r.a, 1, 9) || !int(r.b, 1, 10)) fail('pixelpets', name + ': `of` is [tenths taken, tenths there]'); r.ans = r.a * r.b; if (r.trap == null) r.trap = Math.min(100, r.ans * 10); }
        else fail('pixelpets', name + ' needs `tenths`, `hund`, `add`, `across` and `down`, or `of`');
        if (!int(r.trap, 0, 100) || r.trap === r.ans) fail('pixelpets', name + ' needs a `trap` that is not the answer'); return r;
      },
      data: function (G) { var k = G.r.kind; return k === 'films' ? { n: 0, a: 0, b: 0, p: 0, hopped: false } : k === 'stamp' ? { n: 0, b: 0, bars: 0, px: 0 } : { n: 0 }; },
      say: function (G) { var k = G.r.kind; return k === 'paint' ? 'Slide your finger over the screen to light pixels!' : k === 'bars' ? 'Now the screen lights whole bars. Slide to light them!' : k === 'mix' ? 'Drag bars and pixels onto the screen!' : k === 'films' ? 'Pull the light across and down. Then hop the point!' : 'Pull the edge down. Then color the light with pixels or bars!'; },
      ask: function (G) { var r = G.r, d1 = function (v) { return (v / 10).toFixed(v % 10 ? 1 : 0); }; return r.kind === 'paint' ? 'This pet fills {' + r.t + '/10} of the screen. How many hundredths?' : r.kind === 'bars' ? 'This pet fills {' + r.ans + '/100} of the screen. How many tenths?' : r.kind === 'mix' ? 'This pet is {' + r.t + '/10} + {' + r.h + '/100} of the screen. Build it!' : r.kind === 'films' ? 'Pip’s ' + RUGS[G.index % RUGS.length] + ' is ' + d1(r.a) + ' wide, ' + d1(r.b) + ' tall. ' + (r.W > 1 || r.H > 1 ? 'How many screens is that?' : 'How much of the screen?') : BITS[G.index % BITS.length](d1(r.a), r.b === 10 ? 'all' : d1(r.b)); },
      // the opening example: what to do, and why
      how: function (G) { var r = G.r, d1 = function (v) { return (v / 10).toFixed(v % 10 ? 1 : 0); }; return r.kind === 'films' ? ['The screen is Pip’s wall. Pull the light ' + d1(r.a) + ' across and ' + d1(r.b) + ' down.', { at: r.a + r.b, say: 'That is how much it covers. Now hop the point into place!' }] : r.kind === 'stamp' ? ['The blue part is the 0.' + r.a + '. Pull down to take ' + (r.b === 10 ? 'all' : '0.' + r.b) + ' of it.', { at: r.b, say: 'Now fill that part. Which fits, a bar or a pixel?' }] : r.kind === 'paint' ? ['The whole screen is 1. A tall bar is one tenth.', 'Light it up with bars or with pixels!'] : r.kind === 'bars' ? ['The whole screen is 1. This one lights bars only.', 'Count the pixels as they fill!'] : ['Tenths are tall bars. Drop ' + r.t + '.', { at: r.t, say: r.h < 10 ? 'Hundredths are pixels. Drop ' + r.h + '.' : r.h + ' pixels make ' + Math.floor(r.h / 10) + ' more bar' + (r.h > 19 ? 's' : '') + (r.h % 10 ? ' and ' + r.h % 10 + ' pixels.' : '.') }]; },
      action: 'Wake the pet!',
      win: function (G) { var r = G.r; return r.kind === 'paint' ? '{' + r.t + '/10} = {' + r.ans + '/100}. Each bar is 10 pixels!' : r.kind === 'bars' ? '{' + r.ans + '/100} = {' + r.ans / 10 + '/10}. 10 pixels make one bar!' : r.kind === 'mix' ? '{' + r.t * 10 + '/100} + {' + r.h + '/100} = {' + r.ans + '/100}.' : r.kind === 'films' ? r.ans + ' pixels. Each is a hundredth, so ' + (r.ans / 100).toFixed(2) + '!' : r.b === 10 ? 'All of 0.' + r.a + ' is still 0.' + r.a + '. That is ' + r.ans + ' hundredths.' : r.b + ' tenths of ' + r.a + ' tenths is ' + r.ans + ' hundredths: ' + (r.ans / 100).toFixed(2) + '.'; },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, d1 = function (v) { return (v / 10).toFixed(v % 10 ? 1 : 0); }, two = function (v) { return (v / 100).toFixed(2); };
        if (r.kind === 'paint') return ['One tenth is one tall bar. It has 10 pixels.', { at: 1, say: r.t === 1 ? 'That is all: 1 bar, 10 hundredths.' : r.t + ' bars are ' + r.t + ' tens. That is ' + r.ans + ' hundredths.' }];
        if (r.kind === 'bars') return ['10 pixels fill one bar.', { at: 1, say: 'Count by tens to ' + r.ans + '. That is ' + r.ans / 10 + ' bars, ' + r.ans / 10 + ' tenths.' }];
        if (r.kind === 'mix') { var b = Math.floor(r.h / 10), o = r.h % 10; return ['Tenths are tall bars. Drop ' + r.t + ' of them.', b ? { at: r.t, say: r.h + ' pixels are ' + b + ' more bar' + (b > 1 ? 's' : '') + (o ? ' and ' + o + ' pixels.' : '.') } : { at: r.t, say: 'Hundredths are small. Drop ' + r.h + ' pixels.' }, { at: 99, say: 'Now it is all hundredths: ' + r.ans + '.' }]; }
        if (r.kind === 'films') return ['Pull ' + d1(r.a) + ' across and ' + d1(r.b) + ' down.', { at: r.a + r.b, say: r.a + ' × ' + r.b + ' lights ' + r.ans + ' pixels. One pixel is 0.01.' }, { at: r.a + r.b + 1, say: r.ans + ' hundredths needs 2 digits after the point.' }];
        return r.b === 10 ? ['Take all of it. Pull the light to the bottom.', { at: 10, say: 'Now whole bars fit. ' + r.a + ' bars are ' + r.a + ' tenths.' }] : ['0.' + r.b + ' of it means ' + r.b + ' of the 10 rows.', { at: r.b, say: 'A bar is too tall here. Small pixels fit.' }, { at: 99, say: r.b + ' rows of ' + r.a + ' is ' + r.ans + ' pixels: ' + two(r.ans) + '.' }];
      },
      why: function (G) { var r = G.r; return r.kind === 'paint' ? 'A tenth is a whole bar. One bar is 10 pixels!' : r.kind === 'bars' ? 'One bar is 10 pixels. Count out ' + r.ans + ' pixels in bars.' : r.kind === 'mix' ? 'Tenths are tall bars. They are not pixels!' : r.kind === 'films' ? 'Look at the light. Is it more than one screen, or less?' : r.b === 10 ? 'All of it means every pixel in the light.' : 'A bar sticks out of the light. The lit bits are pixels.'; },
      steps: function (G, slip) {
        var r = G.r, out = [], add = function (id, n) { while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } }, v = slip ? r.trap : r.ans;
        if (r.kind === 'films') { add('aUp', r.a); add('bUp', r.b); add('ptL', slip ? r.trap : 2); return slip && !r.trap ? out.concat([{ tap: 'ptL' }, { tap: 'ptR' }]) : out; }
        if (r.kind === 'stamp') { add('bUp', r.b); if (!slip && r.b < 10) { add('pix', v); return out; } add('bar', Math.floor(v / 10)); add('pix', v % 10); return out; }
        add('bar', Math.floor(v / 10)); add('pix', v % 10); return out;
      },
      check: function (r, d) { return r.kind === 'films' ? d.a === r.a && d.b === r.b && d.p === 2 : r.kind === 'stamp' ? d.b === r.b && d.n === r.ans : d.n === r.ans; },
      trap: function (r, d) { return r.kind === 'films' ? d.a === r.a && d.b === r.b && d.p === r.trap : r.kind === 'stamp' ? d.b === r.b && d.n === r.trap : d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'films' ? d.a > 0 && d.b > 0 && d.hopped : r.kind === 'stamp' ? d.b > 0 && d.n > 0 : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, k = r.kind, V = K.view(X, 0, 24, 100, 76, 3, true), big = k === 'films' && (r.W > 1 || r.H > 1), u = big ? Math.min(7.8 / r.W, 5.2 / r.H) : 5.4, W = big ? r.W : 1, H = big ? r.H : 1, sx = big ? 51 - W * 5 * u : 29.6, sy = big ? 59 - H * 5 * u : 31.4, last = -1, show = 0, taps = 0, pets = X.memo.pets || (X.memo.pets = []);
        var col = function () { return PAL[X.memo.kind] || PAL[0]; }, live = function () { return X.started() && !X.won() && !show; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 56, x: 56.6, y: 58.4, label: 'A pixel egg', hand: [58, 62], onTap: function (n) { taps = n; fx.boom(st, 'star', 56.6, 60, { n: 6 + n * 6, colors: [col()[0], '#ffffff'] }); if (n === 3) fx.punch(st, 55, 58, 1.08); } });
        var sign = K.readout(X, big ? 51 : 56.6, 94, k === 'films' ? 40 : 44, 9.4), touched = function () { d.moved = true; show = 0; };

        // ---- what each kind of round puts in the child's hands
        var put = function (n) { return function () { var v = d.n + n; if (v < 0 || v > 100) { sound('no'); return; } last = d.n; d.n = v; touched(); sound(Math.abs(n) === 10 ? 'ding' : n > 0 ? 'pop' : 'tick'); full(n); }; };
        var full = function (n) { if (n === 1 && d.n % 10 === 0) { sound('ding'); fx.boom(st, 'ring', sx + (d.n / 10 - 0.5) * u, sy + 5 * u, { colors: [col()[0]], size: 1.4 }); if (X.teach >= 1 || X.help || k === 'mix') fx.note(st, sx + (d.n / 10 - 0.5) * u, sy + 8, '1 bar!', '#fff6b0'); } };
        if (k === 'paint' || k === 'bars') {
          var one = k === 'paint' ? 1 : 10;
          X.key('barLess', '− ' + icon(true), one === 1 ? 14 : 32, one === 1 ? 21 : 30, false, 'One bar less', put(-10), 6, 107); X.key('bar', '+ ' + icon(true), one === 1 ? 86 : 68, one === 1 ? 21 : 30, false, 'One bar more', put(10), 6, 107);
          if (one === 1) { X.key('pixLess', '− ' + icon(false), 38, 21, false, 'One pixel less', put(-1), 6, 107); X.key('pix', '+ ' + icon(false), 62, 21, false, 'One pixel more', put(1), 6, 107); }
          K.touch(st, { x: sx - 3, y: sy - 1, w: 10 * u + 6, h: 10 * u + 2, z: 8, on: live, value: function () { return d.n; }, want: function (a, b) { var c = Math.floor((a - sx) / u), y = Math.max(0, Math.min(9, Math.floor((b - sy) / u))); return c < 0 ? 0 : c > 9 ? 100 : one === 10 ? (c + 1) * 10 : c * 10 + y + 1; }, set: function (v) { var up = v > d.n; last = d.n; d.n = v; touched(); sound('tick'); X.say(X.askFor()); if (up && v % 10 === 0) full(1); X.draw(); st.changed(); } });
        }
        if (k === 'mix' || k === 'stamp') {
          var B = K.P.grad(['#ffc58f', '#ff9248']), face = function (bar) { return '<svg viewBox="0 0 9.6 ' + (bar ? 54 : 9.6) + '" style="width:100%;height:100%;overflow:visible">' + B.def + (bar ? D.rect(2.4, 0.2, u - 0.5, 53.6, B.url, 0.8, 'stroke="#fff" stroke-width=".4"') + D.rect(3.1, 1.4, 1, 50, '#ffffff', 0.5, 'opacity=".55"') : px(2.1, 2.1, u, '#7fe3ff')) + '</svg>'; };
          st.zone({ id: 'screen', x: sx, y: sy, w: 10 * u, h: 10 * u, look: 'ghost', showLabel: false, label: 'The screen', layout: 'free', accepts: ['bar', 'pix'], onDrop: function (sp) { sp.home(); add(sp.kind === 'bar')(); X.draw(); } });
          st.zones.screen.el.style.cssText += ';background:none;border-color:transparent;box-shadow:none';
          var add = function (bar) { return function () {
            if (!X.started() || X.won()) return; X.wave += 1; X.say(X.askFor());
            if (k === 'mix') { put(bar ? 10 : 1)(); if (bar) fx.shake(st, 0.4); return; }
            if (!d.b) { sound('no'); X.say('Pull the light down first!'); return; }
            if (bar ? d.bars >= 10 : d.px >= 60) { sound('no'); return; } if (bar) d.bars += 1; else d.px += 1; d.n = d.bars * 10 + d.px; touched(); last = d.px - 1; sound(bar ? 'toot' : 'pop'); if (bar && r.b < 10) { fx.shake(st, 0.5); if (d.bars === 1) X.say('Whoa, that bar sticks out!'); } }; };
          var tool = function (id, bar, x) { var h = bar ? 54 : 9.6; X.g(still(st.sprite({ id: id, html: face(bar), w: 9.6, h: h, x: x, y: bar ? sy + 27 : sy + 49, z: 12, drag: true, kind: id, label: bar ? 'A bar, one tenth' : 'A pixel, one hundredth', tap: function (sp) { st._pick(null); if (!sp.still()) return; add(bar)(); X.draw(); } }))); };
          tool('bar', true, 7); tool('pix', false, 16);
          X.key('undo', '↩', k === 'mix' ? 56.6 : 84, 24, false, 'Take the last one back', function () { if (k === 'mix') { if (!d.n) { sound('no'); return; } d.n -= d.n % 10 ? 1 : 10; } else { if (d.px) d.px -= 1; else if (d.bars) d.bars -= 1; else { sound('no'); return; } d.n = d.bars * 10 + d.px; } last = -1; d.moved = d.n > 0; sound('tick'); }, 6, 107);
        }
        if (k === 'films' || k === 'stamp') {
          var maxA = k === 'films' ? W * 10 : r.a, maxB = H * 10, move = function (key, v) { return function () { var n = d[key] + v; if (n < 0 || n > (key === 'a' ? maxA : maxB)) { sound('no'); return; } d[key] = n; touched(); sound('tick'); if (k === 'stamp') { d.bars = d.px = d.n = 0; } }; }, dot = function (c, t) { return '<span style="color:' + c + '">' + t + '</span>'; };
          if (k === 'films') { X.key('aDn', dot('#1c7ed6', '◀'), 9.500, 13, false, 'One tenth less across', move('a', -1), 5.500, 107); X.key('aUp', dot('#1c7ed6', '▶'), 23.500, 13, false, 'One tenth more across', move('a', 1), 5.500, 107); X.key('bDn', dot('#e8590c', '▲'), 42.500, 13, false, 'One tenth less down', move('b', -1), 5.500, 107); X.key('bUp', dot('#e8590c', '▼'), 56.500, 13, false, 'One tenth more down', move('b', 1), 5.500, 107);
            var hop = function (v) { return function () { if (!d.a || !d.b) { sound('no'); X.say('Pull the light first!'); return; } var n = d.p + v; if (n < 0 || n > 3) { sound('no'); return; } d.p = n; d.hopped = true; touched(); sound('pop'); }; };
            X.key('ptL', '<span style="color:#d6336c">●</span>◀', 76, 13, false, 'Hop the point left', hop(1), 5, 107); X.key('ptR', '▶<span style="color:#d6336c">●</span>', 90.500, 13, false, 'Hop the point right', hop(-1), 5, 107);
            K.touch(st, { x: big ? 31 : 36, y: 87, w: 41, h: 12, z: 12, on: function () { return live() && d.a > 0 && d.b > 0; }, left: 'ptL', right: 'ptR', tap: function (x) { return x < (big ? 51 : 56) ? 'ptL' : 'ptR'; } });
          } else { X.key('bDn', dot('#e8590c', '▲'), 32, 20, false, 'One tenth less', move('b', -1), 5.500, 107); X.key('bUp', dot('#e8590c', '▼'), 55, 20, true, 'One tenth more', move('b', 1), 5.500, 107); }
          if (k === 'stamp') K.touch(st, { x: sx - 3, y: sy - 1, w: r.a * u + 2.4, h: 10 * u + 2, z: 8, on: function () { return live() && d.b > 0; }, value: function () { return d.px; }, want: function (a, b) { var c = Math.max(0, Math.min(r.a - 1, Math.floor((a - sx) / u))), y = Math.floor((b - sy) / u); return a < sx - 1 ? 0 : y >= d.b ? d.px : c * d.b + Math.max(0, y) + 1; }, set: function (v) { d.px = v; d.n = d.bars * 10 + v; touched(); last = v - 1; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
          K.touch(st, { x: k === 'stamp' ? sx + r.a * u : sx - 4, y: sy - 3, w: k === 'stamp' ? (10 - r.a) * u + 4 : W * 10 * u + 8, h: H * 10 * u + 6, z: 8, on: live, dir: k === 'stamp' ? 'v' : 'h', at: function () { return [sx + (k === 'stamp' ? r.a / 2 + 5 : Math.max(d.a, 0.6)) * u, sy + Math.max(d.b, 0.6) * u]; }, value: function () { return (k === 'stamp' ? 0 : d.a * 100) + d.b; }, want: function (a, b) { var y = Math.max(0, Math.min(maxB, Math.round((b - sy) / u))); return (k === 'stamp' ? 0 : Math.max(0, Math.min(maxA, Math.round((a - sx) / u))) * 100) + y; }, set: function (v) { if (k !== 'stamp') d.a = Math.floor(v / 100); else d.bars = d.px = d.n = 0; d.b = v % 100; touched(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        }

        // ---- the pets that are awake go for a walk along the floor, under the keys
        var F = K.view(X, 0, 112, 100, 12, 4), stroll = function () { var s = ''; pets.forEach(function (p, i) { if (!p || (i === X.index && X.won())) return; var t = 15 + i * 4.3; s += '<g ' + (fx.calm ? 'transform="translate(' + (12 + i * 19) + ' 0)"' : 'class="pp-walk" style="animation-duration:' + t + 's;animation-delay:-' + (t * (0.12 + i * 0.27)).toFixed(1) + 's"') + '><g class="k-bob" style="animation-duration:.5s">' + walker(p[0], 122.6, PAL[p[1]]) + '</g></g>'; }); return s; };
        // ---- where pixel i sits right now, so it can hop into its place in the pet
        var home = function (i) { if (k === 'films' || k === 'stamp') { var h = k === 'films' ? d.b : r.b; return [sx + Math.floor(i / h) * u, sy + (i % h) * u]; } return [sx + Math.floor(i / 10) * u, sy + (i % 10) * u]; };
        return {
          draw: function () {
            var s = CSS, i, j, c = col(), w = W * 10 * u, h = H * 10 * u, wood = P.grad(['#e9b27a', '#c98a52', '#a86b38']), on = X.started(), done = X.won(), lab = X.teach >= 2 || X.help || done, n = k === 'films' ? d.a * d.b : d.n;
            // the wooden toy round the screen
            s += wood.def + D.rect(sx - 4.4, sy - 4.4, w + 8.8, h + 16.4, 'rgba(20,10,50,.35)', 6, 'transform="translate(0 1.2)"') + D.rect(sx - 4.4, sy - 4.4, w + 8.8, h + 15.6, wood.url, 6, 'stroke="#7a4a2a" stroke-width=".6"');
            for (i = 0; i < 5; i++) s += D.path('M' + (sx - 3) + ' ' + (sy + 6 + i * h / 5) + 'q' + (w / 3) + ' -2 ' + (w + 6) + ' 1', 'none', 'stroke="#8a5528" stroke-width=".35" opacity=".45"');
            [[-2.6, h + 9], [w + 2.6, h + 9]].forEach(function (a) { s += D.circ(sx + a[0], sy + a[1], 1, '#ffe0a0', 'stroke="#8a5528" stroke-width=".3"') + D.line(sx + a[0] - 0.6, sy + a[1], sx + a[0] + 0.6, sy + a[1], '#8a5528', 0.3); });
            s += D.rect(sx - 1.4, sy - 1.4, w + 2.8, h + 2.8, '#14122e', 1.6);
            for (i = 0; i < W * 10; i++) for (j = 0; j < H * 10; j++) s += D.rect(sx + i * u + u * 0.06, sy + j * u + u * 0.06, u * 0.88, u * 0.88, (Math.floor(i / 10) + Math.floor(j / 10)) % 2 ? '#2b2f66' : '#252a5a', u * 0.14);
            for (i = 1; i < W; i++) s += D.line(sx + i * 10 * u, sy - 1, sx + i * 10 * u, sy + h + 1, '#ffe0a0', 0.6); for (j = 1; j < H; j++) s += D.line(sx - 1, sy + j * 10 * u, sx + w + 1, sy + j * 10 * u, '#ffe0a0', 0.6);
            if (!on) {
              var E = '...aaaa.../..aaaaaa../.aabaaaaa./.aaaaabaa./aaaaaaaaaa/aabaaaaaaa/aaaaaabaaa/aaaaaaaaaa/.aaaaaaaa./..aaaaaa..'.split('/');
              if (taps >= 3 || X.step() > 1) s += drawPet(30, sx, sy, u, c); else if (X.step() === 1) { s += '<g class="k-bob">'; E.forEach(function (row, y) { for (i = 0; i < 10; i++) if (row.charAt(i) !== '.' && !(taps > 0 && y === 4 && i % 2) && !(taps > 1 && y === 5 && i % 2 === 0)) s += px(sx + i * u, sy + y * u - (taps > 1 && y < 5 ? 1.6 : 0), u, row.charAt(i) === 'b' ? c[2] : c[1]); }); s += '</g>'; if (taps > 1) s += D.rect(sx + 3.3 * u, sy + 4.4 * u, u * 0.5, u * 0.7, '#ffffff', 0.4) + D.rect(sx + 6.3 * u, sy + 4.4 * u, u * 0.5, u * 0.7, '#ffffff', 0.4); }
              else [[2, 4], [3, 4], [6, 4], [7, 4], [4, 6], [5, 6]].forEach(function (a) { s += px(sx + a[0] * u, sy + a[1] * u, u, '#5a63b8'); });
            } else if (done || show) {
              // the pixels hop into a pet of exactly that many. More than one screen of them fills whole screens first
              var N = k === 'films' && !done ? d.a * d.b : n;
              if (k === 'films' && !done) {
                for (i = 0; i < N; i++) { var a0 = home(i); s += px(a0[0], a0[1], u, c[0]); }
              } else { var full = Math.floor(N / 100); if (N <= 100) s += drawPet(N, sx, sy, u, c, home); else for (i = 0; i <= full; i++) { var m = i < full ? 100 : N - full * 100; if (m) s += drawPet(m, sx + (i % W) * 10 * u, sy + Math.floor(i / W) * 10 * u, u, c, (function (q) { return function (z) { return home(q * 100 + z); }; })(i)); } }
            } else if (k === 'films') {
              if (d.a) s += D.rect(sx, sy, d.a * u, h, '#4dabf7', 0.6, 'opacity=".42"'); if (d.b) s += D.rect(sx, sy, w, d.b * u, '#ffa94d', 0.6, 'opacity=".42"');
              for (i = 0; i < d.a; i++) for (j = 0; j < d.b; j++) s += px(sx + i * u, sy + j * u, u, c[0]);
              if (lab && !d.b && !d.a) s += D.rect(sx, sy, r.a * u, r.b * u, 'none', 0.8, 'stroke="#fff6b0" stroke-width=".7" stroke-dasharray="1.8 1.3"');
              if (d.a) s += D.text(sx + d.a * u / 2, sy - 1.6, (d.a / 10).toFixed(1), 4.6, '#0b5cad'); if (d.b) s += D.text(sx - 4.3, sy + d.b * u / 2 + 1.6, (d.b / 10).toFixed(1), 4.2, '#c2410c');
            } else if (k === 'stamp') {
              for (i = 0; i < r.a; i++) s += D.rect(sx + i * u + 0.2, sy + 0.2, u - 0.4, h - 0.4, '#4dabf7', 0.8, 'opacity=".55"') + D.rect(sx + i * u + 0.9, sy + 1, 0.8, h - 2, '#ffffff', 0.4, 'opacity=".35"');
              if (d.b) { s += D.rect(sx, sy, w, d.b * u, '#ffa94d', 0.6, 'opacity=".28"') + D.rect(sx, sy, r.a * u, d.b * u, '#fff3b0', 0.8, 'opacity=".85"'); for (i = 0; i < r.a; i++) for (j = 0; j < d.b; j++) s += D.rect(sx + i * u + 0.5, sy + j * u + 0.5, u - 1, u - 1, 'none', 0.6, 'stroke="#c98a2b" stroke-width=".35" stroke-dasharray="1 .7"'); s += D.line(sx - 1.4, sy + d.b * u, sx + w + 1.4, sy + d.b * u, '#ff922b', 0.9); }
              for (i = 0; i < d.bars; i++) s += D.rect(sx + i * u + 0.3, sy + 0.3, u - 0.6, h - 0.6, '#ff9248', 0.8, 'stroke="#fff" stroke-width=".45" opacity=".86"' + (i === d.bars - 1 && !fx.calm ? ' class="k-pop"' : ''));
              for (i = 0; i < d.px; i++) { var q0 = d.b, a1 = i < r.a * q0 ? [Math.floor(i / q0), i % q0] : [r.a + Math.floor((i - r.a * q0) / 10), (i - r.a * q0) % 10]; if (a1[0] < 10) s += px(sx + a1[0] * u, sy + a1[1] * u, u, c[0], i === last ? 'class="k-pop"' : ''); }
              s += D.text(sx + r.a * u / 2, sy - 1.6, '0.' + r.a, 4.6, '#0b5cad'); if (d.b) s += D.text(sx - 4.3, sy + d.b * u / 2 + 1.6, (d.b / 10).toFixed(d.b % 10 ? 1 : 0), 4.2, '#c2410c');
            } else {
              for (i = 0; i < d.n; i++) { if (k === 'bars' || (k === 'mix' && i < d.n - d.n % 10)) { if (i % 10 === 0) s += D.rect(sx + i / 10 * u + 0.25, sy + 0.3, u - 0.5, h - 0.6, c[0], 0.9, i >= last && last >= 0 && !fx.calm ? 'class="k-pop"' : '') + D.rect(sx + i / 10 * u + 0.9, sy + 1.2, 0.9, h - 2.6, '#ffffff', 0.45, 'opacity=".5"'); } else s += px(sx + Math.floor(i / 10) * u, sy + (i % 10) * u, u, i % 20 < 10 ? c[0] : P.light(c[0], 0.16)); }
              if (!d.n) [[2, 4], [3, 4], [6, 4], [7, 4], [4, 6], [5, 6]].forEach(function (a) { s += px(sx + a[0] * u, sy + a[1] * u, u, '#434a94', 'class="k-glow" style="animation-duration:3.4s"'); });
              if (X.teach >= 2 && k !== 'mix' && d.n < r.ans) s += D.rect(sx + 0.2, sy + 0.2, r.ans / 10 * u - 0.4, h - 0.4, 'none', 0.8, 'stroke="#fff6b0" stroke-width=".6" stroke-dasharray="1.8 1.3"');
            }
            // the parts tray, and what each part is worth
            if (on && (k === 'mix' || k === 'stamp')) s += D.rect(1.4, 27, 20, 70, wood.url, 2.4, 'stroke="#7a4a2a" stroke-width=".5"') + D.rect(2.6, 28.6, 17.6, 58.8, '#1f1b45', 1.4) + (k === 'mix' ? D.frac(7, 91.4, 1, 10, 3.9, '#3b1c08') + D.frac(16, 91.4, 1, 100, 3.9, '#3b1c08') : K.txt(7, 93.4, '0.1', 4.2, '#3b1c08') + K.txt(16, 93.4, '0.01', 4.2, '#3b1c08'));
            // after a miss with the point: how much light that number would really be
            if (k === 'films' && show && !big && d.a === r.a && d.b === r.b) { var v = Math.round(r.ans * 100 / Math.pow(10, d.p)), m2 = 1.8; for (var q = 0; q < Math.min(3, Math.ceil(v / 100)); q++) { s += '<g class="k-pop" style="animation-delay:' + q * 0.25 + 's">' + D.rect(2.6, 29 + q * 21.4, 19.8, 19.8, '#14122e', 1, 'stroke="#ffa94d" stroke-width=".7"'); for (i = 0; i < Math.min(100, v - q * 100); i++) s += D.rect(3.5 + Math.floor(i / 10) * m2 + 0.1, 29.9 + q * 21.4 + (i % 10) * m2 + 0.1, m2 - 0.2, m2 - 0.2, '#ffa94d', 0.2); s += '</g>'; } }
            // the order card: the amount in tall bars (or in pixels), next to the toy
            if (on && (k === 'paint' || k === 'bars')) { var z = 1.7, cx = 5.4, cy = 36; var seen = !X.solo || X.help; s += D.rect(cx - 3, cy - 3, 21, seen ? 38 : 19, '#fffaf0', 2, 'stroke="#d9b98a" stroke-width=".5"') + (seen ? D.rect(cx - 1.4, cy - 0.4, 17.8, 17.8, '#14122e', 0.8) : ''); for (i = 0; seen && i < 10; i++) { if (k === 'paint') s += D.rect(cx - 1 + i * z + 0.12, cy + 0.1, z - 0.24, 16.8, i < r.t ? '#ff9248' : '#2b2f66', 0.3); else for (j = 0; j < 10; j++) s += D.rect(cx - 1 + i * z + 0.12, cy + j * z + 0.12, z - 0.24, z - 0.24, i * 10 + j < r.ans ? '#4cc9f0' : '#2b2f66', 0.2); } s += D.frac(cx + 7.5, cy + (seen ? 25.4 : 5.6), k === 'paint' ? r.t : r.ans, k === 'paint' ? 10 : 100, 6.4, '#3b2a6b'); }
            if (on && (k === 'paint' || k === 'bars') && (!X.solo || X.help)) s += D.rect(2.4, 73.400, 21, 25, '#fffaf0', 2, 'stroke="#d9b98a" stroke-width=".5"') + D.rect(5.4, 75.2, 3.2, 13, '#ff9248', 0.8) + D.frac(16, 80.200, 1, 10, 3.900, '#3b2a6b') + px(5, 90.800, 4, '#4cc9f0') + D.frac(16, 91.600, 1, 100, 3.900, '#3b2a6b');
            // the pets so far, on the shelf at the right
            if (on && !big) { s += D.rect(88.5, 27, 11, 67.6, wood.url, 1.6, 'stroke="#7a4a2a" stroke-width=".5"'); for (i = 0; i < X.total; i++) { var bh = 65 / X.total, by = 28.4 + i * bh; s += D.rect(89.4, by, 9.2, bh - 1.4, '#1f1b45', 0.8); if (pets[i]) s += '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + drawPet(pets[i][0], 89.8, by + bh - 1.8 - 8.4, 0.84, PAL[pets[i][1]]) + '</g>'; } }
            V.set(s); F.set(on ? CSS + stroll() : '');
            // the number sign
            if (k === 'films') { var pt = point(d.a * d.b, d.p); sign.set(d.a && d.b ? '<span style="letter-spacing:.6cqw">' + pt[0] + '</span><span style="display:inline-block;width:2.2cqw;height:2.2cqw;border-radius:50%;background:#ff6b6b;box-shadow:0 0 1.4cqw #ff6b6b;margin:0 .5cqw"></span><span style="letter-spacing:.6cqw">' + pt[1] + '</span>' : '· · ·', '', 6.4); }
            else if (k === 'bars') sign.set(fr(d.n / 10, 10), '', 4); else if (k === 'stamp') sign.set(d.n ? (d.n / 100).toFixed(2) : '0', d.n ? (d.bars ? d.bars + ' tenths' : '') + (d.bars && d.px ? ' and ' : '') + (d.px ? d.px + ' hundredths' : '') : '', 4.6); else sign.set(fr(d.n, 100) + (k === 'paint' && lab && d.n % 10 === 0 && d.n ? ' = ' + fr(d.n / 10, 10) : ''), '', 4);
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || show) return null;
            if (k === 'films') return d.a !== r.a || d.b !== r.b ? (!d.moved ? [sx + r.a * u, sy + r.b * u] : d.a !== r.a ? [d.a < r.a ? 24 : 10, 112] : [d.b < r.b ? 57 : 43, 112]) : d.p < 2 ? [76, 112] : d.p > 2 ? [90, 112] : null;
            if (k === 'stamp') return d.b < r.b ? (d.b ? [56, 112] : [sx + (r.a / 2 + 5) * u, sy + r.b * u]) : d.b > r.b ? [33, 112] : d.n < r.ans ? [16, sy + 50] : d.n > r.ans ? [82, 112] : null;
            if (k === 'mix') return d.n > r.ans ? [55, 112] : Math.floor(d.n / 10) < Math.floor(r.ans / 10) && d.n % 10 === 0 ? [7, 66] : d.n < r.ans ? [16, sy + 50] : null;
            return d.n < r.ans ? (d.n ? (r.ans - d.n >= 10 ? [k === 'bars' ? 70 : 87, 112] : [62, 112]) : [sx + u * 1.6, sy + 24]) : d.n > r.ans ? [k === 'bars' ? 34 : d.n - r.ans >= 10 ? 15 : 39, 112] : null;
          },
          miss: function () {
            show = 1; var n = k === 'films' ? 0 : d.n, name = n ? pet(n).name : '';
            if (k === 'films') { fx.shake(st, 1); if (d.a !== r.a || d.b !== r.b) X.say('The light is not ' + (r.a / 10).toFixed(r.a % 10 ? 1 : 0) + ' by ' + (r.b / 10).toFixed(r.b % 10 ? 1 : 0) + ' yet.'); else { var v = r.ans / Math.pow(10, d.p); X.say(d.p > 2 ? 'That is too tiny. One pixel is 0.01!' : v >= 2 * r.ans / 100 && v >= 2 ? point(r.ans, d.p).join('.').replace(/\.$/, '') + ' would fill ' + Math.floor(v) + ' whole screens!' : 'That is too much light. Each pixel is 0.01!'); } }
            else X.say(k === 'stamp' && d.b !== r.b ? 'The light is not at 0.' + r.b + ' yet.' : n < r.ans ? (n < 6 ? 'Aww, a teeny ' + n + '-pixel ' + name + '! Light more.' : 'A ' + n + '-pixel ' + name + '. This pet needs more.') : 'A huge ' + n + '-pixel ' + name + '! That is too many.');
            X.later(4600, function () { show = 0; X.say(X.askFor()); });
          },
          win: function () {
            pets[X.index] = [Math.min(100, r.ans), X.memo.kind]; var name = pet(Math.min(100, r.ans)).name, c = col(); X.say(r.ans > 100 ? Math.floor(r.ans / 100) + ' whole screens' + (r.ans % 100 ? ' and ' + r.ans % 100 + ' pixels!' : ' of light!') : r.ans + ' pixels made a ' + name + '!');
            X.sk.after(1500, function () { fx.boom(st, 'firework', sx + W * 5 * u, sy + H * 4 * u, { colors: [c[0], c[1], '#fff6b0'], size: 1.1 }); fx.punch(st, 55, 58, 1.07); sound('toot'); });
            if (X.index === X.total - 1) fx.finale(X, [c[0], c[2], '#ffffff']);
          }
        };
      }
    });
  });
})();
