/* Sidekick game shell: penguinslide. Penguin Slide. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Penguins in scarves slide onto the ice (that is +) and splash off it (that is −). Six ways to play, one for each skill:
     { on: 6, off: 2, trap: 6 }                    act it out, then throw one fish to each penguin on the ice. `more` instead of `off` to add. trap: fish thrown
     { draw: 4, off: 1 }  { draw: 2, more: 3 }     draw the story in the snow: one doodle each, and cross out the ones that left
     { sum: [3, '+', 2] }  { sum: [4, '−', 1], make: true, bricks: [1, 3] }   push ice floes together or break a piece off; make: the picture is there, build the sign
     { story: [9, 'away', 4] }  (or 'come')        hang three pictures in order: first, then, now
     { film: ['+', 5, null, 12] }                  first, change, now; null is under the snow cloud. Slide on or hop off until the story fits
     { film: ['+', 5, null, 12], wall: true }      build the number sentence from ice bricks, with a cloud for what we do not know
   Round keys: one of the sets above; teach, ask, why, win, say, hint or hints, tag.
     minus: 1, start: 1, end: 1   change nothing in the round. They tell the lesson which rounds are the same sort (minus stories, start or end unknown).
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky ('day' 'snow' 'sunset' 'lilac' 'grey' 'night'), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 'day';
  var SKIES = { day: ['#4db8ea', '#a6e2f8', '#ffe6cd', '#3fb0d8', '#8fa9d8'], snow: ['#5fb6e6', '#c4ebfb', '#fdf1fb', '', '#a5bfe6'], sunset: ['#f0786a', '#ffb37a', '#ffe7ae', '#3c8fc0', '#a87ba8'], lilac: ['#7f7ad8', '#bcaef0', '#ffd3e2', '', '#9a94dc'], grey: ['#5d9ad2', '#a9cdec', '#e6f2fb', '#3f8fc4', '#8aa6cc'], night: ['#0f1642', '#22407f', '#3c8d97', '', '#34508c'] };

  // Grandma penguin: round glasses, a flower and a purple shawl
  var granny = function (m) { var g = 'fill="rgba(255,255,255,.25)" stroke="#e8b13a" stroke-width=".42"'; return '<g transform="translate(50 97) scale(6.5)">' + pen(0, 0, 1, { c: '#a259d9', m: m === 'yay' ? 'joy' : m === 'oh' ? 'wow' : 'happy', pose: m === 'yay' ? 'wave' : 'stand' }) + '<circle cx="-1.75" cy="-9.8" r="1.75" ' + g + '/><circle cx="1.75" cy="-9.8" r="1.75" ' + g + '/><path d="M-3.5 -10l-1 -.5M3.5 -10l1 -.5" stroke="#e8b13a" stroke-width=".4"/>' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-1" rx=".62" ry=".95" fill="#ff8fb8" transform="translate(2.8 -13.2) rotate(' + a + ')"/>'; }).join('') + '<circle cx="2.8" cy="-13.2" r=".6" fill="#ffd23f"/></g>'; };
  K.look('penguinslide', { world: 'sky|none|0||bell|2', host: '🐧', fx: 'splash', face: granny, art: function (p) {
    var c = SKIES[SKY], T = p.T, y = p.top + 50, g = P.grad(c.slice(0, 3)), i, night = SKY === 'night', s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', snow = P.grad(night ? ['#6f9fd0', '#3f6cab'] : ['#ffffff', '#cfe8f8']);
    if (night) { for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * 66, 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"'); [['#5ef2c0', 30], ['#8fd8ff', 40], ['#c59bff', 22]].forEach(function (a, k) { var b = P.grad([a[0], '#22407f']); s += b.def + D.path('M-4 ' + (a[1] + 14) + 'Q20 ' + (a[1] - 8) + ' 46 ' + (a[1] + 8) + 'T104 ' + (a[1] - 4) + 'V' + (a[1] + 18) + 'Q70 ' + (a[1] + 14) + ' 46 ' + (a[1] + 30) + 'T-4 ' + (a[1] + 34) + 'Z', b.url, 'opacity=".3"'); }); }
    s += night ? P.moon(16, p.top - 5, 4.6) : P.sun(16, p.top - 5, 5) + P.face(16, p.top - 5.6, 0.6, 'happy', '#8a4b12');
    s += P.mountain(12, y + 2, 46, 27, c[4]) + P.mountain(88, y + 2, 52, 31, P.light(c[4], 0.12)) + P.mountain(52, y + 2, 44, 18, P.light(c[4], 0.25));
    if (c[3]) { s += P.water(0, y, 100, T - y, c[3]); [[14, y + 5, 0.9], [86, y + 4, 1.1], [56, y + 3, 0.6]].forEach(function (b) { s += P.at(b[0], b[1], b[2], '<path d="M-7 0l2 -5 3 1 2 -4 4 3 3 5z" fill="#f4fbff"/><path d="M-1 0l3 -8 4 3 3 5z" fill="#bfe2f5"/>'); }); for (i = 0; i < 16; i++) { var wx = p.rnd() * 92, wy = y + 12 + p.rnd() * (T - y - 14); s += D.path('M' + wx + ' ' + wy + 'q2 -1.2 4 0t4 0', 'none', 'stroke="#ffffff" stroke-width=".45" opacity=".45"'); } }
    else { s += snow.def + D.path('M0 ' + (y + 2) + 'Q24 ' + (y - 6) + ' 52 ' + y + 'T100 ' + (y - 2) + 'V' + T + 'H0Z', snow.url) + P.pine(6, y + 3, 0.62, '#4f9a94') + P.pine(13, y + 1.6, 0.46, '#67ab9f') + igloo(87, y + 4, 0.9, night); for (i = 0; i < 22; i++) s += D.circ(p.rnd() * 100, y + 8 + p.rnd() * (T - y - 8), 0.3 + p.rnd() * 0.5, '#ffffff', 'opacity=".8"'); }
    return s;
  } });
  function igloo(x, y, s, lit) { return P.at(x, y, s, '<ellipse cx="0" cy=".4" rx="11" ry="1.6" fill="rgba(40,80,130,.25)"/><path d="M-9.5 0a9.5 9 0 0 1 19 0z" fill="#f4fbff" stroke="#b8d9ee" stroke-width=".5"/><path d="M-9 -3h18M-7.6 -6h15.2M-4 0v-3M4 0v-3M-6 -3v-3M0 -3v-3M6 -3v-3M-3 -6v-2.6M3 -6v-2.6" stroke="#b8d9ee" stroke-width=".5" fill="none"/><path d="M-3.4 0v-2.4a3.4 3.4 0 0 1 6.8 0v2.4z" fill="' + (lit ? '#ffd873' : '#5b7fb0') + '"/>'); }

  // ---- a penguin, 10 wide and 14 tall, standing on (x, y). pose: stand, wave, swim (head out of the water), slide (on its tummy)
  function pen(x, y, s, o) {
    o = o || {}; var c = o.c || '#3f8fe0', m = o.m || 'happy', eye = m === 'sleep' ? '<path d="M-2.5 -9.8q.9 .9 1.8 0M.7 -9.8q.9 .9 1.8 0" stroke="#1c2340" stroke-width=".5" fill="none" stroke-linecap="round"/>' : m === 'joy' ? '<path d="M-2.5 -9.5q.9 -1.4 1.8 0M.7 -9.5q.9 -1.4 1.8 0" stroke="#1c2340" stroke-width=".6" fill="none" stroke-linecap="round"/>' : '<circle cx="-1.6" cy="-9.9" r=".78" fill="#1c2340"/><circle cx="1.6" cy="-9.9" r=".78" fill="#1c2340"/><circle cx="-1.3" cy="-10.2" r=".28" fill="#fff"/><circle cx="1.9" cy="-10.2" r=".28" fill="#fff"/>';
    var beak = m === 'wow' || m === 'joy' ? '<path d="M-1.2 -8.9h2.4l-1.2 -.9z" fill="#ffb02e"/><path d="M-1.1 -8.6q1.1 2.4 2.2 0z" fill="#e5702a"/>' : '<path d="M-1.3 -8.9q1.3 -1 2.6 0l-1.3 1.5z" fill="#ffa726"/>', brow = m === 'sad' ? '<path d="M-2.9 -11q.8 -.9 1.7 -1M2.9 -11q-.8 -.9 -1.7 -1" stroke="#1c2340" stroke-width=".4" fill="none" stroke-linecap="round"/>' : '';
    var head = '<path d="M-1.6 -9.4q-3 -3.4 -.2 -3.2 1.8 .2 1.8 1.6 0 -1.4 1.8 -1.6 2.8 -.2 -.2 3.2z" fill="#ffffff"/><circle cx="-1.7" cy="-9.6" r="2" fill="#ffffff"/><circle cx="1.7" cy="-9.6" r="2" fill="#ffffff"/><ellipse cx="0" cy="-8.2" rx="2.6" ry="1.5" fill="#ffffff"/>' + eye + beak + brow + '<circle cx="-3.1" cy="-8.4" r=".65" fill="#ff8fa8" opacity=".8"/><circle cx="3.1" cy="-8.4" r=".65" fill="#ff8fa8" opacity=".8"/>', hat = o.hat ? D.pic(o.hat, 0, -14.6, 5.6) : '';
    var scarf = '<path d="M-4.3 -7.1q4.3 1.8 8.6 0l.2 1.7q-4.5 1.9 -9 0z" fill="' + c + '"/><path d="M2 -5.9l2.4 -.4 .7 3.6 -2.2 .4z" fill="' + P.dark(c, 0.16) + '"/>', body = '<path d="M-4.6 -1.2Q-5.7 -13.2 0 -13.5 5.7 -13.2 4.6 -1.2 2.6 .3 0 .3T-4.6 -1.2Z" fill="#33426f"/><path d="M-4.2 -5Q-4.4 -12.4 -.6 -13 -3 -11 -3 -5z" fill="#54679c" opacity=".8"/>';
    if (o.pose === 'swim') return P.at(x, y, s, '<clipPath id="pk' + (cid += 1) + '"><rect x="-8" y="-22" width="16" height="17.4"/></clipPath><g clip-path="url(#pk' + cid + ')">' + body + head + scarf + hat + '</g><ellipse cx="0" cy="-4.8" rx="6.2" ry="1.3" fill="#ffffff" opacity=".75"/><ellipse cx="0" cy="-4.2" rx="4.4" ry=".7" fill="#7cc9ea"/>', o.more);
    if (o.pose === 'slide') return P.at(x, y, s, '<g transform="rotate(68 0 -5)">' + body + '<ellipse cx="1.6" cy="-4" rx="2.8" ry="3.8" fill="#ffffff"/>' + head + scarf + hat + '</g>', o.more);
    var up = o.pose === 'wave';
    return P.at(x, y, s, '<ellipse cx="0" cy=".3" rx="5" ry="1" fill="rgba(30,70,120,.22)"/><path d="M-3.9 .2q1.6 -1.6 3.2 0zM.7 .2q1.6 -1.6 3.2 0z" fill="#ff9f2e" stroke="#ff9f2e" stroke-width=".7" stroke-linejoin="round"/>' + body + '<ellipse cx="0" cy="-3.7" rx="3.3" ry="3.7" fill="#ffffff"/><path d="' + (up ? 'M-4.4 -6.6q-3.2 -2.6 -3 -5 1.8 .6 3.6 3.2z' : 'M-4.4 -7q-2.6 2.6 -1.9 5.4 1.6 -.6 2.5 -3z') + '" fill="#2a3760"/><path d="' + (up ? 'M4.4 -6.6q3.2 -2.6 3 -5 -1.8 .6 -3.6 3.2z' : 'M4.4 -7q2.6 2.6 1.9 5.4 -1.6 -.6 -2.5 -3z') + '" fill="#2a3760"/>' + head + scarf + hat + (o.ring ? '<ellipse cx="0" cy="-3" rx="5.6" ry="2.1" fill="none" stroke="#ffffff" stroke-width="2"/><ellipse cx="0" cy="-3" rx="5.6" ry="2.1" fill="none" stroke="#ff4d6a" stroke-width="2" stroke-dasharray="3.2 3.2"/>' : '') + (o.fish ? D.pic('🐟', 0, -3.6, 6) : ''), o.more);
  }
  var cid = 0, BLUE = '#3f8fe0', RED = '#ff7a4d';
  var ice = function (cx, y, w, h, t) { var g = P.grad(['#ffffff', '#d9f1fd']); t = t || 3; return g.def + D.oval(cx, y + h / 2 + t + 0.6, w * 0.53, 2.2, '#ffffff', 'opacity=".45"') + D.rect(cx - w / 2, y - h / 2 + t, w, h, '#7fc3e6', h * 0.42) + D.rect(cx - w / 2, y - h / 2 + t * 0.4, w, h, '#a9dcf3', h * 0.42) + D.rect(cx - w / 2, y - h / 2, w, h, g.url, h * 0.42); };
  // a brick of ice with a sign on it, for number sentences. '?' is the snow cloud
  var brick = function (t, w, h, c) { var g = P.grad(c === 'op' ? ['#ffcf8a', '#ff9d4d'] : ['#f3fcff', '#b9e3f7']), e = c === 'op' ? '#d86f22' : '#6fb4da'; return '<svg viewBox="0 0 ' + w + ' ' + h + '">' + g.def + D.rect(0.4, 1.4, w - 0.8, h - 1.8, e, 2.6) + D.rect(0.4, 0.4, w - 0.8, h - 2, g.url, 2.6) + D.rect(2, 1.6, w - 4, 1.1, '#ffffff', 0.5, 'opacity=".75"') + (t === '?' ? P.cloud(w / 2, h / 2 + 0.8, 0.8, '#8fb9d8') + K.txt(w / 2, h / 2 + 2.6, '?', 6.4, '#ffffff') : K.txt(w / 2, h / 2 + h * 0.2, t, h * 0.62, c === 'op' ? '#6b2d05' : '#1f4f86')) + '</svg>'; };
  var arrow = function (x, y, dir, c, s) { return P.at(x, y, s || 1, '<path d="M-5 -1.4h5.4v-2.6l5 4 -5 4v-2.6h-5.4z" fill="' + c + '" stroke="#ffffff" stroke-width=".8" stroke-linejoin="round" transform="scale(' + dir + ' 1)"/>'); };
  // a small picture of the story: penguins on the ice, coming or going. 28 wide, 23 tall
  var mini = function (kind, n) {
    var i, s = D.rect(0, 0, 28, 23, kind === 'ice' ? '#bfe9fb' : '#6cc3e8', 1.6), rows = Math.ceil(n / 5), k = n > 10 ? 0.46 : n > 5 ? 0.54 : 0.62;
    if (kind === 'ice') { s += D.rect(0, 15, 28, 8, '#5cb8e2', 1.6) + D.path('M1.6 20.6Q1 11 5 9.4T23 9.4Q27 11 26.4 20.6z', '#ffffff') + D.path('M1.6 20.6h24.8l-1.6 1.6h-21.6z', '#a9dcf3'); for (i = 0; i < n; i++) { var row = Math.floor(i / 5), c = Math.min(5, n - row * 5); s += pen(14 + ((i % 5) - (c - 1) / 2) * 4.5, 20.2 - (rows - 1 - row) * 5, k, { c: BLUE }); } }
    else { s += D.path(kind === 'away' ? 'M0 3q5 2 4 9t-4 8z' : 'M0 3q5 2 4 9t-4 8z', '#ffffff'); for (i = 0; i < n; i++) { var r2 = Math.floor(i / 3), m = Math.min(3, n - r2 * 3); s += pen(12.6 + (i % 3) * 5.8 - (m < 3 && n > 3 ? 0 : 0), 13.4 + r2 * (n > 6 ? 5.4 : 7), 0.56, { c: RED, pose: 'swim' }); } s += arrow(16, 4.4, kind === 'away' ? 1 : -1, kind === 'away' ? '#ff7a4d' : '#3aa65a', 0.72); }
    return s;
  };

  S.shell.add('penguinslide', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'day';
    var some = function (n, a, b) { return n + (n === 1 ? a : b); };
    return K.build('penguinslide', spec, {
      picks: ['🎩', '🧢', '👑', '🎀', '🌸', '🎓'], pickKey: 'hats', pickLabel: 'The first penguin wears this hat', lines: ['Pick a hat for the penguin!', 'Tap to wake it up!'], intro: 'Pick a hat. Then wake the sleepy penguin!', ear: true,
      host: '🐧', hostLabel: 'Grandma penguin', emoji: '🐧', done: 'What a splashy day!', last: 'Last one. You can do it!', askSize: 4.4, cheerAt: [50, 32],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, bad = function (t) { fail('penguinslide', name + ' ' + t); }, r = {};
        if (o.on != null || o.draw != null) { r.kind = o.on != null ? 'act' : 'draw'; r.a = o.on != null ? o.on : o.draw; r.add = o.more != null; r.b = r.add ? o.more : o.off; r.n = r.add ? r.a + r.b : r.a - r.b; if (!int(r.a, 1, 10) || !int(r.b, 0, 9) || !int(r.n, 0, 10)) bad('needs numbers up to 10, with `more` or `off`'); r.trap = o.trap != null ? o.trap : r.kind === 'act' ? r.a : r.add ? r.b : r.a + r.b; if (r.trap === r.n || !int(r.trap, 0, 10)) bad('needs a different `trap`'); }
        else if (o.sum) { r.kind = o.make ? 'sign' : 'floe'; r.a = o.sum[0]; r.add = o.sum[1] === '+'; r.b = o.sum[2]; r.n = r.add ? r.a + r.b : r.a - r.b; r.bricks = o.bricks || [r.b, r.b + 1]; if (!int(r.a, 1, 6) || !int(r.b, 1, 3) || !int(r.n, 1, 8) || r.a <= r.b && !o.make) bad('needs `sum` like [3, "+", 2], first number bigger than the second'); }
        else if (o.story) { r.kind = 'story'; r.a = o.story[0]; r.add = o.story[1] === 'come'; r.b = o.story[2]; r.n = r.add ? r.a + r.b : r.a - r.b; r.off = r.add ? r.a - r.b : r.a + r.b; if (!int(r.a, 1, 10) || !int(r.b, 1, 9) || !int(r.n, 1, 10) || r.off < 0) bad('needs `story` like [9, "away", 4]'); }
        else if (o.film) { var f = o.film; r.kind = o.wall ? 'wall' : 'film'; r.add = f[0] === '+'; r.f = f.slice(1); r.u = r.f.indexOf(null); r.full = r.f.slice(); r.full[r.u] = r.u === 0 ? (r.add ? f[3] - f[2] : f[3] + f[2]) : r.u === 1 ? Math.abs(f[3] - f[1]) : (r.add ? f[1] + f[2] : f[1] - f[2]); if (r.u < 0 || r.full.some(function (v) { return !int(v, 1, 20); }) || (r.add ? r.full[0] + r.full[1] : r.full[0] - r.full[1]) !== r.full[2]) bad('needs `film` like ["+", 5, null, 12]');
          r.from = r.u === 0 ? r.f[2] : r.f[0]; r.n = r.u === 0 ? r.full[0] : r.full[2]; r.ans = r.full[r.u]; r.trap = o.trap != null ? o.trap : r.u === 1 ? (r.add ? r.f[0] + r.f[2] : r.f[0] - r.f[2]) : (r.add ? r.f[2] + r.f[1] : r.f[2] - r.f[1]); if (r.kind === 'film' && (!int(r.trap, 0, 20) || r.trap === r.n || r.u === 2)) bad('needs a `trap` from 0 to 20 that is not the answer'); }
        else bad('needs one of on, draw, sum, story, film');
        return r;
      },
      data: function (G) { var r = G.r; return { n: r.kind === 'film' ? r.from : r.kind === 'act' ? r.a : 0, out: 0, fish: 0, c: [], j: 0, cut: 0, s: ['', '', '', ''] }; },
      how: function (G) { var r = G.r; return { act: [r.add ? 'Swipe the slide. ' + r.b + ' more want to come.' : 'Swipe ' + r.b + (r.b === 1 ? ' penguin' : ' penguins') + ' with a ring into the water.', { at: r.b, say: 'Now one fish for each penguin on the ice.' }], draw: ['Tap the snow. Draw one for each penguin.', { at: r.a, say: r.add ? 'Then draw the ones that come.' : 'They swam away. Tap a drawing to cross it out.' }], floe: r.add ? ['Plus! Push the ice with ' + r.b + ' to the big ice.'] : ['Minus! Tap the ice to break off ' + r.b + '.'], sign: ['Look what happens on the water.', 'Then drag two bricks onto the sign.'], story: ['First you see the story.', 'Then hang three pictures: first, then, now.'], film: r.kind === 'film' ? ['The cloud hides one number.', r.u ? (r.add ? 'Slide penguins on' : 'Let penguins hop off') + ' until there are ' + r.n + '.' : 'Go back in time. ' + (r.add ? 'The new ones leave again.' : 'The swimmers come back.')] : 0, wall: ['Drag the bricks into the wall, in order.', 'The cloud goes where nobody knows.'] }[r.kind]; },
      say: function (G) { var r = G.r; return { act: r.add ? 'Swipe the slide. Then throw one fish to each penguin!' : 'Swipe penguins off the ice. Then throw one fish each!', draw: 'Draw in the snow. Tap a drawing to cross it out!', floe: 'Push ice together, or break a piece off!', sign: 'Look at the ice. Build the sign!', story: 'Tell the story again. Hang three pictures!', film: r.u ? 'Make the end of the story come true!' : 'Go back in time! How did it start?', wall: 'Build the story with ice bricks. The cloud hides a number!' }[r.kind]; },
      ask: function (G) {
        var r = G.r, f = r.f, sit = function (n) { return some(n, ' penguin sat', ' penguins sat'); };
        if (r.kind === 'act') return some(r.a, ' sits', ' sit') + ' here. ' + (r.add ? some(r.b, ' more slides', ' more slide') + ' on! Feed them all.' : some(r.b, ' jumps', ' jump') + ' in! Feed who is on the ice.');
        if (r.kind === 'draw') return 'Draw ' + r.a + '. ' + (r.add ? r.b + ' more come. Draw them too!' : some(r.b, ' swims', ' swim') + ' away. Cross ' + (r.b === 1 ? 'it' : 'them') + ' out!');
        if (r.kind === 'floe') return 'The sign says ' + r.a + (r.add ? ' + ' : ' − ') + r.b + '. Make it happen!'; if (r.kind === 'sign') return r.a + ' at first. What happened? Build the sign!';
        if (r.kind === 'story') return sit(r.a) + ' on the ice. ' + (r.add ? some(r.b, ' more came.', ' more came.') : r.b + ' swam away.');
        return (r.u === 0 ? 'Some' : f[0]) + ' sat here. ' + (r.u === 1 ? (r.add ? 'Some came. ' : 'Some swam off. ') : f[1] + (r.add ? ' came. ' : ' swam off. ')) + (r.u === 2 ? 'How many now?' : 'Now there are ' + f[2] + '.');
      },
      action: function (G) { return { act: 'Lunch time!', draw: 'Show it!', floe: 'Ring the bell!', sign: 'Ring the bell!', story: 'Tell it!', film: 'Play the story!', wall: 'Play the story!' }[G.r.kind]; },
      win: function (G) {
        var r = G.r, q = r.a + (r.add ? ' + ' : ' − ') + r.b + ' = ' + r.n;
        if (r.kind === 'film' || r.kind === 'wall') return (r.u === 1 ? some(r.ans, ' penguin', ' penguins') + (r.add ? ' came. ' : ' swam off. ') : r.u === 0 ? 'It started with ' + r.ans + '. ' : '') + r.full[0] + (r.add ? ' + ' : ' − ') + r.full[1] + ' = ' + r.full[2] + '.';
        return r.kind === 'story' ? 'First ' + r.a + ', then ' + r.b + (r.add ? ' came' : ' left') + ', now ' + r.n + '.' : r.kind === 'floe' || r.kind === 'sign' ? (r.add ? 'Plus means join. ' : 'Minus means take away. ') + q + '.' : (r.add ? r.a + ' and ' + r.b + ' more make ' + r.n + '.' : r.a + ' take away ' + r.b + ' leaves ' + r.n + '.');
      },
      // "Watch one first!": what to do, and what the parts are
      how: function (G) {
        var r = G.r, f = r.f;
        if (r.kind === 'act') return r.add ? ['Swipe the slide. One more penguin comes down.', { at: r.b, say: 'Now one fish for each penguin on the ice.' }] : ['Swipe a penguin to the board. Splash!', { at: r.b, say: r.n ? 'Now one fish for each one still on the ice.' : 'Nobody is left. So no fish today!' }];
        if (r.kind === 'draw') return ['Tap the snow. That draws one penguin.', { at: r.a, say: r.add ? 'More came. Draw them too.' : 'Now cross out who swam away.' }];
        if (r.kind === 'floe') return [r.add ? 'Plus: some come to join. Push their ice to the big ice.' : 'Minus: some go away. Tap a crack and it breaks!'];
        if (r.kind === 'sign') return ['Look at the ice. Do they come or go?', { at: 1, say: 'Now hang up how many.' }];
        if (r.kind === 'story') return ['Find the picture of how it started.', { at: 1, say: 'What happened then? Look at the arrow.' }, { at: 2, say: 'And who is on the ice now?' }];
        if (r.kind === 'film') return r.u === 1 ? ['The film starts with ' + f[0] + '. It ends with ' + f[2] + '.', { at: 1, say: (r.add ? 'Slide penguins on' : 'Let penguins hop off') + ' until there are ' + f[2] + '.' }] : ['This is the end of the film: ' + f[2] + ' penguins.', { at: 1, say: r.add ? 'Play it backwards: ' + f[1] + ' go off again.' : 'Play it backwards: ' + f[1] + ' come back on.' }];
        return [r.u === 0 ? 'Nobody saw the start. The cloud goes first.' : 'How did it start? That number goes first.', { at: 1, say: 'Did they come or go? Plus or minus.' }, { at: 2, say: r.u === 1 ? 'Nobody saw how many. The cloud goes here!' : r.u === 2 ? 'Then how many. The cloud is for the end.' : 'Then the two numbers we know.' }];
      },
      lesson: function (G) {
        var r = G.r, f = r.full, up = function (a, n) { var o = [], i; for (i = 1; i <= Math.min(n, 4); i++) o.push(a + i); return o.join(', '); };
        if (r.kind === 'act') return r.add ? ['Start with ' + r.a + '.', r.b + ' more slide on. Count on: ' + up(r.a, r.b) + '.', { at: r.b, say: 'Now ' + r.n + ' are on the ice. ' + some(r.n, ' fish!', ' fish!') }] : ['Start with ' + r.a + '. Then ' + r.b + ' jump in.', { at: r.b, say: r.n ? 'They are gone now. Count only the ice: ' + r.n + '. So ' + r.n + ' fish!' : 'Nobody is left. Zero penguins need zero fish.' }];
        if (r.kind === 'draw') return r.add ? ['Draw the ' + r.a + ' that sat there.', { at: r.a, say: r.b + ' more come. Draw them too: ' + up(r.a, r.b) + '.' }] : ['Draw one for each penguin: ' + r.a + '.', { at: r.a, say: r.b + ' swam away. Cross out ' + r.b + '.' }, 'Count the ones with no cross: ' + r.n + '.'];
        if (r.kind === 'floe') return r.add ? ['Plus means more come and join.', 'Look for the ice with ' + r.b + '. Push it to the ' + r.a + '.', 'Count them all: ' + r.n + '!'] : ['Minus means some go away.', 'Break off ' + r.b + '. They float away.', r.a + ' take away ' + r.b + ' leaves ' + r.n + '.'];
        if (r.kind === 'sign') return r.add ? ['First there were ' + r.a + '.', r.b + ' come to join. Joining is plus.', 'So the sign says ' + r.a + ' plus ' + r.b + '.'] : ['First there were ' + r.a + '.', r.b + ' float away. Going away is minus.', 'So the sign says ' + r.a + ' minus ' + r.b + '.'];
        if (r.kind === 'story') return ['First: ' + r.a + ' sat on the ice.', r.add ? 'Then ' + r.b + ' came. So now there are more.' : 'Then ' + r.b + ' swam away. So now there are fewer.', r.a + (r.add ? ' and ' + r.b + ' make ' : ' take away ' + r.b + ' is ') + r.n + '.'];
        if (r.kind === 'film') return r.u === 1 ? ['It starts with ' + f[0] + '. It ends with ' + f[2] + '.', (r.add ? 'Slide on' : 'Hop off') + ' until you see ' + f[2] + '.', f[1] + (r.add ? ' came. ' + f[0] + ' and ' + f[1] + ' make ' + f[2] + '.' : ' swam off. ' + f[0] + ' take away ' + f[1] + ' is ' + f[2] + '.')] : r.add ? ['Now there are ' + f[2] + '. But ' + f[1] + ' came late.', 'Go back in time: those ' + f[1] + ' leave again.', 'That is ' + f[0] + '. The story starts with ' + f[0] + '!'] : ['Now there are ' + f[2] + '. But ' + f[1] + ' swam off before.', 'Go back in time: those ' + f[1] + ' come back.', 'That is ' + f[0] + '. The story starts with ' + f[0] + '!'];
        var c = 'Nobody knows, so here goes the cloud.'; return [r.u === 0 ? 'How many first? ' + c : 'First there were ' + f[0] + '.', (r.u === 1 ? 'Some ' + (r.add ? 'came: plus. ' : 'left: minus. ') + 'How many? The cloud!' : f[1] + (r.add ? ' came. That is plus.' : ' left. That is minus.')), r.u === 2 ? 'How many now? ' + c : 'Now there are ' + f[2] + '. That goes at the end.'];
      },
      why: function (G) { var r = G.r; return { act: r.add ? 'More came! Feed the new ones too.' : 'The swimmers left. Count only who is on the ice.', draw: r.add ? 'Draw the first ' + r.a + ' too!' : 'Do not draw more. Cross out the ones that swam away.', floe: r.add ? 'Plus means more come and join.' : 'Minus means some go away.', sign: r.add ? 'They came to join. That is plus.' : 'They went away. That is minus.', story: r.add ? 'More came, so now there are more.' : 'They swam away, so now there are fewer.', film: r.u ? 'Stop when there are ' + (r.f ? r.f[2] : '') + '. That is how it ends.' : r.add ? 'Going back in time, the new ones leave.' : 'Going back in time, the swimmers come back.', wall: 'Tell it in order: first, what happened, and now.' }[r.kind]; },
      steps: function (G, slip) {
        var r = G.r, out = [], t = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); }, to = function (id, z) { out.push({ drag: id, to: z }); };
        if (r.kind === 'act') { t(r.add ? 'on' : 'off', r.b); t('fish', slip ? r.trap : r.n); }
        if (r.kind === 'draw') { t('draw', slip ? r.trap : r.add ? r.n : r.a); if (!r.add && !slip) t('cross', r.b); }
        if (r.kind === 'floe') { if (r.add !== !!slip) to('j' + r.b, 'ice'); else t('c' + r.b, 1); }
        if (r.kind === 'sign') { to(r.add !== !!slip ? 'plus' : 'minus', 'op'); to('b' + r.bricks.indexOf(r.b), 'num'); }
        if (r.kind === 'story') { to('k0', 'p0'); to(slip ? 'k2' : 'k1', 'p1'); to(slip ? 'k4' : 'k3', 'p2'); }
        if (r.kind === 'film') { var v = (slip ? r.trap : r.n) - r.from; t(v > 0 ? 'on' : 'off', Math.abs(v)); }
        if (r.kind === 'wall') { var L = slip ? r.slip || wallSlip(r) : wallRight(r); L.forEach(function (x, i) { to(x === '+' ? 'plus' : x === '−' ? 'minus' : x === '?' ? 'q' : 'n' + r.f.filter(function (y) { return y !== null; }).indexOf(x), 's' + i); }); }
        return out;
      },
      check: function (r, d) { return r.kind === 'act' ? d.n === r.n && d.fish === r.n : r.kind === 'draw' ? count(d.c, 1) === r.n && count(d.c, 2) === (r.add ? 0 : r.b) : r.kind === 'floe' ? d.j === (r.add ? r.b : 0) && d.cut === (r.add ? 0 : r.b) : r.kind === 'sign' ? d.s[0] === (r.add ? '+' : '−') && d.s[1] === r.b : r.kind === 'story' ? d.s.slice(0, 3).join() === '0,1,3' : r.kind === 'film' ? d.n === r.n : fits(r, d.s); },
      trap: function (r, d) { return r.kind === 'act' ? d.n === r.n && d.fish === r.trap : r.kind === 'draw' ? count(d.c, 1) === r.trap && !count(d.c, 2) : r.kind === 'floe' ? d.j === (r.add ? 0 : r.b) && d.cut === (r.add ? r.b : 0) : r.kind === 'sign' ? d.s[0] === (r.add ? '−' : '+') && d.s[1] === r.b : r.kind === 'story' ? d.s.slice(0, 3).join() === '0,2,4' : r.kind === 'film' ? d.n === r.trap : d.s.join() === wallSlip(r).join(); },
      scene: function (X) { return SCENES[X.r.kind](X); }
    });
  });
  function count(c, v) { return c.filter(function (x) { return x === v; }).length; }
  // the number sentence that tells the story, the one the slip makes (both known numbers first), and whether a built one is true
  function wallRight(r) { var a = r.f.map(function (v) { return v === null ? '?' : v; }); return [a[0], r.add ? '+' : '−', a[1], a[2]]; }
  function wallSlip(r) { var k = r.f.filter(function (v) { return v !== null; }); return r.u === 2 ? [k[0], r.add ? '−' : '+', k[1], '?'] : [k[0], r.u ? '+' : r.add ? '+' : '−', k[1], '?']; }
  function worth(s) { if (s.some(function (v) { return v === ''; })) return null; var p = s[1] === '+', i = s.indexOf('?'); return i === 3 ? (p ? s[0] + s[2] : s[0] - s[2]) : i === 0 ? (p ? s[3] - s[2] : s[3] + s[2]) : i === 2 ? (p ? s[3] - s[0] : s[0] - s[3]) : null; }
  function fits(r, s) { return worth(s) === r.ans; }

  // what all six games share: the hat, the sleepy penguin, and the party on the far shore that grows with every round
  function common(X) {
    var st = X.stage, face = function (m, hat) { return '<svg viewBox="-9 -19 18 20.5">' + pen(0, 0, 1, { m: m, hat: hat, pose: m === 'joy' ? 'wave' : 'stand' }) + '</svg>'; };
    X.play({ html: face('sleep', X.pick()), w: 38, h: 43, x: 50, y: 60, label: 'The sleepy penguin', hand: [60, 72], onTap: function (n, sp) { if (n < 3) sp.set({ html: face(n === 1 ? 'happy' : 'joy', X.pick()), w: 38, h: 43 }); fx.boom(st, n < 3 ? 'dust' : 'star', 50, 78, { n: 6 + n * 5, colors: n < 3 ? ['#ffffff', '#d9f1fd'] : null }); sound(['pop', 'tick', 'pop', 'toot'][n]); } });
    // before a hat is picked, the penguin sleeps and dreams
    var nap = X.gate ? K.view(X, 0, 26, 100, 72, 3, true) : null; if (nap && X.step() === 0) nap.set(ice(50, 82, 52, 13, 4) + pen(50, 82, 2.4, { m: 'sleep' }) + [0, 1, 2].map(function (i) { return '<g class="k-bob" style="animation-delay:-' + i * 0.6 + 's">' + K.txt(66 + i * 5, 56 - i * 6, 'z', 5 + i * 1.8, '#ffffff') + '</g>'; }).join(''));
    if (SKY === 'grey' || SKY === 'snow') fx.weather(st, 'snow', { rate: 0.5, z: 2 });
    return {
      hat: function (i) { return i === 0 ? X.pick() : null; },
      picked: function () { if (nap) nap.set(''); var sp = st.sprites.play; if (sp) sp.set({ html: face('sleep', X.pick()), w: 38, h: 43 }); },
      party: function () { var s = '', i, n = X.index + (X.won() ? 1 : 0); for (i = 0; i < n; i++) s += '<g class="k-bob" style="animation-delay:-' + i * 0.4 + 's">' + pen(28 + i * 9, 8.6, 0.56, { c: ['#ff5d8f', '#ffb520', '#3bbf8f', '#8e5bd0', '#ff7a4d'][i], pose: 'wave', m: 'joy' }) + '</g>'; return s; },
      miss: function (t, ms) { X.say(t); X.later(ms || 4200, function () { X.say(X.askFor()); }); },
      win: function (t) { fx.punch(st, 50, 64, 1.07); [0, 1, 2].forEach(function (k) { X.sk.after(120 + k * 240, function () { fx.boom(st, k === 1 ? 'splash' : 'star', 22 + k * 28, 62 + (k % 2) * 26, { n: k === 1 ? 34 : 16 }); }); }); fx.boom(st, 'confetti', 50, 96, { n: 46 }); X.say(t); if (X.index === X.total - 1) fx.finale(X, ['#ffffff', '#8fd8f8', '#ff7a4d', '#ffd23f']); }
    };
  }
  // the three pictures of a film: first, then, now. The snow cloud sits on the one nobody saw
  function film(X, y, show, open) {
    var r = X.r, s = D.rect(2, y, 96, 21, '#26335f', 2.4), i, F = r.f, sc = r.add ? 1 : -1, W = ['First', 'Then', 'Now'];
    for (i = 0; i < 16; i++) s += D.rect(4.2 + i * 6, y + 0.9, 2.6, 1.5, '#dfeeff', 0.5) + D.rect(4.2 + i * 6, y + 18.6, 2.6, 1.5, '#dfeeff', 0.5);
    for (i = 0; i < 3; i++) { var x = 4 + i * 31.2, hid = i === r.u && !open, v = hid ? null : r.full[i]; s += D.rect(x, y + 3.2, 29.6, 14.6, i === 1 ? '#7fd0ee' : '#dff4fe', 1.6) + (i === 1 ? '' : D.rect(x, y + 13, 29.6, 4.8, '#ffffff', 1.6)) + K.txt(x + 2, y + 7, W[i], 3.4, '#33426f', 'start');
      if (i === 1) s += arrow(x + 7, y + 12.4, sc, r.add ? '#3aa65a' : '#ff7a4d', 0.8); else s += pen(x + 6.8, y + 16.6, 0.62, { c: BLUE, m: i ? 'joy' : 'happy' });
      s += hid ? P.cloud(x + 19.4, y + 12.4, 1.06, '#ffffff', 'class="k-bob"').replace('class="k-bob"', '') + K.txt(x + 19.4, y + 14.6, '?', 6.6, '#4a7fb5') : show || i !== r.u && X.r.kind === 'film' || open ? K.txt(x + 19.6, y + 15, v, 9, i === 1 ? '#0f3f6e' : '#1f4f86', 'middle', i === r.u ? ' class="k-pop"' : '') : D.rect(x + 13, y + 7.4, 13, 9.4, 'rgba(255,255,255,.55)', 2, 'stroke="#7fa9cf" stroke-width=".7" stroke-dasharray="1.6 1.4"'); }
    return s;
  }

  var SCENES = {
    // ------------------------------------------------ act it out, then one fish each
    act: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 3), C = common(X), last = -1, lunch = false, jump = false, right = function () { return d.n === r.n; };
      var pos = function (i) { return [35 + (i % 5) * 11.4 + (i < 5 ? 4 : 0), i < 5 ? 71 : 85]; }, sea = function (k) { return [90 - k * 11, 101]; }, box = function (o) { return '<svg viewBox="-9 -17 18 20">' + pen(0, 0, 1, o) + '</svg>'; };
      var on = function () { if (d.n >= 10) { sound('no'); return; } if (d.out > 0) d.out -= 1; last = d.n; d.n += 1; d.moved = true; lunch = false; sound('pop'); fx.fly(st, '', [8, 40], [pos(last)[0], pos(last)[1] - 6], { html: box({ pose: 'slide', c: RED, m: 'joy' }), size: 13, ms: 420, high: -4 }); if (X.teach >= 2 || X.help) fx.note(st, pos(last)[0], pos(last)[1] - 16, d.n, '#ffffff'); };
      var off = function () { if (d.n < 1) { sound('no'); return; } d.n -= 1; d.out = Math.min(8, d.out + 1); d.moved = true; last = -1; lunch = false; var p = pos(d.n), q = sea(d.out - 1); sound('chop'); fx.fly(st, '', [p[0], p[1] - 6], [q[0], q[1] - 6], { html: box({ pose: 'wave', c: BLUE, m: 'joy' }), size: 13, ms: 460, high: 22, then: function () { fx.boom(st, 'splash', q[0], q[1] - 4, { n: 18, size: 0.8 }); } }); };
      K.hot(X, 'on', 14, 48, 26, 36, 'The slide. One penguin slides on', on); K.hot(X, 'off', 93, 74, 13, 28, 'The jumping board. One penguin jumps in', off);
      K.hot(X, 'poke', 59, 76, 50, 26, 'The penguins. Tap to say hello', function () { jump = !jump; sound('tick'); });
      K.touch(st, { x: 1, y: 28, w: 27, h: 42, z: 12, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { return [[4, 32], [12, 37], [15, 46], [18, 55], [27, 62]].some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < 8.5; }) ? 'on' : null; }, left: 'on', right: 'on', up: 'on', down: 'on' });
      K.touch(st, { x: 29, y: 58, w: 57, h: 32, z: 12, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { for (var i = 0; i < d.n; i++) { var p = pos(i); if (Math.abs(p[0] - x) < 6 && y > p[1] - 14 && y < p[1] + 2) return 'poke'; } return null; }, left: 'poke', right: 'off', up: 'poke', down: 'off' });
      X.key('fish', '🐟 Throw a fish', 40, 50, true, 'Throw one fish', function () { if (d.fish >= 10) { sound('no'); return; } d.fish += 1; d.moved = true; lunch = false; var i = d.fish - 1, to = i < d.n ? pos(i) : i - d.n < d.out ? sea(i - d.n) : [18, 101]; sound('pop'); fx.fly(st, '🐟', [40, 112], [to[0], to[1] - 4], { size: 7, ms: 380, high: 16 }); if (X.teach >= 2 || X.help) fx.note(st, to[0], to[1] - 14, d.fish, '#ffd23f'); }, 4.6, 113);
      X.key('back', '↩', 80, 16, false, 'Take a fish back', function () { if (!d.fish) { sound('no'); return; } d.fish -= 1; sound('tick'); }, 5.4, 113);
      return { picked: C.picked,
        draw: function () {
          var s = '', i, p, won = X.won(); if (!X.started()) { V.set(''); return; }
          s += C.party(); // the slide
          s += D.path('M-2 33Q12 36 14 50T34 66', 'none', 'stroke="#8ccbea" stroke-width="13"') + D.path('M-2 32Q12 35 14 49T34 65', 'none', 'stroke="#e9f8ff" stroke-width="11"') + D.path('M-2 32Q12 35 14 49T34 65', 'none', 'stroke="#bfe6f8" stroke-width="5"') + D.path('M-2 27.4Q17 29 19 47T36 60.6', 'none', 'stroke="#ffffff" stroke-width="1"');
          s += ice(58, 76, 68, 31, 4) + D.rect(88, 72, 12, 2.6, '#ffb35c', 1.2) + D.rect(89, 74.4, 2.4, 5, '#c97a36', 0.6);
          if (r.add) for (i = Math.min(4, r.a + r.b - d.n) - 1; i >= 0; i--) s += pen([22, 15.6, 11, 4.4][i], [57.6, 49, 41.6, 36.4][i], 0.6, { c: RED, m: i ? 'happy' : 'wow', pose: i ? 'stand' : 'wave' });
          if (!right() && (X.teach >= 1 || X.help)) s += r.add ? '<g class="k-glow">' + P.at(14, 47, 1, '<g transform="rotate(52)">' + arrow(0, 0, 1, '#ff7a4d', 0.9) + '</g>') + '</g>' : '<g class="k-glow">' + arrow(92, 66, 1, '#ff7a4d', 0.9) + '</g>';
          for (i = 0; i < d.n; i++) { p = pos(i); var fed = i < d.fish; s += '<g class="' + (won || (jump && i % 2 === 0) ? 'k-bob' : i === last && !fx.calm ? 'k-pop' : '') + '" style="' + (won ? 'animation-duration:.6s;animation-delay:-' + i * 0.13 + 's' : i === last ? 'animation-delay:.38s' : '') + '">' + pen(p[0], p[1], 0.94, { c: i < r.a && r.add || !r.add ? BLUE : RED, hat: C.hat(i), m: won ? 'joy' : lunch && !fed ? 'sad' : fed ? 'joy' : 'happy', pose: won ? 'wave' : 'stand', fish: fed && !won, ring: !r.add && !won && i >= d.n - (r.b - d.out) }) + '</g>'; }
          for (i = 0; i < d.out; i++) { p = sea(i); s += pen(p[0], p[1], 0.86, { c: BLUE, pose: 'swim', m: 'joy' }) + (d.fish - d.n > i ? D.pic('🐟', p[0] + 4, p[1] - 3, 6) : ''); }
          if (d.fish > d.n + d.out) s += D.pic('🦭', 16, 99, 13) + D.pic('🐟', 24, 95, 6);
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (!right()) return (d.n < r.n) ? [18, 54] : [95, 80]; return d.fish < r.n ? [44, 118] : d.fish > r.n ? [82, 118] : null; },
        miss: function () { lunch = true; if (!right()) C.miss(d.n < r.n ? (r.add ? 'Someone is still up on the slide!' : 'Too many jumped in. Call them back!') : r.add ? 'Too many slid down!' : 'Splash! Who still has to jump in?'); else C.miss(d.fish < d.n ? 'Some tummies still growl!' : 'The swimmers ate lunch too! They already left.'); },
        win: function () { C.win(r.n ? ['Yum! Everyone is full.', 'Happy tummies!', 'Burp! Thank you!'][X.index % 3] : 'Nobody left. All the fish for Grandma!'); } };
    },
    // ------------------------------------------------ draw the story in the snow
    draw: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 3), C = common(X), W = null, last = -1, cell = function (i) { return [14 + (i % 5) * 18, 72 + Math.floor(i / 5) * 21]; }, order = [], live = function () { return X.started() && !X.won(); };
      for (var i = 0; i < 10; i++) d.c[i] = 0;
      // a doodle: a wobbly round body, two eyes and a beak, drawn with a stick
      var doodle = function (i, q) { var p = cell(i), c = r.add && order.indexOf(i) >= r.a ? '#e0662f' : '#2f6fae', w = i % 3 - 1, a = 'fill="none" stroke="' + c + '" stroke-width="1.3" stroke-linecap="round"', nw = i === last && !fx.calm ? ' class="k-draw"' : '';
        return '<g opacity="' + (q === 2 ? 0.55 : 1) + '"><path' + nw + ' d="M' + (p[0] - 1) + ' ' + (p[1] - 8.4) + 'q7.4 ' + (0.4 + w * 0.3) + ' 7.6 7.8t-7.4 8.4q-7.8 -.4 -7.6 -8.2t8 -8.4" ' + a + '/>' + D.circ(p[0] - 2.4, p[1] - 2, 0.9, c) + D.circ(p[0] + 2.2, p[1] - 2.2, 0.9, c) + '<path d="M' + (p[0] - 1.4) + ' ' + (p[1] + 1) + 'l1.4 1.8 1.5 -1.9" ' + a + '/></g>' + (q === 2 ? '<path' + (i === last ? ' class="k-pop"' : '') + ' d="M' + (p[0] - 7.6) + ' ' + (p[1] - 7.4) + 'l15 15.2M' + (p[0] + 7.4) + ' ' + (p[1] - 7.6) + 'l-15 15.4" fill="none" stroke="#e23d4e" stroke-width="2" stroke-linecap="round"/>' : ''); };
      var put = function () { var i = W; W = null; if (i == null) i = d.c.indexOf(0); if (i < 0 || d.c[i]) { sound('no'); return; } d.c[i] = 1; order.push(i); last = i; d.moved = true; sound('pop'); fx.boom(st, 'dust', cell(i)[0], cell(i)[1] + 6, { n: 6, colors: ['#ffffff', '#cfe8f8'] }); if (X.teach >= 1 || X.help) fx.note(st, cell(i)[0], cell(i)[1] - 6, order.length, '#ffffff'); };
      var cross = function () { var i = W, k; W = null; if (i == null) for (k = order.length - 1; k >= 0 && i == null; k--) if (d.c[order[k]] === 1) i = order[k]; if (i == null || !d.c[i]) { sound('no'); return; } d.c[i] = d.c[i] === 1 ? 2 : 1; last = i; sound('chop'); fx.boom(st, 'splash', cell(i)[0], cell(i)[1], { n: 10, size: 0.7 }); };
      X.key('draw', '✏️ Draw one', 24, 42, true, 'Draw one penguin in the snow', put, 4.6, 114); X.key('cross', '❌ Cross out', 66, 38, false, 'Cross one out', cross, 4.4, 114);
      X.key('back', '↩', 93, 11, false, 'Rub out the last drawing', function () { var i = order.pop(); if (i == null) { sound('no'); return; } d.c[i] = 0; last = -1; sound('tick'); d.moved = order.length > 0; }, 5, 114);
      K.touch(st, { x: 4, y: 60, w: 92, h: 43, z: 12, on: live, start: function (p) { var best = 0, m = 999; for (var i = 0; i < 10; i++) { var c = cell(i), q = Math.hypot(c[0] - p[0], c[1] - p[1]); if (q < m) { m = q; best = i; } } W = best; }, tap: function () { return d.c[W] ? 'cross' : 'draw'; } });
      return { picked: C.picked,
        draw: function () {
          var s = C.party(), i, n = r.a, won = X.won(); if (!X.started()) { V.set(''); return; }
          // the story, small, on top
          s += D.rect(0, 49, 100, 10, '#59b9e2') + ice(38, 49, 62, 11, 2.6);
          var stay = r.add ? r.a : r.a - r.b, k = Math.min(1, 5 / Math.max(5, r.a)); for (i = 0; i < stay; i++) s += pen(38 + (i - (stay - 1) / 2) * 11.2 * k * (r.a > 5 ? 1 : 1), 51, 0.66 * (r.a > 6 ? 0.86 : 1), { c: BLUE, hat: C.hat(i) });
          for (i = 0; i < r.b; i++) s += r.add ? '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + pen(78 + i * 7.4, 44 - i * 2.6, 0.62, { c: RED, m: 'joy', pose: 'wave' }) + '</g>' : '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + pen(76 + i * 8, 60, 0.7, { c: BLUE, pose: 'swim', m: 'joy' }) + '</g>';
          s += '<g class="k-glow">' + arrow(74, r.add ? 47 : 48, r.add ? -1 : 1, r.add ? '#3aa65a' : '#ff7a4d', 0.8) + '</g>';
          s += D.rect(3, 61.4, 94, 43, '#a8cfe6', 5) + D.rect(3, 60, 94, 43, '#fbfeff', 5) + D.rect(5, 62, 90, 39, 'none', 4, 'stroke="#d3e9f5" stroke-width=".8"');
          for (i = 0; i < 10; i++) { var p = cell(i); if (d.c[i] && won && d.c[i] === 1) s += '<g class="k-pop" style="animation-delay:' + i * 0.08 + 's">' + pen(p[0], p[1] + 8, 1.1, { c: r.add && order.indexOf(i) >= r.a ? RED : BLUE, m: 'joy', pose: 'wave', hat: C.hat(order.indexOf(i)) }) + '</g>'; else if (d.c[i]) s += doodle(i, d.c[i]); else if (!won) s += D.circ(p[0], p[1], 0.8, '#c3deee'); }
          if (won) s += '<g class="k-pop">' + P.ribbon(50, 101, 24, r.n, '#ff7a4d', 6.4) + '</g>';
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var t = order.length, x = count(d.c, 2), all = r.add ? r.n : r.a; if (t < all) { var i = d.c.indexOf(0), p = cell(i < 0 ? 9 : i); return [p[0] + 3, p[1] + 5]; } if (t > all) return [95, 119]; if (!r.add && x < r.b) { p = cell(order[order.length - 1 - x]); return [p[0] + 3, p[1] + 5]; } return null; },
        miss: function () { var t = order.length, x = count(d.c, 2); C.miss(r.add ? (x ? 'Nobody left! Why cross one out?' : t < r.n ? 'Someone is missing in your picture.' : 'So many! Count your drawings.') : t > r.a ? 'Too many penguins! Only ' + r.a + ' sat there.' : t < r.a ? 'Draw all ' + r.a + ' first.' : x < r.b ? 'Look, ' + r.b + ' swam away. Cross them out!' : 'Too many are crossed out!'); },
        win: function () { C.win(['Your drawings wake up!', 'Look, they can walk!', 'Snow magic!'][X.index % 3]); } };
    },
    // ------------------------------------------------ plus joins, minus breaks off
    floe: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 3), C = common(X), J = [], hx = [0, 11, 34, 68], W = 50, crash = -1, total = function () { return r.a + d.j - d.cut; }, at = function (i) { return 50 + (i - (total() - 1) / 2) * 10.4; }, live = function () { return X.started() && !X.won(); };
      st.zone({ id: 'ice', x: 4, y: 46, w: 92, h: 24, look: 'ghost', layout: 'free', capacity: 1, swap: true, accepts: 'floe', label: 'The big ice', showLabel: false, z: 6 });
      [1, 2, 3].forEach(function (n) { var w = n * 9.4 + 5; var i, s = ice(0, 0, w, 9, 2.4); for (i = 0; i < n; i++) s += pen((i - (n - 1) / 2) * 9.4, 1.6, 0.8, { c: RED, m: 'wow' }); J[n] = X.g(st.sprite({ id: 'j' + n, html: '<svg viewBox="' + [-w / 2 - 1, -11, w + 2, 20].join(' ') + '">' + s + '</svg>', w: w + 2, h: 20, x: hx[n] + n * 1.4, y: 98, z: 11, drag: true, kind: 'floe', label: 'Ice with ' + n })); });
      var sync = function () { var z = st.zones.ice.sprites[0], n = z ? +z.id[1] : 0; if (n === d.j) return; d.j = n; d.cut = Math.min(d.cut, r.a + n - 1); d.moved = d.j + d.cut > 0; crash = n ? r.a - d.cut : -1; J.forEach(function (sp, i) { if (sp) sp[i === n ? 'hide' : 'show'](); }); if (n) { sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'splash', at(crash) - 5, 66, { n: 22 }); } else sound('tick'); X.wave += 1; X.say(X.askFor()); X.draw(); };
      st.on('change', function () { if (live()) sync(); });
      var cut = function (k) { return function () { if (total() - k < 1) { sound('no'); return; } d.cut += k; d.moved = true; crash = -1; sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'dust', at(total() - 1) + 6, 62, { n: 16, colors: ['#ffffff', '#bfe6f8'] }); }; };
      var H = [0, 1, 2, 3].map(function (k) { return k ? K.hot(X, 'c' + k, 50, 58, 10, 20, 'Break off ' + k, cut(k)) : null; });
      K.touch(st, { x: 4, y: 46, w: 92, h: 25, z: 12, on: live, start: function (p) { W = p[0]; }, tap: function () { var i = Math.round((W - 50) / 10.4 + (total() - 1) / 2), k = total() - i; return i >= 1 && k >= 1 && k <= 3 ? 'c' + k : null; } });
      X.key('again', '↩ Start again', 50, 40, false, 'Put the ice back', function () { d.cut = 0; crash = -1; if (d.j) { J[d.j].home(); } sync(); d.moved = false; sound('tick'); }, 4.4, 115, 11);
      return { picked: C.picked,
        draw: function () {
          var s = C.party(), i, won = X.won(), n = total(); if (!X.started()) { V.set(''); return; }
          // the sign that says what to do
          s += D.line(30, 27, 30, 32, '#7a4a2a', 1) + D.line(70, 27, 70, 32, '#7a4a2a', 1) + '<g ' + (won ? 'class="k-pop"' : '') + '>' + P.plank(50, 35.4, won ? 66 : 50, 14, r.a + (r.add ? ' + ' : ' − ') + r.b + (won ? ' = ' + r.n : ''), 10) + '</g>';
          s += ice(50, 61, n * 10.4 + 7, 14, 3.4);
          for (i = 1; i < n; i++) s += D.path('M' + (at(i) - 5.2) + ' 54.4l.8 3.6 -1.4 3.4 .9 6', 'none', 'stroke="' + (i === crash ? '#ffffff' : '#9fd0ea') + '" stroke-width="' + (i === crash ? 1.4 : 0.6) + '"');
          for (i = 0; i < n; i++) s += '<g class="' + (won ? 'k-bob' : '') + '" style="animation-duration:.6s;animation-delay:-' + i * 0.13 + 's">' + pen(at(i), 63.6, 0.9, { c: i >= r.a ? RED : BLUE, hat: C.hat(i), m: won || i >= r.a ? 'joy' : 'happy', pose: won ? 'wave' : 'stand' }) + '</g>';
          if (d.cut) { var w = d.cut * 9.4 + 6, x = 95 - w / 2; s += '<g class="k-bob">' + ice(x, 81, w, 9, 2.4); for (i = 0; i < d.cut; i++) s += pen(x + (i - (d.cut - 1) / 2) * 9.4, 82.6, 0.78, { c: BLUE, pose: 'wave', m: 'happy' }); s += '</g>' + arrow(x - w / 2 - 6, 80, 1, '#ff7a4d', 0.7); }
          V.set(s); H.forEach(function (h, k) { if (h) h.moveTo(Math.max(6, Math.min(94, at(n - k))), 58); });
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (r.add) return d.cut || (d.j && d.j !== r.b) ? [58, 120] : d.j ? null : [J[r.b].x + 3, 104]; return d.j || d.cut > r.b ? [58, 120] : d.cut === r.b ? null : [at(total() - r.b + d.cut) + 1, 66]; },
        miss: function () { C.miss(d.j && !r.add ? 'More came. But this sign says some go!' : d.cut && r.add ? 'They float off! But this sign says join.' : r.add ? 'The sign says ' + r.b + ' more. Count them!' : 'The sign says ' + r.b + ' go. Count them!'); fx.shake(st, 1); },
        win: function () { J.forEach(function (sp) { if (sp) sp.hide(); }); C.win(r.add ? 'Bump! Now they are all together.' : 'Bye bye! Have a nice trip.'); } };
    },
    // ------------------------------------------------ the picture is there, build the sign
    sign: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 2), C = common(X), B = [], say = null;
      st.zone({ id: 'op', x: 42, y: 27, w: 16, h: 19, look: 'ghost', layout: 'grid', cols: 1, rows: 1, pad: 0, capacity: 1, swap: true, accepts: 'op', label: 'Plus or minus', showLabel: false, z: 6 }); st.zone({ id: 'num', x: 64, y: 27, w: 16, h: 19, look: 'ghost', layout: 'grid', cols: 1, rows: 1, pad: 0, capacity: 1, swap: true, accepts: 'num', label: 'How many', showLabel: false, z: 6 });
      var add = function (id, t, x, kind) { B.push(X.g(st.sprite({ id: id, html: brick(t, 16, 17, kind), w: 16, h: 17, x: x, y: 107, z: 11, drag: true, kind: kind, value: kind === 'op' ? t : +t, label: 'Brick ' + t }))); }, n = r.bricks.length;
      add('plus', '+', 14, 'op'); add('minus', '−', 33, 'op'); r.bricks.forEach(function (v, i) { add('b' + i, v, n > 2 ? 54 + i * 17 : 62 + i * 19, 'num'); });
      st.on('change', function () { if (!X.started() || X.won()) return; var a = ['op', 'num'].map(function (z) { var q = st.zones[z].sprites[0]; return q ? q.value : ''; }); if (a.join() === d.s.slice(0, 2).join()) return; d.s = a.concat(['', '']); d.moved = a[0] !== '' && a[1] !== ''; sound('chop'); X.wave += 1; X.say(X.askFor()); X.draw(); });
      return { picked: C.picked,
        draw: function () {
          var s = C.party(), i, won = X.won(), stay = r.add ? r.a : r.n, w = stay * 9.6 + 8, x1 = 4 + w / 2, bw = r.b * 9 + 6; if (!X.started()) { V.set(''); return; }
          s += P.plank(50, 37, won ? 94 : 72, 22, null) + K.txt(won ? 18 : 28, 41, r.a, 13, '#4a2408') + (won ? K.txt(87, 41, '= ' + r.n, 10, '#4a2408') : '');
          if (!won) [42.4, 64.4].forEach(function (x) { s += D.rect(x, 28.6, 15.2, 16.4, 'rgba(255,255,255,.45)', 2.6, 'stroke="#7a4a2a" stroke-width=".7" stroke-dasharray="1.6 1.4"'); });
          s += ice(x1, 71, w, 15, 3.4); for (i = 0; i < stay; i++) s += pen(x1 + (i - (stay - 1) / 2) * 9.6, 74, 0.9, { c: BLUE, hat: C.hat(i), m: won ? 'joy' : r.add ? 'wow' : 'sad', pose: r.add ? 'stand' : 'wave' });
          // the others come or go, and bob while they do
          var x2 = r.add ? (won ? x1 + w / 2 + bw / 2 - 2 : Math.min(97 - bw / 2, x1 + w / 2 + bw / 2 + 12)) : 97 - bw / 2, y2 = won && r.add ? 71 : 85; s += '<g class="k-bob">' + ice(x2, y2, bw, 10, 2.6); for (i = 0; i < r.b; i++) s += pen(x2 + (i - (r.b - 1) / 2) * 9, y2 + 2.4, 0.84, { c: r.add ? RED : BLUE, pose: 'wave', m: 'joy' }); s += '</g>';
          if (!won) s += '<g class="k-glow">' + arrow(x2 - bw / 2 - 7, y2, r.add ? -1 : 1, r.add ? '#3aa65a' : '#ff7a4d', 1) + '</g>';
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (d.s[0] !== (r.add ? '+' : '−')) return [r.add ? 17 : 36, 113]; if (d.s[1] !== r.b) return [st.sprites['b' + r.bricks.indexOf(r.b)].homeX + 3, 113]; return null; },
        miss: function () { var op = d.s[0] === (r.add ? '+' : '−'); C.miss(!op ? (r.add ? 'Minus? But look, they are coming!' : 'Plus? But look, they float away!') : 'Count the ones that ' + (r.add ? 'come.' : 'float away.')); B.forEach(function (sp) { if (sp.zone) sp.shake(); }); },
        win: function () { B.forEach(function (sp) { if (!sp.zone) sp.hide(); else sp.pop(); }); st.zones.op.sprites[0].moveTo(38, 36.5); st.zones.num.sprites[0].moveTo(59, 36.5); C.win(r.add ? 'Hello! Plus means join.' : 'Bye! Minus means they go.'); } };
    },
    // ------------------------------------------------ retell it: first, then, now
    story: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 2), C = common(X), px = [18, 50, 82], F = [], home = [[18, 82], [50, 82], [82, 82], [20, 107], [52, 107]], mixd = K.mix([0, 1, 2, 3, 4], 'p' + r.a + r.b + X.index), film = K.view(X, 0, 26, 100, 44, 30, true), reel = 0, cards = [['ice', r.a], [r.add ? 'come' : 'away', r.b], [r.add ? 'away' : 'come', r.b], ['ice', r.n], ['ice', r.off]];
      px.forEach(function (x, i) { st.zone({ id: 'p' + i, x: x - 14.5, y: 32, w: 29, h: 24, look: 'ghost', layout: 'grid', cols: 1, rows: 1, pad: 0, capacity: 1, swap: true, accepts: 'card', label: ['First', 'Then', 'Now'][i], showLabel: false, z: 6 }); });
      cards.forEach(function (c, i) { var h = home[mixd[i]]; F[i] = X.g(st.sprite({ id: 'k' + i, html: '<svg viewBox="-1 -1 30 25">' + D.rect(-0.8, -0.2, 29.6, 24.8, '#8d7bc4', 2.2) + D.rect(-0.8, -0.8, 29.6, 24.6, '#ffffff', 2.2) + mini(c[0], c[1]) + '</svg>', w: 28, h: 23.3, x: h[0], y: h[1], z: 11, drag: true, kind: 'card', value: i, label: c[0] === 'ice' ? c[1] + ' on the ice' : c[1] + (c[0] === 'away' ? ' swim away' : ' come') })); });
      st.on('change', function () { if (!X.started() || X.won()) return; var a = px.map(function (x, i) { var q = st.zones['p' + i].sprites[0]; return q ? q.value : ''; }); if (a.join() === d.s.slice(0, 3).join()) return; stop(); d.s = a.concat(['']); d.moved = a.every(function (v) { return v !== ''; }); sound('pop'); X.wave += 1; X.say(X.askFor()); X.draw(); });
      // the story plays once by itself, and again when the child taps the clapper. m: how many have come or gone
      var show = function (m, end) {
        cid += 1; var s = '<defs><clipPath id="reel' + cid + '"><rect x="4" y="30" width="92" height="34" rx="2"/></clipPath></defs>' + D.rect(1, 27.6, 98, 39, '#26335f', 3) + '<g clip-path="url(#reel' + cid + ')">' + D.rect(4, 30, 92, 34, '#bfe9fb') + D.rect(4, 45, 92, 20, '#5cb8e2') + D.path('M4 45q3 -1.4 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0', 'none', 'stroke="#ffffff" stroke-width=".7"') + ice(33, 53, 52, 13, 3), i, on = r.add ? r.a + m : r.a - m, sea = r.add ? r.b - m : m;
        for (i = 0; i < on; i++) s += '<g class="' + (r.add && i === on - 1 && m ? 'k-pop' : 'k-bob') + '" style="animation-delay:-' + (r.add && i === on - 1 && m ? 0 : i * 0.3) + 's">' + pen(13 + (i % 5) * 10 + (i > 4 ? 3 : 0), i > 4 ? 57.6 : 51, 0.72, { c: r.add && i >= r.a ? RED : BLUE, hat: C.hat(i), m: end ? 'joy' : 'happy' }) + '</g>';
        for (i = 0; i < sea; i++) s += '<g class="k-bob" style="animation-delay:-' + i * 0.4 + 's">' + pen(66 + (i % 3) * 10, 54 + Math.floor(i / 3) * 6.4, 0.68, { c: r.add ? RED : BLUE, pose: 'swim', m: 'joy' }) + '</g>';
        return s + arrow(77, 36, r.add ? -1 : 1, r.add ? '#3aa65a' : '#ff7a4d', 1.1) + '</g>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(function (k) { return D.rect(3 + k * 6.1, 28.2, 2.6, 1.2, '#dfeeff', 0.4) + D.rect(3 + k * 6.1, 64.8, 2.6, 1.2, '#dfeeff', 0.4); }).join('');
      };
      var play = function () { var me = reel += 1, i; film.set(show(0)); for (i = 1; i <= r.b; i++) (function (i) { X.sk.after(900 + i * 480, function () { if (me !== reel) return; film.set(show(i)); sound(r.add ? 'pop' : 'chop'); if (!r.add) fx.boom(st, 'splash', 66 + (i - 1) % 3 * 10, 50, { n: 10, size: 0.6 }); }); })(i); X.sk.after(900 + r.b * 480 + 1500, function () { if (me === reel) stop(); }); }, stop = function () { reel += 1; film.set(''); };
      X.key('reel', '🎬', 91, 15, false, 'See the story again', function () { play(); }, 7, 109, 13); if (X.started()) play();
      return { picked: C.picked, begin: function () { play(); },
        draw: function () {
          if (!X.started()) { V.set(''); return; } var s = C.party(), won = X.won();
          // an open picture book with three empty frames
          s += D.rect(0.6, 29.4, 98.8, 38.4, '#6b4fa3', 3) + D.rect(2, 28, 96, 38, '#fff8ea', 2.6) + D.line(50, 28.4, 50, 32, '#e3d3b6', 0.6);
          px.forEach(function (x, i) { s += D.rect(x - 14.4, 32, 28.8, 24, '#f0e2f7', 2, 'stroke="#b79ad6" stroke-width=".7" stroke-dasharray="1.8 1.4"') + K.txt(x, 47.4, i + 1, 10, '#d9c3ea') + K.txt(x, 62.8, ['First', 'Then', 'Now'][i], 5, '#6b4fa3') + (i ? D.path('M' + (x - 19.4) + ' 61l3 0m-1.4 -1.6l1.6 1.6 -1.6 1.6', 'none', 'stroke="#b79ad6" stroke-width=".9"') : ''); });
          if (won) s += '<g class="k-pop">' + P.ribbon(50, 86, 40, r.a + (r.add ? ' + ' : ' − ') + r.b + ' = ' + r.n, '#ff7a4d', 7) + '</g>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].slice(0, r.n).map(function (i, k, all) { return '<g class="k-bob" style="animation-duration:.6s;animation-delay:-' + i * 0.15 + 's">' + pen(50 + (i - (all.length - 1) / 2) * Math.min(13, 92 / all.length), 112, Math.min(1.1, 9 / all.length + 0.02), { c: BLUE, hat: C.hat(i), m: 'joy', pose: 'wave' }) + '</g>'; }).join('');
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var a = [0, 1, 3], i; for (i = 0; i < 3; i++) if (d.s[i] !== a[i]) return [F[a[i]].x + 6, F[a[i]].y + 9]; return null; },
        miss: function () { var a = d.s; C.miss(a[1] !== 1 ? (a[1] === 2 ? (r.add ? 'They swim away? Look again: more came!' : 'More came? Look again: they swam away!') : 'What happened in the middle?') : a[0] !== 0 ? 'How did it start? Hang that one first.' : 'How many are there now?'); F.forEach(function (sp) { if (sp.zone) sp.shake(); }); },
        win: function () { F.forEach(function (sp, i) { if (!sp.zone) sp.hide(); else X.sk.after(200 + [0, 1, 0, 2][i] * 420, function () { sp.pop(); sound('ding'); }); }); C.win('That is the whole story!'); } };
    },
    // ------------------------------------------------ the snow cloud hides a part of the story
    film: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 3), C = common(X), last = -1, end = r.u === 1, live = function () { return X.started() && !X.won(); };
      var at = function (i) { return [8.6 + (i % 10) * 9 + (i % 10 > 4 ? 1.8 : 0), i < 10 ? 68 : 82.4]; }, out = function () { return r.add ? 0 : end ? r.from - d.n : r.f[1] - (d.n - r.from); };
      var step = function (v) { return function () { if (d.n + v < 0 || d.n + v > 20) { sound('no'); return; } last = v > 0 ? d.n : -1; d.n += v; d.moved = d.n !== r.from; var p = at(v > 0 ? d.n - 1 : d.n); if (v > 0) { sound('pop'); fx.boom(st, 'dust', p[0], p[1], { n: 5, size: 0.6, colors: ['#ffffff', '#bfe6f8'] }); } else { sound('chop'); fx.fly(st, '', [p[0], p[1] - 4], [p[0] + 4, 94], { html: '<svg viewBox="-9 -17 18 20">' + pen(0, 0, 1, { c: RED, pose: 'wave', m: 'joy' }) + '</svg>', size: 8, ms: 380, high: 12, then: function () { fx.boom(st, 'splash', p[0] + 4, 94, { n: 12, size: 0.6 }); } }); } if (X.teach >= 1 || X.help) fx.note(st, p[0], p[1] - 9, end ? Math.abs(d.n - r.from) : d.n, v > 0 ? '#ffffff' : '#ffd23f'); }; };
      X.key('off', '◀ Hop off', 27, 42, false, 'One penguin hops off the ice', step(-1), 4.8, 113); X.key('on', 'Slide on ▶', 73, 42, true, 'One penguin slides onto the ice', step(1), 4.8, 113);
      K.touch(st, { x: 2, y: 52, w: 96, h: 34, z: 12, on: live, scrub: { x: ['off', 'on'] }, per: 8, tap: function (x, y) { var best = null, m = 7, i; for (i = 0; i < 20; i++) { var p = at(i), h = Math.hypot(p[0] - x, p[1] - 4 - y); if (h < m) { m = h; best = i; } } return best === null ? null : best < d.n ? 'off' : 'on'; } });
      return { picked: C.picked,
        draw: function () {
          var s = '', i, won = X.won(), show = X.teach >= 1 || X.help, wet = show ? Math.max(0, Math.min(12, out())) : 0; if (!X.started()) { V.set(''); return; } s = C.party();
          s += film(X, 27, true, won) + ice(50, 69.6, 97, 32.6, 4);
          for (i = 0; i < 20; i++) { var p = at(i); s += D.oval(p[0], p[1] + 0.6, 3.7, 1.5, '#c9e7f6'); }
          for (i = 0; i < d.n; i++) { p = at(i); var fresh = r.add ? i >= (end ? r.from : r.n) : i >= (end ? r.n : r.from); s += '<g class="' + (won ? 'k-bob' : i === last && !fx.calm ? 'k-pop' : '') + '" style="' + (won ? 'animation-duration:.6s;animation-delay:-' + (i % 7) * 0.11 + 's' : '') + '">' + pen(p[0], p[1] + 1, 0.74, { c: fresh && (end ? r.add : show || won) ? RED : BLUE, hat: C.hat(i), m: won ? 'joy' : 'happy', pose: won ? 'wave' : 'stand' }) + '</g>'; }
          for (i = 0; i < wet; i++) s += pen(93 - i * 7.6, 102.6, 0.62, { c: r.add ? RED : BLUE, pose: 'swim', m: 'joy' });
          if (!end && !won) s += '<g class="k-glow">' + D.path('M66 50.6H24', 'none', 'stroke="#ffd23f" stroke-width="1.5" stroke-dasharray="3 2"') + D.poly([[25, 48.4], [25, 52.8], [19.6, 50.6]], '#ffd23f') + '</g>';
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help) || d.n === r.n) return null; return d.n < r.n ? [77, 118] : [31, 118]; },
        miss: function () { fx.shake(st, 1); C.miss(end ? 'The story ends with ' + r.f[2] + '. Now I see ' + d.n + '!' : !r.add && d.n < r.f[1] ? 'Only ' + d.n + ' at first? Then ' + r.f[1] + ' cannot swim off!' : 'Start with ' + d.n + ', ' + r.f[1] + (r.add ? ' come' : ' go') + '. That makes ' + (r.add ? d.n + r.f[1] : d.n - r.f[1]) + ', not ' + r.f[2] + '!'); },
        win: function () { C.win(end ? r.ans + (r.add ? ' slid out of the cloud!' : ' went for a swim!') : 'We went back in time! ' + r.ans + ' at first.'); } };
    },
    // ------------------------------------------------ a number sentence made of ice bricks
    wall: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 2), C = common(X), B = [], sx = [11.5, 30.7, 49.9, 88.3], known = r.f.filter(function (v) { return v !== null; }), said = null;
      sx.forEach(function (x, i) { st.zone({ id: 's' + i, x: x - 9, y: 57, w: 18, h: 19, look: 'ghost', layout: 'grid', cols: 1, rows: 1, pad: 0, capacity: 1, swap: true, accepts: i === 1 ? 'op' : 'num', label: ['First', 'Plus or minus', 'What changed', 'Now'][i], showLabel: false, z: 6 }); });
      var ids = [['n0', known[0], 'num'], ['q', '?', 'num'], ['n1', known[1], 'num'], ['plus', '+', 'op'], ['minus', '−', 'op']], ord = K.mix([0, 1, 2, 3, 4], 'w' + known.join() + X.index);
      ids.forEach(function (q, i) { B.push(X.g(st.sprite({ id: q[0], html: brick(q[1], 17, 18, q[2]), w: 17, h: 18, x: 11.6 + ord[i] * 19.2, y: 107, z: 11, drag: true, kind: q[2], value: q[1], label: q[1] === '?' ? 'The snow cloud brick' : 'Brick ' + q[1] }))); });
      st.on('change', function () { if (!X.started() || X.won()) return; var a = sx.map(function (x, i) { var q = st.zones['s' + i].sprites[0]; return q ? q.value : ''; }); if (a.join() === d.s.join()) return; d.s = a; said = null; d.moved = a.every(function (v) { return v !== ''; }); sound('chop'); X.wave += 1; X.say(X.askFor()); X.draw(); });
      return { picked: C.picked,
        draw: function () {
          if (!X.started()) { V.set(''); return; } var s = C.party(), i, won = X.won(), show = X.teach >= 1 || X.help, w = P.grad(['#dff4ff', '#9ccdea']);
          s += film(X, 27, show, won) + w.def + D.rect(0, 52, 100, 30, '#5f9fcb', 3) + D.rect(0, 51, 100, 29, w.url, 3); for (i = 0; i < 9; i++) s += D.line(i * 12.5, 51, i * 12.5, 55.6, '#8cc0df', 0.5) + D.line(i * 12.5 + 6, 77, i * 12.5 + 6, 80, '#8cc0df', 0.5); s += D.line(0, 55.6, 100, 55.6, '#8cc0df', 0.5) + D.line(0, 77, 100, 77, '#8cc0df', 0.5);
          sx.forEach(function (x, i) { s += D.rect(x - 8.8, 57.4, 17.6, 18.2, i === 1 ? '#8a5a86' : '#2c5a92', 3, 'opacity="' + (i === 1 ? 0.5 : 0.55) + '"') + D.rect(x - 8.8, 57.4, 17.6, 18.2, 'none', 3, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.8 1.4"'); });
          s += K.txt(69.1, 71, '=', 14, '#1f4f86');
          if (said != null) s += '<g class="k-pop">' + D.rect(24, 85, 52, 11, '#ffffff', 5) + K.txt(50, 92.6, said, 6, '#d9480f') + '</g>';
          if (won) for (i = 0; i < r.ans; i++) s += '<g class="k-bob" style="animation-duration:.6s;animation-delay:-' + i * 0.13 + 's">' + pen(50 + (i % 8 - (Math.min(8, r.ans - (i < 8 ? 0 : 8)) - 1) / 2) * 11.6, i < 8 ? 102 : 118, 0.98, { c: r.u === 1 && r.add ? RED : BLUE, hat: C.hat(i), m: 'joy', pose: 'wave' }) + '</g>';
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var a = wallRight(r), i, k; for (i = 0; i < 4; i++) if (d.s[i] !== a[i]) for (k = 0; k < 5; k++) if (B[k].value === a[i]) return [B[k].x + 3, B[k].y + 7]; return null; },
        miss: function () { var v = worth(d.s), a = d.s; if (a[3] === '?') { said = a[0] + ' ' + a[1] + ' ' + a[2] + ' = ' + v; C.miss(r.u === 2 ? (r.add ? 'More came. That needs plus!' : 'They swam off. That needs minus!') : 'But we know how it ends: ' + r.f[2] + '!'); } else C.miss('That tells a different story. Look at the film!'); B.forEach(function (sp) { if (sp.zone) sp.shake(); }); X.later(4200, function () { said = null; }); },
        win: function () { B.forEach(function (sp) { if (!sp.zone) sp.hide(); else sp.pop(); }); X.sk.after(420, function () { st.sprites.q.set({ html: brick(r.ans, 17, 18, 'num'), w: 17, h: 18 }).pop(); fx.boom(st, 'smoke', st.sprites.q.x, 66, { n: 16 }); sound('ding'); }); C.win('The cloud hid ' + r.ans + '!'); } };
    }
  };
})();
