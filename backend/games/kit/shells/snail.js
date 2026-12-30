/* Sidekick game shell: snail. Snail Trail and Snail Race. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells".
   A snail whose neck is made of chewing gum. Its own shell is in the wash, so it wears a donut (or a croissant, a ball ...).
   The child pulls the nose along a path from 0 to 1; the neck gets longer and longer, and when the finger lets go the shell rolls after it: boing!
   Everything is kept in hundredths, so 0.5 and 0.50 are one place.
     go: 0.35                      "I smell lunch at 0.35!" Pull the nose there. The path is ten stones, one tenth each. A magnifying glass shows the
                                   stone the snail is on as ten pebbles, one hundredth each, and the nose can be pulled in there, too.
                                   Ten pebbles are over, and the glass moves on to the next stone. show: 'fraction' writes the target as 35/100 (or 3/10).
                                   trap: 0.53, another place on the path (0.03 for 0.3: pebbles instead of stones)
     race: [0.5, 0.25, 0.4, 0.09]  three or four racers, each with a number. Pull every nose as far as its number says. The longest nose gets the prize
                                   (`ends: true`: and the shortest one gets a bed). Then they race, and every shell rolls exactly as far as its number.
                                   trap: 2, the racer (1 to 4) who is pulled the furthest in the known slip
   A miss plays out. On the path the snail licks a stone (bleh!) and the leaf pops up at its real place. In a race the necks snap to their real numbers.
   Something grows: every leaf is shared with a caterpillar, one bump longer each time, and after the last one it is a butterfly. In a race game the fans grow.
   Teaching fades. teach 2 (round 1): the number walks along with the nose, pebbles are counted, race cards show hundredths too. teach 1: every tenth has
   its number. After that only 0, 0.5 and 1 are written, until a miss.
   Round keys: go (0.01 to 0.99), show; or race (3 or 4 different numbers), ends; trap, teach, ask, why, win, say, hint or hints, tag. A game is all path or all race.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), racers (six emoji to wear as a shell), prizes (six emoji), rounds (3 to 6).
   Use `ends: true` in the last round of a race game, so one lucky pull is not enough. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a2c14';
  var f = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = lim(k, 0, 1); return k * k * (3 - 2 * k); }, back = function (k) { k = lim(k, 0, 1) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
  var hund = function (v) { var n = Math.round(v * 100); return typeof v === 'number' && Math.abs(v * 100 - n) < 1e-6 ? n : NaN; };
  var fmt = function (n) { return n >= 100 ? '1' : n === 0 ? '0' : n % 10 === 0 ? '0.' + n / 10 : '0.' + (n < 10 ? '0' : '') + n; }, two = function (n) { return n >= 100 ? '1.00' : '0.' + (n < 10 ? '0' : '') + n; };
  var many = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var HUES = ['#ffcf86', '#b9e08f', '#f9b9d6', '#aed4f7'];

  /* ---- the snail. body(o) is its drawing, pose(el, ...) bends it: the parts are drawn once and only moved, so a very long neck costs nothing */
  var MOUTH = { idle: '<path d="M-.5 .5q1.300 1.500 2.700 -.1" fill="none" stroke="#7a3328" stroke-width=".55" stroke-linecap="round"/>', pull: '<path d="M-.5 .2q1.400 .5 2.900 0 -.1 2.300 -1.400 2.300t-1.500 -2.300z" fill="#8c2f3c"/><path d="M.1 1.700q.9 -.7 1.700 .1 -.3 .7 -.8 .700t-.9 -.8z" fill="#ff8f9c"/>', yum: '<ellipse cx=".9" cy="1" rx="1.700" ry="1.600" fill="#8c2f3c"/><path d="M-.3 1.900q1.200 -1.100 2.400 0 -.4 .7 -1.200 .700t-1.200 -.7z" fill="#ff8f9c"/>', bleh: '<path d="M-.6 .7q1.400 -.8 2.900 0" fill="none" stroke="#7a3328" stroke-width=".55" stroke-linecap="round"/><path d="M.2 .6h1.700v2.200a.85 .85 0 0 1 -1.700 0z" fill="#ff7f93"/><path d="M1.050 .9v1.500" stroke="#d95a70" stroke-width=".25"/>', sleep: '<ellipse cx="1" cy="1" rx=".6" ry=".7" fill="#8c2f3c"/>' };
  var body = function (o) {
    var c = o.hue, dk = P.mix(c, '#7a3a10', 0.45), lt = P.mix(c, '#ffffff', 0.5), m;
    return '<g data-p="' + o.id + '"><path data-p="foot" fill="' + c + '" stroke="' + dk + '" stroke-width="' + f(0.5 * o.s) + '" stroke-linejoin="round"/><g data-p="pants"></g><g data-p="shell"></g>'
      + '<path data-p="n0" fill="none" stroke="' + dk + '" stroke-linecap="round"/><path data-p="n1" fill="none" stroke="' + c + '" stroke-linecap="round"/><path data-p="n2" fill="none" stroke="' + lt + '" stroke-linecap="round" opacity=".8"/>'
      + '<g data-p="head"><path d="M-.9 -1.600q-.3 -2 -.9 -3.700M1 -1.700q.8 -1.900 1.100 -3.600" fill="none" stroke="' + dk + '" stroke-width="1.700" stroke-linecap="round"/><path d="M-.9 -1.600q-.3 -2 -.9 -3.700M1 -1.700q.8 -1.900 1.100 -3.600" fill="none" stroke="' + c + '" stroke-width="1.050" stroke-linecap="round"/>'
      + '<g stroke="' + dk + '" stroke-width=".32"><circle cx="-1.900" cy="-6" r="1.600" fill="#ffffff"/><circle cx="2.200" cy="-5.900" r="1.600" fill="#ffffff"/></g><g data-p="eyes"><circle cx="-1.600" cy="-5.900" r=".85" fill="#2b1a12"/><circle cx="2.500" cy="-5.800" r=".85" fill="#2b1a12"/><circle cx="-1.300" cy="-6.250" r=".3" fill="#ffffff"/><circle cx="2.800" cy="-6.150" r=".3" fill="#ffffff"/></g>'
      + '<g data-p="lids" display="none"><circle cx="-1.900" cy="-6" r="1.600" fill="' + c + '" stroke="' + dk + '" stroke-width=".32"/><circle cx="2.200" cy="-5.900" r="1.600" fill="' + c + '" stroke="' + dk + '" stroke-width=".32"/><path d="M-2.900 -5.700q1 .9 2 0M1.200 -5.600q1 .9 2 0" fill="none" stroke="#2b1a12" stroke-width=".4" stroke-linecap="round"/></g>'
      + '<ellipse cx="0" cy="0" rx="3" ry="2.700" fill="' + c + '" stroke="' + dk + '" stroke-width=".5"/><ellipse cx="-.9" cy="-1.200" rx="1.200" ry=".6" fill="' + lt + '" opacity=".85"/><ellipse cx="-1.500" cy=".9" rx=".8" ry=".5" fill="#ff8f86" opacity=".75"/>'
      + Object.keys(MOUTH).map(function (k) { m = MOUTH[k]; return '<g data-m="' + k + '"' + (k === 'idle' ? '' : ' display="none"') + '>' + m + '</g>'; }).join('') + '</g></g>';
  };
  // take the drawing into hand: find its parts once
  var grip = function (svg, id, o) {
    var g = svg.querySelector('[data-p="' + id + '"]'), part = {}, Q = { s: o.s, mood: 'idle' }; ['foot', 'pants', 'shell', 'n0', 'n1', 'n2', 'head', 'eyes', 'lids'].forEach(function (k) { part[k] = g.querySelector('[data-p="' + k + '"]'); });
    Q.wear = function (e) { part.shell.innerHTML = e ? D.pic(e, 0, -0.7 * o.s, 9.4 * o.s) : ''; part.pants.innerHTML = e ? '' : '<g transform="scale(' + o.s + ')"><path d="M-6.200 -.7q0 -4.600 5.400 -4.600t5.400 4.600z" fill="#fffdf6" stroke="#b9a58d" stroke-width=".4"/><path d="M-6.100 -1.500h10.600" stroke="#ff7f93" stroke-width=".7"/><g fill="#ff6b81"><circle cx="-3.600" cy="-2.900" r=".6"/><circle cx="-.9" cy="-4" r=".6"/><circle cx="1.900" cy="-3" r=".6"/><circle cx="-1.100" cy="-2.300" r=".45"/></g></g>'; };
    Q.face = function (m) { if (m === Q.mood) return; Q.mood = m; Array.prototype.forEach.call(g.querySelectorAll('[data-m]'), function (e) { if (e.getAttribute('data-m') === m) e.removeAttribute('display'); else e.setAttribute('display', 'none'); }); if (m === 'sleep') part.lids.removeAttribute('display'); else part.lids.setAttribute('display', 'none'); };
    // b: where the nose is when the neck is short (the shell sits behind it). hx: where the nose is. up: how high the finger lifts it. All in stage units
    Q.pose = function (gy, b, hx, up, roll, squash) {
      var s = o.s, sx = b - 5.4 * s, ax = sx + 3.1 * s, ay = gy - 1.7 * s, hy = gy - 4.4 * s - (up || 0), L = Math.hypot(hx - ax, hy - ay), w = Math.max(1.25, 3.7 - L / s * 0.045) * s, side = hx < ax ? -1 : 1, low = gy - (0.9 * s + w * 0.32) - (up || 0) * 0.25, cx = ax + (hx - ax) * 0.68, d = 'M' + f(ax) + ' ' + f(ay) + 'Q' + f(cx) + ' ' + f(low) + ' ' + f(hx) + ' ' + f(hy + 0.8 * s), q = squash || 0;
      part.foot.setAttribute('d', 'M' + f(sx - 7.4 * s) + ' ' + f(gy) + 'q' + f(1.6 * s) + ' ' + f(-2.1 * s) + ' ' + f(5 * s) + ' ' + f(-2.7 * s) + 'h' + f(4 * s) + 'q' + f(2.6 * s) + ' ' + f(0.2 * s) + ' ' + f(2.7 * s) + ' ' + f(2.7 * s) + 'z');
      part.n0.setAttribute('d', d); part.n1.setAttribute('d', d); part.n2.setAttribute('d', d); part.n0.setAttribute('stroke-width', f(w + 0.95 * s)); part.n1.setAttribute('stroke-width', f(w)); part.n2.setAttribute('stroke-width', f(w * 0.18)); part.n2.setAttribute('transform', 'translate(0 ' + f(-w * 0.24) + ')');
      part.shell.setAttribute('transform', 'translate(' + f(sx) + ' ' + f(gy - 6 * s * (1 - q)) + ') scale(' + f(1 + q) + ' ' + f(1 - q) + ') rotate(' + f(roll || 0) + ')'); part.pants.setAttribute('transform', 'translate(' + f(sx) + ' ' + f(gy) + ')');
      part.head.setAttribute('transform', 'translate(' + f(hx) + ' ' + f(hy) + ') rotate(' + f(lim((hx - b) * 0.12, -10, 10) - (up || 0) * 0.9) + ') scale(' + (side < 0 && hx < sx - 4 * s ? -s : s) + ' ' + s + ')'); part.eyes.setAttribute('transform', 'translate(' + (Math.abs(hx - b) > 1 ? 0.35 : 0) + ' 0)');
    };
    return Q;
  };
  // a snail that stands still, for the cover
  var still = function (x, y, s, m) { var c = HUES[0], dk = P.mix(c, '#7a3a10', 0.45); return P.at(x, y, s, '<path d="M-13 0q1.600 -2.600 6 -2.900h5q4 .2 4 2.900z" fill="' + c + '" stroke="' + dk + '" stroke-width=".5"/>' + D.pic('🍩', -5.4, -6.6, 9.6) + '<path d="M-2 -1.700q3 0 2.800 -4" fill="none" stroke="' + dk + '" stroke-width="4.500" stroke-linecap="round"/><path d="M-2 -1.700q3 0 2.800 -4" fill="none" stroke="' + c + '" stroke-width="3.500" stroke-linecap="round"/><g transform="translate(1 ' + (m === 'yay' ? -7.6 : -6.4) + ') rotate(' + (m === 'oh' ? 12 : -6) + ') scale(1.250)">' + body({ id: 'cv', hue: c, s: 1 }).replace(/^.*?<g data-p="head">/, '').replace(/<\/g><\/g>$/, '').replace(/<g data-m="(\w+)"[^>]*>/g, function (t, k) { return '<g' + (k === (m === 'yay' ? 'yum' : m === 'oh' ? 'bleh' : 'idle') ? '' : ' display="none"') + '>'; }) + '</g>'); };

  K.look('snail', { world: 'sky|none|0||wood|4', host: '🐌', fx: 'chomp', face: function (m) { return still(64, 84, 5.2, m); }, art: function (p) {
    // the garden, seen from down where a snail lives: daisies like trees, a mushroom like a house
    var T = p.T, y = p.top + 12, g = P.grad(['#7fcdf0', '#c9eef2', '#fff3cf']), a = P.grad(['#a9d873', '#7fc257']), b = P.grad(['#c3e88c', '#9ad466', '#7cc154']), s = g.def + a.def + b.def, i;
    var daisy = function (x, y0, h, r, c, lean) { var o = D.path('M' + x + ' ' + y0 + 'q' + lean + ' ' + (-h * 0.5) + ' ' + lean + ' ' + -h, 'none', 'stroke="#5aa845" stroke-width="' + f(r * 0.26) + '"'), k; o += D.path('M' + f(x + lean * 0.6) + ' ' + f(y0 - h * 0.42) + 'q' + f(r * 1.3) + ' ' + f(-r * 1.1) + ' ' + f(r * 2) + ' ' + f(-r * 0.1) + 'q' + f(-r) + ' ' + f(r) + ' ' + f(-r * 2) + ' ' + f(r * 0.1) + 'z', '#6fbc52'); for (k = 0; k < 11; k++) o += '<ellipse cx="' + f(x + lean) + '" cy="' + f(y0 - h - r * 0.68) + '" rx="' + f(r * 0.24) + '" ry="' + f(r * 0.52) + '" fill="' + (k % 2 ? c : P.light(c, 0.35)) + '" transform="rotate(' + f(k * 32.7) + ' ' + f(x + lean) + ' ' + f(y0 - h) + ')"/>'; return o + D.circ(x + lean, y0 - h, r * 0.42, '#ffc93c') + D.circ(x + lean - r * 0.1, y0 - h - r * 0.12, r * 0.18, '#ffe28a'); };
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.glow(80, 12, 34, '#fff6c9', 0.95) + D.circ(80, 12, 6.4, '#fff0a8') + D.circ(80, 12, 5, '#ffd95c') + P.cloud(26, 10, 1, '#ffffff') + P.cloud(56, 17, 0.7, '#ffffff');
    s += D.path('M0 ' + (y - 6) + 'Q20 ' + (y - 16) + ' 44 ' + (y - 8) + 'T100 ' + (y - 9) + 'V' + (y + 30) + 'H0z', a.url); for (i = 0; i < 7; i++) s += P.bush(4 + i * 15.4, y + 3 + (i % 2) * 1.5, 1.1 + (i % 3) * 0.25, ['#6fbf5a', '#82cc62', '#5fb052'][i % 3]);
    s += D.path('M0 ' + (y + 2) + 'Q28 ' + (y - 3) + ' 55 ' + (y + 2) + 'T100 ' + (y + 1) + 'V' + T + 'H0z', b.url) + P.grass(0, y + 2.4, 100, '#6fb84f', 34);
    for (i = 0; i < 26; i++) { var qx = p.rnd() * 100, qy = y + 10 + p.rnd() * (T - y - 14); s += D.path('M' + f(qx) + ' ' + f(qy) + 'q.5 -2 1.400 -2.600M' + f(qx) + ' ' + f(qy) + 'q-.2 -1.800 -1 -2.400', 'none', 'stroke="#6fb84f" stroke-width=".45" opacity=".7"'); }
    s += daisy(5, y + 14, 24, 5.4, '#ff9fc0', -1) + daisy(13, y + 13, 14, 3.6, '#ffffff', 1.4) + daisy(94, y + 13, 20, 4.8, '#ffffff', 1.4) + daisy(87, y + 12, 11, 3.3, '#c9b2ff', -1);
    return s + P.grass(0, T - 0.4, 100, '#58a043', 46);
  } });

  var PLANK = function (x, y, w, t, size, c) { return D.rect(x - w / 2, y - 2.6, w, 6, '#7a4a2a', 1.6) + D.rect(x - w / 2, y - 3.2, w, 5.9, c || '#e8b878', 1.6, 'stroke="#a86f3c" stroke-width=".35"') + K.txt(x, y + 0.9 + (size || 3.6) * 0.14, t, size || 3.6, INK); };

  S.shell.add('snail', function (spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [], one = function (o) { return o && Array.isArray(o.alt) && o.alt.length ? o.alt[0] : o || {}; }, path = one(rounds[0]).go != null, LIVE = null;
    var cfg = {
      picks: path ? ['🍩', '🥐', '⚽', '🍉', '🧁', '🪩'] : ['🏆', '⭐', '💎', '👑', '🍓', '🎈'], pickKey: path ? 'racers' : 'prizes', pickLabel: path ? 'Wear this as a shell' : 'Pick this prize',
      lines: path ? ['Oh no, my shell is in the wash! Pick a new one.', 'Boop my nose! Tap it 3 times.'] : ['Pick a prize for the winner.', 'Ring the bell! Tap it 3 times.'], intro: path ? 'Pick a shell. Boop the nose!' : 'Pick a prize. Ring the bell!',
      hostLabel: 'The snail', host: '🐌', emoji: '🐌', done: path ? 'Every leaf found!' : 'Race day is over!', last: path ? 'Last leaf. You can do it!' : 'Last race. You can do it!', askSize: path && one(rounds[0]).show === 'fraction' ? 5.6 : 4.6, cheerAt: [50, 33], finale: path ? 3600 : 5200,
      read: function (o, name) {
        if ((o.go != null) !== path) fail('snail', 'a game is all path rounds or all race rounds');
        if (path) {
          var g = hund(o.go), t = hund(o.trap); if (!(g >= 1 && g <= 99)) fail('snail', name + ' needs `go` between 0.01 and 0.99, in hundredths'); if (!(t >= 1 && t <= 100) || t === g) fail('snail', name + ' needs a `trap`: a number on the path that is not the target');
          return { path: true, go: g, trap: t, frac: o.show === 'fraction' };
        }
        if (!Array.isArray(o.race)) fail('snail', name + ' needs `go`: a number or `race`: [numbers]');
        var v = o.race.map(hund), i, j, win = 0, lose = 0; if (v.length < 3 || v.length > 4) fail('snail', name + ' needs 3 or 4 numbers in `race`');
        for (i = 0; i < v.length; i++) { if (!(v[i] >= 1 && v[i] <= 100)) fail('snail', name + ' has a race number that is not 0.01 to 1'); for (j = 0; j < i; j++) if (v[j] === v[i]) fail('snail', name + ' has two racers with the same number'); if (v[i] > v[win]) win = i; if (v[i] < v[lose]) lose = i; }
        if (!(o.trap >= 1 && o.trap <= v.length) || o.trap % 1 || o.trap - 1 === win) fail('snail', name + ' needs a `trap`: which racer (1 to ' + v.length + ') the known slip picks, and not the winner');
        return { path: false, vals: v, win: win, lose: lose, trap: o.trap - 1, ends: !!o.ends };
      },
      like: function (r) { return r.path ? (r.go % 10 === 0 ? 'stones' : r.go < 10 ? 'pebbles' : 'both') : r.ends ? 'ends' : 'race'; },
      data: function (G) { return path ? { n: 0 } : { at: G.r.vals.map(function () { return 0; }), first: -1, last: -1 }; },
      say: function () { return path ? 'Pull the nose to the number.' : 'Pull each nose to its number.'; },
      ask: function (G) { var r = G.r, i = G.index % 5, t; if (!path) return r.ends ? 'The first one gets a prize. The last one gets a bed!' : ['Who goes the furthest? Pull every nose!', 'A new race! How far does each one go?', 'Muddy path today. Who goes the furthest?'][i % 3]; t = r.frac ? '{' + (r.go % 10 ? r.go + '/100' : r.go / 10 + '/10') + '}' : fmt(r.go); return ['I smell lunch at ' + t + '!' + (r.frac ? '' : ' Pull my nose there.'), 'Snack time! A leaf at ' + t + '.', (r.frac ? 'Dessert time! It is at ' : 'Still hungry! Dessert is at ') + t + '.', (r.frac ? 'Mmm! Dinner is at ' : 'Mmm, I smell dinner at ') + t + '.', 'One more leaf! It is at ' + t + '.'][i]; },
      action: function () { return path ? 'Munch!' : 'Race!'; },
      win: function (G) { var r = G.r, t = Math.floor(r.go / 10), h = r.go % 10; return path ? 'Yum! ' + [t ? many(t, 'stone') : '', h ? many(h, 'pebble') : ''].filter(Boolean).join(' and ') + ': ' + fmt(r.go) + '.' : fmt(r.vals[r.win]) + ' goes the furthest. That is ' + r.vals[r.win] + ' hundredths.'; },
      why: function (G) { return path ? (G.r.frac ? 'Look under the line. 10 means stones, 100 means tiny pebbles.' : 'A stone is one tenth, 0.1. A pebble is tiny: 0.01.') : 'More digits is not more. Read them all in hundredths.'; },
      how: function (G) {
        var r = G.r, t = Math.floor(r.go / 10), h = r.go % 10; if (!path) return ['Pull each nose to its number.', { at: r.vals.length, say: 'The longest nose gets the prize!' }];
        return !h ? ['Pull the nose over the stones. One stone is 0.1.', { at: 1, say: many(t, 'stone') + ': ' + fmt(r.go) + '!' }] : !t ? ['Look in the glass. Pull the nose over the tiny pebbles.', { at: 1, say: many(h, 'pebble') + ': ' + fmt(r.go) + '!' }] : ['Pull the nose over the big stones first.', { at: 1, say: 'Then pull it over the tiny pebbles in the glass.' }];
      },
      lesson: function (G) {
        var r = G.r, t = Math.floor(r.go / 10), h = r.go % 10, n; if (!path) { n = r.vals.length; return ['Read them all in hundredths: ' + r.vals.map(two).join(', ') + '.', { at: n - 1, say: r.vals[r.win] + ' hundredths is the most. So ' + fmt(r.vals[r.win]) + ' wins.' }, { at: n, say: r.ends ? r.vals[r.lose] + ' hundredths is the least. ' + fmt(r.vals[r.lose]) + ' comes last.' : 'A longer number is not always a bigger one.' }]; }
        if (r.frac) return !h ? ['Under the line is 10. So we count stones, tenths.', { at: 1, say: t + ' tenths: ' + many(t, 'stone') + '. That is ' + fmt(r.go) + '.' }] : !t ? ['Under the line is 100. So we count pebbles, hundredths.', { at: 1, say: h + ' hundredths: ' + many(h, 'pebble') + '. That is ' + fmt(r.go) + '.' }] : ['Under the line is 100: ' + r.go + ' pebbles! Ten pebbles make a stone.', { at: 1, say: many(t, 'stone') + ' is ' + t * 10 + ' pebbles. Now ' + h + ' more.' }, { at: 2, say: r.go + ' hundredths is ' + fmt(r.go) + '.' }];
        return !h ? ['The whole path is 1. It is cut in ten stones: 0.1 each.', { at: 1, say: many(t, 'stone') + ' is ' + fmt(r.go) + '. ' + two(t) + ' is only ' + many(t, 'pebble') + '.' }] : !t ? ['A 0 right after the point: no stones at all.', { at: 1, say: many(h, 'pebble') + ': ' + h + ' hundredths. That is ' + fmt(r.go) + '.' }] : ['The first digit after the point: ' + many(t, 'stone') + '.', { at: 1, say: 'The next digit: ' + many(h, 'pebble') + '.' }, { at: 2, say: many(t, 'tenth') + ' and ' + many(h, 'hundredth') + ' make ' + fmt(r.go) + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], live = G.live, v, t, h, n;
        if (r.path) { v = slip ? r.trap : r.go; n = live ? live.n : 0; t = Math.floor(v / 10); h = v % 10; if (v === 100) t = 10; if (Math.floor(n / 10) !== t) out.push({ drag: 'nose', toXY: [PX(t * 10 + n % 10), 43] }); if (n % 10 !== h) out.push({ drag: 'nose2', toXY: [LX(h), 79] }); return out; }
        // the slip reads the digits as a whole number: 0.25 is 25, 0.5 is only 5. Places that are nearly the same are pulled apart a little
        n = r.vals.length; var seen = slip ? r.vals.map(function (q, k) { return (+fmt(q).slice(2) || 100) + k / 10; }) : r.vals.slice(), sorted = function (l) { return l.slice().sort(function (x, y) { return x - y; }); }; if (slip && rank(seen).first !== r.trap) { seen = r.vals.slice(); seen[r.trap] = 200; }
        v = slip ? seen.map(function (q) { return [12, 30, 52, 80][sorted(seen).indexOf(q) + 4 - n]; }) : seen; if (!slip) { var up = sorted(seen), was = 1; up = up.map(function (q) { was = Math.max(q, was + 4); return was; }); for (var j = n - 1, most = 100; j >= 0; j--) { most = Math.min(up[j], most); v[r.vals.indexOf(sorted(r.vals)[j])] = most; most -= 4; } }
        for (var i = 0; i < n; i++) out.push({ drag: 'n' + (i + 1), toXY: [RX(v[i]), lane(i, n) - 4] }); return out;
      },
      check: function (r, d) { return r.path ? d.n === r.go : d.first === r.win && (!r.ends || d.last === r.lose); }, trap: function (r, d) { return r.path ? d.n === r.trap : d.first === r.trap; },
      ready: function (r, d) { return !!d.moved && (r.path ? d.n > 0 : d.first >= 0 && (!r.ends || d.last >= 0)); },
      scene: function (X) { if (!X.demo) LIVE = X.memo; else if (LIVE) X.memo.kind = LIVE.kind; X.G.live = X.d; return path ? trail(X) : race(X); }
    };
    // a lesson makes a sister round this game never asks
    var last = rounds.length - 1, alt = last >= 0 && rounds[last] && rounds[last].alt;
    var def = K.build('snail', Object.assign({}, spec, { rounds: rounds }), cfg), used = def.used, asked = rounds.concat(alt || []).map(function (q) { return String(q && (q.go || q.race)); });
    def.demo = function (i, easy) {
      var o = used[i], r = cfg.read(o, 'a lesson'), pick = function (l) { l = l.filter(function (v) { return asked.indexOf(String(v)) < 0; }); return l[i % 2 && l.length > 1 ? 1 : 0]; }, n = { hint: 'Look at the first digit after the point.' }, v;
      if (path) { v = pick(r.go % 10 === 0 ? [0.4, 0.2, 0.5, 0.9] : r.go < 10 ? [0.06, 0.02, 0.08] : [0.34, 0.23, 0.53, 0.16]); if (v) { n.go = v; n.trap = 1; if (o.show) n.show = o.show; } }
      else { var best = rounds.concat(alt || []).map(function (q) { return Math.max.apply(null, q.race || [0]); }); v = pick([[0.24, 0.6, 0.35, 0.08], [0.7, 0.07, 0.38, 0.41], [0.06, 0.55, 0.8, 0.62], [0.04, 0.1, 0.08, 0.06]].filter(function (l) { return best.indexOf(Math.max.apply(null, l)) < 0; })); if (v) { n.race = v.slice(0, easy ? 3 : r.vals.length); if (r.ends) n.ends = true; n.trap = Math.max.apply(null, n.race) === n.race[0] ? 2 : 1; } }
      if (!v && easy) return null;
      var D0 = K.build('snail', Object.assign({}, spec, { rounds: used.map(function () { return v ? n : o; }), example: v ? n : o }), cfg).demo(Math.min(i, last - 1), easy); D0.same = !v; return D0;
    };
    return def;
  });

  /* ---- where things are. The path: ten stones from x 12 to 92. The glass: ten pebbles from x 20 to 92 */
  var PX = function (n) { return 12 + n * 0.8; }, LX = function (h) { return 20 + h * 7.2; }, Y1 = 47.5, Y2 = 88, S1 = 1, S2 = 1.62;
  var RX = function (n) { return 33 + n * 0.59; }, lane = function (i, n) { return n > 3 ? 40.5 + i * 17.8 : 44 + i * 23; }, rank = function (v) { var a = v.slice().sort(function (x, y) { return x - y; }), n = a.length, all = a[1] > 0; return { first: all && a[n - 1] > a[n - 2] ? v.indexOf(a[n - 1]) : -1, last: all && a[0] < a[1] ? v.indexOf(a[0]) : -1 }; };
  // the main button in the picture. In a lesson it shows as soon as there is something to check, so the hand has something to press
  var press = function (X, at, t, on) { X.go(at, t); var b = X.demo && X.stage.game && X.stage.game.checkButton; if (b) b.style.display = on ? 'block' : ''; };
  // a clock for one movement; it stops when another one starts (job changes)
  var mover = function (X) { var me = { job: 0 }; me.run = function (ms, step, done) { var mine = me.job; if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected || mine !== me.job) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); }; me.wait = function (ms, fn) { var mine = me.job; X.sk.after(ms, function () { if (mine === me.job && X.stage.el.isConnected) fn(); }); }; return me; };
  // a nose to hold: a sprite that can be dragged anywhere, and a stretch of path under it that calls the nose over. on: pull(x, y), drop(), key(-1 or 1)
  var nose = function (X, id, w, h, band, on, label) {
    var st = X.stage, sp = X.g(st.sprite({ id: id, html: '<div style="width:100%;height:100%;border-radius:50%;cursor:grab"></div>', w: w, h: h, x: 50, y: 50, z: 14, drag: 'free', label: label })), held = false, at = null, k = 0, live = function () { return X.started() && !X.won() && !st.locked; };
    var end = function () { if (st.picked === sp) st._pick(null); if (!held) return; held = false; on.drop(); X.draw(); };
    sp.el.addEventListener('pointermove', function () { if (!live() || !sp.el.classList.contains('sk-held')) return; if (!held) { held = true; on.grab(); } on.pull(sp.x, sp.y); });
    sp.el.addEventListener('pointerup', function () { if (!held && live()) { if (st.picked === sp) st._pick(null); sound('pop'); on.boop(); return; } end(); }); sp.el.addEventListener('pointercancel', end);
    sp.el.addEventListener('keydown', function (e) { var q = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!q || !live()) return; e.preventDefault(); on.grab(); on.key(q); on.drop(); X.draw(); });
    var el = K.touch(st, { x: band[0], y: band[1], w: band[2], h: band[3], z: 9, on: live, start: function (p) { at = p; held = true; on.grab(); }, value: function () { return -1; }, want: function (x, y) { at = [x, y]; k += 1; return k; }, set: function () { on.pull(at[0], at[1]); } });
    if (el) { el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); }
    return { sprite: sp, held: function () { return held; }, to: function (x, y) { sp.setHome(x, y); if (!sp.el.classList.contains('sk-held')) sp.moveTo(x, y, { jump: true }); } };
  };

  /* ------------------------------------------------------------ the trail */
  var trail = function (X) {
    var r = X.r, d = X.d, st = X.stage, M = mover(X), a = 0, bad = false, ate = 0, swing = 0, tip = null, late = null;
    var A = { b: 0, h: 0, up: 0, roll: 0, q: 0 }, BACK = K.view(X, 0, 26, 100, 98, 3), SNAIL = K.view(X, 0, 26, 100, 98, 4), FRONT = K.view(X, 0, 26, 100, 98, 5), WARM = K.view(X, 0, 26, 100, 98, 6, true), Wn = null, Sm = null, Bg = null, slime = null;
    var help = function () { return X.teach >= 2 || X.help || X.won(); }, tell = function () { return X.teach >= 1 || X.help || X.won(); };
    // the two snails: a small one on the path, and the same one, big, in the glass
    SNAIL.set('<defs><clipPath id="snC"><rect x="4.400" y="66" width="91.200" height="33.600" rx="5"/></clipPath></defs><path data-p="sl0" fill="none" stroke="#d6fbf4" stroke-width="1.700" stroke-linecap="round" opacity=".95"/><path data-p="sl1" fill="none" stroke="#7fd6cf" stroke-width=".5" stroke-linecap="round" stroke-dasharray=".1 2.600"/>' + body({ id: 'sm', hue: HUES[0], s: S1 }) + '<g clip-path="url(#snC)"><path data-p="sl2" fill="none" stroke="#d6fbf4" stroke-width="2.600" stroke-linecap="round" opacity=".95"/>' + body({ id: 'bg', hue: HUES[0], s: S2 }) + '</g>');
    var root = SNAIL.sprite.el.querySelector('svg'); slime = ['sl0', 'sl1', 'sl2'].map(function (q) { return root.querySelector('[data-p="' + q + '"]'); }); Sm = grip(root, 'sm', { s: S1 }); Bg = grip(root, 'bg', { s: S2 });
    var wear = function () { Sm.wear(X.pick()); Bg.wear(X.pick()); }, mood = function (m) { Sm.face(m); Bg.face(m); }; wear();
    var show = function () {
      var bx = PX(A.b), hx = PX(A.h); Sm.pose(Y1, bx, hx, A.up, A.roll, A.q); Bg.pose(Y2, LX(A.b - a), LX(A.h - a), A.up * (A.lens ? 1 : 0.35), A.roll, A.q);
      var x1 = Math.max(12, bx - 9), e = A.b > 0 ? 'M12 ' + (Y1 + 0.5) + 'H' + f(x1) : ''; slime[0].setAttribute('d', e); slime[1].setAttribute('d', e); slime[2].setAttribute('d', A.b > a || a > 0 ? 'M' + (a > 0 ? 3 : 20) + ' ' + (Y2 + 0.4) + 'H' + f(Math.max(a > 0 ? 3 : 20, LX(A.b - a) - 12)) : '');
    };
    var place = function () { if (!top || !low) return; top.to(PX(d.n), Y1 - 5); low.to(LX(d.n - a), Y2 - 10); };
    var clean = function () { M.job += 1; X.wave += 1; bad = false; ate = 0; tip = null; X.say(X.askFor()); };
    var grab = function (lens) { return function () { clean(); if (late) late(); A.b = d.n; A.h = d.n; A.roll = A.q = 0; A.lens = lens; mood('pull'); sound('pop'); X.draw(); }; };
    var set = function (n) { if (n === d.n) return; d.n = n; d.moved = n > 0; sound(n % 10 === 0 || !A.lens ? 'pop' : 'tick'); if (!A.lens) a = Math.min(90, Math.floor(n / 10) * 10); X.draw(); st.changed(); };
    var pull = function (x, y) {
      if (A.lens) { A.h = a + lim((x - 20) / 7.2, 0, 10); A.up = lim(Y2 - 9 - y, -1, 2.6); set(a + Math.round(A.h - a)); }
      else { var h = d.n % 10, v = lim((x - 12) / 0.8, 0, 100); A.h = v; A.up = lim(Y1 - 5 - y, -1, 6); set(lim(Math.round((v - h) / 10), 0, h ? 9 : 10) * 10 + h); }
      show();
    };
    // the finger lets go: the shell rolls after the nose, a little too far, and sits down with a wobble
    var drop = function () {
      var b0 = A.b, h0 = A.h, up0 = A.up, n = d.n, far = Math.abs(n - b0), turns = far < 6 ? 0 : (n > b0 ? 1 : -1) * Math.max(1, Math.round(far / 34)), over = A.lens && n % 10 === 0 && n > a; M.job += 1; a = Math.min(90, Math.floor(n / 10) * 10); place();
      if (over) { tip = 'ten'; if (tell()) X.say('Ten pebbles make one whole stone!'); } if (far) sound('chop');
      M.run(far ? lim(300 + far * 8, 320, 760) : 160, function (k) { var e = back(k), s = n > b0 ? 1 : -1; A.b = b0 + (n - b0) * e; A.h = h0 + (n - h0) * ease(k * 3) + Math.max(0, (A.b - n) * s) * s * 1.1; A.up = up0 * (1 - ease(k * 3)); A.roll = turns * 360 * ease(k); A.q = k > 0.7 ? 0.14 * Math.sin((k - 0.7) / 0.3 * Math.PI) : 0; show(); }, function () { A.b = A.h = n; A.up = A.roll = A.q = 0; mood('idle'); show(); if (far > 5) fx.boom(st, 'dust', PX(n) - 5, Y1, { n: 8, size: 0.7 }); });
    };
    var boop = function () { X.wave += 1; mood('yum'); X.say(['Hee hee, that tickles!', 'Boop! Now pull.', 'My nose is a bit sticky.'][swing % 3]); M.job += 1; A.b = A.h = d.n; M.run(420, function (k) { A.h = d.n + Math.sin(k * Math.PI) * (A.lens ? 2 : 3); show(); }, function () { mood('idle'); show(); }); X.later(1800, function () { X.say(X.askFor()); }); };
    var low = nose(X, 'nose2', 18, 20, [4, 67, 92, 32], { grab: grab(true), pull: pull, drop: drop, boop: function () { A.lens = true; boop(); }, key: function (q) { set(lim(d.n + q, 0, 100)); A.h = d.n; if (d.n < a || d.n > a + 10) a = Math.min(90, Math.floor(d.n / 10) * 10); } }, 'The nose in the glass. Pull it over the pebbles, or press the arrow keys. One pebble is 0.01.');
    var top = nose(X, 'nose', 12, 13, [2, 35, 96, 25], { grab: grab(false), pull: pull, drop: drop, boop: function () { A.lens = false; boop(); }, key: function (q) { set(lim(d.n + q * 10, d.n % 10, d.n % 10 ? 90 + d.n % 10 : 100)); A.h = d.n; } }, 'The nose of the snail. Pull it over the stones, or press the arrow keys. One stone is 0.1.');

    /* ---- the warm-up: a snail in its underpants, and a nose to boop */
    if (X.gate && X.step() < 2) {
      WARM.set(D.oval(47, 92.6, 34, 2.6, 'rgba(40,80,20,.25)') + body({ id: 'wm', hue: HUES[0], s: 3.1 }) + '<g data-p="towel"></g>'); Wn = grip(WARM.sprite.el.querySelector('svg'), 'wm', { s: 3.1 }); Wn.wear(null); Wn.face('bleh'); Wn.pose(92, 52, 52, 0, 0, 0);
      X.play({ html: '<div style="width:100%;height:100%;border-radius:50%;cursor:pointer"></div>', w: 26, h: 34, x: 53, y: 72, z: 14, label: 'The nose. Tap it!', hand: [56, 84], onTap: function (k) { M.job += 1; Wn.face(k > 2 ? 'yum' : 'pull'); fx.boom(st, 'star', 56, 76, { n: 7, size: 0.8 }); M.run(520, function (q) { Wn.pose(92, 52, 52 + Math.sin(q * Math.PI) * (7 + k * 7), 0, 0, 0.1 * Math.sin(q * Math.PI)); }, function () { Wn.face('idle'); }); } });
      // the hand shows how a pull goes: from the nose to the place, again and again
    }
    if (X.teach >= 1 && !X.demo) X.sk.every(1500, function () { swing += 1; if (X.started() && !X.won() && !top.held() && !low.held()) X.draw(); });

    /* ---- drawing */
    var stones = function () {
      var s = D.path('M' + PX(a) + ' 53L20 66H92L' + PX(a + 10) + ' 53z', '#fff8dc', 'opacity=".55"') + D.line(PX(a), 53, 20, 66, '#b98a4e', 0.3, 'stroke-dasharray="1 1"') + D.line(PX(a + 10), 53, 92, 66, '#b98a4e', 0.3, 'stroke-dasharray="1 1"'), i, x;
      s += D.oval(52, 54, 43, 1.6, 'rgba(50,90,30,.25)'); for (i = 0; i < 10; i++) { x = PX(i * 10); s += D.rect(x + 0.2, Y1 + 0.7, 7.6, 5, '#a88757', 1.5) + D.rect(x + 0.2, Y1, 7.6, 4.900, i * 10 === a ? '#ffd873' : i % 2 ? '#ecd8b2' : '#f6e7c8', 1.5) + D.rect(x + 1.2, Y1 + 0.6, 4, 0.8, '#ffffff', 0.4, 'opacity=".5"'); }
      for (i = 0; i <= 10; i++) { x = PX(i * 10); s += D.line(x, Y1 + 0.8, x, Y1 + 6.4, '#7a4a2a', i % 5 ? 0.45 : 0.8); if (tell() || i % 5 === 0) s += K.txt(x, Y1 + 10.4, fmt(i * 10), i % 5 ? 3.4 : 4.3, INK); }
      // the glass, and the one stone in it
      s += D.rect(2.6, 64.400, 94.800, 37, '#7a4a2a', 6.6) + D.rect(2.6, 63.800, 94.800, 36.600, '#d99a4e', 6.6) + D.rect(4.4, 65.600, 91.200, 34, '#dff3d3', 5) + D.path('M4.400 80q24 -7 48 -3t43.200 -2v13h-91.200z', '#c5e8a8');
      [9, 31, 58, 86].forEach(function (q, k) { s += D.path('M' + q + ' 88q-1 -8 -4 -12M' + q + ' 88q1 -9 5 -13', 'none', 'stroke="#a5d683" stroke-width="' + (1.3 + k % 2 * 0.4) + '"'); });
      s += D.rect(4.4, Y2, 15.200, 11.600, a > 0 ? '#ecd8b2' : '#a3d67c', 1); s += D.rect(92, Y2, 3.6, 11.600, a < 90 ? '#ecd8b2' : '#a3d67c', 0.6); s += D.rect(20.2, Y2, 71.600, 11.600, '#ffd873', 1.6) + D.rect(20.2, Y2 + 8.2, 71.600, 3.4, '#eec25c', 1);
      for (i = 0; i < 10; i++) { x = LX(i) + 3.6; s += D.oval(x, Y2 + 3.1, 3.15, 2.5, '#b98f3e', 'opacity=".55"') + D.oval(x, Y2 + 2.4, 3.15, 2.4, i % 2 ? '#dfe7ee' : '#f7fafc') + D.oval(x - 0.8, Y2 + 1.5, 1.2, 0.55, '#ffffff'); if (help() && i < d.n - a) s += K.txt(x, Y2 + 3.9, i + 1, 3.5, '#5b6b7a'); }
      if (tell()) s += K.txt(20, Y2 + 9.900, fmt(a), 4.2, INK) + K.txt(91, Y2 + 9.900, fmt(a + 10), 4.2, INK, 'end');
      return s;
    };
    var wiggly = function (x, y, n, m) { var s = '', i, c = ['#8fce4e', '#b4e06a']; for (i = 0; i < n; i++) s += '<g class="k-bob" style="animation-delay:-' + f(i * 0.22) + 's">' + D.circ(x + i * 3.9, y - 2.9 - (i % 2) * 0.7, 2.7, c[i % 2], 'stroke="#5f9a35" stroke-width=".4"') + D.oval(x + i * 3.9 - 0.7, y - 4.1 - (i % 2) * 0.7, 0.9, 0.5, '#ffffff', 'opacity=".6"') + '</g>'; var hx = x + n * 3.9 + 0.3, hy = y - 4.2; return s + '<g class="k-bob">' + D.path('M' + (hx - 0.8) + ' ' + (hy - 2.6) + 'q-.8 -1.800 -2 -2.200M' + (hx + 1) + ' ' + (hy - 2.6) + 'q.6 -1.900 1.900 -2.300', 'none', 'stroke="#5f9a35" stroke-width=".5"') + D.circ(hx, hy, 3.3, '#ff9d5c', 'stroke="#c96a2c" stroke-width=".4"') + P.face(hx + 0.4, hy - 0.5, 0.56, m || 'happy') + '</g>'; };
    var fat = function () { return 1 + (X.memo.fat || 0); };
    return {
      draw: function () {
        if (WARM.sprite) { if (X.step() === 2) WARM.set(''); else if (Wn) Wn.wear(X.step() === 1 ? X.pick() : null); }
        BACK.set(stones()); var s = '', x = lim(PX(d.n), 12, 90), lf = PX(r.go);
        if (help() && !bad && X.started() && !X.won()) s += PLANK(x, 32.4, fmt(d.n).length * 2.6 + 6, fmt(d.n), 5, '#fff3cf') + D.poly([[x - 1.2, 34.900], [x + 1.2, 34.900], [x, 36.6]], '#a86f3c');
        s += PLANK(82, 62.500, 28, r.frac && tell() ? 'stone: 1/10' : 'stone: 0.1', 3.9) + PLANK(56, 101.500, 33, r.frac && tell() ? 'pebble: 1/100' : 'pebble: 0.01', 3.9);
        if (tip === 'ten' && tell()) s += D.rect(PX(d.n) - 7.8, Y1, 7.6, 4.9, 'none', 1.5, 'stroke="#ff8a3d" stroke-width=".9" class="k-glow"');
        if (bad) s += '<g class="k-pop">' + D.pic('🥬', lf, Y1 - 4.6, 9) + '</g>' + PLANK(lim(lf, 13, 87), 31.2, 16, fmt(r.go), 5, '#fff3cf');
        if (ate && ate < 4) { s += '<g>' + D.pic('🥬', PX(r.go) + 4, Y1 - 3.8, 8 - ate * 1.9) + '</g><g>' + D.pic('🥬', LX(r.go - a) + (r.go - a > 8 ? -2 : 7), Y2 - 7, 17 - ate * 4) + '</g>'; }
        s += D.path('M1 118q14 -5 30 -1.500t18 -1q-6 6 -20 6.500t-28 -4z', '#6fbc52', 'stroke="#4f9a3c" stroke-width=".5"') + D.path('M2 118q22 -2 46 -2.500', 'none', 'stroke="#4f9a3c" stroke-width=".5"');
        if (X.memo.fly === 2) s += '<g class="k-bob">' + D.pic('🦋', r.go > 50 ? 24 : 76, 36, 17) + '</g>'; if (!X.memo.fly) s += wiggly(8, 118.4, fat(), X.won() ? 'chew' : 'happy');
        FRONT.set(s); show(); place(); press(X, [73, 113, 46, 13], 'Munch!', d.moved);
      },
      point: function () {
        var t = Math.floor(r.go / 10), h = r.go % 10, n = d.n, T = Math.floor(n / 10), H = n % 10, go = swing % 2; if (X.teach < 2 && d.moved || top.held() || low.held()) return null;
        if (T !== t && !(T > t && H && !t)) return [PX(n) + (go ? (X.teach >= 2 ? (t - T) * 8 : 13) : 0), Y1 - 3]; if (H !== h) return [LX(H) + (go ? (X.teach >= 2 ? (h - H) * 7.2 : 13) : 0), Y2 - 8]; return null;
      },
      picked: function () { wear(); sound('pop'); fx.boom(st, 'spark', 35, 74, { n: 16 }); },
      begin: function () { WARM.set(''); wear(); show(); },
      miss: function () {
        M.job += 1; A.b = A.h = d.n; A.up = A.roll = A.q = 0; bad = true; a = Math.min(90, Math.floor(d.n / 10) * 10); mood('bleh'); fx.boom(st, 'dust', PX(d.n), Y1, { n: 10 }); fx.shake(st, 0.6); X.say(X.solo ? 'Bleh, I licked a rock! The leaf is over there.' : 'Bleh, a rock! This is ' + fmt(d.n) + '. The leaf is at ' + fmt(r.go) + '.');
        late = function () { late = null; mood('idle'); }; M.wait(4800, function () { bad = false; if (late) late(); X.say(X.askFor()); X.draw(); });
      },
      win: function () {
        var n = r.go; M.job += 1; bad = false; A.b = A.h = n; A.up = A.roll = A.q = 0; a = Math.floor(n / 10) * 10; ate = 1; mood('yum'); X.say(fmt(n) + '! Yum!');
        [260, 560, 860].forEach(function (ms, i) { M.wait(ms, function () { mood(i % 2 ? 'yum' : 'idle'); ate = i + 2; sound('chop'); fx.boom(st, 'petal', LX(n - a) + 4, Y2 - 8, { n: 7, size: 0.7, colors: ['#8fce4e', '#c5ea84'] }); X.draw(); }); });
        M.wait(1150, function () { mood('idle'); X.say(fmt(n) + '! Yum. Burp!'); fx.boom(st, 'bubble', LX(n - a) + 4, Y2 - 10, { n: 9 }); sound('toot'); if (X.demo) return; fx.fly(st, '🥬', [PX(n), Y1 - 4], [14 + fat() * 3.9, 113], { size: 7, high: 6, then: function () { X.memo.fat = (X.memo.fat || 0) + 1; X.draw(); } }); });
        if (X.solo) M.wait(2300, function () { X.say('Look at the caterpillar!'); X.memo.fly = 1; fx.boom(st, 'spark', 22, 112, { n: 40, size: 1.3 }); X.draw(); fx.fly(st, '🦋', [22, 108], [r.go > 50 ? 24 : 76, 36], { size: 30, ms: 2100, high: 26, then: function () { X.memo.fly = 2; X.draw(); } }); fx.finale(X, ['#ff9fc0', '#ffd95c', '#8fce4e', '#c9b2ff']); });
      }
    };
  };

  /* ------------------------------------------------------------ the race */
  var race = function (X) {
    var r = X.r, d = X.d, st = X.stage, M = mover(X), n = r.vals.length, R = [], ran = false, end = false, swing = 0, FANS = ['🐞', '🐝', '🐛', '🐜', '🦋', '🐸'];
    var BACK = K.view(X, 0, 26, 100, 98, 3, true), SNAIL = K.view(X, 0, 26, 100, 98, 4, true), FRONT = K.view(X, 0, 26, 100, 98, 5), WEAR = ['🍩', '🍉', '⚽', '🥐'], s0 = 0.93;
    var help = function () { return X.teach >= 2 || X.help || X.won(); }, tell = function () { return X.teach >= 1 || X.help || X.won(); };
    SNAIL.set(r.vals.map(function (v, i) { return '<path data-p="t' + i + '" fill="none" stroke="#d6fbf4" stroke-width="1.700" stroke-linecap="round" opacity=".95"/>' + body({ id: 's' + i, hue: HUES[i], s: s0 }); }).join('')); var root = SNAIL.sprite.el.querySelector('svg');
    r.vals.forEach(function (v, i) { var q = grip(root, 's' + i, { s: s0 }); q.wear(WEAR[i]); R.push({ q: q, y: lane(i, n), b: 0, h: 0, up: 0, roll: 0, trail: root.querySelector('[data-p="t' + i + '"]') }); if (X.gate && X.step() < 2) q.face('sleep'); });
    var show = function (i) { (i == null ? R : [R[i]]).forEach(function (o) { o.q.pose(o.y, RX(o.b), RX(o.h) + (o.wake || 0), o.up, o.roll, 0); o.trail.setAttribute('d', o.b > 3 ? 'M33 ' + (o.y + 0.5) + 'H' + f(Math.max(33, RX(o.b) - 9)) : ''); }); };
    var rate = function () { var q = rank(d.at); d.first = q.first; d.last = q.last; d.moved = d.at.filter(function (v) { return v > 0; }).length >= n - 1; }, place = function () { R.forEach(function (o, i) { if (o.nose && !o.nose.held()) o.nose.to(RX(ran ? r.vals[i] : d.at[i]), o.y - 5); }); };
    var tidy = function (keep) { if (!ran) return; ran = end = false; R.forEach(function (o, i) { o.b = 0; o.roll = o.up = 0; if (i !== keep) o.h = 0; o.q.face('idle'); d.at[i] = 0; }); rate(); show(); };
    r.vals.forEach(function (v, i) {
      var o = R[i], put = function (k) { k = lim(Math.round(k), 0, 100); if (k === d.at[i]) return; if (Math.floor(k / 10) !== Math.floor(d.at[i] / 10)) sound('pop'); d.at[i] = k; rate(); X.draw(); st.changed(); };
      o.nose = nose(X, 'n' + (i + 1), 13, 14, [18, o.y - 11, 82, n > 3 ? 14.5 : 17], {
        grab: function () { M.job += 1; X.wave += 1; X.say(X.askFor()); if (ran) { o.h = r.vals[i]; tidy(i); } R.forEach(function (p, j) { p.up = 0; if (j !== i) p.h = d.at[j]; p.q.face('idle'); }); o.q.face('pull'); show(); X.draw(); },
        pull: function (x, y) { o.h = lim((x - 33) / 0.59, 0, 101); o.up = lim(o.y - 5 - y, -1, 5); put(o.h); show(i); },
        drop: function () { var h0 = o.h, u0 = o.up; o.q.face('idle'); place(); M.run(260, function (k) { o.h = h0 + (d.at[i] - h0) * k + Math.sin(k * 9) * (1 - k) * 1.6; o.up = u0 * (1 - ease(k)); show(i); }, function () { o.h = d.at[i]; o.up = 0; show(i); }); },
        boop: function () { X.wave += 1; o.q.face('yum'); M.job += 1; M.run(400, function (k) { o.wake = Math.sin(k * Math.PI) * 4; show(i); }, function () { o.wake = 0; o.q.face('idle'); show(i); }); X.say(['Hee hee! Pull it.', 'Boop! I am ready.', 'Sticky nose, sorry.', 'Zoom zoom!'][i]); X.later(1700, function () { X.say(X.askFor()); }); },
        key: function (q) { o.h = lim(o.h + q * 5, 0, 100); put(o.h); }
      }, 'The nose of racer ' + (i + 1) + ', with the number ' + fmt(v) + '. Pull it along, or press the arrow keys.');
    });
    // the race itself: every nose snaps to its real number, then the shells roll there, all at the same speed, so the furthest one is the last to stop
    var go = function (then) {
      ran = true; end = false; place(); var h0 = R.map(function (o) { return o.h; }); R.forEach(function (o, i) { o.b = 0; o.up = 0; o.q.face(Math.abs(h0[i] - r.vals[i]) > 14 ? 'bleh' : 'pull'); }); sound('toot');
      M.run(380, function (k) { R.forEach(function (o, i) { o.h = h0[i] + (r.vals[i] - h0[i]) * back(k); }); show(); }, function () {
        var top = r.vals[r.win], ms = X.demo ? 300 + top * 8 : 700 + top * 17, was = R.map(function () { return false; }); X.draw();
        M.run(ms, function (k) { var v = k * top; R.forEach(function (o, i) { var t = r.vals[i]; o.b = Math.min(v, t); o.h = t + (v > t && !was[i] ? 3 : 0); o.roll = o.b < t ? o.b * 11 : 0; if (v >= t && !was[i]) { was[i] = true; o.q.face('idle'); sound(i === r.win ? 'ding' : 'tick'); fx.boom(st, 'dust', RX(t) - 4, o.y, { n: 7, size: 0.7 }); } }); show(); }, function () { R.forEach(function (o, i) { o.b = o.h = r.vals[i]; o.roll = 0; }); if (r.ends) R[r.lose].q.face('sleep'); R[r.win].q.face('yum'); end = true; show(); X.draw(); then(); });
      });
    };
    if (X.gate && X.step() < 2) X.play({ emoji: '🔔', size: 8, x: 50, y: 106, label: 'The start bell', hand: [57, 112], onTap: function (k, sp) { sp.shake(); sound('ding'); M.job += 1; R.forEach(function (o, i) { if (i < k * 2 || k > 2) o.q.face(k > 2 ? 'pull' : 'yum'); }); M.run(460, function (q) { R.forEach(function (o, i) { o.wake = i < k * 2 || k > 2 ? Math.sin(q * Math.PI) * (6 + k * 5) : 0; }); show(); }, function () { R.forEach(function (o) { o.wake = 0; }); if (X.started()) R.forEach(function (o) { o.q.face('idle'); }); show(); }); } });
    if (X.teach >= 1 && !X.demo) X.sk.every(1500, function () { swing += 1; if (X.started() && !X.won() && !ran) X.draw(); });
    var card = function (i) { var y = R[i].y - 10.4, on = !ran && d.first === i, sub = help(); return D.rect(8.2, y + 9, 1.8, 3.6, '#8a5a36', 0.4) + D.rect(1.8, y + 0.8, 14.8, 10, '#a86f3c', 2) + D.rect(1.8, y, 14.8, 10, on ? '#ffe28a' : '#fff8e6', 2, 'stroke="#c98f55" stroke-width=".5"') + K.txt(9.2, y + (sub ? 5.2 : 6.9), fmt(r.vals[i]), sub ? 5 : 5.6, INK) + (sub ? K.txt(9.2, y + 8.9, two(r.vals[i]), 3.2, '#a0673a') : ''); };
    var seen = {}, hang = function (e, i, v, s) { var k = i + '|' + (s || 0), now = Date.now(); if (seen[e] !== k) { seen[e] = k; seen[e + 't'] = now; } return '<g' + (now - seen[e + 't'] < 330 ? ' class="k-pop"' : '') + '>' + D.pic(e, Math.min(96, RX(v) + 6.4), R[i].y - 6, s || 6.4) + '</g>'; };
    return {
      draw: function () {
        var s = '', i, j, x, y, t = tell(), lowest = lane(n - 1, n);
        for (i = 0; i < n; i++) { y = R[i].y; s += D.oval(56, y + 4.4, 43, 1.3, 'rgba(50,90,30,.25)') + D.rect(19, y + 0.6, 79, 4, '#a88757', 2) + D.rect(19, y, 79, 3.9, i % 2 ? '#ecd8b2' : '#f6e7c8', 2) + D.rect(33, y, 59, 3.9, i % 2 ? '#f3dfb8' : '#fbedcf', 0.6); for (j = 0; j <= 10; j++) { x = RX(j * 10); if (t || j % 5 === 0) s += D.line(x, y + 0.5, x, y + (j % 5 ? 3 : 4.2), '#7a4a2a', j % 5 ? 0.35 : 0.8); } }
        for (j = 0; j <= 10; j++) if (t || j % 5 === 0) s += K.txt(RX(j * 10), lowest + 8.4, fmt(j * 10), j % 5 ? 2.8 : j === 5 && t ? 3.300 : 4, INK); BACK.set(s); s = '';
        for (i = 0; i < n; i++) s += card(i);
        if (!ran && help() && X.started()) R.forEach(function (o, k) { if (d.at[k] > 0 && o.nose.held()) s += PLANK(lim(RX(d.at[k]), 10, 90), o.y - 14.500, fmt(d.at[k]).length * 2.4 + 5, fmt(d.at[k]), 4.4, '#fff3cf'); });
        if (!ran && d.moved) { if (d.first >= 0) s += hang(X.pick(), d.first, d.at[d.first]); if (r.ends && d.last >= 0) s += hang('🛏️', d.last, d.at[d.last]); }
        if (end) { s += hang(X.pick(), r.win, r.vals[r.win], 9); if (r.ends) s += hang('🛏️', r.lose, r.vals[r.lose], 8); }
        for (i = 0; i <= (X.memo.fans || 0); i++) s += '<g class="k-bob" style="animation-delay:-' + f(i * 0.37) + 's;animation-duration:' + (ran ? '.5s' : '2.4s') + '">' + D.pic(FANS[i % 6], 6.500 + i * 7.6, 115.500 - (i % 2) * 1.500, 7) + '</g>';
        FRONT.set(s); show(); place(); press(X, [73, 113.5, 46, 12], 'Race!', d.moved);
      },
      point: function () { if (ran || R.some(function (o) { return o.nose.held(); })) return null; var i, k = -1; for (i = 0; i < n && k < 0; i++) if (!d.at[i]) k = i; if (k < 0 || X.teach < 2 && k > 0) return null; return [RX(0) + (swing % 2 ? (X.teach >= 2 ? r.vals[k] * 0.59 : 14) : 0), R[k].y - 3]; },
      picked: function () { sound('pop'); fx.boom(st, 'spark', 50, 60, { n: 14 }); },
      begin: function () { R.forEach(function (o) { o.q.face('idle'); }); X.draw(); },
      miss: function () {
        M.job += 1; var f1 = d.first, w = r.win, l = r.lose; go(function () { var q = f1 !== w ? w : l, v = r.vals[q], z = two(v) === fmt(v) ? '' : ' It is ' + two(v) + '.'; X.say(X.solo ? (q === w ? 'Look who went further!' : 'Look who came last!') : fmt(v) + (q === w ? ' went the furthest!' : ' came last!') + z); fx.boom(st, 'star', RX(v), R[q].y - 6, { n: 14 }); M.wait(4400, function () { tidy(); X.say(X.askFor()); X.draw(); }); });
      },
      win: function () {
        M.job += 1; go(function () { var v = r.vals[r.win], x = RX(v), y = R[r.win].y; X.say(fmt(v) + ' wins!' + (r.ends ? ' And ' + fmt(r.vals[r.lose]) + ' gets a nap.' : '')); fx.boom(st, 'confetti', x, y - 4, { n: 46 }); fx.boom(st, 'star', x, y - 6, { n: 16 }); fx.punch(st, x, y - 5, 1.06); sound('yes'); if (!X.demo) { X.memo.fans = (X.memo.fans || 0) + 1; X.draw(); } if (X.solo) { fx.finale(X, ['#ff9fc0', '#ffd95c', '#8fce4e', '#aed4f7']); } });
      }
    };
  };
})();
