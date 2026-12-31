/* Sidekick game shell: scale. Mystery Chests, for missing addends and equations. It sits on core.js, look.js, pieces.js.
   Captain Clawdia, a crab, has her tea on top of a balance beam, and she wants it level. Every chest holds the same number of coins and the two sides balance.
   The hand lifts coins off a pan, one by one or a whole string of them in one pull. Take from one side and the beam really swings: the crab, her cake and everything
   she has collected slide down to the heavy end. Take the same from the other side and it is level again. What was lifted lies on the sand under its pan (−3 and −3).
   When the chests are alone and there is more than one, a pirate sword is there: a stroke through the coins cuts them into shares, one share for each chest.
   Then the big chest at the bottom opens and the finger lays the coins that are in ONE chest. A miss plays out on the beam: every chest holds what the child said, the beam
   goes down with a bang and the captain takes a bath.
     { boxes: 1, extra: 3, total: 8, trap: 11 }              a chest and 3 coins balance 8 coins: x + 3 = 8
     { boxes: 2, extra: 3, total: 11, trap: 7 }              2x + 3 = 11
     { boxes: 3, rboxes: 1, extra: 2, total: 10, trap: 2 }   chests on both sides: 3x + 2 = x + 10
   story: true (a game key, or on one round, with an `ask` that tells a tiny story): the pans are empty at first. The parts of the story lie on the sand, the chest (what the story does not
   tell), the coins that came along and the coins in the end, and the child puts them on the two pans. That is writing the equation. A story set up another way makes the beam crash down.
   The number sentence IS the scale: a sign under each pan says what lies on it, and the equals sign sits on the post between them (it turns into "not equal" when it tips).
   The unknown fades in. show: 'box' (round 1): the signs draw the chest. 'letter' (round 2): a name tag drops onto the chest while the child watches. 'equation': it has the tag from the start.
   Round keys: boxes (chests on the left, default 1), extra (loose coins beside them, default 0), total (coins on the right), rboxes (chests on the right, default 0).
               The answer is (total - extra) / (boxes - rboxes), a whole number. trap (the number laid in the known slip), show; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, letter (default 'x', use '?' for young children), sky ('day', 'lagoon', 'dusk', 'night' or 'cave'),
               story (true: the child puts the story on the beam first), cakes (six emoji), play (false: no warm-up), rounds (3 to 6). The last round is the solo one and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PI = Math.PI, INK = '#3b2314', MAX = 20, PX = 50, PY = 40, ARM = 29, DROP = 21.5, PANW = 35;
  var no = function (t) { K.fail('scale', t); }, f2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, s1 = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var SKY = {   // sky from top to horizon, sea, sand, far hills, sun or moon
    day: [['#6cc9f2', '#bfeafb', '#fdf3d8'], '#35a7cf', '#f6dfa6', '#8fd0a0', 'sun'], lagoon: [['#ffc7d6', '#ffe3d2', '#fffbe9'], '#4cc7c0', '#fbe7bb', '#9adbb5', 'sun'], dusk: [['#ff8f73', '#ffbd86', '#ffe6b5'], '#b9628c', '#eec28d', '#a0607f', 'sun'],
    night: [['#18244f', '#33458a', '#8a86c9'], '#2b4f90', '#c8b594', '#2c3b6d', 'moon'], cave: [['#241b3a', '#41305c', '#6d4f82'], '#2f98a3', '#a98d80', '#35274e', 'cave'] }, sky = 'day';
  var CAKES = ['🧁', '🍩', '🍰', '🍪', '🥐', '🍓'], FOUND = [['🦆', 'a rubber duck'], ['🧦', 'some old socks'], ['🍌', 'a banana'], ['🎺', 'a trumpet'], ['🧸', 'a teddy bear'], ['🦩', 'a flamingo']];

  // ---- Captain Clawdia. Feet at (x, y), 18 wide and 14 tall at size 1. mood: tea, eek, yay, wet
  var RED = '#ef5b3f', REDD = '#c93a2a', REDL = '#ff8a66';
  var claw = function (cx, cy, r, flip) { return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + r + ') scale(' + flip + ' 1)"><path d="M-2.6 0C-3.2 -3.6 -.6 -4.8 .6 -4.6L-.2 -2.2L2 -4C3.6 -2.6 3 1.2 0 1.6C-1.6 1.7 -2.5 1 -2.6 0Z" fill="' + RED + '" stroke="' + REDD + '" stroke-width=".5" stroke-linejoin="round"/><path d="M-1.6 -.6q0 -1.8 1 -2.4" stroke="#fff" stroke-width=".5" opacity=".5" fill="none" stroke-linecap="round"/></g>'; };
  var crab = function (x, y, s, mood, turn, bare) {   // bare: only the head, for the ask card
    var out = '', up = mood === 'eek' || mood === 'yay', i, wet = mood === 'wet', ey = mood === 'eek' ? -13.6 : -12.6, arm = function (d) { return D.path(d, 'none', 'stroke="' + REDD + '" stroke-width="1.5"'); };
    var leg = function (sx, k) { return D.path('M' + sx * 4 + ' -2.6Q' + f2(sx * (6.5 + k * 1.6)) + ' ' + f2(-4.2 + k * 0.6) + ' ' + f2(sx * (7 + k * 1.7)) + ' 0', 'none', 'stroke="' + REDD + '" stroke-width="1.1"'); };
    if (!bare) for (i = 0; i < 3; i++) out += leg(-1, i - 0.6) + leg(1, i - 0.6);
    if (!bare) out += arm('M6 -5Q9.5 ' + (up ? -8 : -5.5) + ' 9.2 ' + (up ? -10.5 : -7)) + claw(9.2, up ? -11 : -7.4, up ? 20 : 40, 1) + arm('M-6 -5Q-9.5 ' + (up ? -8 : -5) + ' -8.8 ' + (up ? -10.5 : wet ? -3 : -7.2));
    out += '<path d="M-7.4 -4.6C-7.4 -9 -3.5 -10.2 0 -10.2S7.4 -9 7.4 -4.6C7.4 -1.7 4 -.9 0 -.9S-7.4 -1.7 -7.4 -4.6Z" fill="' + RED + '" stroke="' + REDD + '" stroke-width=".6"/><path d="M-5.6 -6.4C-4.8 -8.6 -2.5 -9.2 -.5 -9.3" fill="none" stroke="#fff" stroke-width=".9" opacity=".45" stroke-linecap="round"/><path d="M-6 -2.9Q0 -.6 6 -2.9Q3 -1.2 0 -1.2T-6 -2.9Z" fill="' + REDL + '"/>' + D.circ(4.6, -7.2, 0.5, REDL) + D.circ(5.5, -5.4, 0.4, REDL) + D.circ(-5.2, -4.2, 0.4, REDL);
    [-1, 1].forEach(function (e) { var ex = e * 2.45; out += D.line(e * 2.3, -9.6, ex, ey + 1, REDD, 1) + D.circ(ex, ey, mood === 'eek' ? 1.9 : 1.6, '#fff', 'stroke="' + REDD + '" stroke-width=".4"') + (mood === 'tea' || wet ? '<path d="M' + f2(ex - 1.7) + ' ' + f2(ey - 0.1) + 'a1.7 1.7 0 0 1 3.4 0z" fill="' + RED + '" stroke="' + REDD + '" stroke-width=".3"/>' + D.circ(ex + (wet ? 0 : -0.4), ey + 0.7, 0.62, INK) : D.circ(ex, ey, mood === 'eek' ? 0.55 : 0.85, INK) + D.circ(ex - 0.3, ey - 0.5, 0.28, '#fff')); });
    out += wet ? '<path d="M-4 ' + (ey - 1.2) + 'q2 -2.6 4 -1.2t4.2 -.4q.6 2.4 -1 4M-2 ' + (ey - 1.6) + 'q-2 3 -1.4 5" fill="none" stroke="#3f9a5a" stroke-width="1.1" stroke-linecap="round"/>' : '<g transform="translate(0 ' + f2(ey - 1.4) + ') rotate(' + (mood === 'eek' ? -16 : -5) + ')"><path d="M-4.6 .7C-3.9 -1.3 -2.3 -2.9 0 -3.3C2.3 -2.9 3.9 -1.3 4.6 .7Q0 -1 -4.6 .7Z" fill="#2b2338" stroke="#171022" stroke-width=".3"/><path d="M0 -.35L-1.05 -1.4a.58 .58 0 0 1 1.05 -.55a.58 .58 0 0 1 1.05 .55z" fill="#fff"/></g>';
    out += mood === 'eek' ? D.oval(0, -5, 1.3, 1.7, '#6b1420') : mood === 'yay' ? D.path('M-2.6 -6Q0 -5 2.6 -6Q2 -3 0 -3T-2.6 -6Z', '#6b1420') : D.path(wet ? 'M-1.6 -4.4q1.6 -1.2 3.2 0' : 'M-1.9 -5.6Q0 -4 1.9 -5.6', 'none', 'stroke="#6b1420" stroke-width=".7"'); out += D.oval(-3.9, -5.4, 0.9, 0.5, '#ffb3a0') + D.oval(3.9, -5.4, 0.9, 0.5, '#ffb3a0');
    if (bare) out += ''; else if (wet) out += claw(-9, -2.4, -110, -1); else out += '<g transform="translate(-9.2 ' + (up ? -13 : -8.4) + ') rotate(' + (mood === 'eek' ? -38 : 0) + ')"><path d="M-2.3 -2.4h4.6q0 3.4 -2.3 3.4t-2.3 -3.4z" fill="#fff" stroke="#8fb7d6" stroke-width=".35"/><path d="M2.3 -1.9q1.7 0 1.3 1.2t-1.9 .7" fill="none" stroke="#8fb7d6" stroke-width=".5"/><ellipse cx="0" cy="-2.4" rx="2.3" ry=".6" fill="#b5703c"/><path d="M-1.6 -.6q1.6 .8 3.2 0" stroke="#6fb1e0" stroke-width=".4" fill="none"/></g>'
      + (mood === 'eek' ? '<g fill="#b5703c"><circle cx="-12.6" cy="-15" r=".6"/><circle cx="-13.8" cy="-13" r=".45"/><circle cx="-11.6" cy="-17" r=".4"/></g>' : '<path d="M-9.7 ' + (up ? -16.8 : -12.2) + 'q-.7 -.9 0 -1.8t0 -1.8M-8.4 ' + (up ? -16.8 : -12.2) + 'q-.7 -.9 0 -1.8" fill="none" stroke="#fff" stroke-width=".5" stroke-linecap="round" opacity=".85"/>') + claw(-8.9, up ? -10.9 : -7, up ? -10 : -30, -1);
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(turn || 0) + ') scale(' + f2(s) + ')">' + out + '</g>';
  };
  var face = function (mood) { return '<g transform="translate(50 104) scale(5.9)">' + crab(0, 0, 1, mood === 'yay' ? 'yay' : mood === 'oh' ? 'eek' : 'tea', 0, true) + '</g>'; };

  K.look('scale', { world: 'sky|none|0||wood|0', host: '🦀', fx: 'coin', face: face, art: function (p) {
    var H = p.T, t = p.top, q = SKY[sky], g = P.grad(q[0]), sea = P.grad([P.light(q[1], 0.35), q[1], P.dark(q[1], 0.12)]), sand = P.grad([P.light(q[2], 0.35), q[2], P.dark(q[2], 0.1)]), s = g.def + sea.def + sand.def + D.rect(0, 0, 100, H, g.url), i, x, r = 7;
    if (q[4] === 'sun') s += P.glow(80, t + 6, 34, '#fff6cf', 0.75) + D.circ(80, t + 6, 7, '#fff3b8') + P.cloud(14, t - 12, 1.2, '#ffffff') + P.cloud(52, t - 17, 0.9, '#ffffff', 'opacity=".9"') + P.cloud(30, t + 32, 0.8, '#ffffff', 'opacity=".75"');
    if (q[4] === 'moon') { for (i = 0; i < 46; i++) { r = (r * 73 + 41) % 997; s += D.circ(r % 100, (r * 7) % (t + 40), 0.16 + (r % 5) * 0.09, '#ffffff', 'opacity="' + (0.4 + (r % 6) / 10) + '"'); } s += P.moon(82, t - 10, 6.5); }
    s += D.rect(0, t + 48, 100, 26, sea.url); if (q[4] !== 'cave') s += D.path('M-2 ' + (t + 48.4) + 'q6 -7 14 -6t10 3 9 3zM74 ' + (t + 48.4) + 'q7 -9 15 -8.500t13 8.500z', q[3]) + P.at(90, t + 41, 0.62, '<path d="M0 0q.8 -6 -.6 -11" stroke="#8a5a2b" stroke-width="1.200" fill="none"/><path d="M-.6 -11q-5 -2.400 -7.600 1.600 4 -1.200 7.600 -1.600q-4.400 -4 -1.600 -5.600 2 2.400 1.600 5.600q1 -5 5 -4.400 -1.600 3.600 -5 4.400q6 -1.600 7.400 2.600 -3.600 -2.400 -7.400 -2.600z" fill="' + P.dark(q[3], 0.18) + '"/>');
    else { for (i = 0; i < 12; i++) { r = (r * 57 + 23) % 211; x = i * 9 - 2; s += D.poly([[x, 0], [x + 9.5, 0], [x + 4.7, t - 14 + r % 26]], P.mix('#241b3a', '#4a3566', (r % 9) / 10)); } [[8, 50, 1, '#6ff0ff'], [93, 49, 1.200, '#ff8ae2'], [15, 51, 0.7, '#b9a0ff'], [86, 51, 0.7, '#6ff0ff']].forEach(function (c) { s += P.glow(c[0], t + c[1] - 4, 11 * c[2], c[3], 0.55) + D.poly([[c[0] - 2 * c[2], t + c[1]], [c[0] - 2.6 * c[2], t + c[1] - 6 * c[2]], [c[0], t + c[1] - 10 * c[2]], [c[0] + 1.6 * c[2], t + c[1] - 5 * c[2]], [c[0] + 1.2 * c[2], t + c[1]]], c[3], 'opacity=".85"'); }); }
    for (i = 0; i < 9; i++) { r = (r * 37 + 11) % 97; s += D.line(r, t + 51 + i * 2, r + 5 + r % 7, t + 51 + i * 2, '#ffffff', 0.35, 'opacity=".5"'); }
    s += D.path('M0 ' + (t + 67) + 'q12 -3.500 26 -1t28 0 26 -.5 22 1V' + H + 'H0z', sand.url) + D.path('M0 ' + (t + 67) + 'q12 -3.500 26 -1t28 0 26 -.5 22 1', 'none', 'stroke="#ffffff" stroke-width="1.100" opacity=".75"');
    for (i = 0; i < 26; i++) { r = (r * 73 + 41) % 997; s += D.oval(r % 100, t + 72 + (r * 3) % 52, 0.5, 0.25, P.dark(q[2], 0.22), 'opacity=".5"'); }
    s += P.at(7, t + 120, 1, '<path d="M0 0l1.200 -3.400 1.200 3.400 -3 -2.100h3.700z" fill="#ff9b72" stroke="#ff9b72" stroke-width=".8" stroke-linejoin="round"/>') + D.oval(94, t + 90, 2, 1.300, '#ffe3ea') + D.path('M92.300 ' + (t + 90) + 'q1.700 -2.500 3.400 0M94 ' + (t + 88.600) + 'v2.400', 'none', 'stroke="#e59ab0" stroke-width=".3"'); return s;
  } });

  var coin = function (x, y, r) { return D.circ(x, y + r * 0.16, r, '#a86a10') + D.circ(x, y, r, '#ffc93c') + D.circ(x, y, r * 0.68, '#ffdf73', 'stroke="#d9951b" stroke-width="' + f2(r * 0.12) + '"') + D.path('M' + f2(x - r * 0.42) + ' ' + f2(y - r * 0.36) + 'q' + f2(r * 0.3) + ' ' + f2(-r * 0.34) + ' ' + f2(r * 0.66) + ' ' + f2(-r * 0.2), 'none', 'stroke="#fff8d8" stroke-width="' + f2(r * 0.16) + '"'); };
  // coins in rows, sitting on the line y, from x to x + w. Returns { s, at: [[x, y] ...], c: the size of one place }
  var heap = function (n, x, w, y, big) { var c = big || 5.5, cols, rows; for (; c > 2.6; c -= 0.15) { cols = Math.max(1, Math.floor(w / c)); if (cols > 5 && n > 5 && cols < 10) cols = 5; rows = Math.ceil(n / cols); if (rows * c <= 15.5) break; } var at = [], i, used = Math.min(cols, n), x0 = x + (w - used * c) / 2; for (i = 0; i < n; i++) at.push([x0 + (i % cols + 0.5) * c, y - (Math.floor(i / cols) + 0.5) * c]); return { at: at, c: c, s: at.map(function (q) { return coin(q[0], q[1], c * 0.46); }).join('') }; };
  var tagSvg = function (x, y, w, letter) { return '<g transform="rotate(-6 ' + f2(x) + ' ' + f2(y) + ')">' + D.rect(x - w / 2, y - w * 0.42, w, w * 0.84, '#ffd45c', w * 0.2, 'stroke="' + INK + '" stroke-width=".35"') + '<text x="' + f2(x) + '" y="' + f2(y + w * 0.26) + '" text-anchor="middle" font-size="' + f2(w * 0.84) + '" font-weight="700" ' + (letter === '?' ? 'font-family="Fredoka,sans-serif"' : 'font-style="italic" font-family="Georgia,serif"') + ' fill="' + INK + '">' + letter + '</text></g>'; };
  var wood = function (x, y, w, h, c) { return D.rect(x, y + 0.8, w, h, P.dark(c, 0.35), 1.2) + D.rect(x, y, w, h, c, 1.2) + D.rect(x + 0.8, y + 0.5, w - 1.6, 0.8, '#ffffff', 0.4, 'opacity=".3"'); };

  S.shell.add('scale', function (spec) {
    sky = SKY[spec.sky] ? spec.sky : 'day'; var LETTER = K.str(spec.letter || 'x');
    var one = function (r) { return r.a > 1 ? 'one chest' : 'the chest'; };
    var my = {}, cfg = {
      picks: CAKES, pickKey: 'cakes', pickLabel: 'This one, please', lines: ['What goes with Captain Clawdia’s tea?', 'She has it on a beam. Tap 3 times!'], intro: 'Pick a cake for the captain. Then tap the beam.', host: '🦀', hostLabel: 'Captain Clawdia', emoji: '⚖️', done: 'All the treasure, and not a drop spilled!', last: 'Last chest, all by yourself. Keep her level!', askSize: 4, cheerAt: [50, 88],
      star: function (G, k) { return FOUND[k % FOUND.length][0]; }, like: function (r) { return (r.b ? 'both' : 'one') + (r.a - r.b > 1 ? '-many' : ''); },
      read: function (o, name, all) {
        var a = o.boxes == null ? 1 : +o.boxes, b = o.rboxes == null ? 0 : +o.rboxes, c = o.extra == null ? 0 : +o.extra, t = +o.total, x = (t - c) / (a - b), trap = +o.trap;
        if (!(b >= 0 && b <= 2) || b % 1 || b >= a) no(name + ' needs fewer chests on the right (`rboxes`) than on the left');
        if (!(a >= 1 && a <= 3) || a % 1 || !(c >= 0 && c <= 10) || c % 1 || !(t >= 2 && t <= 20) || t % 1) no(name + ' needs 1 to 3 `boxes`, 0 to 10 `extra` and a `total` of 2 to 20');
        if (!(x >= 1) || x % 1 || x > MAX) no(name + ' must give a whole number of coins in each chest, got ' + x);
        if (!(trap >= 1) || trap % 1 || trap > MAX || trap === x) no(name + ' needs a `trap` from 1 to ' + MAX + ' that is not the answer');
        return { a: a, b: b, c: c, t: t, x: x, trap: trap, k: a - b, show: o.show, story: !b && !!(o.story || all && all.story) };
      },
      data: function (G) { var r = G.r; return { n: 0, la: r.a, ra: r.b, cl: r.c, cr: r.t, cuts: 0, told: !r.story, px: 0, pc: 0, pt: 0 }; },   // px, pc, pt: where the chest, the coins that came along and all the coins are. 0 the sand, -1 left, 1 right
      say: function (G) { var r = G.r, show = r.show || (G.index === 0 ? 'box' : G.index === 1 ? 'letter' : 'equation'); return r.story ? 'Put the story on the beam! Then take the same off both sides.' : r.b ? 'Lift a chest off one side. Then the same off the other side!' : show === 'letter' && LETTER !== '?' && G.index < 2 ? 'The chest gets a name: ' + LETTER + '. That is the number inside. Now take the same off both sides!' : G.index === 0 ? 'Pull a coin off one side. Then the same off the other side!' : 'Keep it level! Take the same off both sides.'; },
      ask: function (G) { return G.r.a > 1 ? 'Every chest holds the same. How many coins are in one chest?' : 'Both sides are the same. How many coins are in the chest?'; },
      action: 'Open the chest!',
      win: function (G) { var r = G.r, box = LETTER === '?' || (r.show || (G.index === 0 ? 'box' : '')) === 'box'; return (box ? 'Yes! ' : 'Yes! ' + LETTER + ' = ' + r.x + '. ') + (r.b ? 'Both sides hold ' + (r.a * r.x + r.c) + '.' : (r.a > 1 ? r.a + ' chests of ' + r.x : r.x) + (r.c ? ' and ' + r.c + ' more' : '') + ' makes ' + r.t + '.'); },
      why: function (G) { var r = G.r; return 'With ' + r.trap + ' in ' + (r.a + r.b > 1 ? 'each chest' : 'the chest') + ', the left holds ' + (r.a * r.trap + r.c) + ' and the right ' + (r.b * r.trap + r.t) + '. Take the same off both sides first.'; },
      how: function (G) { var r = G.r, n0 = 2 * (r.b + r.c); if (r.story) return ['Put the story on the beam.', { at: 3, say: 'The same off both sides. Then lay what is left!' }]; return r.b ? ['Take a chest off both sides, then the coins.', { at: n0, say: r.k > 1 ? 'Cut the coins into fair shares. One share is one chest!' : 'The chest is alone. Lay what balances it!' }] : ['Take the same off both sides. It stays level.', { at: n0, say: r.k > 1 ? 'Cut the coins into fair shares. One share is one chest!' : 'The chest is alone. Lay what balances it!' }]; },
      lesson: function (G) {
        var r = G.r, tale = !!G.o.ask && LETTER !== '?', n1 = r.story ? r.c ? 3 : 2 : 0, n0 = n1 + 2 * (r.b + r.c);
        return [r.b ? 'Level means equal. Take ' + (r.b > 1 ? r.b + ' chests' : 'a chest') + ' off both sides.' : tale ? 'The chest is the part the story does not tell: ' + LETTER + '.' : 'Level means both sides hold the same.', { at: n1 || (r.b ? 2 * r.b : Math.min(1, n0)), say: r.b ? 'Still level! Now ' + s1(r.c, 'coin') + ' off both.' : 'Take ' + r.c + ' off the left and ' + r.c + ' off the right.' },
          { at: n0, say: r.k > 1 ? s1(r.k, 'chest') + ' balance ' + r.k * r.x + '. Cut ' + r.k * r.x + ' into ' + r.k + ' shares: ' + r.x + ' each.' : 'The chest is alone and ' + r.x + ' balance it. So ' + r.x + ' are inside!' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], tap = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); }, i;
        if (r.story) { out.push({ drag: 'partx', to: 'panL' }); if (r.c) out.push({ drag: 'partc', to: 'panL' }); out.push({ drag: 'partt', to: 'panR' }, { wait: 400 }); }
        if (G.teach > 0 || !slip) { if (G.demo) {   // the hand pulls the first one of each kind, the way a child does, and then goes on faster
          var pull = function (id, n, x) { if (n > 0) out.push({ tap: id, times: n, show: [x, 57, x + (x < 50 ? 6 : -6), 47] }); }; for (i = 0; i < r.b; i++) { if (i) { tap('chestL', 1); tap('chestR', 1); } else { pull('chestL', 1, 9); pull('chestR', 1, 67); } }
          if (r.c) { if (r.b || r.story) { tap('coinL', 1); tap('coinR', 1); } else { pull('coinL', 1, 27); pull('coinR', 1, 80); } tap('coinL', r.c - 1); tap('coinR', r.c - 1); } if (r.k > 1) out.push({ tap: 'cut', times: r.k - 1, show: [50, 84, 84, 52] }); tap('lay', r.x); return out;
        } tap('chestL', r.b); tap('chestR', r.b); tap('coinL', r.c); tap('coinR', r.c); tap('cut', r.k - 1); }
        tap('more', slip ? r.trap : r.x); return out;
      },
      check: function (r, d) { return d.n === r.x; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) { return scene(X, LETTER, my); }
    };
    // the example that opens the game: small numbers the game does not ask, so it is over soon. After two misses it is a round of the same kind from the game
    var def = K.build('scale', spec, cfg), base = def.demo, first = (spec.rounds || [])[0] || {};
    def.demo = function (i, easy) {
      if (!easy || i) return base(i, easy); var kind = cfg.like(cfg.read(first, 'a lesson')), o = { one: { extra: 2, total: 6, trap: 8 }, 'one-many': { boxes: 2, extra: 1, total: 7, trap: 4 }, both: { boxes: 2, rboxes: 1, extra: 1, total: 4, trap: 1 }, 'both-many': { boxes: 3, rboxes: 1, extra: 1, total: 7, trap: 2 } }[kind], tale = !!(spec.story || first.story), fill = kind === 'one' ? { boxes: 2, rboxes: 1, extra: 1, total: 4, trap: 1 } : { extra: 2, total: 6, trap: 8 };
      if (tale && kind === 'one') o = { extra: 1, total: 3, trap: 4 };
      if (first.show) o.show = first.show; if (first.ask && /^one/.test(kind) && LETTER !== '?') o.ask = kind === 'one' ? 'Some coins and ' + o.extra + ' more make ' + o.total + '. How many is some?' : 'Two full chests and 1 loose coin make 7. How many in one?';
      var D0 = K.build('scale', { rounds: [o, fill, fill], example: o, hint: 'Take the same off both sides.', play: false, letter: spec.letter, story: tale, cakes: spec.cakes }, cfg).demo(0, true); D0.same = false; return D0;
    };
    return def;
  });

  var scene = function (X, LETTER, my) {
    var r = X.r, d = X.d, st = X.stage, win = window, V = K.view(X, 0, 22, 100, 104, 5, true), show = r.show || (X.solo ? 'equation' : X.index === 0 ? 'box' : X.index === 1 ? 'letter' : 'equation'), named = LETTER === '?' || show === 'equation' || r.story, easy = !X.solo && (X.teach > 0 || X.demo), taps = 0;
    var pretend = null, opened = false, act = null, chain = null, sword = null, rideOff = null, wetUntil = 0, th = 0, om = 0, on = false, lid = easy || !d.told ? 0 : 1, PART = { px: r.a * r.x, pc: r.c, pt: r.t };
    var HOME = [-19, 18.5, -26, 25.5, 12.5], crew = [{ e: 'crab', h: 0, x: 0 }, { e: X.demo && my.cake || X.pick(), h: 12.5, x: 12.5 }]; FOUND.slice(0, Math.min(4, X.index)).forEach(function (q, i) { var h = [-14, 19.5, -20.5, 26][i]; crew.push({ e: q[0], h: h, x: h }); });
    var now = function () { return win.performance.now(); }, level = function () { return d.la * r.x + d.cl === d.ra * r.x + d.cr; }, alone = function () { return d.told && !d.cl && !d.ra && d.la > 0 && level(); }, shared = function () { return alone() && (d.la === 1 || d.cuts === d.la - 1); };
    var each = function () { return pretend != null ? pretend : r.x; }, diff = function () { if (!X.started()) return taps === 1 ? 2 : 0; if (!d.told) return -Object.keys(PART).reduce(function (n, k) { return n + d[k] * PART[k]; }, 0); return d.la * each() + d.cl - d.ra * each() - d.cr; };
    var want = function () { var w = diff(); return w ? -(w > 0 ? 1 : -1) * Math.min(pretend != null ? 13 : 11, 4.5 + Math.abs(w) * 1.1) : 0; };   // degrees, more than 0: the right end is down
    var end = function (sd) { var a = th * PI / 180; return [PX + sd * ARM * Math.cos(a), PY + sd * ARM * Math.sin(a)]; }, pan = function (sd) { var e = end(sd); return [e[0], e[1] + DROP]; }, onBeam = function (x) { var a = th * PI / 180; return [PX + x * Math.cos(a), PY + x * Math.sin(a) - 0.9]; };

    // in a lesson the hand on the screen is not a finger. While it holds something, this is where it is
    var ghost = function () { if (!X.demo) return null; var g = document.querySelector('.lk-ghost'); if (!g || !g.classList.contains('hold')) return null; var b = st.el.getBoundingClientRect(), q = g.getBoundingClientRect(), u = b.width / 100; return [(q.left - b.left) / u, (q.top - b.top) / u]; }, held = null;
    // ---- the beam swings like a real one, and whoever sits on it slides
    var settle = function () { th = want(); om = 0; crew.forEach(function (c, i) { c.x = slide(c, i); }); lid = openNow() ? 1 : 0; };
    var slide = function (c, i) { if (Math.abs(want()) < 1) return c.h; var sg = want() > 0 ? 1 : -1, o = crew.slice().sort(function (p, q) { return sg * (q.h - p.h); }).indexOf(c); return sg * (ARM - 2.5 - o * (i ? 5.5 : 6) - (i ? 0 : 1.5)); };
    var openNow = function () { return d.told && (!easy || shared() || d.n > 0 || X.won()); };
    var loop = function () {
      if (!st.el.isConnected) { on = false; return; } var w = want(), busy = !!(chain || act || sword || X.demo && !X.won()); held = d.told ? ghost() : null; om += (w - th) * 0.045; om *= 0.9; th += om; if (Math.abs(om) > 0.012 || Math.abs(w - th) > 0.05) busy = true;
      crew.forEach(function (c, i) { var g = slide(c, i), v = lim((g - c.x) * 0.1, -1.5, 1.5) * (Math.abs(w) < 1 ? 0.7 : 1); c.x += v; if (Math.abs(g - c.x) > 0.08) busy = true; }); var g2 = openNow() ? 1 : 0; lid += (g2 - lid) * 0.16; if (Math.abs(g2 - lid) > 0.01) busy = true; else lid = g2;
      if (now() < wetUntil) busy = true; paint(); if (busy) win.requestAnimationFrame(loop); else on = false;
    };
    var wake = function () { if (fx.calm) { settle(); paint(); return; } if (!on) { on = true; win.requestAnimationFrame(loop); } };

    // ---- the warm-up: a coin on one side, a coin on the other, a sip
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 52, x: 50, y: 54, label: 'The beam', hand: [58, 66], onTap: function (n) { taps = n; var side = n === 1 ? -1 : 1; if (n < 3) { fx.boom(st, 'dust', PX + side * ARM, 62, { n: 10 }); } else fx.boom(st, 'smoke', 41, 29, { n: 8, size: 0.6 }); wake(); } });

    // ---- lifting. side: 'l' or 'r', kind: 'c' a coin or 'b' a chest, dv: -1 off, +1 back
    var calmDown = function () { if (pretend != null && !X.won()) { pretend = null; act = null; } };
    var take = function (sd, kind, dv) {
      var key = kind === 'b' ? sd + 'a' : 'c' + sd, cap = kind === 'b' ? (sd === 'l' ? r.a : r.b) : (sd === 'l' ? r.c : r.t), v = d[key] + dv; if (v < 0 || v > cap) { sound('no'); return false; }
      if (kind === 'b' && !r.b) { sound('no'); return false; } var was = level(); calmDown(); d[key] = v; d.cuts = 0; d.moved = true; var is = level(); sound(is && !was ? 'ding' : 'pop'); if (is && !was) fx.boom(st, 'spark', PX, PY - 6, { n: 12 }); return true;
    };
    var talk = function () {
      if (!level()) { if (X.teach > 0 || X.help || X.demo) X.say(d.la * r.x + d.cl < d.ra * r.x + d.cr ? 'Whoa! Now take the same off the right side.' : 'Whoa! Now take the same off the left side.'); else X.say('Whoa! My tea!'); return; }
      if (alone()) X.say(d.la > 1 ? (d.cuts === d.la - 1 ? 'One share for each chest. How many in one?' : s1(d.la, 'chest') + ' balance ' + s1(d.cr, 'coin') + '. Cut them into fair shares!') : 'The chest is alone. How many coins balance it?'); else if (d.la < r.a && d.ra) X.say('Level again! Another chest off both sides.'); else if (d.la < r.a && d.cl === r.c && d.cl) X.say('Level again! Now the loose coins.'); else if (d.cl < r.c) X.say('Level again! Keep going.');
    };
    var key = function (sd, kind, dv) { return function () { if (take(sd, kind, dv)) talk(); }; };
    var cw = function () { return r.a > 2 && r.c > 4 ? 7.4 : r.a + r.b > 2 ? 9.6 : 11; }, area = function (sd) { var c0 = (sd < 0 ? PX - ARM : PX + ARM) - PANW / 2, m = sd < 0 ? d.la : d.ra; return { x: c0 + 0.8, chest: m * cw(), coin: c0 + 0.8 + m * cw(), w: PANW - 1.6 - m * cw() }; };
    var HOTS = [['chestL', -1, 'l', 'b'], ['chestR', 1, 'r', 'b'], ['coinL', -1, 'l', 'c'], ['coinR', 1, 'r', 'c']].map(function (q) { if (q[3] === 'b' && !r.b) return null; return [K.hot(X, q[0], 50 + q[1] * 29, 52, 12, 14, q[3] === 'b' ? 'Lift a chest off the ' + (q[1] < 0 ? 'left' : 'right') : 'Lift a coin off the ' + (q[1] < 0 ? 'left' : 'right'), key(q[2], q[3], -1)), q]; }).filter(Boolean);
    var press = function (id) { var sp = st.sprites[id]; if (sp && !sp.el.classList.contains('sk-hidden')) sp.el.click(); };
    [-1, 1].forEach(function (sd) {
      var s0 = sd < 0 ? 'l' : 'r', live = function () { return X.started() && !X.won() && !X.demo && (d.told || !judged && (d.px === sd || d.pc === sd || d.pt === sd)); }, side = sd < 0 ? 'L' : 'R';
      var el = K.touch(st, { x: PX + sd * ARM - 19, y: 38, w: 38, h: 34, z: 11, on: live, start: function (p) {
        if (!d.told) { if (judged) return; var had = 0; ['px', 'pc', 'pt'].forEach(function (k) { if (d[k] === sd) { d[k] = 0; had = 1; } }); if (had) { sound('pop'); X.wave += 1; X.draw(); st.changed(); } else K.nope(st, p[0], p[1]); return; }
        var a = area(sd), kind = r.b && a.chest && p[0] < a.coin ? 'b' : 'c', have = kind === 'b' ? (sd < 0 ? d.la : d.ra) : (sd < 0 ? d.cl : d.cr); if (!have) { K.nope(st, p[0], p[1]); return; } if (kind === 'c' && p[0] < a.x + a.chest - 3.5 && !r.b) { K.nope(st, p[0], p[1]); X.say('Leave the chest on. Lift the coins!'); return; }
        chain = { sd: s0, side: sd, kind: kind, n: 0, from: p, at: p, cap: kind === 'b' ? 1 : have }; sound('tick'); wake(); },
      want: function (x, y) { if (!chain || chain.sd !== s0) return null; chain.at = [x, y]; var far = Math.hypot(x - chain.from[0], y - chain.from[1]), v = far < 5 ? 0 : chain.kind === 'b' ? 1 : lim(1 + Math.floor((far - 5) / 5.5), 0, chain.cap), go = 0; while (chain.n !== v && go++ < 24) { X.wave += 1; if (!take(s0, chain.kind, chain.n < v ? -1 : 1)) break; chain.n += chain.n < v ? 1 : -1; X.draw(); st.changed(); } wake(); return null; } });
      var let_ = function (e) { var c = chain; if (!c || c.sd !== s0) return; chain = null; if (!c.n && e.type === 'pointerup') press((c.kind === 'b' ? 'chest' : 'coin') + side); else if (c.n) { fx.boom(st, 'dust', PX + sd * ARM, 82, { n: 10 }); sound('chop'); X.wave += 1; talk(); X.draw(); st.changed(); } wake(); };
      if (el) ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, let_); });
      // what lies on the sand can go back on the pan
      HOTS.push([K.hot(X, 'back' + side, PX + sd * 33, 82, 30, 11, 'Put one back on the ' + (sd < 0 ? 'left' : 'right'), function () { var coins = sd < 0 ? r.c - d.cl : r.t - d.cr; if (take(s0, coins ? 'c' : 'b', 1)) talk(); }), ['back', sd]]);
    });
    // a story: its three parts lie on the sand, and the child puts them on the pans. When the last one is on, the beam says if that is the story
    var judged = false, AT = { px: 18, pc: 50, pt: 82 }, parts = !r.story ? [] : ['px', 'pc', 'pt'].filter(function (k) { return k !== 'pc' || r.c; }).map(function (k) {
      var sp = X.g(st.sprite({ id: 'part' + k.charAt(1), kind: 'part', value: k, drag: true, html: '', w: 29, h: 27, x: r.c ? AT[k] : k === 'px' ? 32 : 68, y: 103, z: 13, label: k === 'px' ? (r.a > 1 ? r.a + ' chests' : 'The chest') : (k === 'pc' ? r.c : r.t) + ' coins' })); sp.el.addEventListener('click', function () { if (!st.locked && !X.won()) sp.shake(); }); return sp;
    });
    if (r.story) [-1, 1].forEach(function (sd) { st.zone({ id: sd < 0 ? 'panL' : 'panR', x: 50 + sd * 29 - 20, y: 36, w: 40, h: 42, look: 'ghost', showLabel: false, label: sd < 0 ? 'The left pan' : 'The right pan', layout: 'free', accepts: 'part', z: 4, onDrop: function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); if (judged || d.told) return; X.act(function () { d[sp.value] = sd; sound('chop'); var q = pan(sd); fx.boom(st, 'dust', q[0], q[1], { n: 9 }); judge(); })(sp); } }).el.style.opacity = 0; });
    var judge = function () {
      var on2 = ['px', 'pc', 'pt'].filter(function (k) { return k !== 'pc' || r.c; }); if (on2.some(function (k) { return !d[k]; })) return; judged = true; var ok = !diff(), turned = d.px > 0;
      if (ok) { sound('ding'); fx.boom(st, 'spark', PX, PY - 6, { n: 16 }); X.say((turned ? 'The same story, turned around! ' : 'That is the story! ') + (d.cl ? 'Now the same off both sides.' : 'What is in the chest?')); X.sk.after(fx.calm ? 60 : 340, function () { judged = false; d.told = true; X.draw(); st.changed(); }); }
      else { fx.shake(st, 1); X.say(d.px === d.pc && d.pc === d.pt ? 'Everything on one side? My tea!' : d.pc === d.pt ? 'Whoa! ' + r.t + ' is all of them together.' : 'Whoa! That is not the story.'); X.sk.after(fx.calm ? 700 : 2600, function () { judged = false; d.px = d.pc = d.pt = 0; X.say(X.askFor()); X.draw(); st.changed(); }); }
    };
    // the sword: a stroke through the pile is one cut. Two cuts make three shares; one more, and they tumble together again
    var slash = function () { if (!alone() || d.la < 2) { sound('no'); return; } calmDown(); d.cuts = d.cuts >= 2 ? 0 : d.cuts + 1; d.moved = true; var q = pan(1); sound('chop'); fx.boom(st, 'spark', q[0], q[1] - 7, { n: 16 }); fx.shake(st, 0.5); if (d.cuts && d.cr % (d.cuts + 1)) X.say('Not fair! The shares are not the same.'); else if (d.cuts === d.la - 1) talk(); else X.say(s1(d.cuts + 1, 'share') + ' for ' + s1(d.la, 'chest') + '? One share for each chest!'); };
    var cut = K.hot(X, 'cut', X.demo ? 79 : 50, X.demo ? 54 : 82, 13, 14, 'Cut the coins with the sword', slash);
    var swEl = K.touch(st, { x: 41, y: 73, w: 18, h: 17, z: 12, on: function () { return X.started() && !X.won() && !X.demo && alone() && d.la > 1; }, start: function (p) { sword = { at: p, from: p, n: 0, in: false }; sound('tick'); wake(); }, want: function (x, y) { if (!sword) return null; var a = sword.at, q = pan(1), i, px, py, hit; for (i = 1; i <= 8; i++) { px = a[0] + (x - a[0]) * i / 8; py = a[1] + (y - a[1]) * i / 8; hit = Math.abs(px - q[0]) < 15 && py > q[1] - 19 && py < q[1] + 1; if (hit && !sword.in) { sword.in = true; press('cut'); sword.n += 1; } if (!hit) sword.in = false; } sword.at = [x, y]; wake(); return null; } });
    if (swEl) ['pointerup', 'pointercancel'].forEach(function (t) { swEl.addEventListener(t, function (e) { var s = sword; sword = null; if (s && !s.n && e.type === 'pointerup' && Math.hypot(s.at[0] - s.from[0], s.at[1] - s.from[1]) < 4) press('cut'); wake(); }); });

    // ---- the big chest: the finger lays the coins that are in ONE chest, two rows of ten
    var lay = function (v) { if (v < 0 || v > MAX) { sound('no'); return; } calmDown(); sound(v > d.n ? 'tick' : 'pop'); d.n = v; d.moved = true; };
    var keys = [X.key('fewer', '−', 8.6, 11.6, false, 'One coin fewer', function () { lay(d.n - 1); }, 5.6, 107), X.key('more', '+', 91.4, 11.6, false, 'One coin more', function () { lay(d.n + 1); }, 5.6, 107)];
    var X0 = 26.2, GAP = 4.75, row = 0, place = function (i) { return [X0 + GAP * (i % 10) + (i % 10 > 4 ? 0.9 : 0) + 0.8, 99.8 + Math.floor(i / 10) * 6.4]; }, next = X.demo ? K.hot(X, 'lay', 27, 99.8, 10, 10, 'Lay the next coin', function () { lay(d.n + 1); }) : null; K.touch(st, { x: 17, y: 95, w: 66, h: 25, z: 9, on: function () { return X.started() && !X.won() && !X.demo && openNow(); }, start: function (p) { row = p[1] > 111 ? (d.n > 10 ? 1 : 0) : p[1] > 103 ? 1 : 0; }, value: function () { return d.n; }, want: function (x) { var q = (x - X0 - 0.8 + GAP / 2) / GAP; if (q > 5.1) q -= 0.19; return lim(row * 10 + lim(Math.floor(q) + 1, 0, 10), 0, MAX); }, set: function (v) { X.wave += 1; X.say(X.askFor()); lay(v); X.draw(); st.changed(); } });

    // ---- drawing
    var chest = function (x, y, w, letter) { return P.chest(x, y, w / 15.5) + (named ? tagSvg(x, y - w * 0.32, w * 0.46, letter || LETTER) : ''); };
    var glass = function (x, y, w, n) { var s = D.rect(x - w * 0.45, y - w * 0.62, w * 0.9, w * 0.62, 'rgba(255,255,255,.62)', 0.8, 'stroke="#8a5a2b" stroke-width=".7"'), i, cols = n > 12 ? 5 : n > 6 ? 4 : n > 2 ? 3 : 2, c = w * 0.84 / Math.max(cols, 2.6), x0 = x - Math.min(cols, n) * c / 2; for (i = 0; i < n; i++) s += coin(x0 + c * (0.5 + i % cols), y - 0.4 - c * (0.5 + Math.floor(i / cols) * Math.min(0.9, (w * 0.58 / c - 1) / Math.max(1, Math.ceil(n / cols) - 1))), c * 0.46); return s + D.path('M' + f2(x - w * 0.45) + ' ' + f2(y - w * 0.62) + 'l' + f2(w * 0.1) + ' ' + f2(-w * 0.3) + 'h' + f2(w * 0.7) + 'l' + f2(w * 0.1) + ' ' + f2(w * 0.3), 'none', 'stroke="#8a5a2b" stroke-width=".8"') + D.text(x, y - w * 0.68, n, 4.6, INK, 'middle', '#fff6d8'); };
    var word = function (cx, cy, m, loose, val, off) {   // the sign under one pan. loose: a number of coins, or several
      var t = [], s = '', w = 0, i, more = [].concat(loose); loose = more.shift(); if (m) { if (val != null) { if (m > 1) t.push(['n', m], ['o', '×']); t.push(['h', val]); } else if (named && LETTER !== '?') { if (m > 1) t.push(['n', m]); t.push(['t']); } else for (i = 0; i < m; i++) t.push(['c']); } if (loose || !m) { if (m) t.push(['o', '+']); t.push(['n', loose]); } more.forEach(function (n) { t.push(['o', '+'], ['n', n]); });
      var size = function (q) { return q[0] === 'n' ? String(q[1]).length * 3 + 0.6 : q[0] === 'h' ? String(q[1]).length * 3 + 2.6 : q[0] === 'o' ? 4.2 : q[0] === 't' ? 5.8 : 6.6; }; t.forEach(function (q) { w += size(q); }); var x = cx - w / 2; s += wood(cx - w / 2 - 2.2, cy - 3.9, w + 4.4, 7.8, off ? '#ffd9c4' : '#fff4d6');
      t.forEach(function (q) { var c = x + size(q) / 2; s += q[0] === 't' ? tagSvg(c, cy, 5.2, LETTER) : q[0] === 'c' ? P.chest(c, cy + 2.3, 0.36) + (LETTER === '?' ? tagSvg(c, cy + 0.6, 2.9, '?') : '') : (q[0] === 'h' ? D.rect(c - size(q) / 2 + 0.3, cy - 2.7, size(q) - 0.6, 5.4, '#ffd45c', 1.2, 'stroke="' + INK + '" stroke-width=".3"') : '') + K.txt(f2(c), f2(cy + 1.85), q[1], 5.2, INK); x += size(q); }); return s;
    };
    var side = function (sd) {
      var e = end(sd), q = pan(sd), mine = held && held[1] < 62 && (held[0] < 50) === (sd < 0) && !alone(), m = (sd < 0 ? d.la : d.ra) - (mine && d.ra ? 1 : 0), c = (sd < 0 ? d.cl : d.cr) - (mine && !d.ra ? 1 : 0), s = '', i, a = area(sd), inside = opened ? r.x : pretend, y = q[1], dx = q[0] - (PX + sd * ARM), w = cw();
      s += D.line(e[0], e[1], q[0] - PANW / 2 + 1, y, '#7a5230', 0.4) + D.line(e[0], e[1], q[0] + PANW / 2 - 1, y, '#7a5230', 0.4) + D.circ(e[0], e[1], 1.1, '#d8a02a');
      if (!X.started()) { s += plate(q); return s + (taps >= (sd < 0 ? 1 : 2) ? coin(q[0], y - 3, 3) : ''); }
      if (!d.told) { // the story, part by part
        var mm = d.px === sd ? r.a : 0, l = ['pc', 'pt'].filter(function (k) { return d[k] === sd; }).map(function (k) { return PART[k]; }), all = l.reduce(function (n, v) { return n + v; }, 0), cx = q[0] - PANW / 2 + 0.8; for (i = 0; i < mm; i++) s += chest(cx + w * (i + 0.5), y, w); if (all) s += heap(all, cx + mm * w, PANW - 1.6 - mm * w, y).s;
        return s + plate(q) + (mm || l.length ? word(q[0], y + 7, mm, l.length ? l : 0, null, Math.abs(want()) > 1) : '');
      }
      var spread = alone() && sd < 0 && m > 1, gap = spread ? (PANW - 1.6) / m : w; for (i = 0; i < m; i++) { var x = a.x + dx + gap * (i + 0.5); s += inside != null ? glass(x, y, w, inside) : chest(x, y, w); }
      if (sd > 0 && d.cuts && alone()) { // the shares, each in its own ring
        var g = d.cuts + 1, per = Math.ceil(c / g), k = 0, gw = (PANW - 1) / g, fair = g === d.la && c % g === 0; for (i = 0; i < g; i++) { var nn = Math.min(per, c - k), hp = heap(nn, a.coin + dx - 0.3 + i * gw + 0.7, gw - 1.4, y - 0.7, 4.3); k += nn; s += D.rect(a.coin + dx - 0.3 + i * gw + 0.3, y - 1 - Math.max(5, hp.at.length ? y - hp.at[hp.at.length - 1][1] + hp.c / 2 : 5), gw - 0.6, Math.max(5, hp.at.length ? y - hp.at[hp.at.length - 1][1] + hp.c / 2 : 5) + 0.6, fair ? 'rgba(143,214,148,.45)' : 'rgba(255,255,255,.4)', 1.6, 'stroke="' + (fair ? '#2f8a4c' : '#c9542f') + '" stroke-width=".6" stroke-dasharray="1.6 1.1"') + hp.s; }
      } else if (c) { var big = heap(c, a.coin + dx, a.w, y); s += big.s; }
      return s + plate(q) + word(q[0], y + 7, m, c, inside, Math.abs(want()) > 1);
    };
    var plate = function (q) { return D.path('M' + f2(q[0] - PANW / 2) + ' ' + f2(q[1]) + 'h' + PANW + 'q-2 3.400 -7 3.400h' + (-(PANW - 14)) + 'q-5 0 -7 -3.400z', '#d8a02a', 'stroke="#8f621a" stroke-width=".5"') + D.line(q[0] - PANW / 2 + 2, q[1] + 0.9, q[0] + PANW / 2 - 2, q[1] + 0.9, '#ffe39a', 0.6); };
    var pile = function (sd) {   // on the sand: what was lifted off this pan
      if (!d.told) return ''; var coins = sd < 0 ? r.c - d.cl : r.t - d.cr, boxes = sd < 0 ? r.a - d.la : r.b - d.ra, x = PX + sd * 33, s = '', i, other = sd < 0 ? r.t - d.cr : r.c - d.cl, ob = sd < 0 ? r.b - d.ra : r.a - d.la; if (!coins && !boxes || pretend != null || opened) return '';
      var same = coins === other && boxes === ob, x0 = x - 15; s += D.oval(x, 85.6, 15.5, 2.2, 'rgba(90,55,20,.16)'); if (boxes) { s += K.D.text(x0 + 2.4, 84, '−', 6, same ? '#2f7a45' : '#c9542f', 'middle', '#fff6e2'); for (i = 0; i < boxes; i++) s += '<g opacity=".85">' + chest(x0 + 9 + i * 8, 85.4, 7.4) + '</g>'; x0 += 5 + boxes * 8; }
      if (coins) { s += D.text(x0 + 4, 84.6, '−' + coins, 6, same ? '#2f7a45' : '#c9542f', 'middle', '#fff6e2'); var per = coins > 5 ? Math.ceil(coins / 2) : coins, c = Math.min(3.4, (x + 16 - x0 - 8.5) / per); for (i = 0; i < coins; i++) s += coin(x0 + 9.5 + (i % per) * c, 85.2 - c * 0.5 - Math.floor(i / per) * c * 0.92, c * 0.47); } return s;
    };
    var blade = function (x, y, turn) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(turn) + ')"><path d="M-1.300 0C-2 -7 -.6 -12.500 3.200 -16.500C3.400 -11 3 -5 1.300 0z" fill="#e8eef5" stroke="#8796a8" stroke-width=".4"/><path d="M-.2 -1C-.6 -7 .6 -11 2.400 -14" fill="none" stroke="#ffffff" stroke-width=".7"/><rect x="-3" y="-.6" width="6" height="1.700" rx=".8" fill="#e0a82e"/><rect x="-1" y="1" width="2" height="4.600" rx=".9" fill="#7a3b1e"/><circle cy="6" r="1.200" fill="#e0a82e"/></g>'; };
    var treasure = function () {   // the big chest in front: shut until the child knows, or thinks they know
      var k = lid, s = '', i, n = d.n, y = 95; s += D.oval(50, 121, 33, 2.2, 'rgba(90,55,20,.25)');
      s += '<g transform="translate(0 ' + f2((1 - k) * 8) + ')">' + D.path('M20 ' + f2(y + 0.5 - k * 0) + 'q1 ' + f2(-6 - k * 1) + ' 9 ' + f2(-6 - k * 1) + 'h42q8 0 9 ' + f2(6 + k * 1) + 'z', '#8a4f28', 'stroke="#4e2a12" stroke-width=".7"') + D.rect(46, y - 6.6, 8, 6.6, '#e0a82e') + '</g>';
      if (k > 0.05) { s += '<g opacity="' + f2(k) + '">' + D.rect(20, y, 60, 18, '#4e2a12', 1) + D.rect(21.4, y + 0.8, 57.2, 16, '#6e3d1c', 1); for (i = 0; i < MAX; i++) { var c = place(i); s += i < n ? coin(c[0], c[1], 2.25) : D.circ(c[0], c[1], 1.7, 'rgba(30,12,2,.38)'); } s += '</g>'; }
      var fy = k > 0.5 ? 112 : 103, fh = 121 - fy; fy = 103 + k * 9; fh = 121 - fy; s += D.rect(18.5, fy, 63, fh, '#a8622f', 1.4, 'stroke="#4e2a12" stroke-width=".7"') + D.rect(23, fy, 3, fh, '#e0a82e') + D.rect(74, fy, 3, fh, '#e0a82e') + D.line(19.5, fy + fh * 0.5, 80.5, fy + fh * 0.5, 'rgba(60,25,5,.35)', 0.4);
      var ty = 121 - 4.6 - (1 - k) * 4.4; s += D.rect(35, ty - 3.9, 30, 7.8, '#fff4d6', 1.6, 'stroke="#4e2a12" stroke-width=".5"') + (named && LETTER !== '?' ? tagSvg(41.4, ty, 5.4, LETTER) : P.chest(41.4, ty + 2.4, 0.38) + (LETTER === '?' ? tagSvg(41.4, ty + 0.7, 3, '?') : '')) + K.txt(49.6, f2(ty + 1.9), '=', 5.4, INK) + K.txt(58, f2(ty + 2.1), n || '?', 6, n ? '#b4531c' : '#a08a70'); return s;
    };
    var riders = function () {
      var s = '', tip = Math.abs(want()) > 1 || Math.abs(th) > 3; crew.slice().sort(function (a, b) { return a.e === 'crab' ? 1 : b.e === 'crab' ? -1 : 0; }).forEach(function (c) {
        var q = onBeam(c.x); if (rideOff) { var k = rideOff.k, sg = rideOff.sg, i = crew.indexOf(c), k2 = lim(k * 1.25 - i * 0.05, 0, 1); var tx = PX + sg * (33 + (i ? (i % 2 ? -11 : 11) : 0)); q = [q[0] + (tx - q[0]) * k2, q[1] + ((i ? 87 : 89) - q[1]) * k2 * k2 - Math.sin(k2 * PI) * 12]; s += c.e === 'crab' ? crab(q[0], q[1] + 2, 0.92, k2 >= 1 ? 'wet' : 'eek', k2 < 1 ? sg * k2 * 300 : 0) : '<g transform="rotate(' + f2(sg * k2 * 200) + ' ' + f2(q[0]) + ' ' + f2(q[1]) + ')">' + D.pic(c.e, q[0], q[1] - 2, 7) + '</g>'; return; }
        if (c.e === 'crab') s += crab(q[0], q[1], 0.92, X.won() && act ? 'yay' : now() < wetUntil ? 'wet' : tip ? 'eek' : 'tea', th); else s += '<g transform="rotate(' + f2(th) + ' ' + f2(q[0]) + ' ' + f2(q[1]) + ')">' + D.pic(c.e, q[0], q[1] - 3.1, 6.8) + '</g>';
      }); return s;
    };
    var paint = function () {
      var s = '', a = th, go = X.started(), L = end(-1), R = end(1), eq = Math.abs(want()) < 1;
      s += D.oval(50, 80.6, 13, 1.8, 'rgba(90,55,20,.25)') + D.path('M47.8 40h4.400l1 36h-6.400z', '#8a5a2b', 'stroke="#5a3514" stroke-width=".5"') + D.path('M40 80.6q1 -6 10 -6t10 6z', '#6b4226', 'stroke="#4a2a10" stroke-width=".5"');
      s += side(-1) + side(1) + D.line(L[0], L[1], R[0], R[1], '#5a3514', 2.6) + D.line(L[0], L[1] - 0.4, R[0], R[1] - 0.4, '#a8703a', 1.5) + D.circ(PX, PY, 2, '#e0a82e', 'stroke="#8f621a" stroke-width=".5"');
      if (go) { s += D.circ(50, 65.8, 5, '#7a4a20') + D.circ(50, 65, 5, eq ? opened ? '#8fd694' : '#fff4d6' : '#ff8a5c', 'stroke="#7a4a20" stroke-width=".5"') + K.txt(50, 67.3, eq ? '=' : '≠', 6.6, eq ? INK : '#ffffff'); s += pile(-1) + pile(1); if (rideOff) s += D.oval(50 + rideOff.sg * 33, 88, 17, 4.6, '#8fd8ea', 'stroke="#ffffff" stroke-width=".9"') + D.oval(50 + rideOff.sg * 33, 88.4, 13, 3, '#57b9d6'); }
      s += riders();
      if (go && alone() && d.la > 1 && !X.won() && pretend == null) { var sw = sword ? sword.at : held; if (sw) s += blade(sw[0], sw[1] - 1, lim((sw[0] - 50) * 1.1, -40, 40)); else s += '<g class="' + (d.cuts ? '' : 'k-bob') + '">' + blade(50, 84.5, 186) + '</g>' + D.oval(50, 90.4, 4, 0.9, 'rgba(90,55,20,.3)'); }
      if (go && d.told) s += treasure();
      if (held && !alone() && !X.won()) s += d.ra ? chest(held[0], held[1] + 3, 11) : coin(held[0], held[1] - 1, 2.6);
      if (chain && chain.n) { var h = chain, p0 = pan(h.side), n = h.n, i; for (i = n - 1; i >= 0; i--) { var t = i / Math.max(1, n), qx = h.at[0] + (p0[0] - h.at[0]) * t * 0.75, qy = h.at[1] + (p0[1] - 8 - h.at[1]) * t * 0.75 + Math.sin(t * PI) * 4; s += h.kind === 'b' ? chest(qx, qy + 5, 11) : coin(qx, qy, 2.6); } s += D.text(h.at[0], h.at[1] - 6.5, '−' + n, 7, INK, 'middle', '#ffffff'); }
      V.set(s);
    };

    // a part of the story, as it lies on the sand
    var partSvg = function (k) {
      var s = D.oval(0, 8.6, 12, 1.6, 'rgba(90,55,20,.22)'), i; if (k === 'px') { var w = r.a > 2 ? 8.6 : r.a > 1 ? 11.5 : 15; for (i = 0; i < r.a; i++) s += chest((i - (r.a - 1) / 2) * w * 1.02, 8.2, w); return s; }
      return s + heap(PART[k], -12.5, 25, 8.4, 5).s + wood(-5.5, 9.6, 11, 7, '#fff4d6') + K.txt(0, 15, PART[k], 5.4, INK);
    };
    // ---- the miss and the win are played by the beam
    var restore = null, show_ = function (ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, me = act = {}; var tick = function (t) { if (!st.el.isConnected || act !== me) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) win.requestAnimationFrame(tick); else { act = null; if (done) done(); } }; win.requestAnimationFrame(tick); wake(); };
    if (show === 'letter' && LETTER !== '?' && !r.story) X.sk.after(X.demo || fx.calm ? 60 : 1000, function () { if (named) return; named = true; paint(); var q = pan(-1); fx.boom(st, 'star', q[0] - 6, q[1] - 8, { n: 12 }); sound('ding'); });
    return {
      picked: function () { crew[1].e = my.cake = X.pick(); },
      draw: function () {
        if (X.started()) { var go = !X.won() && d.told; parts.forEach(function (sp) { var k = sp.value; if (d.told || d[k]) { sp.hide(); return; } sp.set({ html: '<svg viewBox="-14.500 -10 29 27" style="width:100%;height:100%;overflow:visible">' + partSvg(k) + '</svg>', w: 29, h: 27 }); sp.show(); });
          HOTS.forEach(function (h) { var q = h[1], sd = q[1], a, x, w, yes; if (q[0] === 'back') yes = go && (sd < 0 ? r.c - d.cl + r.a - d.la : r.t - d.cr + r.b - d.ra) > 0; else { a = area(sd); yes = go && (q[3] === 'b' ? (sd < 0 ? d.la : d.ra) > 0 : (sd < 0 ? d.cl : d.cr) > 0); w = q[3] === 'b' ? a.chest : a.w; x = q[3] === 'b' ? a.x + a.chest / 2 : a.coin + a.w / 2; if (yes && (h[0].x !== x || h[0].y !== 53)) h[0].moveTo(x, 53, { jump: true }); } if (yes) h[0].show(); else h[0].hide(); });
          if (go && alone() && d.la > 1) cut.show(); else cut.hide(); if (next) { var pl = place(d.n); next.moveTo(pl[0], pl[1], { jump: true }); } keys.forEach(function (sp) { if (go && openNow()) sp.show(); else sp.hide(); }); }
        wake(); if (!on) paint();
      },
      point: function () {
        if (!(X.teach > 0 || X.help) || pretend != null || chain) return null; if (!d.told) { if (judged || X.teach < 2 && !X.help) return null; var nx = parts.filter(function (sp) { return !d[sp.value]; })[0]; return nx ? [nx.homeX + 2, nx.homeY + 4] : null; } var w = d.la * r.x + d.cl - d.ra * r.x - d.cr, mid = function (sd, kind) { var a = area(sd); return kind === 'b' ? [a.x + a.chest / 2, 57] : [a.coin + a.w / 2, 57]; }, offA = r.a - d.la, offB = r.b - d.ra;
        if (w < 0) return offA > offB ? mid(1, 'b') : mid(1, 'c'); if (w > 0) return offB > offA ? mid(-1, 'b') : mid(-1, 'c'); if (d.ra) return mid(-1, 'b'); if (d.cl) return mid(-1, 'c'); if (d.la > 1 && d.cuts !== d.la - 1) return [51, 88]; return d.n ? null : [X0 + 2, 103];
      },
      miss: function () {
        var g = d.n, keep = [d.la, d.ra, d.cl, d.cr, d.cuts]; d.la = r.a; d.ra = r.b; d.cl = r.c; d.cr = r.t; d.cuts = 0; pretend = g; var L = r.a * g + r.c, R = r.b * g + r.t, sg = L > R ? -1 : 1, back = function () { if (keep) { d.la = keep[0]; d.ra = keep[1]; d.cl = keep[2]; d.cr = keep[3]; d.cuts = keep[4]; keep = null; } pretend = null; rideOff = null; };
        restore = back; X.say(X.solo ? 'With ' + g + ' in ' + (r.a + r.b > 1 ? 'each chest' : 'the chest') + '? Watch out below!' : 'With ' + g + ': ' + L + ' on the left, ' + R + ' on the right. ' + (L > R ? 'Too many!' : 'Too few!')); sound('chop'); if (fx.calm) settle(); wake();
        if (!fx.calm) X.sk.after(650, function () { if (pretend !== g || X.won()) return; fx.shake(st, 1.2); show_(1000, function (k) { rideOff = { k: k, sg: sg }; }, function () { fx.boom(st, 'splash', PX + sg * 33, 87, { n: 40, size: 1.3 }); sound('toot'); }); });
        X.sk.after(fx.calm ? 5200 : 5600, function () { if (X.won() || pretend !== g) return; back(); if (!fx.calm) wetUntil = now() + 2500; crew.forEach(function (c) { c.x = c.h; }); X.say(X.askFor()); X.draw(); st.changed(); });
      },
      win: function () {
        restore = null; d.la = r.a; d.ra = r.b; d.cl = r.c; d.cr = r.t; d.cuts = 0; pretend = null; rideOff = null; opened = true; named = named || show !== 'box'; var f = FOUND[X.index % FOUND.length], last = X.index === X.total - 1; X.say(s1(r.x, 'coin') + (r.a + r.b > 1 ? ' in every chest! And ' : '! And ') + f[1] + '.'); wake();
        var q = pan(-1); [0, 1, 2].slice(0, r.a).forEach(function (i) { X.sk.after(140 * i + 20, function () { fx.boom(st, 'coin', area(-1).x + cw() * (i + 0.5), q[1] - 9, { n: 10, size: 0.8 }); }); }); fx.boom(st, 'star', q[0], q[1] - 12, { n: 16 }); show_(2600, function () { });
        var to = onBeam(-14); X.sk.after(420, function () { fx.fly(st, f[0], [q[0] - 6, q[1] - 8], [to[0], to[1] - 3], { size: 8.5, high: 14, ms: 800, then: function () { sound('pop'); crew.push({ e: f[0], h: -14, x: -14 }); if (crew.length > 3) crew[crew.length - 1].h = crew[crew.length - 1].x = [-14, 19.5, -20.5, 26, -26][Math.min(4, X.index)]; wake(); } }); }); if (last) fx.finale(X, ['#ffd23f', '#ff8a5c', '#ffffff']);
      }
    };
  };
})();
