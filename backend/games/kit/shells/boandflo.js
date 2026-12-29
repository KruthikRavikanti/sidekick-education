/* Sidekick game shell: boandflo. Bo and Flo, two seals with a little circus on a pier by the sea. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Bo (a low horn, coral balls) and Flo (a high bell, teal balls) do the tricks. Gulliver the gull wants all the hats: one more after every win.
   Every round is one kind of trick:
     share: 5, done: [[4, 1]]          share 5 balls, a way that is not on a poster yet. The posters show the child's own ways when there are any.   trap: 'same' or [2, 1] (two left in the basket)
     hat: 5, show: 3                   5 balls in all, 3 are Bo's. How many are under Flo's hat? Stick that many on it.        trap: 8 (adds)
     sign: 8                           8 = ? + ?   Turn the reels, then the seals do what the sign says.                       trap: [8, 3] (parts too big)
     watch: [4, 2]                     the seals show 4 and 2: write the whole sentence.                                       trap: [-1, 4, 2] (no whole)
     draw: [3, 4]                      print the show on a poster, dot for dot.                                                trap: [7, 4]
     pups: [2, 3], start: 2            2 balls and 3 balls go in the magic hat. Call one pup for each ball.                    trap: 4
     hop: [5, 2]                       Bo stands on step 5 and hops down 2. Put the pillow where he lands.                     trap: 4 (counts step 5 as a hop)
     hop: [5, 2], pal: [4, 3]          Flo hops too, from lower down.                                                           trap: [4, 2]
     twirl: [8, 3]                     Bo's baton is 8 and 3. Make Flo's: 3 and how many? Then it turns round on top of his.   trap: 7
     flag: [8, 3]                      8 + 3 = 11. The baton turns round. Slide the flag to where it ends now.                 trap: 10
     photos: ['5 + 2 = 3'], ok: ['2 + 3 = 5']     the family stands mixed up: swap two until every photo is true. All different.   trap: ['5 + 3 = 2']
   Round keys: one of the lines above; trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky (day dawn sunset night studio), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'day', A = '#ff5a5f', B = '#12b5a6', N = '#ffc531', INK = '#4a2408';
  var SKY = {
    day: { sky: ['#4fbdf0', '#a9e4f7', '#fff1cf'], sea: '#1f9fc4', deck: '#ffd79a', flap: ['#ff6b5e', '#fff3df'], floor: '#8a4b2f' },
    dawn: { sky: ['#8ed1f0', '#ffd3d6', '#ffe9cf'], sea: '#3bb7c4', deck: '#ffe3c2', flap: ['#19b3a6', '#fff8ea'], floor: '#2c6f78' },
    sunset: { sky: ['#7a4fb0', '#ff8f7a', '#ffd98a'], sea: '#a4508f', deck: '#ffc88a', flap: ['#ffb52e', '#8e3f8f'], floor: '#5c2a63' },
    night: { sky: ['#17184a', '#3d3488', '#8a4fa8'], sea: '#26468f', deck: '#8f79c9', flap: ['#ff5a8a', '#ffd9a0'], floor: '#221a4d', stars: true },
    studio: { sky: ['#ffcf6b', '#ffdf96', '#fff0c9'], sea: '#f3a24e', deck: '#e98b5b', flap: ['#c8453f', '#ffe9c7'], floor: '#7d2f34', inside: true }
  };

  // ------------------------------------------------------------ the two seals, the balls, the gull
  var TONE = { bo: ['#8ba3cf', '#e3eaf8', A], flo: ['#f2b287', '#fff1e2', B], pup: ['#dfe6f3', '#ffffff', N], pup2: ['#b9a58f', '#f3e7d8', '#ff8a3d'] };
  // the head alone, 20 wide, middle at 0, 0
  var head = function (t, mood) {
    var c = t[0], a = P.grad([P.light(c, 0.45), c, P.dark(c, 0.16)], 'ball'), ink = '#2a2038', eye = mood === 'sing' || mood === 'yay' ? D.path('M-7 -1.600q2.200 -3 4.200 0M2.800 -1.600q2 -3 4.200 0', 'none', 'stroke="' + ink + '" stroke-width="1.100"') : '<g class="lk-blink" style="transform-origin:0 -2px">' + [-4.900, 4.900].map(function (x) { return D.oval(x, -2, 2.100, mood === 'wow' ? 2.900 : 2.500, ink) + D.circ(x + 0.750, -3, 0.800, '#ffffff') + D.circ(x - 0.700, -1.100, 0.380, '#ffffff', 'opacity=".8"'); }).join('') + '</g>';
    var mouth = mood === 'sad' ? D.path('M-1.700 6.600q1.700 -1.600 3.400 0', 'none', 'stroke="' + ink + '" stroke-width=".7"') : mood === 'wow' ? D.oval(0, 6.400, 1.300, 1.700, '#7c2f4d') : mood === 'sing' || mood === 'yay' ? D.path('M-2.900 4.600q2.900 1.200 5.800 0 -.4 4 -2.900 4t-2.900 -4z', '#7c2f4d') + D.oval(0, 7.500, 1.400, 0.800, '#ff8fa3') : D.path('M-2.400 4.700q1.200 1.300 2.400 0 1.200 1.300 2.400 0', 'none', 'stroke="' + ink + '" stroke-width=".7"');
    return a.def + D.oval(-9.300, 1, 1.200, 2.100, P.dark(c, 0.2), 'transform="rotate(24 -9.300 1)"') + D.oval(9.300, 1, 1.200, 2.100, P.dark(c, 0.2), 'transform="rotate(-24 9.300 1)"') + D.oval(0, 0, 10, 9.200, a.url) + D.oval(-4.600, -6, 1.100, 0.600, P.light(c, 0.5), 'opacity=".8"') + D.oval(4.600, -6, 1.100, 0.600, P.light(c, 0.5), 'opacity=".8"')
      + mouth + D.oval(-2.300, 2.800, 3, 2.300, t[1]) + D.oval(2.300, 2.800, 3, 2.300, t[1]) + D.path('M-1.700 .7q1.700 -1 3.400 0 -.4 1.700 -1.700 1.900 -1.300 -.2 -1.700 -1.900z', ink) + D.path('M-5 2.600l-4.600 -.8M-5 3.500l-4.400 .9M5 2.600l4.600 -.8M5 3.500l4.400 .9', 'none', 'stroke="#ffffff" stroke-width=".35" opacity=".9"') + D.oval(-7.200, 2.400, 1.500, 1, '#ff8aa0', 'opacity=".5"') + D.oval(7.200, 2.400, 1.500, 1, '#ff8aa0', 'opacity=".5"') + eye;
  };
  // a whole seal sitting on (x, y): about 26 wide, 37 tall at s = 1. o: mood, l and r (flippers, 0 down to 150 up), tilt, more
  var seal = function (x, y, s, who, o) {
    o = o || {}; var t = TONE[who], c = t[0], a = P.grad([P.light(c, 0.35), c, P.dark(c, 0.18)], 'ball'), d = P.dark(c, 0.14), fin = function (sx, ang) { return '<g transform="translate(' + 7.600 * sx + ' -16.500) scale(' + sx + ' 1) rotate(' + -ang + ')">' + D.path('M-1 -2.600q6 .4 9.400 7.600 .8 3.400 -2.400 2.400 -5.400 -.6 -7.600 -5.600z', d) + '</g>'; };
    return P.at(x, y, s, a.def + D.oval(0, 0.6, 13, 2, 'rgba(30,14,40,.2)') + D.path('M-6 0q-5 -4.400 -11 -3.400 -1.400 3 3 4.600zM6 0q5 -4.400 11 -3.400 1.400 3 -3 4.600z', d) + D.path('M0 -25q7.400 0 9.800 11 2.400 9.600 1 12.200 -2.600 3 -10.800 3t-10.800 -3q-1.400 -2.600 1 -12.200 2.400 -11 9.800 -11z', a.url) + D.oval(0, -6.600, 6.600, 7, t[1], 'opacity=".8"')
      + fin(-1, o.l || 0) + fin(1, o.r || 0) + '<g transform="rotate(' + (o.tilt || 0) + ' 0 -20)"><g transform="translate(0 -27)">' + head(t, o.mood || 'happy') + '</g>' + D.path('M0 -17.200l-4.600 -2.200v4.400zM0 -17.200l4.600 -2.200v4.400z', t[2], 'stroke="' + P.dark(t[2], 0.2) + '" stroke-width=".3"') + D.circ(0, -17.200, 1.100, P.light(t[2], 0.3)) + '</g>', o.more);
  };
  var DEFS = '<defs>' + [['A', A], ['B', B], ['N', N]].map(function (q) { return '<radialGradient id="ss' + q[0] + '" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="' + P.light(q[1], 0.5) + '"/><stop offset=".55" stop-color="' + q[1] + '"/><stop offset="1" stop-color="' + P.dark(q[1], 0.25) + '"/></radialGradient>'; }).join('') + '</defs>';
  // a ball. k: 'A' stripes (Bo), 'B' a star (Flo), 'N' not taken yet
  var ball = function (x, y, r, k, more) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + r + ')"><g ' + (more || '') + '><circle r="1" fill="url(#ss' + k + ')"/>' + (k === 'B' ? '<path d="M0 -.62l.18 .4 .44 .04 -.33 .3 .1 .43L0 .33l-.39 .22 .1 -.43 -.33 -.3 .44 -.04z" fill="#fff" opacity=".92"/>' : '<path d="M-.93 -.2Q0 .42 .93 -.2" fill="none" stroke="#fff" stroke-width=".34" opacity=".92"/>') + '<circle cx="-.4" cy="-.5" r=".17" fill="#fff" opacity=".85"/></g></g>'; };
  var ring = function (x, y, r, c, more) { return D.circ(x, y, r, 'rgba(255,255,255,.28)', 'stroke="' + (c || '#ffffff') + '" stroke-width=".5" stroke-dasharray="1.300 .9" ' + (more || '')); };
  var ballPic = function (k) { return '<svg viewBox="0 0 20 20" style="width:100%">' + ball(10, 10, 9, k) + '</svg>'; };
  // the i-th ball on a board whose top is at y: rows of five
  var on = function (x, y, i) { return [x + (i % 5 - 2) * 5.500, y - 2.900 - Math.floor(i / 5) * 5.400]; };
  var drum = function (x, y, w, h, c, t) { var a = P.grad([P.dark(c, 0.16), P.light(c, 0.24), c, P.dark(c, 0.24)], 'flat'), i, z = '', n = 6; for (i = 0; i < n; i++) z += (i ? 'L' : 'M') + (x - w / 2 + 0.6 + (w - 1.2) * i / (n - 1)).toFixed(2) + ' ' + (i % 2 ? y + h - 1.600 : y + 2.200).toFixed(2); return a.def + D.oval(x, y + h + 0.3, w * 0.55, 1.400, 'rgba(30,14,40,.22)') + D.path('M' + (x - w / 2) + ' ' + y + 'v' + h + 'q' + w / 2 + ' 2.400 ' + w + ' 0v' + -h + 'z', a.url) + (t == null ? D.path(z, 'none', 'stroke="#fff6e0" stroke-width=".5" opacity=".7"') : '') + D.oval(x, y, w / 2, 1.700, '#fff6e6') + D.path('M' + (x - w / 2) + ' ' + (y + h) + 'q' + w / 2 + ' 2.400 ' + w + ' 0', 'none', 'stroke="#ffd36b" stroke-width="1.100"') + (t == null ? '' : D.circ(x, y + h / 2 + 1.100, h * 0.46, '#fffaf0', 'stroke="#ffd36b" stroke-width=".6"') + K.txt(x, y + h / 2 + 1.100 + h * 0.24, t, h * 0.66, INK)); };
  // a seal on a drum with a board of balls on the head. o: n balls, k kind of ball, hop (index in the air), fresh, ring (this many empty places), t (on the drum), w board
  var act = function (x, y, s, who, o) {
    var top = y - 36.200 * s, r = '', i, g = P.grad(['#fff3d6', '#e0a85e']), q; for (i = 0; i < (o.ring || 0); i++) { q = on(x, top - 2, i); r += ring(q[0], q[1], 2.500, o.ringc); }
    for (i = 0; i < (o.n || 0); i++) { q = on(x, top - 2, i); r += ball(q[0], q[1] - (i === o.hop ? 5 : 0), 2.650, o.k || (who === 'bo' ? 'A' : 'B'), i === o.fresh && !fx.calm ? 'class="k-pop" style="animation-delay:.3s"' : ''); }
    return drum(x, y, 24 * s, o.dh || 9, o.dc || (who === 'bo' ? '#e0564f' : '#1ba89b'), o.t) + seal(x, y + 0.4, s, who, o) + g.def + D.rect(x - 14.500, top - 2, 29, 2, g.url, 1) + r;
  };
  var names = function (y, x1, x2) { return P.plank(x1, y, 14, 5.400, 'Bo', 4) + P.plank(x2, y, 14, 5.400, 'Flo', 4); };
  var gull = function (x, y, s, hats, mood) {
    var i, h = ''; for (i = 0; i < hats.length; i++) h += D.pic(hats[i], 2.600 + (i % 2 ? 0.700 : -0.400), -16.400 - i * 4, 6, i === hats.length - 1 ? 'class="k-bob"' : ''); var g = P.grad(['#ffffff', '#dfe6f2']);
    return P.at(x, y, s, g.def + D.oval(0, 0.300, 5, 0.9, 'rgba(30,14,40,.2)') + D.path('M-1.200 -3v3M1.200 -3v3M-2.300 0h2M.3 0h2', 'none', 'stroke="#ff9a3c" stroke-width=".7"') + D.path('M-8.500 -7q3 -3.400 8 -3.400 5.600 .4 5.200 4.600 -1.400 4 -6 3.800 -4.200 -.4 -7.200 -5z', g.url) + D.path('M-8.200 -6.600q4 -2.600 7.600 -1.600 1.400 2.600 -1 3.700 -3 .7 -6.600 -2.100z', '#9aa9c6') + D.circ(2.800, -11, 3.700, g.url) + D.path('M5.700 -11.600l4.600 1.300 -4.600 1.500z', '#ffa52e') + (mood === 'bonk' ? D.path('M2.600 -12.400l1.800 1.800M4.400 -12.400l-1.800 1.800', 'none', 'stroke="#2a2038" stroke-width=".7"') : D.circ(3.700, -11.600, 1.150, '#ffffff', 'stroke="#2a2038" stroke-width=".25"') + D.circ(4.100, -11.500, 0.620, '#2a2038') + (mood === 'yay' ? '' : D.path('M2.300 -12.500l2.900 .4', 'none', 'stroke="#7d8aa8" stroke-width=".8"'))) + h);
  };
  // heads in the front row, seen from behind. More of them every round
  var fans = function (n, up) { var i, s = '', c = ['#5a6f9e', '#a5705a', '#4d8590', '#8a6aa8', '#c78c5e']; for (i = 0; i < n; i++) { var x = 50 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 9.400 - (n % 2 ? 0 : 0), q = c[(i * 3) % 5], y = 120.500 + (i % 3) * 0.8 - (up ? 1.600 : 0); if (x < 3 || x > 97) continue; s += (up ? D.path('M' + (x - 3) + ' ' + y + 'l-1.800 -6.600M' + (x + 3) + ' ' + y + 'l1.800 -6.600', 'none', 'stroke="' + P.dark(q, 0.15) + '" stroke-width="1.900"') : '') + D.oval(x, y, 4.300, 4.400, q) + D.oval(x - 4, y + 0.500, 0.7, 1.200, P.dark(q, 0.2)) + D.oval(x + 4, y + 0.500, 0.7, 1.200, P.dark(q, 0.2)) + (i % 3 === 0 ? D.poly([[x - 1.900, y - 3.700], [x + 1.900, y - 3.700], [x, y - 8.400]], [A, N, B][(i / 3) % 3]) + D.circ(x, y - 8.600, 0.800, '#ffffff') : ''); } return '<g>' + s + '</g>'; };

  // Bo's horn is low, Flo's bell is high, a pup is a small whistle. Off when the sound button is off
  var ac = null, SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28], voice = function (who, n, wait) {
    try {
      if (document.querySelector('.lk-mute path[d^="M16 9.5"]')) return; var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime + 0.01 + (wait || 0) / 1000, f = 196 * Math.pow(2, SC[Math.max(0, Math.min(12, n))] / 12) * (who === 'flo' ? 4 : who === 'pup' ? 2 : 1), one = function (type, q, v, len, to) { var o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = who === 'bo' ? 1100 : 6000; o.type = type; o.frequency.setValueAtTime(q * (who === 'pup' ? 0.8 : 0.97), t); o.frequency.exponentialRampToValueAtTime(to || q, t + 0.05); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(l); l.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + 0.03); };
      if (who === 'bo') { one('sawtooth', f, 0.2, 0.24); one('square', f * 1.005, 0.07, 0.2); } else if (who === 'flo') { one('sine', f, 0.2, 0.5); one('sine', f * 2.760, 0.05, 0.2); } else { one('triangle', f, 0.2, 0.18); }
    } catch (e) { /* no sound on this device */ }
  };

  K.look('boandflo', { world: 'sky|none|0||bell|0', host: '🦭', fx: 'bell',
    face: function (m) { return '<g transform="translate(50 58) scale(4.300)">' + head(TONE.bo, m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'happy') + D.path('M-6.800 -7.600q6.800 -2.600 13.600 0l-1.200 -5.600q-5.600 -2.200 -11.200 0z', '#fff0c2') + D.path('M-6.900 -7.700q6.900 -2.700 13.800 0l-.5 -2.200q-6.400 -2.400 -12.800 0z', A) + D.oval(0, -7.300, 10.200, 1.500, '#ffe6a3') + '</g>'; },
    art: function (p) {
      var c = SKY[sky] || SKY.day, T = p.T, o = p.top, g = P.grad(c.sky), w = P.grad([P.light(c.sea, 0.4), c.sea]), k = P.grad([P.light(c.deck, 0.4), c.deck, P.dark(c.deck, 0.14)]), s = g.def + w.def + k.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, y = o + 52;
      if (c.inside) { for (i = 0; i < 12; i += 2) s += D.poly([[50, o - 40], [i * 14 - 34, T], [i * 14 - 20, T]], '#ffffff', 'opacity=".22"'); s += P.glow(50, o + 40, 50, '#ffffff', 0.6); }
      else {
        if (c.stars) { for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * y, 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"'); s += P.moon(78, o - 7, 4.600); } else s += P.sun(78, o - 7, 4.400) + P.cloud(26, o - 6, 0.9, '#ffffff', 'opacity=".9"') + P.cloud(60, o + 34, 0.7, '#ffffff', 'opacity=".6"') + P.cloud(12, o + 40, 0.6, '#ffffff', 'opacity=".6"');
        s += '<rect x="0" y="' + y + '" width="100" height="' + (T - y) + '" fill="' + w.url + '"/>'; for (i = 0; i < 14; i++) { var x = p.rnd() * 92, yy = y + 2 + p.rnd() * 15; s += D.path('M' + x.toFixed(1) + ' ' + yy.toFixed(1) + 'q1.600 -1 3.200 0t3.200 0', 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".55"'); }
        s += D.path('M-2 ' + y + 'q8 -9 20 -3l5 3zM74 ' + y + 'q12 -8 28 -4v4z', P.mix(c.sea, '#3f7d5a', 0.45)) + P.tent(9, y - 3.600, 0.8, c.flap[0]) + P.tent(92, y - 3, 0.7, c.flap[0]) + P.boat(59, y + 3.500, 0.36, c.flap[0]);
      }
      // the round stage on the pier, a striped front with bulbs, and the dark floor where the front row sits
      s += D.path('M-2 ' + (o + 74) + 'Q50 ' + (o + 63) + ' 102 ' + (o + 74) + 'V' + T + 'H-2Z', k.url); for (i = -5; i < 6; i++) s += D.line(50 + i * 7, o + 69 + Math.abs(i) * 0.35, 50 + i * 15, o + 113, '#ffffff', 0.5, 'opacity=".28"');
      s += D.path('M-2 ' + (o + 113) + 'Q50 ' + (o + 116) + ' 102 ' + (o + 113) + 'V' + T + 'H-2Z', c.floor); for (i = 0; i < 26; i++) s += D.path('M' + i * 4 + ' ' + (o + 113 + 1.500 * Math.sin((i + 0.5) / 26 * Math.PI)).toFixed(2) + 'h4q0 3.600 -2 3.600t-2 -3.600z', c.flap[i % 2]) + (i % 2 ? D.circ(i * 4 + 2, o + 113.600 + 1.500 * Math.sin((i + 0.5) / 26 * Math.PI), 0.6, '#fff3b0') : '');
      // the tent flaps at the sides and the string of lights
      [0, 1].forEach(function (side) { for (i = 0; i < 3; i++) s += '<g transform="' + (side ? 'translate(100 0) scale(-1 1)' : '') + '">' + D.path('M' + (i * 2.300 - 1) + ' 0h2.400q-.3 ' + (o + 40) + ' ' + (-1.600 - i * 0.6) + ' ' + (o + 70 - i * 9) + 'h-2.400q1.600 ' + -(o + 30) + ' 1.600 ' + -(o + 70 - i * 9) + 'z', c.flap[i % 2]) + '</g>'; });
      return s;
    } });

  // ------------------------------------------------------------ the tricks
  var KIND = {}, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, pair = function (v, a, b) { return Array.isArray(v) && v.length === 2 && int(v[0], a, b) && int(v[1], a, b); }, same = function (p, q) { return p[0] === q[0] && p[1] === q[1]; };
  var tapN = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };

  // ---- share: flick the balls to the two seals, in a way nobody has seen yet
  var waysOf = function (G) { var r = G.r, mine = ((G.memo.ways || {})[r.n] || []), all = mine.concat(r.done.filter(function (q) { return !mine.some(function (m) { return same(m, q); }); })); return all.slice(0, r.done.length); };
  var freshWay = function (n, done) { var k, i, list = []; for (i = 0; i < n - 1; i++) { k = Math.floor(n / 2) + (i % 2 ? 1 : -1) * Math.ceil(i / 2); list.push([n - k, k]); } return list.filter(function (q) { return q[0] > 0 && q[1] > 0 && !done.some(function (m) { return same(m, q); }); })[0]; };
  var poster = function (x, y, a, b, o) {
    o = o || {}; var i, s = D.rect(x - 12, y - 6.800, 24, 15.600, 'rgba(60,20,40,.25)', 1.400) + D.rect(x - 12, y - 7.400, 24, 15.600, o.blank ? 'rgba(255,255,255,.35)' : '#fffaf0', 1.400, o.blank ? 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.800 1.300"' : 'stroke="#ffd36b" stroke-width=".7"'); if (o.blank) return s + K.txt(x, y + 3.400, '?', 9, '#ffffff');
    var dot = function (n, cx, k) { var q = '', w = n > 4 ? 3 : 2, r = n > 6 ? 1.200 : 1.650, z = r * 2.150; for (i = 0; i < n; i++) q += ball(cx + (i % w - (Math.min(w, n) - 1) / 2) * z, y - 1.300 + (Math.floor(i / w) - (Math.ceil(n / w) - 1) / 2) * z, r, k); return q; };
    return '<g ' + (o.more || '') + '>' + s + D.line(x, y - 5, x, y + 2, '#e9d3ab', 0.4) + dot(a, x - 6, 'A') + dot(b, x + 6, 'B') + K.txt(x, y + 6.700, a + ' and ' + b, 4.300, INK) + '</g>';
  };
  KIND.share = {
    read: function (o, bad) { var done = o.done || []; if (!int(o.share, 3, 10) || !done.every(function (q) { return pair(q, 1, 9) && q[0] + q[1] === o.share; })) bad('`share` is 3 to 10 and every pair in `done` adds to it'); if (o.trap !== 'same' && !pair(o.trap, 0, 9)) bad('needs `trap`: "same" or a pair'); return { n: o.share, done: done, trap: o.trap }; },
    data: function (G) { return { a: 0, b: 0, left: G.r.n, done: waysOf(G) }; },
    say: function () { return 'Flick balls to the seals. Left for Bo, right for Flo!'; },
    ask: function (G) { return G.r.done.length ? G.r.n + ' balls again. Show a new way!' : 'Share ' + G.r.n + ' balls. Both seals want some!'; },
    action: 'Show time!', win: function (G) { return 'A new poster! ' + G.r.n + ' can split in many ways.'; },
    why: function (G) { return G.r.done.length ? 'That way is on the wall. Move one ball over!' : 'Use all ' + G.r.n + ' balls. Give some to each seal.'; },
    steps: function (G, slip) { var w = waysOf(G), p = slip ? (G.r.trap === 'same' ? w[0] : G.r.trap) : freshWay(G.r.n, w); return tapN('toA', p[0]).concat(tapN('toB', p[1])); },
    check: function (r, d) { return d.left === 0 && d.a > 0 && d.b > 0 && !d.done.some(function (q) { return same(q, [d.a, d.b]); }); }, trap: function (r, d) { return r.trap === 'same' ? d.left === 0 && d.done.some(function (q) { return same(q, [d.a, d.b]); }) : same(r.trap, [d.a, d.b]); },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, last = '', won = false, side = { a: 19, b: 81 }, Y = 92, s = 0.92, top = Y - 36.200 * s - 2, dup = -1, px = function (i, n) { return 50 + (i - (n - 1) / 2) * 26; };
      var inB = function (i) { return [50 + (i % 5 - 2) * 4.700, 75.200 - Math.floor(i / 5) * 4.700]; };
      var give = function (to) { return function () { var o = to === 'a' ? 'b' : 'a', from; if (d.left > 0) { d.left -= 1; from = inB(d.left); } else if (d[o] > 0) { d[o] -= 1; from = on(side[o], top, d[o]); } else { sound('no'); return; } d[to] += 1; last = to + (d[to] - 1); dup = -1; E.go = false; E.calm(); d.moved = true; voice(to === 'a' ? 'bo' : 'flo', d[to] - 1, 200); fx.fly(st, '', from, on(side[to], top, d[to] - 1), { html: ballPic(to === 'a' ? 'A' : 'B'), size: 5.600, ms: 330, high: 14 }); if (X.teach >= 1) fx.note(st, side[to], top - 12, d[to], '#ffffff'); }; };
      K.hot(X, 'toA', 19, 74, 32, 44, 'Give a ball to Bo', give('a')); K.hot(X, 'toB', 81, 74, 32, 44, 'Give a ball to Flo', give('b'));
      K.touch(st, { x: 1, y: 42, w: 98, h: 62, z: 11, on: function () { return X.started() && !X.won(); }, left: 'toA', right: 'toB', tap: function (x, y) { return y < 48 || y > 101 ? null : Math.abs(x - 19) < 16 ? 'toA' : Math.abs(x - 81) < 16 ? 'toB' : null; } });
      return {
        draw: function () {
          var i, z = '', g = P.grad(['#f0b46a', '#b9763a']), w = d.done.length + (r.done.length || won ? 1 : 0);
          for (i = 0; i < d.done.length; i++) z += poster(px(i, w), 34, d.done[i][0], d.done[i][1], { more: i === dup ? 'class="k-shake"' : '' }); if (w > d.done.length) z += won ? poster(px(w - 1, w), 34, d.a, d.b) : poster(px(w - 1, w), 34, 0, 0, { blank: true });
          z += act(19, Y, s, 'bo', { n: d.a, hop: E.hop === 'a' ? E.i : -1, fresh: last === 'a' + (d.a - 1) ? d.a - 1 : -1, mood: E.bo, l: E.up, r: E.up, t: d.a }) + act(81, Y, s, 'flo', { n: d.b, hop: E.hop === 'b' ? E.i : -1, fresh: last === 'b' + (d.b - 1) ? d.b - 1 : -1, mood: E.flo, l: E.up, r: E.up, t: d.b });
          for (i = d.left - 1; i >= 0; i--) { var q = inB(i); z += ball(q[0], q[1], 2.500, 'N', E.go && !won ? 'class="k-shake"' : ''); }
          z += g.def + D.oval(50, 97.500, 15, 1.600, 'rgba(30,14,40,.22)') + D.path('M35.500 80h29l-3 17q-11.500 2 -23 0z', g.url) + [84.500, 89, 93.200].map(function (yy, j) { return D.line(36.300 + j * 0.800, yy, 63.700 - j * 0.800, yy, '#8a5426', 0.500, 'stroke-dasharray="2 1"'); }).join('') + D.rect(34.300, 78.800, 31.400, 2.800, '#ffd08a', 1.400) + D.circ(50, 89.500, 5, '#fffaf0', 'stroke="#ffd36b" stroke-width=".7"') + K.txt(50, 91.900, r.n, 6.800, INK);
          if (!d.moved && X.teach >= 2) z += '<g class="k-glow">' + D.arrow(38, 70, 30, 66, '#ffffff', 1.300) + D.arrow(62, 70, 70, 66, '#ffffff', 1.300) + '</g>';
          return z + names(107.400, 19, 81) + gull(50, 65, 0.6, E.hats(), E.gull);
        },
        point: function () { if (X.teach < 1 || (X.teach < 2 && d.moved)) return null; var w = freshWay(r.n, d.done); return d.left > 0 || !d.moved ? (d.a < w[0] ? [20, 72] : [80, 72]) : d.a === w[0] ? null : d.a < w[0] ? [20, 72] : [80, 72]; },
        miss: function () { E.go = true; if (d.left) { X.say(d.left === 1 ? 'One ball is still in the basket!' : d.left + ' balls are still in the basket!'); E.gull = 'bonk'; } else if (!d.a || !d.b) { X.say((d.a ? 'Flo' : 'Bo') + ' has none. One ball, please!'); E[d.a ? 'flo' : 'bo'] = 'sad'; } else { d.done.forEach(function (q, i) { if (same(q, [d.a, d.b])) dup = i; }); X.say('We did ' + d.a + ' and ' + d.b + '. Show a new way!'); } E.later(3600, function () { E.go = false; E.calm(); dup = -1; X.say(X.askFor()); }); },
        win: function () {
          var m = X.memo; last = ''; m.ways = m.ways || {}; m.ways[r.n] = (m.ways[r.n] || []).filter(function (q) { return !same(q, [d.a, d.b]); }).concat([[d.a, d.b]]); E.up = 100; E.bo = E.flo = 'sing';
          E.seq(r.n, 250, function (i) { var k = i < d.a; E.hop = k ? 'a' : 'b'; E.i = k ? i : i - d.a; voice(k ? 'bo' : 'flo', E.i); }, function () { E.hop = ''; won = true; X.say(r.n + ' is ' + d.a + ' and ' + d.b + '!'); sound('ding'); fx.boom(st, 'star', px(d.done.length, d.done.length + 1), 34, { n: 18 }); E.party(); }, 420);
        }
      };
    }
  };

  // ---- hat: the total is known, one part is showing, the other is under the hat
  KIND.hat = {
    read: function (o, bad) { if (!int(o.hat, 2, 10) || !int(o.show, 1, o.hat - 1) || !int(o.trap, 0, 10) || o.trap === o.hat - o.show) bad('needs `hat` (2 to 10), `show` (less than that) and a `trap`'); return { n: o.hat, show: o.show, ans: o.hat - o.show, trap: o.trap }; },
    data: function () { return { n: 0 }; },
    say: function () { return 'Tap the hat. Stick on one ball for each ball inside!'; },
    ask: function (G) { return G.r.n + ' balls in all. How many are under the hat?'; },
    action: 'Lift the hat!', win: function (G) { return G.r.n + ' is ' + G.r.show + ' and ' + G.r.ans + '!'; }, why: function (G) { return 'All the balls together make ' + G.r.n + '. Bo has ' + G.r.show + ' of them.'; },
    steps: function (G, slip) { return tapN('stick', slip ? G.r.trap : G.r.ans); }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, open = false, Y = 92, s = 0.92, top = Y - 36.200 * s - 2, last = -1;
      var put = function (dv) { return function () { if (d.n + dv < 0 || d.n + dv > 10) { sound('no'); return; } d.n += dv; d.moved = d.n > 0; last = dv > 0 ? d.n - 1 : -1; E.go = false; E.calm(); if (dv > 0) voice('flo', d.n - 1); else sound('tick'); }; };
      K.hot(X, 'stick', 79, 45, 36, 32, 'Stick one ball on the hat', put(1)); X.key('peel', 'Peel one off', 50, 40, false, 'Peel one ball off the hat', put(-1), 4.400, 107);
      return {
        draw: function () {
          var i, z = '', h = P.grad(['#6b3fa0', '#43246b']), show = X.teach >= 1 || X.help || X.won(), q;
          z += act(19, Y, s, 'bo', { n: r.show, mood: E.bo, l: E.up, r: E.up, t: r.show, hop: E.hop === 'a' ? E.i : -1 }) + act(79, Y, s, 'flo', { n: open ? r.ans : 0, mood: E.flo, l: E.up || (open ? 0 : 118), r: E.up || (open ? 0 : 118), t: open ? r.ans : '?', hop: E.hop === 'b' ? E.i : -1 });
          // the hat stands on the board. The stuck-on balls are flat, with a white edge
          var hx = 79, hy = top + 0.4, lift = open ? 'transform="translate(3 -10) rotate(16 ' + hx + ' ' + (hy - 10) + ')" opacity="0"' : E.go ? 'class="k-shake"' : '';
          z += h.def + '<g ' + lift + '>' + D.oval(hx, hy, 19, 2.600, '#331a55') + D.path('M' + (hx - 14.500) + ' ' + hy + 'l-1.200 -22q15.700 -3.600 31.400 0l-1.200 22q-14.500 2.400 -29 0z', h.url) + D.path('M' + (hx - 14.900) + ' ' + (hy - 5) + 'q14.900 2.400 29.800 0l.2 -3.400q-15.100 2.400 -30.200 0z', N) + D.oval(hx, hy - 22, 15.700, 2.200, '#7d50b5');
          for (i = 0; i < d.n; i++) { q = [hx + (i % 5 - 2) * 5.200, hy - 11.600 - Math.floor(i / 5) * 5.200]; z += D.circ(q[0], q[1], 2.500, '#ffffff') + ball(q[0], q[1], 2.050, 'B', i === last && !fx.calm ? 'class="k-pop"' : ''); } if (!d.n) z += K.txt(hx, hy - 10.600, '?', 11, '#ffffff'); z += '</g>';
          // the count: a place for every ball there is
          var w = r.n * 5.600, x0 = 34 - Math.max(0, w - 34) / 2 + (r.n > 6 ? 0 : 0); x0 = 32; z += D.rect(x0 - 22 + 2, 27.500, 40, show ? 18 : 10, '#fffaf0', 2.400, 'stroke="#ffd36b" stroke-width=".8"') + K.txt(x0, 34.600, r.n + ' in all', 6, INK);
          if (show) for (i = 0; i < Math.max(r.n, Math.min(10, r.show + d.n)); i++) { q = [x0 + (i % 5 - 2) * 5.400, 39.300 + Math.floor(i / 5) * 4.300]; var full = i < r.show ? 'A' : i < r.show + d.n ? 'B' : ''; z += i >= r.n ? D.circ(q[0], q[1], 2.100, '#ffb3b0', 'class="k-shake" stroke="' + A + '" stroke-width=".5"') : full ? ball(q[0], q[1], 1.950, full) : D.circ(q[0], q[1], 1.800, '#f1e4cf', 'stroke="#c9a27c" stroke-width=".4" stroke-dasharray="1 .7"'); }
          return z + names(107.400, 19, 79) + gull(49, 97, 0.9, E.hats(), E.gull);
        },
        point: function () { return X.teach < 1 && !X.help ? null : d.n < r.ans ? [79, 47] : d.n > r.ans ? [54, 112] : null; },
        miss: function () { last = -1; E.go = true; var t = r.show + d.n; E.flo = 'wow'; X.say(t > r.n ? r.show + ' and ' + d.n + ' make ' + t + '. We only have ' + r.n + '!' : r.show + ' and ' + d.n + ' make ' + t + '. We need ' + r.n + '!'); E.later(4200, function () { E.go = false; E.calm(); X.say(X.askFor()); }); },
        win: function () { last = -1; X.sk.after(260, function () { open = true; fx.fly(st, '🎩', [79, 44], [49, 78], { size: 16, high: 26, ms: 700, spin: 360 }); fx.boom(st, 'smoke', 79, 50, { n: 12 }); X.draw(); }); E.up = 100; E.bo = E.flo = 'sing'; E.seq(r.n, 250, function (i) { var k = i < r.show; E.hop = k ? 'a' : 'b'; E.i = k ? i : i - r.show; voice(k ? 'bo' : 'flo', E.i); }, function () { E.hop = ''; E.party(); }, 900); }
      };
    }
  };
  // ---- sign: the number sentence is a marquee. The basket, Bo and Flo stand under their own number
  var COL = [18, 50, 82];
  // the lit sign. v: the numbers (-1 is not set yet), free: which of them turn, o: bright, bad (index that does not fit)
  var marquee = function (v, free, o) {
    var g = P.grad(['#4a2a7c', '#2b1753']), s = g.def + D.rect(3, 26.600, 94, 29, g.url, 4, 'stroke="#ffc531" stroke-width="1.100"'), i, x, n = 22;
    for (i = 0; i < n; i++) { x = 6 + i * 88 / (n - 1); s += [27.400, 54.800].map(function (y, j) { return D.circ(x, y, 1.150, (i + j) % 2 ? '#fff3b0' : '#ff8a5c', (i + j) % 2 ? 'class="k-glow"' : ''); }).join(''); }
    for (i = 0; i < 3; i++) { var col = ['#fff6dc', '#ffe1df', '#d8f6f1'][i], t = v[i] < 0 ? '?' : v[i]; x = COL[i]; s += D.rect(x - 9, 32.600, 18, 17, free[i] ? col : '#ffd36b', 2.600, 'stroke="' + ['#ffc531', A, B][i] + '" stroke-width=".9"') + K.txt(x, 45.400, t, String(t).length > 1 ? 10.500 : 12.500, ['#5a2f12', '#c92a3a', '#0b7f74'][i]) + (free[i] ? D.path('M' + (x - 3) + ' 35.400l3 -2 3 2M' + (x - 3) + ' 47.600l3 2 3 -2', 'none', 'stroke="' + ['#c98a2b', A, B][i] + '" stroke-width="1.200"') : ''); }
    return s + K.txt(34, 45, '=', 11, '#fff3b0') + K.txt(66, 45, '+', 11, '#fff3b0');
  };
  var reel = function (X, E, i, key, cap) {
    var id = 'WAB'.charAt(i), d = X.d, st = X.stage, who = ['pup', 'bo', 'flo'][i], turn = function (dv) { return function () { var v = d[key] < 0 ? (dv > 0 ? 1 : 0) : d[key] + dv; if (v < 0 || v > cap) { sound('no'); return; } d[key] = v; d.moved = true; E.go = false; E.calm(); if (E.reset) E.reset(); voice(who, v); }; };
    K.hot(X, 'up' + id, COL[i], 35.600, 19, 12, 'Turn it up by one', turn(1)); K.hot(X, 'dn' + id, COL[i], 48.600, 19, 12, 'Turn it down by one', turn(-1));
    K.touch(st, { x: COL[i] - 10, y: 28, w: 20, h: 27, z: 11, on: function () { return X.started() && !X.won(); }, scrub: { y: ['dn' + id, 'up' + id] }, per: 4.500, tap: function (x, y) { return (y < 41.500 ? 'up' : 'dn') + id; } });
  };
  var reelSteps = function (id, v) { return v < 0 ? [] : v === 0 ? [{ tap: 'dn' + id }] : [{ tap: 'up' + id, times: v }]; };
  var basket = function (x, y, n, t, o) { var g = P.grad(['#f0b46a', '#b9763a']), i, s = ''; o = o || {}; for (i = n - 1; i >= 0; i--) s += ball(x + (i % 5 - 2) * 4.700, y - 15.600 - Math.floor(i / 5) * 4.700, 2.500, 'N', o.more || ''); return s + g.def + D.oval(x, y + 0.500, 15, 1.600, 'rgba(30,14,40,.22)') + D.path('M' + (x - 13.500) + ' ' + (y - 13) + 'h27l-3 13q-10.500 2 -21 0z', g.url) + [9, 5].map(function (k, j) { return D.line(x - 12.600 + j, y - k, x + 12.600 - j, y - k, '#8a5426', 0.500, 'stroke-dasharray="2 1"'); }).join('') + D.rect(x - 14.700, y - 14.200, 29.400, 2.600, '#ffd08a', 1.300) + (t == null ? '' : D.circ(x, y - 5.400, 4.500, '#fffaf0', 'stroke="#ffd36b" stroke-width=".7"') + K.txt(x, y - 3.300, t, 5.800, INK)); };
  KIND.sign = {
    read: function (o, bad) { if (!int(o.sign, 2, 10) || !pair(o.trap, 0, 10) || o.trap[0] + o.trap[1] === o.sign) bad('needs `sign` (2 to 10) and a `trap` pair that does not add to it'); return { n: o.sign, trap: o.trap }; },
    data: function () { return { a: -1, b: -1 }; }, say: function () { return 'Turn the red and the green number. Then watch the seals!'; }, ask: function (G) { return 'Your show! Split ' + G.r.n + ' balls any way you like.'; },
    action: 'Lights on!', win: function (G) { return 'Every ball has a place. Both parts make ' + G.r.n + '!'; }, why: function (G) { return 'There are only ' + G.r.n + ' balls. The two parts must make ' + G.r.n + '.'; },
    steps: function (G, slip) { var a = slip ? G.r.trap[0] : Math.ceil(G.r.n / 2), b = slip ? G.r.trap[1] : G.r.n - a; return reelSteps('A', a).concat(reelSteps('B', b)); },
    ready: function (r, d) { return d.a >= 0 && d.b >= 0; }, check: function (r, d) { return d.a >= 0 && d.b >= 0 && d.a + d.b === r.n; }, trap: function (r, d) { return same([d.a, d.b], r.trap); },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, live = X.teach >= 1, Y = 97, s = 0.72, top = Y - 36.200 * s - 2, sa = 0, sb = 0;
      reel(X, E, 1, 'a', 10); reel(X, E, 2, 'b', 10); E.reset = function () { sa = sb = 0; };
      return {
        draw: function () {
          var on_ = live || X.help, a = Math.max(0, d.a), b = Math.max(0, d.b), a1 = E.go ? sa : on_ ? Math.min(a, r.n) : 0, b1 = E.go ? sb : on_ ? Math.min(b, r.n - Math.min(a, r.n)) : 0, end = E.go && E.end, miss = (on_ && !E.go) || end;
          return marquee([r.n, d.a, d.b], [false, true, true]) + basket(18, 101, r.n - a1 - b1, null, { more: end && !X.won() ? 'class="k-shake"' : '' }) + D.circ(18, 95.600, 4.500, '#fffaf0', 'stroke="#ffd36b" stroke-width=".7"') + K.txt(18, 97.700, r.n, 5.800, INK)
            + act(50, Y, s, 'bo', { n: a1, ring: miss ? a : 0, mood: E.bo, l: E.up, r: E.up, dh: 6, t: null, hop: E.hop === 'a' ? E.i : -1 }) + act(82, Y, s, 'flo', { n: b1, ring: miss ? b : 0, mood: E.flo, l: E.up, r: E.up, dh: 6, hop: E.hop === 'b' ? E.i : -1 }) + gull(18, r.n > 5 ? 75 : 80, 0.6, E.hats(), E.gull);
        },
        point: function () { var g = Math.ceil(r.n / 2); if (X.teach < 1 && !X.help) return null; if (X.teach < 2 && d.a >= 0 && d.b >= 0 && !X.help) return null; return d.a < 0 ? [50, 36] : d.b < 0 || d.a + d.b < r.n ? [82, 36] : d.a + d.b > r.n ? [d.b > 0 ? 82 : 50, 51] : null; },
        run: function (won) {
          var a = Math.min(d.a, r.n), b = Math.min(d.b, r.n - a), from = function () { var i = r.n - sa - sb; return [18 + (i % 5 - 2) * 4.700, 84]; }; sa = sb = 0; E.go = true; E.end = false;
          E.seq(a + b, 210, function (i) { var k = i < a, p = from(); if (k) sa += 1; else sb += 1; voice(k ? 'bo' : 'flo', k ? i : i - a); fx.fly(st, '', p, on(k ? 50 : 82, top, k ? i : i - a), { html: ballPic(k ? 'A' : 'B'), size: 5.600, ms: 240, high: 14 }); }, function () {
            E.end = true; if (won) { E.up = 100; E.bo = E.flo = 'sing'; X.say(r.n + ' is ' + d.a + ' and ' + d.b + '!'); E.party(); return; }
            var left = r.n - a - b, need = d.a + d.b - r.n; if (left) { E.gull = 'bonk'; X.say(left + (left === 1 ? ' ball has' : ' balls have') + ' nobody to play with!'); } else { E[d.b > b ? 'flo' : 'bo'] = 'sad'; X.say('No more balls! ' + (d.b > b ? 'Flo' : 'Bo') + ' needs ' + need + ' more.'); }
          }, 350);
        },
        miss: function () { E.back = function () { E.go = false; E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }
      };
    }
  };
  KIND.watch = {
    read: function (o, bad) { if (!pair(o.watch, 0, 10) || o.watch[0] + o.watch[1] > 10 || !Array.isArray(o.trap) || o.trap.length !== 3) bad('needs `watch`, a pair that adds to 10 or less, and a `trap` of three'); return { a: o.watch[0], b: o.watch[1], n: o.watch[0] + o.watch[1], trap: o.trap }; },
    data: function () { return { w: -1, a: -1, b: -1 }; }, say: function () { return 'Turn all three numbers to tell what you see.'; }, ask: function () { return 'Write the show! How many in all, Bo and Flo?'; }, action: 'Lights on!',
    win: function (G) { var r = G.r; return r.n + ' = ' + r.a + ' + ' + r.b + '. The whole and both parts!'; }, why: function (G) { return 'The first number is all the balls together. Count both seals!'; },
    steps: function (G, slip) { var r = G.r, v = slip ? r.trap : [r.n, r.a, r.b]; return reelSteps('A', v[1]).concat(reelSteps('B', v[2]), reelSteps('W', v[0])); },
    check: function (r, d) { return d.w === r.n && d.a === r.a && d.b === r.b; }, trap: function (r, d) { return d.w === r.trap[0] && d.a === r.trap[1] && d.b === r.trap[2]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, Y = 97, s = 0.72, top = Y - 36.200 * s - 2, all = 0; reel(X, E, 0, 'w', 10); reel(X, E, 1, 'a', 10); reel(X, E, 2, 'b', 10); E.reset = function () { all = 0; };
      return {
        draw: function () {
          var i, z = '', p = P.grad(['#fffaf0', '#f3e2c4']);
          // under the first number: one board for all the balls together
          z += p.def + D.rect(3, 73, 30, 26, p.url, 2.400, 'stroke="#ffc531" stroke-width=".9"') + K.txt(18, 96.500, 'in all', 5, INK); for (i = 0; i < all; i++) z += ball(18 + (i % 5 - 2) * 5.300, 79 + Math.floor(i / 5) * 5.600, 2.450, i < r.a ? 'A' : 'B', i === all - 1 && !fx.calm ? 'class="k-pop"' : ''); if (!all) z += K.txt(18, 88, '?', 12, '#d9b98a');
          return marquee([d.w, d.a, d.b], [true, true, true]) + z + act(50, Y, s, 'bo', { n: r.a, mood: E.bo, l: E.up, r: E.up, dh: 6, hop: E.hop === 'a' ? E.i : -1 }) + act(82, Y, s, 'flo', { n: r.b, mood: E.flo, l: E.up, r: E.up, dh: 6, hop: E.hop === 'b' ? E.i : -1 }) + gull(18, 73, 0.6, E.hats(), E.gull);
        },
        point: function () { if (X.teach < 1 && !X.help) return null; var c = [['a', r.a, 50], ['b', r.b, 82], ['w', r.n, 18]], i; for (i = 0; i < 3; i++) if (d[c[i][0]] !== c[i][1]) return [c[i][2], d[c[i][0]] > c[i][1] || (c[i][1] === 0 && d[c[i][0]] < 0) ? 51 : 36]; return null; },
        run: function (won) { E.go = true; all = 0; E.seq(r.n, 230, function (i) { var k = i < r.a; E.hop = k ? 'a' : 'b'; E.i = k ? i : i - r.a; all = i + 1; voice(k ? 'bo' : 'flo', i); }, function () { E.hop = ''; if (won) { E.up = 100; E.bo = E.flo = 'sing'; X.say(r.n + ' is ' + r.a + ' and ' + r.b + '!'); E.party(); } else X.say(d.a !== r.a ? 'Look at Bo. How many balls does he have?' : d.b !== r.b ? 'Look at Flo. How many balls does she have?' : 'How many balls in all?'); }, 350); },
        miss: function () { E.gull = 'bonk'; E.back = function () { all = 0; E.go = false; E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }
      };
    }
  };
  KIND.draw = {
    read: function (o, bad) { if (!pair(o.draw, 1, 9) || !pair(o.trap, 0, 10) || same(o.draw, o.trap)) bad('needs `draw` and a different `trap`, both pairs'); return { a: o.draw[0], b: o.draw[1], n: o.draw[0] + o.draw[1], trap: o.trap }; },
    data: function () { return { a: 0, b: 0 }; }, say: function () { return 'Tap the poster to print dots. Red for Bo, green for Flo!'; }, ask: function () { return 'Look at the show. Draw it on the poster!'; }, action: 'Hang it up!',
    win: function (G) { var r = G.r; return r.n + ' = ' + r.a + ' + ' + r.b + '. Your drawing says so!'; }, why: function () { return 'One dot for each ball. Peek at the seals again!'; },
    steps: function (G, slip) { var v = slip ? G.r.trap : [G.r.a, G.r.b]; return tapN('dotA', v[0]).concat(tapN('dotB', v[1])); }, check: function (r, d) { return d.a === r.a && d.b === r.b; }, trap: function (r, d) { return same([d.a, d.b], r.trap); },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, Y = 97, s = 0.78, hist = [], last = '', shut = false, spot = function (k, i) { return [(k === 'a' ? 28 : 72) + (i % 5 - 2) * 7.200, 34 + Math.floor(i / 5) * 7.600]; };
      var print = function (k) { return function () { if (d[k] >= 10) { sound('no'); return; } d[k] += 1; hist.push(k); d.moved = true; last = k + (d[k] - 1); shut = X.teach < 2 && !X.help; E.go = false; E.calm(); voice(k === 'a' ? 'bo' : 'flo', d[k] - 1); var p = spot(k, d[k] - 1); fx.boom(st, 'splash', p[0], p[1], { n: 7, size: 0.5, colors: [k === 'a' ? A : B] }); }; };
      K.hot(X, 'dotA', 27, 41, 44, 28, 'Print a red dot', print('a')); K.hot(X, 'dotB', 73, 41, 44, 28, 'Print a green dot', print('b')); K.hot(X, 'peek', 50, 82, 92, 30, 'Peek behind the curtain', function () { shut = false; sound('tick'); E.later(2600, function () { shut = d.moved && X.teach < 2 && !X.help; }); });
      X.key('wipe', 'Wipe one dot', 50, 36, false, 'Wipe the last dot', function () { if (!hist.length) { sound('no'); return; } d[hist.pop()] -= 1; last = ''; d.moved = d.a + d.b > 0; E.go = false; E.calm(); sound('tick'); }, 4.400, 108);
      return {
        draw: function () {
          var i, z = '', p = P.grad(['#fffdf6', '#fbeed3']), q;
          z += p.def + D.rect(3, 27.600, 94, 29.400, 'rgba(50,20,60,.3)', 2) + D.rect(3, 26.600, 94, 29.400, p.url, 2, 'stroke="#ffc531" stroke-width="1"') + D.line(50, 29, 50, 50, '#e2cba4', 0.600, 'stroke-dasharray="1.600 1.300"');
          for (i = 0; i < d.a; i++) { q = spot('a', i); z += ball(q[0], q[1], 3.200, 'A', last === 'a' + i && !fx.calm ? 'class="k-pop"' : ''); } for (i = 0; i < d.b; i++) { q = spot('b', i); z += ball(q[0], q[1], 3.200, 'B', last === 'b' + i && !fx.calm ? 'class="k-pop"' : ''); }
          z += K.txt(28, 53.600, X.won() ? '' : 'Bo', 5.600, '#c92a3a') + K.txt(72, 53.600, X.won() ? '' : 'Flo', 5.600, '#0b7f74'); if (X.won()) z += '<g>' + K.txt(50, 54, r.n + ' = ' + r.a + ' + ' + r.b, 7.500, INK) + '</g>'; if (!d.moved && X.teach >= 1) z += K.txt(28, 43, 'tap!', 6, '#e9a7a0') + K.txt(72, 43, 'tap!', 6, '#8fcfc8');
          z += act(27, Y, s, 'bo', { n: r.a, mood: E.bo, l: E.up, r: E.up, dh: 6, hop: E.hop === 'a' ? E.i : -1 }) + act(73, Y, s, 'flo', { n: r.b, mood: E.flo, l: E.up, r: E.up, dh: 6, hop: E.hop === 'b' ? E.i : -1 }) + gull(50, 96, 0.8, E.hats(), E.gull);
          if (shut && !X.won()) { var c1 = P.grad(['#d43d4b', '#ff7a70', '#d43d4b', '#b52b3e'], 'flat'); z += c1.def + '<g ' + (E.cur ? '' : 'class="k-pop"') + '>' + D.rect(2, 57.800, 96, 3, '#ffc531', 1.500); for (i = 0; i < 12; i++) z += D.path('M' + (3 + i * 7.830) + ' 60h7.900v41.500q-3.900 2.400 -7.900 0z', c1.url); z += D.oval(50, 81, 15, 8, '#fff6e6') + K.txt(50, 83.200, 'Peek!', 6.500, INK) + '</g>'; E.cur = true; } else E.cur = false;
          return z;
        },
        point: function () { if (X.teach < 2 && !X.help && d.moved) return null; if (X.teach < 1 && !X.help) return null; return d.a < r.a ? [28, 42] : d.a > r.a || d.b > r.b ? [56, 113] : d.b < r.b ? [72, 42] : null; },
        run: function (won) { last = ''; E.go = true; shut = false; E.seq(r.n, 230, function (i) { var k = i < r.a; E.hop = k ? 'a' : 'b'; E.i = k ? i : i - r.a; voice(k ? 'bo' : 'flo', E.i); }, function () { E.hop = ''; if (won) { E.up = 100; E.bo = E.flo = 'sing'; E.party(); } }, 350); },
        miss: function () { E.gull = 'bonk'; X.say(d.a !== r.a ? 'Bo has ' + (d.a > r.a ? 'fewer' : 'more') + ' balls than that. Look!' : 'Flo has ' + (d.b > r.b ? 'fewer' : 'more') + ' balls than that. Look!'); E.back = function () { E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }
      };
    }
  };

  // ---- pups: both parts go in the hat, so nobody can count them there. One pup for every ball
  KIND.pups = {
    read: function (o, bad) { var s = o.start || 0; if (!pair(o.pups, 0, 5) || o.pups[0] + o.pups[1] > 5 || !int(s, 0, 5) || !int(o.trap, 0, 6) || o.trap === o.pups[0] + o.pups[1] || o.trap === s) bad('needs `pups`, a pair that adds to 5 or less, and a different `trap`'); return { a: o.pups[0], b: o.pups[1], n: o.pups[0] + o.pups[1], start: s, trap: o.trap }; },
    data: function (G) { return { n: G.r.start }; }, say: function (G) { return G.r.start ? 'Tap a pup in the water to call it up!' : 'Tap the pups in the water. Each one jumps up!'; }, ask: function (G) { return G.r.a + ' + ' + G.r.b + ' balls in the hat. One pup for each ball!'; },
    action: 'Pop the hat!', win: function (G) { var r = G.r; return r.a + ' + ' + r.b + ' = ' + r.n + '. Every pup got a ball!'; }, why: function (G) { var r = G.r, m = Math.max(r.a, r.b), k = r.n - m, l = [], i; for (i = 1; i <= k; i++) l.push(m + i); return k ? 'Say ' + m + '. Then count on: ' + l.join(', ') + '.' : 'Zero more means no more. It stays ' + m + '.'; },
    steps: function (G, slip) { var v = (slip ? G.r.trap : G.r.n) - G.r.start; return v >= 0 ? tapN('call', v) : tapN('back', -v); }, check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, last = -1, shot = -1, px = function (i) { return 10.500 + i * 15.800; }, DY = 90, pup = function (i, on_, o) { return '<g ' + (o || '') + '>' + seal(px(i), DY, 0.44, i % 2 ? 'pup2' : 'pup', { mood: E.go ? (on_ ? 'yay' : i < r.n || shot < 0 ? 'happy' : 'sad') : 'happy', l: on_ ? 100 : 0, r: on_ ? 100 : 0 }) + '</g>'; };
      var call = function (dv) { return function () { if (d.n + dv < 0 || d.n + dv > 6) { sound('no'); return; } d.n += dv; d.moved = true; E.go = false; shot = -1; E.calm(); last = dv > 0 ? d.n - 1 : -1; var i = dv > 0 ? d.n - 1 : d.n; voice('pup', dv > 0 ? d.n - 1 : 0); fx.boom(st, 'splash', px(i), 95, { n: 12, size: 0.7 }); if (dv > 0) { fx.fly(st, '', [px(i), 104], [px(i), 83], { html: '<svg viewBox="-14 -40 28 44">' + seal(0, 0, 1, i % 2 ? 'pup2' : 'pup', { mood: 'yay', l: 100, r: 100 }) + '</svg>', size: 13, high: 16, ms: 360 }); if (X.teach >= 1 || X.help) fx.note(st, px(i), 72, d.n, '#ffffff'); } }; };
      var swim = function (i) { return [12 + i * 15.500 + (i % 2) * 2, 109 + (i % 2) * 4]; }, inSea = function () { return 5 - Math.max(0, d.n - 1); }, hitSea = function (x, y) { for (var i = 0; i < inSea(); i++) { var q = swim(i); if (Math.abs(q[0] - x) < 8 && Math.abs(q[1] - y) < 8) return true; } return false; }, hitDock = function (x, y) { for (var i = 0; i < d.n; i++) if (Math.abs(px(i) - x) < 7.800 && y > 71 && y < 93) return true; return false; };
      K.hot(X, 'back', px(0), 82, 13, 15, 'Send one pup back', call(-1)); K.hot(X, 'call', 12, 109, 14, 14, 'Call this pup', call(1));
      var sea = { x: 1, y: 70, w: 98, h: 53, z: 11, on: function () { return X.started() && !X.won(); }, up: 'call', down: 'back', start: function (p) { sea.up = hitSea(p[0], p[1]) ? 'call' : ''; sea.down = hitDock(p[0], p[1]) ? 'back' : ''; sea.left = sea.right = sea.up || sea.down; }, tap: function (x, y) { return hitSea(x, y) ? 'call' : hitDock(x, y) ? 'back' : null; } }; K.touch(st, sea);
      var hatTop = 41, inHat = 0;
      return {
        begin: function () { this.load(); }, load: function () { inHat = r.n; },
        draw: function () {
          if (!E.loaded) { E.loaded = true; inHat = r.n; }
          var i, z = '', see = X.teach >= 2 || X.help, h = P.grad(['#7a49b8', '#43246b']), w = P.water(0, 94, 100, 30, '#2fa9cf'), tag = function (x, n, c) { return D.rect(x - 8, 51.500, 16, 15, '#fffaf0', 2.400, 'stroke="' + c + '" stroke-width="1.100"') + K.txt(x, 62.900, n, 11.500, c); };
          // the two seals hold up how many they threw in; the hat stands on its own table
          z += drum(14, 72, 17, 4, '#e0564f') + seal(14, 72.400, 0.86, 'bo', { mood: E.bo, l: 0, r: E.up || 60 }) + drum(86, 72, 17, 4, '#1ba89b') + seal(86, 72.400, 0.86, 'flo', { mood: E.flo, l: E.up || 60, r: 0 });
          z += tag(27.500, r.a, '#c92a3a') + tag(72.500, r.b, '#0b7f74') + drum(50, 68, 30, 5, '#ffc531');
          z += h.def + '<g ' + (E.go && shot < 0 ? 'class="k-shake"' : E.go ? '' : 'class="k-bob"') + '>' + D.path('M39 43q11 -3 22 0l1.500 24q-12.500 3 -25 0z', see ? 'rgba(122,73,184,.42)' : h.url, see ? 'stroke="#7a49b8" stroke-width="1"' : '') + D.path('M38.400 50.500q11.600 3 23.200 0l.3 4q-11.900 3 -23.800 0z', N) + D.oval(50, 42.500, 15.500, 2.700, '#5a3391') + D.oval(50, 42.500, 11, 1.700, '#24123f');
          if (see) for (i = shot + 1; i < r.n; i++) z += ball(50 + (i < r.a ? -1 : 1) * (r.a && r.b ? 5.800 : 0) + ((i < r.a ? i : i - r.a) % 2 ? 2.500 : -2.500) * ((i < r.a ? r.a : r.b) > 1 ? 1 : 0), 64.500 - Math.floor((i < r.a ? i : i - r.a) / 2) * 4.700, 2.300, i < r.a ? 'A' : 'B'); else z += K.txt(50, 64, r.a + ' + ' + r.b, 6.500, '#ffffff');
          z += '</g>';
          // the pier edge with six places, and the sea full of pups
          var k = P.grad(['#e9b878', '#b77a42']); z += k.def + D.rect(1, DY - 1, 98, 4.600, k.url, 1.400) + w; for (i = 0; i < 6; i++) z += D.oval(px(i), DY, 5.600, 1, i < d.n ? 'rgba(80,40,20,.35)' : 'rgba(255,255,255,.75)');
          for (i = 0; i < 5 - Math.max(0, d.n - 1); i++) { var sx = swim(i)[0], t = TONE[i % 2 ? 'pup2' : 'pup']; z += '<g class="k-bob" style="animation-delay:-' + i * 0.4 + 's">' + P.at(sx, 109 + (i % 2) * 4, 0.55, head(t, 'happy')) + '</g>' + D.path('M' + (sx - 6.500) + ' ' + (112.500 + (i % 2) * 4) + 'q3.200 1.600 6.500 0t6.500 0', 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".8"'); }
          for (i = 0; i < d.n; i++) { z += i === last && !fx.calm ? '<g class="k-pop" style="animation-delay:.3s">' + pup(i, false) + '</g>' : pup(i, i <= shot && i < r.n); if (i <= shot && i < r.n) z += ball(px(i), DY - 18.600, 2.700, i < r.a ? 'A' : 'B'); if (E.go && E.end && i >= r.n) z += K.txt(px(i), DY - 17.500, '?', 6, '#ffffff'); }
          if ((see || X.teach >= 1) && r.a && d.n >= r.start && r.start) z += D.path('M' + (px(0) - 5) + ' 70.500v-1.600H' + (px(r.start - 1) + 5) + 'v1.600', 'none', 'stroke="#ffffff" stroke-width=".9"');
          return z + gull(90, 121, 0.700, E.hats(), E.gull) + (d.moved || X.teach < 1 ? '' : '<g class="k-glow">' + D.arrow(20.500, 104, 20.500, 95, '#ffffff', 1.600) + '</g>');
        },
        point: function () { if ((X.teach < 1 && !X.help) || (X.teach === 1 && d.moved && !X.help)) return null; return d.n < r.n ? [15, 112] : d.n > r.n ? [px(0) + 3, 86] : null; },
        run: function (won) {
          last = -1; E.go = true; shot = -1; E.end = false; E.seq(r.n, 300, function (i) { shot = i; voice(i < r.a ? 'bo' : 'flo', i); var to = i < d.n ? [px(i), DY - 18.600] : [px(Math.min(i, 5)), 104]; fx.fly(st, '', [50, 42], to, { html: ballPic(i < r.a ? 'A' : 'B'), size: 6, ms: 280, high: 12, then: function () { if (i >= d.n) fx.boom(st, 'splash', to[0], 100, { n: 16 }); } }); fx.note(st, i < d.n ? px(i) : 50, 64, i + 1, '#fff3b0'); }, function () {
            E.end = true; if (won) { E.up = 100; E.bo = E.flo = 'sing'; X.say(r.a + ' + ' + r.b + ' = ' + r.n + '!'); E.party(); } else { E.bo = E.flo = 'wow'; X.say(d.n > r.n ? (d.n - r.n === 1 ? 'One pup has' : d.n - r.n + ' pups have') + ' no ball. Too many pups!' : 'Splash! ' + (r.n - d.n === 1 ? 'One ball had' : r.n - d.n + ' balls had') + ' no pup.'); } }, 420);
        },
        miss: function () { E.back = function () { E.go = false; E.end = false; shot = -1; E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }
      };
    }
  };
  // ---- hop: a seal stands on a step with that many balls. Every hop down drops one ball. Where does it land?
  // `pal`: Flo hops too, on her own numbers. She starts lower and lands lower, so nobody bumps.
  KIND.hop = {
    read: function (o, bad) {
      var w = [o.hop].concat(o.pal ? [o.pal] : []), tr = o.pal ? o.trap : [o.trap]; if (!w.every(function (q) { return pair(q, 1, 5) && q[1] <= q[0]; }) || !Array.isArray(tr) || tr.length !== w.length || !tr.every(function (v) { return int(v, 0, 5); })) bad('needs `hop` like [5, 2] and a `trap` (0 to 5). With `pal` the trap is a pair');
      var ans = w.map(function (q) { return q[0] - q[1]; }); if (ans.join() === tr.join()) bad('has the answer as its `trap`'); if (o.pal && (w[1][0] >= w[0][0] || ans[1] >= ans[0])) bad('`pal` must start and land lower than `hop`'); return { w: w, a: w[0][0], b: w[0][1], ans: ans, trap: tr, duo: !!o.pal };
    },
    data: function (G) { return { p: G.r.w.map(function () { return -1; }), on: 0 }; }, say: function (G) { return G.r.duo ? 'Two hoppers, two pillows. Slide each one to the right step!' : 'Slide the pillow to the step where Bo will land!'; }, ask: function (G) { var r = G.r; return r.duo ? 'Bo hops ' + r.w[0][1] + '. Flo hops ' + r.w[1][1] + '. Where does each one land?' : 'Bo is on step ' + r.a + '. He hops down ' + r.b + '. Where will he land?'; },
    action: function (G) { return G.r.duo ? 'Hop, hop!' : 'Hop, Bo!'; }, win: function (G) { var r = G.r; return r.a + ' − ' + r.b + ' = ' + r.ans[0] + (r.ans[0] ? '. A soft landing!' : '. Splash! Zero is the tub.'); }, why: function (G) { return 'Step ' + G.r.a + ' is the start. The first hop lands on ' + (G.r.a - 1) + '.'; },
    steps: function (G, slip) { return (slip ? G.r.trap : G.r.ans).map(function (v) { return { tap: 'step' + v }; }); }, ready: function (r, d) { return d.p.every(function (v) { return v >= 0; }); }, check: function (r, d) { return d.p.join() === r.ans.join(); }, trap: function (r, d) { return d.p.join() === r.trap.join(); },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, W = r.w, pos, fly = -1, hops = [0, 0], over = false, k, s = r.duo ? 0.52 : 0.6, H = 7, cx = function (i) { return i ? 9.400 + i * 15.800 : 8.600; }, ty = function (i) { return i ? 94 - i * H : 89; }, WHO = ['bo', 'flo'], INKS = [A, B];
      var reset = function () { pos = W.map(function (q) { return q[0]; }); hops = [0, 0]; over = false; E.sit = -1; E.go = false; }; reset();
      var hopper = function (j, x, y, n, mood, arms) { var g = P.grad(['#fff3d6', '#e0a85e']), top = y - 36 * s, i, z = seal(x, y, s, WHO[j], { mood: mood, l: arms, r: arms }) + g.def + D.rect(x - 10.300, top - 1.500, 20.600, 1.600, g.url, 0.800); for (i = 0; i < n; i++) z += ball(x + (i - (n - 1) / 2) * 4, top - 3.400, 1.950, j ? 'B' : 'A'); return z; };
      var next = function () { if (d.p[d.on] >= 0) W.forEach(function (q, j) { if (d.p[j] < 0) d.on = j; }); }, rest = function (j) { return r.duo ? [j ? 62 : 38, 109] : [50, 109]; }, pilAt = function (j) { return d.p[j] < 0 ? rest(j) : [cx(d.p[j]) + (r.duo && d.p[0] === d.p[1] ? (j ? 3 : -3) : 0), ty(d.p[j])]; };
      var place = function (v) { if (d.p[d.on] === v) return; d.p[d.on] = v; d.moved = true; reset(); E.calm(); voice(d.on ? 'bo' : 'flo', v); };
      for (k = 0; k < 6; k++) (function (v) { K.hot(X, 'step' + v, cx(v), v ? (ty(v) + 89) / 2 : 93, v ? 15.600 : 15, v ? 97 - ty(v) : 13, v ? 'Put the pillow on step ' + v : 'Put the pillow in the tub, zero', function () { next(); place(v); }); })(k);
      if (r.duo) [0, 1].forEach(function (j) { K.hot(X, 'who' + j, 24, 35.500 + j * 11.500, 40, 11, j ? 'Move the pillow for Flo' : 'Move the pillow for Bo', function () { d.on = j; sound('tick'); }); });
      K.touch(st, { x: 0.500, y: 43, w: 99, h: 72, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, start: function (p) { var near = -1; W.forEach(function (q, j) { var a = pilAt(j); if (Math.abs(a[0] - p[0]) < 8 && Math.abs(a[1] - 2 - p[1]) < 7) near = j; }); E.grab = near >= 0; if (E.grab) d.on = near; else next(); }, value: function () { return d.p[d.on]; }, want: function (x, y) { var v = Math.max(0, Math.min(5, x < 17 ? 0 : Math.floor((x - 17.300) / 15.800) + 1)); if (!E.grab && (y < ty(v) - 9 || y > 101)) return null; E.grab = true; return v; }, set: function (v) { X.wave += 1; place(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      var arc = function (from, n, soft, j) { var x1 = cx(from), x2 = cx(from - 1), y1 = ty(from) - 5, y2 = ty(from - 1) - (soft ? 6 : 5), top = Math.min(y1, y2) - 9; return D.path('M' + (x1 - 5) + ' ' + y1 + 'Q' + (x1 + x2) / 2 + ' ' + (top - 5) + ' ' + (x2 + 2) + ' ' + y2, 'none', 'stroke="#ffffff" stroke-width="1" stroke-dasharray="1.800 1.500" ' + (soft ? 'opacity=".85"' : '')) + D.circ((x1 + x2) / 2 - 1, top - 0.500, 3, '#ffffff', 'stroke="' + INKS[j] + '" stroke-width=".7"') + K.txt((x1 + x2) / 2 - 1, top + 1.200, n, 4.600, P.dark(INKS[j], 0.25)); };
      return {
        draw: function () {
          var i, z = '', guide = !E.go && !X.won() ? (X.teach >= 2 || X.help ? 9 : X.teach >= 1 ? 1 : 0) : 0, col = ['#ff8a5c', '#ffb52e', '#58c07a', '#3aa7d8', '#a06be0'], tub = P.grad(['#ff9fb4', '#e0567f']);
          // the number sentence hangs at the left, where the sky is free. Two hoppers have one each
          W.forEach(function (q, j) { var y0 = r.duo ? 30 + j * 11.500 : 29.500, h = r.duo ? 10.300 : 13, t = q[0] + ' − ' + q[1] + ' = ' + (X.won() && over ? r.ans[j] : '?'); if (!j) z += D.line(12, 24, 12, 30, '#fff3b0', 0.600) + D.line(37, 24, 37, 30, '#fff3b0', 0.600); z += P.block(4, y0, 41, h, r.duo ? P.dark(INKS[j], 0.15) : '#4a2a7c', 3) + (r.duo && d.on === j && !E.go ? D.rect(4, y0, 41, h, 'none', 3, 'class="k-glow" stroke="#ffffff" stroke-width="1"') : ''); if (r.duo) z += P.at(10.500, y0 + 5.200, 0.420, head(TONE[WHO[j]], 'happy')) + K.txt(29, y0 + 7.700, t, 7.200, '#ffffff'); else z += K.txt(24.500, y0 + 10, t, 9, '#fff3b0'); });
          // the tub is zero; every step is built from as many blocks as its number
          z += tub.def + D.oval(8.600, 99, 9, 1.500, 'rgba(30,14,40,.25)') + D.path('M.6 88h16l-1.600 11q-6.400 1.600 -12.800 0z', tub.url) + D.oval(8.600, 88, 8, 1.900, '#ffd0db') + D.oval(8.600, 88.200, 6.900, 1.400, '#58c9ea') + D.circ(8.600, 94.600, 3.400, '#ffffff') + K.txt(8.600, 96.800, '0', 6, '#c2325c');
          for (i = 1; i <= 5; i++) { var x0 = cx(i) - 7.900, m, f = P.grad([P.light(col[i - 1], 0.25), col[i - 1]]); z += f.def; for (m = 0; m < i; m++) z += D.rect(x0, ty(i) + m * H, 15.700, H - 0.250, f.url, 0.900, 'stroke="' + P.dark(col[i - 1], 0.25) + '" stroke-width=".35"'); z += D.rect(x0, ty(i), 15.700, 1.300, '#ffffff', 0.600, 'opacity=".45"') + K.txt(cx(i), ty(i) + 5.900, i, 5.800, '#ffffff'); }
          z += D.oval(57, 95, 42, 1.200, 'rgba(30,14,40,.2)');
          W.forEach(function (q, j) { if (r.duo && !E.go && d.on !== j) { /* one trail at a time */ } else for (i = 0; i < Math.min(guide, q[1]); i++) z += '<g class="k-glow" style="animation-delay:' + i * 0.300 + 's">' + arc(q[0] - i, i + 1, true, j) + '</g>'; for (i = 0; i < hops[j]; i++) z += arc(q[0] - i, i + 1, false, j); });
          // the pillow (a swim ring when it is in the tub), then the seal on top
          var pil = function (j) { var a = pilAt(j), c = a[0], y = a[1], g = P.grad([P.light(INKS[j], 0.4), INKS[j]]); return d.p[j] === 0 ? D.oval(c, y - 1.200, 5.800, 2.400, '#ffffff', 'stroke="' + INKS[j] + '" stroke-width="1.500" stroke-dasharray="3.200 2.600"') + D.oval(c, y - 1.500, 2.600, 0.900, '#58c9ea') : g.def + '<g ' + (d.p[j] < 0 ? 'class="k-bob"' : '') + '>' + D.path('M' + (c - 7) + ' ' + (y - 4.600) + 'q7 -2.400 14 0 -1.400 2.600 0 5 -7 1.300 -14 0 1.400 -2.400 0 -5z', g.url, 'stroke="#ffffff" stroke-width=".6"') + K.txt(c, y - 0.600, j ? 'Flo' : 'Bo', 4, '#ffffff') + '</g>'; };
          W.forEach(function (q, j) { var on_ = d.p[j] === pos[j]; if (!on_ || fly === j) z += pil(j); }); W.forEach(function (q, j) { if (fly === j) return; var on_ = d.p[j] === pos[j]; z += (on_ ? pil(j) : '') + hopper(j, cx(pos[j]), ty(pos[j]) - (on_ ? (over ? 1.600 : 3) : 0), pos[j], j ? E.flo : E.bo, E.up); });
          if (d.p[d.on] < 0 && X.teach >= 1) { var a0 = rest(d.on); z += D.arrow(a0[0] - 8, 106, a0[0] - 15, 101, '#ffffff', 1.200, 'class="k-glow"') + D.arrow(a0[0] + 8, 106, a0[0] + 15, 101, '#ffffff', 1.200, 'class="k-glow"'); }
          return z + (E.sit >= 0 && d.p[E.sit] > 0 ? gull(cx(d.p[E.sit]), ty(d.p[E.sit]) - 3.800, 0.6, E.hats(), 'yay') : gull(91, 109, 0.700, E.hats(), E.gull));
        },
        point: function () { return X.teach < 1 && !X.help ? null : X.teach === 1 && d.moved && !X.help ? null : d.p[0] === r.ans[0] ? null : [cx(r.ans[0]), ty(r.ans[0]) - 4]; },
        run: function (won) {
          reset(); E.go = true; var list = []; W.forEach(function (q, j) { for (var i = 0; i < q[1]; i++) list.push([j, i]); }); list.sort(function (p, q) { return q[0] - p[0] || p[1] - q[1]; });   // Flo is lower, so she goes first
          E.seq(list.length, 600, function (i) {
            var j = list[i][0], h = list[i][1], p = W[j][0] - h, bx = 26, svg = '<svg viewBox="' + [-bx / 2 / s, -40, bx / s, bx / s].join(' ') + '" style="width:100%;overflow:visible"><g transform="scale(' + 1 / s + ')">' + hopper(j, 0, 0, p - 1, 'yay', 100) + '</g></svg>', dy = bx / 2 - (bx - 40 * s); fly = j; voice(WHO[j], 6 - h);
            fx.fly(st, '', [cx(p), ty(p) - dy], [cx(p - 1), ty(p - 1) - dy], { html: svg, size: bx, high: 13, ms: 430, then: function () { fly = -1; pos[j] = p - 1; hops[j] = h + 1; X.draw(); } });
            fx.fly(st, '', [cx(p), ty(p) - 25], [8.600, 87], { html: ballPic(j ? 'B' : 'A'), size: 4.200, high: 10, ms: 520, then: function () { fx.boom(st, 'splash', 8.600, 88, { n: 9, size: 0.5 }); } });
          }, function () {
            over = true; if (won) { E.bo = E.flo = 'sing'; E.up = 100; W.forEach(function (q, j) { if (r.ans[j]) fx.boom(st, 'petal', cx(pos[j]), ty(pos[j]) - 4, { n: 24, colors: ['#ffffff', P.light(INKS[j], 0.7), P.light(INKS[j], 0.4)] }); else fx.boom(st, 'splash', 8.600, 86, { n: 40, size: 1.200 }); }); X.say(W.map(function (q, j) { return q[0] + ' − ' + q[1] + ' = ' + r.ans[j]; }).join('. ') + '!'); E.party(); return; }
            var j = d.p[0] !== r.ans[0] ? 0 : 1; d.on = j; E[WHO[j]] = 'wow'; E.sit = j; sound('chop'); fx.shake(st, 0.7); fx.boom(st, 'star', cx(pos[j]), ty(pos[j]) - 20, { n: 12 }); X.say('Bonk! ' + (j ? 'She' : 'He') + ' hopped ' + W[j][1] + ' and landed on ' + (pos[j] || 'zero') + '.');
          }, 350);
        },
        miss: function () { E.back = function () { reset(); E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }
      };
    }
  };

  // ---- twirl and flag: two parts on one baton. Turn it round and nothing is added or lost
  var batonOf = function (x0, y, u, list, o) { o = o || {}; var i, L = list.length, s = D.line(x0 + 0.400, y, x0 + L * u - 0.400, y, '#8a5426', 1.300); for (i = 0; i < L; i++) s += ball(x0 + (i + 0.5) * u, y, u * 0.470, list[i], i === o.fresh && !fx.calm ? 'class="k-pop" style="animation-delay:.2s"' : ''); return s; };
  var brace = function (x0, x1, y, t, c, down) { var m = (x0 + x1) / 2, k = down ? 1 : -1; if (x1 - x0 < 0.5) return ''; return D.path('M' + (x0 + 0.5) + ' ' + y + 'v' + 1.300 * k + 'H' + (x1 - 0.5) + 'v' + -1.300 * k, 'none', 'stroke="' + c + '" stroke-width=".8"') + D.text(m, y + (down ? 6.400 : -2.500), t, 5.800, c); };
  var many = function (k, n) { var i, l = []; for (i = 0; i < n; i++) l.push(k); return l; };
  KIND.twirl = {
    read: function (o, bad) { if (!pair(o.twirl, 0, 9) || o.twirl[0] < 1 || !int(o.trap, 0, 12) || o.trap === o.twirl[0]) bad('needs `twirl` like [8, 3] and a different `trap`'); return { a: o.twirl[0], b: o.twirl[1], n: o.twirl[0] + o.twirl[1], trap: o.trap }; },
    data: function () { return { n: 0 }; }, say: function () { return 'Add red balls to make a twin baton. Then twirl it!'; }, ask: function (G) { var r = G.r; return 'Bo has ' + r.a + ' + ' + r.b + '. Flo starts with ' + r.b + '. Make hers match!'; },
    action: 'Twirl!', win: function (G) { var r = G.r; return r.a + ' + ' + r.b + ' and ' + r.b + ' + ' + r.a + ' are both ' + r.n + '!'; }, why: function (G) { return 'Same balls, turned round. Flo needs the ' + G.r.a + ' red ones too.'; },
    steps: function (G, slip) { return tapN('more', slip ? G.r.trap : G.r.a); }, check: function (r, d) { return d.n === r.a; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, u = Math.min(6.400, 92 / Math.max(r.n + 2, r.b + r.trap)), x0 = 4, y1 = 39, y2 = 60, turn = 0, last = -1, cap = Math.floor(92 / u) - r.b;
      var add = function (dv) { return function () { if (d.n + dv < 0 || d.n + dv > cap) { sound('no'); return; } d.n += dv; d.moved = true; turn = 0; E.go = false; E.calm(); last = dv > 0 ? r.b + d.n - 1 : -1; if (dv > 0) { voice('bo', d.n - 1); fx.fly(st, '', [20, 92], [x0 + (r.b + d.n - 0.5) * u, y2], { html: ballPic('A'), size: 6, ms: 230, high: 16 }); } else sound('tick'); }; };
      X.key('less', 'Take one off', 26, 42, false, 'Take one ball off', add(-1), 4.400, 107); X.key('more', '+ one ball', 74, 42, true, 'Put one red ball on', add(1), 4.800, 107);
      K.touch(st, { x: 1, y: 47, w: 98, h: 52, z: 11, on: function () { return X.started() && !X.won(); }, scrub: { x: ['less', 'more'] }, per: 6, tap: function (x, y) { return Math.abs(y - y2) < 8 ? 'more' : null; } });
      return {
        draw: function () {
          var z = '', L = r.b + d.n, e1 = x0 + r.n * u, len = L * u, show = X.teach >= 1 || X.help || X.won(), fl = many('B', r.b).concat(many('A', d.n)), mid = x0 + len / 2, fx0 = Math.max(16, Math.min(84, mid)), yy = y2 + (y1 + u - y2) * turn;
          z += D.line(x0 + 3, 24, x0 + 3, y1 - 2, '#fff6dc', 0.600) + D.line(e1 - 3, 24, e1 - 3, y1 - 2, '#fff6dc', 0.600) + brace(x0, x0 + r.a * u, y1 - u * 0.62, r.a, '#c92a3a') + brace(x0 + r.a * u, e1, y1 - u * 0.62, r.b, '#0b7f74') + batonOf(x0, y1, u, many('A', r.a).concat(many('B', r.b)));
          if (show && !turn) z += D.line(e1, y1 + 4, e1, y2 + 7, '#ffffff', 0.800, 'stroke-dasharray="1.600 1.400"');
          // Flo holds hers up from below, in the middle, so she walks along as it grows
          z += act(fx0, 97, 0.78, 'flo', { mood: E.flo, l: 80, r: 80, dh: 5 }) + seal(fx0 > 52 ? 14 : 87, 101, 0.6, 'bo', { mood: E.bo, l: E.up, r: E.up }) + gull(fx0 > 52 ? 31 : 70, 100, 0.700, E.hats(), E.gull);
          z += '<g transform="rotate(' + turn * 180 + ' ' + mid.toFixed(2) + ' ' + yy.toFixed(2) + ')">' + batonOf(x0, yy, u, fl, { fresh: last }) + '</g>'; if (!turn) z += D.line(mid, y2 + u * 0.5, fx0, 67, '#8a5426', 1) + brace(x0, x0 + r.b * u, y2 + u * 0.62, r.b, '#0b7f74', true) + brace(x0 + r.b * u, x0 + len, y2 + u * 0.62, d.n, '#c92a3a', true);
          if (turn === 1) { var gap = r.n - L; z += D.line(e1, y1 - 4, e1, y1 + u + 4, '#ffffff', 1) + (gap ? D.rect(Math.min(e1, x0 + len), y1 + (gap > 0 ? u * 0.5 : u * 0.5), Math.abs(gap) * u, u, 'rgba(255,255,255,.25)', 1.500, 'class="k-glow" stroke="' + N + '" stroke-width=".9"') + (Math.abs(gap) * u > 4 ? K.txt((e1 + x0 + len) / 2, y1 + u * 1.350, '?', u, '#ffffff') : '') : '<g class="k-pop">' + P.ribbon(50, 58, 62, r.a + ' + ' + r.b + ' = ' + r.b + ' + ' + r.a, '#e0564f', 6) + '</g>'); }
          return z;
        },
        point: function () { return (X.teach < 1 && !X.help) || (X.teach === 1 && d.moved && !X.help) ? null : d.n < r.a ? [78, 112] : d.n > r.a ? [30, 112] : null; },
        run: function (won) { E.go = true; turn = 0; last = -1; sound('go'); E.seq(18, 42, function (i) { var k = (i + 1) / 18; turn = Math.min(0.999, k * k * (3 - 2 * k)); }, function () { turn = 1; if (won) { E.up = 100; E.bo = E.flo = 'sing'; voice('bo', 4); voice('flo', 4, 140); fx.punch(st, 50, 44, 1.060); X.say('A perfect twin! Both batons are ' + r.n + '.'); E.party(); } else { E.flo = 'wow'; E.gull = 'bonk'; sound('chop'); fx.shake(st, 0.6); X.say(d.n < r.a ? 'Hers is too short! Bo has more red balls.' : 'Hers is too long! Bo has fewer red balls.'); } }, 200); },
        miss: function () { E.back = function () { turn = 0; E.go = false; E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }
      };
    }
  };
  KIND.flag = {
    read: function (o, bad) { if (!pair(o.flag, 0, 9) || !int(o.trap, 1, 20) || o.trap === o.flag[0] + o.flag[1]) bad('needs `flag` like [8, 3] and a different `trap`'); return { a: o.flag[0], b: o.flag[1], n: o.flag[0] + o.flag[1], trap: o.trap }; },
    data: function () { return { n: 0, spun: false }; }, say: function () { return 'Tap the baton to turn it round. Then slide the flag to its end!'; }, ask: function (G) { var r = G.r; return r.a + ' + ' + r.b + ' = ' + r.n + '. Turn it round. Now where does it end?'; },
    action: 'Lift the cloth!', win: function (G) { var r = G.r; return r.b + ' + ' + r.a + ' = ' + r.n + ' too. Turning changes nothing!'; }, why: function () { return 'No ball came and no ball left. So it ends at the same number!'; },
    steps: function (G, slip) { var v = slip ? G.r.trap : G.r.n; return [{ tap: 'spin' }, { wait: 300 }].concat(tapN('far', Math.floor(v / 5)), tapN('step', v % 5)); }, ready: function (r, d) { return d.spun && d.n > 0; },
    check: function (r, d) { return d.spun && d.n === r.n; }, trap: function (r, d) { return d.spun && d.n === r.trap; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, max = Math.min(20, r.n + 4), u = 90 / max, x0 = 5, yb = 59, turn = 0, cloth = 0, y = 64;
      var settle = function () { turn = d.spun ? 1 : 0; E.busy = false; }, move = function (dv) { return function () { settle(); if (!d.spun) { sound('no'); X.say('First tap the baton to turn it round!'); return; } var v = Math.max(0, Math.min(max, d.n + dv)); if (v === d.n) { sound('no'); return; } d.n = v; d.moved = true; E.go = false; cloth = 1; E.calm(); voice('flo', Math.floor(v / 2)); }; };
      K.hot(X, 'spin', x0 + r.n * u / 2, 58, r.n * u + 3, 11, 'Turn the baton round', function () { settle(); turn = 0; E.busy = true; cloth = 0; E.go = false; sound('go'); d.spun = true; E.seq(16, 40, function (i) { var k = (i + 1) / 16; turn = k * k * (3 - 2 * k); }, function () { E.busy = false; turn = 1; cloth = 1; voice('bo', 2); voice('flo', 4, 130); }); });
      X.key('back1', '− 1', 14, 22, false, 'Flag back 1', move(-1), 5, 107); X.key('step', '+ 1', 62, 22, true, 'Flag on 1', move(1), 5, 107); X.key('far', '+ 5', 87, 22, true, 'Flag on 5', move(5), 5, 107);
      K.touch(st, { x: 1, y: 64, w: 98, h: 17, z: 11, dir: 'h', on: function () { return X.started() && !X.won() && d.spun && !E.busy; }, at: function () { return [x0 + d.n * u, 76.500]; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(max, Math.round((px - x0) / u))); }, set: function (v) { X.wave += 1; settle(); d.n = v; d.moved = true; E.go = false; cloth = 1; E.calm(); voice('flo', Math.floor(v / 2)); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var z = '', i, e = x0 + r.n * u, f = x0 + d.n * u, list = many('A', r.a).concat(many('B', r.b)), mid = (x0 + e) / 2, c = P.grad(['#ffd36b', '#f0a02c']), left = d.spun && turn === 1 ? [r.b, r.a, '#0b7f74', '#c92a3a'] : [r.a, r.b, '#c92a3a', '#0b7f74'];
          // what we know, and what we ask
          z += P.block(4, 27.500, 43, 12.500, '#e0564f', 3) + K.txt(25.500, 36.900, r.a + ' + ' + r.b + ' = ' + r.n, 7.600, '#ffffff') + P.block(53, 27.500, 43, 12.500, '#1ba89b', 3) + K.txt(74.500, 36.900, d.spun ? r.b + ' + ' + r.a + ' = ' + (d.n || '?') : 'turn it!', 7.600, '#ffffff') + D.arrow(47.800, 34, 52.200, 34, '#ffffff', 0.900);
          // the rail, with a number under every ball place
          z += D.rect(x0 - 2, y, 94, 2.200, '#8a5426', 1.100); for (i = 0; i <= max; i++) { var big = i % 5 === 0; z += D.line(x0 + i * u, y, x0 + i * u, y + (big ? 4 : 2.600), '#5a2f12', big ? 0.800 : 0.500); if (big || u > 5.600) z += D.text(x0 + i * u, y + (big ? 9 : 7.600), i, big ? 4.800 : 3.400, INK); }
          z += '<g ' + (turn > 0 && turn < 1 ? 'transform="rotate(' + (turn * 180).toFixed(1) + ' ' + mid + ' ' + (yb - 1) + ')"' : '') + '>' + batonOf(x0, yb, u, turn === 1 ? list.slice().reverse() : list) + '</g>';
          if (!cloth && (turn === 0 || turn === 1)) z += brace(x0, x0 + left[0] * u, yb - u * 0.600, left[0], left[2]) + brace(x0 + left[0] * u, e, yb - u * 0.600, left[1], left[3]); if (!d.spun && !turn) z += '<g class="k-glow">' + D.path('M' + (e + 3) + ' 60q5 -8 -1 -13', 'none', 'stroke="#ffffff" stroke-width="1.300"') + D.poly([[e + 0.500, 48.500], [e + 3.500, 45.300], [e - 1, 44.700]], '#ffffff') + '</g>';
          if (!cloth) E.down = false; if (cloth) { z += c.def + '<g ' + (E.down ? '' : 'class="k-pop"') + '>'; E.down = true; z += '' + D.path('M2 48q48 -3 96 0l1 14.500q-4 2.400 -8 0t-8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -9 0z', c.url, 'stroke="#ffffff" stroke-width=".7"'); for (i = 0; i < 9; i++) z += D.circ(10 + i * 10, 52 + (i % 2) * 5, 1.100, '#ffffff', 'opacity=".75"'); z += K.txt(50, 57.800, r.b + ' + ' + r.a, 8, '#7a3d12') + '</g>'; }
          if (d.spun) z += D.line(f, 45, f, y + 10, '#ffffff', 1.500) + D.line(f, 45, f, y + 10, '#8a2f4a', 0.800) + D.path('M' + f + ' 43.500h' + (f > 80 ? -12 : 12) + 'l' + (f > 80 ? 2.500 : -2.500) + ' 4.200 ' + (f > 80 ? -2.500 : 2.500) + ' 4.200h' + (f > 80 ? 12 : -12) + 'z', A, 'stroke="#ffffff" stroke-width=".6"') + K.txt(f + (f > 80 ? -5 : 5), 49.700, d.n, 5.600, '#ffffff');
          return z + seal(18, 101.500, 0.56, 'bo', { mood: E.bo, l: E.up, r: E.up }) + seal(82, 101.500, 0.56, 'flo', { mood: E.flo, l: E.up, r: E.up }) + gull(50, 101, 0.8, E.hats(), E.gull);
        },
        point: function () { if (X.teach < 1 && !X.help) return null; if (!d.spun) return [50, 57]; if (X.teach === 1 && d.moved && !X.help) return null; return d.n === r.n ? null : d.n > r.n ? [18, 112] : r.n - d.n >= 5 ? [90, 112] : [66, 112]; },
        run: function (won) { settle(); E.go = true; E.seq(1, 300, function () { cloth = 0; fx.boom(st, 'smoke', 50, 56, { n: 12 }); }, function () { if (won) { E.up = 100; E.bo = E.flo = 'sing'; voice('bo', 4); voice('flo', 4, 140); X.say('Turned round, it is still ' + r.n + '!'); E.party(); } else { E.bo = E.flo = 'wow'; E.gull = 'bonk'; X.say(d.n < r.n ? 'It ends after the flag! Did a ball come?' : 'It ends before the flag! Did a ball leave?'); } }, 250); },
        miss: function () { E.back = function () { E.go = false; cloth = 1; E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }
      };
    }
  };

  // ---- photos: a fact family. Swap the seals until every photo tells the truth
  var fact = function (t) { var m = /^(\d+) ([+-]) (\d+) = (\d+)$/.exec(t); return m ? { op: m[2], v: [+m[1], +m[3], +m[4]] } : null; }, truth = function (op, v) { return op === '+' ? v[0] + v[1] === v[2] : v[0] - v[1] === v[2]; };
  KIND.photos = {
    read: function (o, bad) {
      var ph = (o.photos || []).map(fact), ok = (o.ok || []).map(fact), tr = (o.trap || []).map(fact), all = ph.concat(ok, tr); if (!ph.length || ph.length + ok.length > 4 || tr.length !== ph.length || all.some(function (f) { return !f; })) bad('needs `photos`, `ok` and `trap` like "5 + 3 = 2"');
      var set = ph[0].v.slice().sort(function (a, b) { return a - b; }), key = set.join(); if (set[0] + set[1] !== set[2] || all.some(function (f) { return f.v.slice().sort(function (a, b) { return a - b; }).join() !== key; })) bad('every photo needs the same family');
      var goals = [], used = ok.map(function (f) { return f.op + f.v; }), s = set, opts = { '+': [[s[0], s[1], s[2]], [s[1], s[0], s[2]]], '-': [[s[2], s[0], s[1]], [s[2], s[1], s[0]]] };
      ph.forEach(function (f, i) { var g = opts[f.op].filter(function (v) { return used.indexOf(f.op + v) < 0; }); g.sort(function (p, q) { var far = function (v) { return v.filter(function (x, j) { return x !== f.v[j]; }).length; }; return far(p) - far(q); }); if (!g.length) bad('photo ' + (i + 1) + ' has no new true fact left'); goals.push(g[0]); used.push(f.op + g[0]); if (truth(f.op, f.v) && ph.length === 1) bad('starts true already'); });
      return { ph: ph, ok: ok, tr: tr.map(function (f) { return f.v; }), goals: goals, set: set };
    },
    data: function (G) { return { f: G.r.ph.map(function (f) { return f.v.slice(); }) }; }, say: function () { return 'Drag one seal onto another to swap them. The one with the crown is the whole!'; }, ask: function (G) { var r = G.r; return r.ph.length > 1 ? 'Family ' + r.set.join(', ') + '. Make every photo true, all different!' : 'Swap two seals. Make a new true photo!'; },
    action: 'Say cheese!', win: function (G) { var s = G.r.set; return 'One family: ' + s[0] + ', ' + s[1] + ' and ' + s[2] + '. The big one is the whole.'; }, why: function (G) { var s = G.r.set; return s[2] + ' is the whole. It ends a plus photo and starts a minus photo.'; },
    steps: function (G, slip) { var out = []; G.r.ph.forEach(function (f, p) { var cur = f.v.slice(), to = slip ? G.r.tr[p] : G.r.goals[p], i, j; for (i = 0; i < 2; i++) if (cur[i] !== to[i]) { for (j = i + 1; j < 3; j++) if (cur[j] === to[i]) break; out.push({ drag: 'p' + p + '_' + j, to: 'z' + p + '_' + i }); cur[j] = cur[i]; cur[i] = to[i]; } }); return out; },
    check: function (r, d) { var seen = r.ok.map(function (f) { return f.op + f.v; }); return d.f.every(function (v, i) { var k = r.ph[i].op + v, good = truth(r.ph[i].op, v) && seen.indexOf(k) < 0; seen.push(k); return good; }); }, trap: function (r, d) { return d.f.every(function (v, i) { return v.join() === r.tr[i].join(); }); },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, F = r.ok.map(function (f) { return { op: f.op, v: f.v, lock: true }; }).concat(r.ph.map(function (f, i) { return { op: f.op, i: i }; })), m = F.length, wide = m < 3, fw = wide ? 90 : 46.500, fh = wide ? 34.500 : 34.200, lit = -1, bad = {}, sw = wide ? 20 : 12.200, step = wide ? 29 : 15.600;
      var at = function (k) { return wide ? [50, m === 1 ? 62 : 45.500 + k * 37] : [26 + (k % 2) * 48, 43.600 + Math.floor(k / 2) * 35.600]; }, slotX = function (k, j) { return at(k)[0] + (j - 1) * step; }, who = function (v) { return v === r.set[2] ? 'bo' : v === r.set[1] ? 'flo' : 'pup'; }, val = function (k) { return F[k].lock ? F[k].v : d.f[F[k].i]; };
      var face = function (v) { var t = TONE[who(v)], c = ['#f0a01c', B, A][['bo', 'flo', 'pup'].indexOf(who(v))], big = who(v) === 'bo'; return '<svg viewBox="0 0 24 34" style="width:100%;height:100%;overflow:visible"><g transform="translate(12 ' + (big ? 9.500 : 11) + ') scale(' + (big ? 1.120 : who(v) === 'flo' ? 0.940 : 0.840) + ')">' + head(t, 'happy') + (big ? D.path('M-6 -7.600l-1 -5.400 3.600 2.600 3.400 -4 3.400 4 3.600 -2.600 -1 5.400q-6 -2 -12 0z', N, 'stroke="#c98a1b" stroke-width=".4"') : '') + '</g>' + D.rect(1.500, 19, 21, 14, '#fffaf0', 3, 'stroke="' + c + '" stroke-width="1.400"') + K.txt(12, 30, v, 12, INK) + '</svg>'; };
      var swap = function (p, i, j) { return function () { if (i === j) return; var a = d.f[p], t = a[i]; a[i] = a[j]; a[j] = t; d.moved = true; E.go = false; bad = {}; lit = -1; E.calm(); voice('bo', 3); voice('flo', 3, 90); }; }, sprites = [];
      F.forEach(function (f, k) {
        if (f.lock) return; [0, 1, 2].forEach(function (j) {
          var y = at(k)[1] - (wide ? 3 : 2.300), z = st.zone({ id: 'z' + f.i + '_' + j, x: slotX(k, j) - sw / 2, y: y - sw * 0.7, w: sw, h: sw * 1.400, look: 'ghost', showLabel: false, label: 'Place ' + (j + 1), layout: 'free', z: 4, accepts: function (sp) { return sp.data.p === f.i; }, onDrop: function (sp) { var from = sp.data.j; sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(swap(f.i, from, j))(sp); } }); z.el.style.opacity = 0;
          var was = null, sp = X.g(st.sprite({ id: 'p' + f.i + '_' + j, html: face(d.f[f.i][j]), w: sw, h: sw * 1.400, x: slotX(k, j), y: y, z: 9, drag: true, data: { p: f.i, j: j }, label: 'Seal ' + d.f[f.i][j] })); sprites.push([sp, f.i, j, d.f[f.i][j]]);
          sp.el.addEventListener('pointerdown', function () { was = st.picked; }, true); sp.el.addEventListener('click', function () { if (st.locked || !was || was === sp || !was.data || was.data.p !== f.i) return; st._pick(null); X.act(swap(f.i, was.data.j, j))(sp); was = null; st.changed(); });
        });
      });
      return {
        draw: function () {
          sprites.forEach(function (q) { var v = d.f[q[1]][q[2]]; if (v !== q[3]) { q[3] = v; q[0].set({ html: face(v), w: sw, h: sw * 1.400 }); q[0].pop(); } });
          var z = '', s = r.set, bars = !X.solo || X.help || X.won();
          F.forEach(function (f, k) {
            var c = at(k), v = val(k), y = c[1] - (wide ? 3 : 2.300), g = P.grad(['#fffdf6', '#fdeccb']), done = k <= lit, off = bad[k] && done, u = (fw - 8) / (s[2] + s[1]), bx = c[0] - fw / 2 + 4, by = c[1] + (wide ? 11.600 : 9.700), h = 2.500, col = function (x) { return x === s[2] ? N : x === s[1] ? B : A; }; if (s[0] === s[1]) col = function (x) { return x === s[2] ? N : B; };
            z += '<g ' + (off ? 'transform="rotate(-2.500 ' + c[0] + ' ' + c[1] + ')"' : '') + '>' + g.def + D.rect(c[0] - fw / 2, c[1] - fh / 2 + 0.9, fw, fh, 'rgba(70,20,30,.3)', 2) + D.rect(c[0] - fw / 2, c[1] - fh / 2, fw, fh, f.lock ? '#fff3d0' : g.url, 2, 'stroke="' + (done ? (off ? '#ff8a5c' : '#58c07a') : f.lock ? '#e0b24a' : '#ffffff') + '" stroke-width="1.300"');
            z += [K.txt(c[0] - step / 2, y + sw * 0.560, f.op === '+' ? '+' : '−', wide ? 9 : 6.400, INK), K.txt(c[0] + step / 2, y + sw * 0.560, '=', wide ? 9 : 6.400, INK)].join(''); if (f.lock) v.forEach(function (n, j) { z += '<g transform="translate(' + (slotX(k, j) - sw / 2) + ' ' + (y - sw * 0.7) + ') scale(' + sw / 24 + ')">' + face(n).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>'; });
            // the bars under a photo are drawn to scale. True: both rows end at the same place
            if (bars || E.go) { if (f.op === '+') z += D.rect(bx, by, v[0] * u - 0.300, h, col(v[0]), 0.700) + D.rect(bx + v[0] * u, by, v[1] * u, h, col(v[1]), 0.700) + D.rect(bx, by + 3.100, v[2] * u, h, col(v[2]), 0.700); else z += D.rect(bx, by, v[0] * u, h, col(v[0]), 0.700) + D.rect(bx, by + 3.100, v[2] * u - 0.300, h, col(v[2]), 0.700) + D.rect(bx + v[2] * u, by + 3.100, v[1] * u, h, 'none', 0.700, 'stroke="' + P.dark(col(v[1]), 0.15) + '" stroke-width=".6" stroke-dasharray="1.200 .8"'); }
            if (done && !off) z += '<g ' + (k === lit && !X.won() ? 'class="k-pop"' : '') + '>' + D.pic('⭐', c[0] + fw / 2 - 3.200, c[1] - fh / 2 + 2.600, wide ? 8 : 6.500) + '</g>'; if (f.lock) z += K.txt(c[0], c[1] - fh / 2 + 0.500 + (wide ? 0 : 0), '', 3, INK); z += '</g>';
          });
          return z + gull(wide ? 91 : 50, wide ? 111 : 113, wide ? 0.700 : 0.460, E.hats(), E.gull) + (wide && m === 1 ? seal(18, 100, 0.55, 'bo', { mood: E.bo, l: E.up, r: E.up }) + seal(34, 100, 0.5, 'flo', { mood: E.flo, l: E.up, r: E.up }) : '');
        },
        point: function () { if ((X.teach < 1 && !X.help) || (X.teach === 1 && d.moved && !X.help)) return null; var p, i, k, c; for (p = 0; p < r.ph.length; p++) for (i = 2; i >= 0; i--) if (d.f[p][i] !== r.goals[p][i]) { k = r.ok.length + p; c = at(k); return [slotX(k, i), c[1] + 1]; } return null; },
        run: function (won) {
          E.go = true; lit = -1; bad = {}; var seen = {}, twin = false; F.forEach(function (f, k) { var key = f.op + val(k); if (!truth(f.op, val(k))) bad[k] = 1; else if (seen[key]) { bad[k] = 2; twin = true; } seen[key] = 1; });
          E.seq(m, 420, function (k) { lit = k; fx.boom(st, bad[k] ? 'smoke' : 'spark', at(k)[0], at(k)[1] - 6, { n: 12 }); if (bad[k]) voice('bo', 0); else voice('flo', k + 2); }, function () { if (won) { fx.flash(st, 'rgba(255,255,255,.8)'); E.up = 100; X.say('Click! What a family!'); E.party(); } else { E.gull = 'bonk'; var k = Object.keys(bad)[0], v = val(k), f = F[k]; X.say(twin && bad[k] === 2 ? 'Two photos are the same. Swap the little ones!' : f.op === '+' ? v[0] + ' and ' + v[1] + ' make ' + (v[0] + v[1]) + ', not ' + v[2] + '!' : v[1] > v[0] ? 'You cannot take ' + v[1] + ' from ' + v[0] + ' balls!' : v[0] + ' take away ' + v[1] + ' is ' + (v[0] - v[1]) + ', not ' + v[2] + '!'); } }, 350);
        },
        miss: function () { E.back = function () { E.go = false; lit = -1; bad = {}; E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }
      };
    }
  };


  // ---- "Let's do one together": the idea of every trick, said from zero with the numbers on the stage
  var upTo = function (a, b, dv) { var l = [], i; for (i = a + dv; dv > 0 ? i <= b : i >= b; i += dv) l.push(i); return l.join(', '); };
  var LESSONS = {
    share: function (G) { var r = G.r, w = waysOf(G), p = freshWay(r.n, w); return [w.length ? 'We have ' + w[0][0] + ' and ' + w[0][1] + ' on the wall. Find a new one!' : r.n + ' balls. Every ball goes to a seal.', { at: 1, say: 'Bo gets ' + p[0] + ' this time.' }, { at: p[0], say: 'The other ' + p[1] + ' go to Flo. It is still ' + r.n + '!' }]; },
    hat: function (G) { var r = G.r; return ['All the balls make ' + r.n + '. We can see ' + r.show + '.', { at: 1, say: 'Count on from ' + r.show + ': ' + upTo(r.show, r.n, 1) + '.' }, { at: r.ans, say: 'That was ' + r.ans + ' more. So ' + r.ans + ' hide in the hat.' }]; },
    sign: function (G) { var n = G.r.n, a = Math.ceil(n / 2); return ['We have ' + n + ' balls to share. Bo takes ' + a + '.', { at: a, say: n + ' take away ' + a + ' leaves ' + (n - a) + ' for Flo.' }, { at: n, say: a + ' and ' + (n - a) + ' use up all ' + n + '.' }]; },
    watch: function (G) { var r = G.r, a = Math.max(1, r.a), b = Math.max(1, r.b); return ['Bo has ' + r.a + '. That is one part.', { at: a, say: 'Flo has ' + r.b + '. That is the other part.' }, { at: a + b, say: 'Now all together: ' + r.a + ' and ' + r.b + ' is ' + r.n + '.' }]; },
    draw: function (G) { var r = G.r; return ['One dot for every ball. Bo has ' + r.a + '.', { at: r.a, say: 'Flo has ' + r.b + '. Print ' + r.b + ' green dots.' }, { at: r.n, say: r.a + ' dots and ' + r.b + ' dots are ' + r.n + ' in all.' }]; },
    pups: function (G) { var r = G.r, m = Math.max(r.a, r.b), k = r.n - m; return k ? [r.a + ' balls went in. Then ' + r.b + ' more.', { at: 1, say: 'Start with ' + m + '. Count on: ' + upTo(m, r.n, 1) + '.' }, { at: r.n - r.start, say: r.n + ' balls, so ' + r.n + ' pups.' }] : [m + ' balls went in. Then zero more.', { at: 1, say: 'Zero means nothing new comes.' }, { at: r.n - r.start, say: 'So it stays ' + r.n + '.' }]; },
    hop: function (G) { var r = G.r, one = function (q, who) { return who + ' starts on ' + q[0] + '. Hop to ' + upTo(q[0], q[0] - q[1], -1).replace(/, /g, ', hop to ') + '.'; }; return r.duo ? [one(r.w[0], 'Bo'), { at: 1, say: one(r.w[1], 'Flo') }, { at: 2, say: 'Bo lands on ' + r.ans[0] + ', Flo on ' + r.ans[1] + '.' }] : [one(r.w[0], 'Bo'), { at: 1, say: 'That was ' + r.b + (r.b === 1 ? ' hop' : ' hops') + '. He lands on ' + (r.ans[0] || 'zero, the tub') + '.' }]; },
    twirl: function (G) { var r = G.r; return ['Bo has ' + r.a + ' red and ' + r.b + ' green balls.', { at: 1, say: 'Flo has the ' + r.b + ' green ones. She needs ' + r.a + ' red.' }, { at: r.a, say: 'Turned round it is the same baton: ' + r.n + ' balls.' }]; },
    flag: function (G) { var r = G.r; return [r.a + ' and ' + r.b + ' end at ' + r.n + '. Now turn it.', { at: 1, say: 'No ball came. No ball left.' }, { at: 2 + Math.floor(r.n / 5), say: 'So it must still end at ' + r.n + '.' }]; },
    photos: function (G) { var r = G.r, s = r.set, plus = r.ph.some(function (f) { return f.op === '+'; }), minus = r.ph.some(function (f) { return f.op === '-'; }); return [s[2] + ' has the crown. It is ' + s[0] + ' and ' + s[1] + ' together.'].concat(plus ? ['Plus: the two parts come first, the crown is last.'] : [], minus ? ['Minus: the crown goes first. Then a part leaves.'] : []); }
  };

  // ---- "Watch one first!": what to do and what the parts are, said while the hand plays the opening example
  var HOWS = {
    share: function (G) { var r = G.r, p = freshWay(r.n, waysOf(G)); return ['Flick a ball left and Bo gets it.', { at: p[0], say: 'Flick right and Flo gets it.' }, { at: r.n, say: 'Basket empty? Show time!' }]; },
    hat: function (G) { return ['Bo shows ' + G.r.show + '. The others hide under the hat.', { at: 1, say: 'Tap the hat: one sticker for each hidden ball.' }]; },
    sign: function (G) { var n = G.r.n, a = Math.ceil(n / 2); return ['The red number is for Bo.', { at: a, say: 'The green number is for Flo.' }, { at: n, say: 'The seals do what the sign says!' }]; },
    watch: function (G) { var r = G.r, a = Math.max(1, r.a), b = Math.max(1, r.b); return ['Red tells what Bo has.', { at: a, say: 'Green tells what Flo has.' }, { at: a + b, say: 'The first number is all of them.' }]; },
    draw: function (G) { return ['Tap the red side for each of Bo’s balls.', { at: G.r.a, say: 'Tap the green side for each of Flo’s.' }]; },
    pups: function (G) { var r = G.r; return [r.a + ' and ' + r.b + ' balls are in the hat.', { at: 1, say: 'Tap a pup. One pup for every ball!' }]; },
    hop: function (G) { return [G.r.duo ? 'Bo and Flo both hop down.' : 'Bo will hop down ' + G.r.b + '. Slide his pillow there.', { at: 1, say: 'Then he lands soft!' }]; },
    twirl: function (G) { return ['Bo’s baton hangs on top. Flo builds a twin.', { at: 1, say: 'Add red balls until hers is just as long.' }, { at: G.r.a, say: 'Then hers turns round, onto his!' }]; },
    flag: function () { return ['Tap the baton. It turns round.', { at: 1, say: 'Slide the flag to where it ends now.' }]; },
    photos: function () { return ['Drag one seal onto another. They swap!', { at: 1, say: 'The crown is the whole. Is the photo true?' }]; }
  };

  var kindOf = function (o) { return Object.keys(KIND).filter(function (k) { return o[k] != null; })[0]; }, of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G) : v; }; };
  S.shell.add('boandflo', function (spec) {
    sky = SKY[spec.sky] ? spec.sky : 'day';
    return K.build('boandflo', spec, {
      picks: ['🎩', '👑', '🧢', '🎓', '🎀', '🌻'], pickKey: 'hats', pickLabel: 'Give this hat to the gull', lines: ['Pick a hat for Gulliver the gull!', 'Warm up! Tap Bo 3 times!'], intro: 'Pick a hat for the gull. Then tap Bo!',
      host: '🦭', hostLabel: 'Bo the seal', emoji: '🦭', done: 'What a show! Everybody claps!', last: 'Last trick. You can do it!', askSize: 4.500, cheerAt: [50, 62],
      read: function (o, name) { var k = kindOf(o), bad = function (t) { fail('boandflo', name + ' ' + t); }; if (!k) bad('needs one of ' + Object.keys(KIND).join(', ')); var r = KIND[k].read(o, bad); r.kind = k; return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), steps: function (G, slip) { return KIND[G.r.kind].steps(G, slip); }, lesson: function (G) { return LESSONS[G.r.kind](G); }, how: function (G) { return HOWS[G.r.kind](G); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready ? KIND[r.kind].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 98, 3, true), E = { V: V, go: false, bo: 'happy', flo: 'happy', gull: '', hop: '', i: 0, up: 0, tick: 0 }, H;
        E.calm = function () { E.back = null; E.bo = E.flo = 'happy'; E.gull = ''; E.up = 0; E.hop = ''; };
        E.hats = function () { var i, a = []; for (i = 0; i <= X.index + (X.won() ? 1 : 0); i++) a.push(X.pick()); return a; };
        E.seq = function (n, ms, each, then, wait) { var mine = X.wave, i = 0, next = function () { if (mine !== X.wave) return; if (i < n) { each(i); i += 1; X.draw(); X.sk.after(ms, next); } else { if (then) then(); X.draw(); if (E.back) E.later(4300, E.back); E.back = null; } }; X.sk.after(wait || 1, next); };
        // with less motion the picture stays until the child does something
        E.later = function (ms, fn) { if (!fx.calm) X.later(ms, fn); };
        E.party = function () { E.gull = 'yay'; fx.boom(st, 'confetti', 50, 92, { n: 46, colors: [A, B, N, '#ffffff'] }); if (X.index === X.total - 1) fx.finale(X, [A, B, N, '#ffffff']); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 66, x: 46, y: 64, label: 'Bo the seal', hand: [56, 74], onTap: function (n) { E.tick = n; voice('bo', n - 1); if (n === 3) { voice('flo', 5, 160); fx.boom(st, 'star', 84, 66, { n: 14 }); } } });
        H = KIND[X.r.kind].scene(X, E); var inner = H.draw;
        H.draw = function () {
          var row = X.r.kind === 'pups' ? '' : fans(3 + X.index * 2, X.won());
          if (X.started()) { V.set(DEFS + inner() + row); return; }
          var up = E.tick * 6, bonk = E.tick >= 3;
          V.set(DEFS + P.glow(46, 62, 44, '#ffffff', 0.45) + drum(46, 91, 34, 7, '#e0564f') + seal(46, 91.500, 1.350, 'bo', { mood: E.tick ? 'sing' : 'happy', l: E.tick * 45, r: E.tick * 45 }) + ball(bonk ? 80 : 46, bonk ? 62 : 38.500 - up * 0.6, 4.600, 'N', 'class="k-bob"') + (X.step() > 0 ? gull(84, 90, 1.250, [X.pick()], bonk ? 'bonk' : '') : gull(84, 90, 1.250, [], '')));
        };
        H.begin = function () { E.tick = 0; };
        return H;
      }
    });
  });
})();
