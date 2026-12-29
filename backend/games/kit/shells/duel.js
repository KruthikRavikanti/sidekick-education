/* Sidekick game shell: duel. Digit Duel. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   For place value and comparing numbers. The digit cards are little fighters with eyes, arms and feet. A 9 is a tall strong card, a 1 is a tiny one.
   Rex the dinosaur sends his number into the ring. The child drags cards onto the mats, one card for each place, and makes a number that beats him.
   Then the cards bump bellies, place by place, the biggest place first. Same digit: they both bounce back. The first place that is not the same decides it:
   that card is knocked flat, the smaller places fall asleep because nobody needs them, and the captain who lost gets a cream pie in the face.
   Rex's number is always the second best that the cards can make, so only the best order wins.

     cards: [3, 5, 2]                 make the biggest number (532). Rex shows 523.
     cards: [4, 7, 2], slots: 2       pick two of the three cards (74 beats 72)
     cards: [3, 5, 2], goal: 'small'  a limbo round: the lowest number wins (235). Rex shows 253. Now the taller card bumps its head on the limbo pole.
     trap: 325                        the number the known slip makes

   Round keys: cards (2 to 4 digits from 1 to 9, all different), slots, goal ('big' or 'small'), trap,
               teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), fighters (six emoji), ring ('tent' | 'beach').
   Use three or more cards on the last round so a lucky order is not enough. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a2140', ring = 'tent';
  var PLACE = ['ones', 'tens', 'hundreds', 'thousands'], CREAM = '#fff6e6', TEAM = { '🦊': '#f07f32', '🐸': '#54b346', '🐼': '#5a6b8c', '🐯': '#f0a020', '🦁': '#d9882b', '🤖': '#3f9fe0' }, REX = '#8a55d0';

  /* ------------------------------------------------------------ the referee is a zebra: she was born with the shirt */
  var zebra = function (mood) {
    var s = '<path d="M22 104q2-26 28-26t28 26z" fill="#fff"/><path d="M34 81l-3 23M44 78l-1 26M56 78l1 26M66 81l3 23" stroke="#2c2435" stroke-width="5"/>', e = mood === 'oh' ? 1.25 : 1;
    s += '<path d="M27 26L20 5l17 11zM73 26L80 5 63 16z" fill="#fff" stroke="#2c2435" stroke-width="2.500" stroke-linejoin="round"/><path d="M42 20Q40 3 50 1q10 2 8 19z" fill="#2c2435"/>';
    s += '<path d="M50 13q26 0 25 30-1 14-8 24-6 12-17 12t-17-12q-7-10-8-24-1-30 25-30z" fill="#fff"/><path d="M50 13v17M40 15l-1.500 13M60 15l1.500 13M26 38l8 -3M74 38l-8 -3M28 56l8 1M72 56l-8 1" stroke="#2c2435" stroke-width="4.600" stroke-linecap="round"/>';
    s += '<path d="M50 56q18 0 18 12 0 13-18 13t-18-13q0-12 18-12z" fill="#e9b7b0"/><ellipse cx="43" cy="66" rx="2.200" ry="3" fill="#7c4650"/><ellipse cx="57" cy="66" rx="2.200" ry="3" fill="#7c4650"/>';
    s += mood === 'yay' ? '<path d="M34 46q5-8 10 0M56 46q5-8 10 0" fill="none" stroke="#2c2435" stroke-width="3.600" stroke-linecap="round"/><path d="M41 72q9 8 18 0-2 8-9 8t-9-8z" fill="#8c2f3c"/>'
      : '<g class="lk-blink" style="transform-origin:50px 45px"><ellipse cx="39" cy="45" rx="' + 6.4 * e + '" ry="' + 7.4 * e + '" fill="#fff"/><ellipse cx="61" cy="45" rx="' + 6.4 * e + '" ry="' + 7.4 * e + '" fill="#fff"/><circle cx="40" cy="46" r="4.200" fill="#2c2435"/><circle cx="60" cy="46" r="4.200" fill="#2c2435"/><circle cx="41.500" cy="44" r="1.500" fill="#fff"/><circle cx="61.500" cy="44" r="1.500" fill="#fff"/></g>'
        + (mood === 'oh' ? '<ellipse cx="50" cy="75" rx="4" ry="4.500" fill="#8c2f3c"/>' : '<path d="M44 74q6 4 12 0" fill="none" stroke="#7c4650" stroke-width="2.600" stroke-linecap="round"/>');
    return s + '<path d="M36 82q14 12 28 0" fill="none" stroke="#e4572e" stroke-width="2.600"/><g transform="translate(50 92)"><rect x="-6" y="-4" width="13" height="8" rx="4" fill="#ffd23f"/><circle cx="-3" cy="0" r="5" fill="#ffd23f"/><circle cx="-3" cy="0" r="2" fill="#b57b12"/></g>';
  };

  K.look('duel', { world: 'none|none|0||pluck|-3', host: '🦓', fx: 'zing', face: zebra, art: function (p) {
    var T = p.T, s = '', i, g, h, a, b;
    if (ring === 'beach') {
      g = P.grad(['#5cc4ee', '#b9ecf7', '#fff1cf']); h = P.grad(['#ffe9b0', '#f3c878', '#e0a95a']); s = g.def + h.def + D.rect(0, 0, 100, T, g.url) + P.sun(86, 33, 6) + P.cloud(20, 34, 0.9) + P.cloud(58, 30, 0.6) + P.water(0, 62, 100, 30, '#35a9d6');
      for (i = 0; i < 6; i++) s += D.path('M' + (4 + i * 18) + ' ' + (68 + i % 2 * 4) + 'q2.500 -1.600 5 0t5 0', 'none', 'stroke="#ffffff" stroke-width=".6" opacity=".7"');
      s += D.path('M0 84Q24 77 50 81T100 79V' + T + 'H0z', h.url) + D.path('M0 85Q24 78 50 82T100 80', 'none', 'stroke="#ffffff" stroke-width="1.500" opacity=".8"'); for (i = 0; i < 60; i++) s += D.circ(p.rnd() * 100, 88 + p.rnd() * 62, 0.2 + p.rnd() * 0.35, i % 2 ? '#fff6d8' : '#c98f45', 'opacity=".7"');
      a = function (x, y, k) { return P.at(x, y, k, '<path d="M0 0q2 -12 -1 -22" fill="none" stroke="#a86f3c" stroke-width="2.200" stroke-linecap="round"/><g fill="#3f9f5a"><path d="M-1 -22q-9 -5 -13 2 7 -2 13 -2z"/><path d="M-1 -22q9 -6 13 1 -7 -1 -13 -1z"/><path d="M-1 -22q-6 -9 -11 -6 6 2 11 6z"/><path d="M-1 -22q5 -9 11 -7 -6 3 -11 7z"/></g><circle cx="-2" cy="-21" r="1.300" fill="#7a4a2a"/><circle cx="1" cy="-20.500" r="1.300" fill="#7a4a2a"/>'); };
      s += a(98, 84, 1.25) + P.boat(27, 66, 0.55, '#e4572e') + P.bunting(0, 26, 50, 6, ['#ff7a59', '#ffd23f', '#34c3a5']) + P.bunting(50, 26, 50, 6, ['#ff7a59', '#ffd23f', '#34c3a5']);
      return s + D.oval(60, 118, 58, 27, '#ffffff', 'opacity=".28"');
    }
    // a big tent at night, light from both sides
    g = P.grad(['#33195a', '#5d2f86', '#a2508f', '#e2875f']); h = P.grad(['#f6cd8b', '#e3a45f', '#b9713a']); s = g.def + h.def + D.rect(0, 0, 100, T, g.url);
    for (i = 0; i < 12; i++) s += D.poly([[50 + (i - 6) * 3, -8], [50 + (i - 5) * 3, -8], [50 + (i - 5) * 10.5, 22], [50 + (i - 6) * 10.5, 22]], i % 2 ? '#ffd166' : '#3f9fb8') + D.path('M' + (50 + (i - 6) * 10.5) + ' 21.800h10.500q0 5.600 -5.250 5.600t-5.250 -5.600z', i % 2 ? '#f0b63c' : '#2f8399');
    s += D.path('M0 34Q25 42 50 35T100 34', 'none', 'stroke="#2a1245" stroke-width=".5"'); for (i = 0; i < 11; i++) s += D.circ(3 + i * 9.4, 36 + 2.6 * Math.sin(i * 0.62), 2.4, '#ffe27a', 'opacity=".25"') + D.circ(3 + i * 9.4, 36 + 2.6 * Math.sin(i * 0.62), 1, '#fff3b0');
    s += P.beam(2, 24, 40, 128, 40, '#ffeec2') + P.beam(98, 24, 70, 128, 40, '#ffeec2');
    s += D.path('M0 88Q50 78 100 88V' + T + 'H0z', h.url) + D.path('M0 88Q50 78 100 88', 'none', 'stroke="#fff0cc" stroke-width=".8" opacity=".7"'); for (i = 0; i < 16; i++) { b = 92 + p.rnd() * 56; a = p.rnd() * 80; s += D.path('M' + a + ' ' + b + 'q10 -1 ' + (12 + p.rnd() * 20) + ' 0', 'none', 'stroke="#9a5a2a" stroke-width=".35" opacity=".35"'); }
    return s + D.oval(60, 119, 56, 26, '#fff3d6', 'opacity=".5"') + D.oval(60, 119, 56, 26, 'none', 'stroke="#d8493a" stroke-width="1.200" opacity=".75"');
  } });

  /* ------------------------------------------------------------ a digit card with a body. Feet on 0, 0. Bigger digit: taller card, stronger arms */
  var tall = function (v) { return 12.6 + v * 0.62; };
  var card = function (v, col, mood, look) {
    var h = tall(v), t = -1.2 - h, dk = P.dark(col, 0.35), g = P.grad(['#ffffff', '#fff7ea', '#f1dfc8']), f = 0.9 + v * 0.13, aw = 1.1 + v * 0.1, up = mood === 'happy', held = mood === 'wow', o = g.def, py = look || 0, e, m;
    if (!held) o += D.oval(0, 0.2, 7, 1.1, 'rgba(40,16,30,.28)');
    o += held ? D.path('M-3 -1.500q-1 2 -.4 3.400M3 -1.500q1.200 1.600 .6 3.400', 'none', 'stroke="' + dk + '" stroke-width="1.300"') + D.oval(-3.8, 2.2, 1.9, 1, dk) + D.oval(4, 2.2, 1.9, 1, dk) : D.oval(-3, -0.5, 2.3, 1.1, dk) + D.oval(3, -0.5, 2.3, 1.1, dk);
    [-1, 1].forEach(function (q) { var d = held ? 'M' + q * 6 + ' -8L' + q * 8.6 + ' -13' : up ? 'M' + q * 6 + ' -8.600L' + q * 9 + ' -8L' + q * 8.6 + ' -12.600' : 'M' + q * 6 + ' -8.600Q' + q * 9 + ' -7.600 ' + q * 8.2 + ' -4.200', c = held ? [8.8, -13.8] : up ? [8.6, -13.2] : [8.1, -3.8]; o += D.path(d, 'none', 'stroke="' + col + '" stroke-width="' + aw.toFixed(2) + '"') + D.circ(q * c[0], c[1], f, P.light(col, 0.15), 'stroke="' + dk + '" stroke-width=".3"'); });
    o += D.rect(-6.4, t, 12.8, h, g.url, 2.4, 'stroke="' + col + '" stroke-width="1"') + D.rect(-6.4, t + h - 1.7, 12.8, 1.2, col, 0, 'opacity=".22"');
    // the face sits on the top edge
    e = t + 0.7; m = t + 3.9;
    var ey = function (r, pr, dy) { return [-2.7, 2.7].map(function (x) { return D.circ(x, e, r, '#ffffff', 'stroke="' + dk + '" stroke-width=".45"') + D.circ(x, e + dy, pr, INK) + D.circ(x + 0.4, e + dy - 0.45, pr * 0.36, '#ffffff'); }).join(''); }, ln = function (d, w) { return D.path(d, 'none', 'stroke="' + INK + '" stroke-width="' + (w || 0.6) + '"'); };
    if (mood === 'sleep') o += D.circ(-2.7, e, 2.2, P.light(col, 0.5), 'stroke="' + dk + '" stroke-width=".45"') + D.circ(2.7, e, 2.2, P.light(col, 0.5), 'stroke="' + dk + '" stroke-width=".45"') + ln('M-4.200 ' + (e + 0.4) + 'q1.500 1.100 3 0M1.200 ' + (e + 0.4) + 'q1.500 1.100 3 0') + D.circ(0, m, 0.7, INK) + D.text(7.4, t - 0.6, 'z', 3.6, '#ffffff', 'middle', '#5a3a78') + D.text(9.4, t - 3.2, 'z', 2.6, '#ffffff', 'middle', '#5a3a78');
    else if (mood === 'dizzy') o += D.circ(-2.7, e, 2.3, '#ffffff', 'stroke="' + dk + '" stroke-width=".45"') + D.circ(2.7, e, 2.3, '#ffffff', 'stroke="' + dk + '" stroke-width=".45"') + ln('M-3.800 ' + (e - 1.1) + 'l2.200 2.200m0 -2.200l-2.200 2.200M1.600 ' + (e - 1.1) + 'l2.200 2.200m0 -2.200l-2.200 2.200', 0.7) + D.path('M-1.500 ' + (m - 0.3) + 'h3v1.300q-1.500 1.600 -3 0z', '#ff7a9a', 'stroke="' + INK + '" stroke-width=".35"');
    else if (up) o += ey(2.3, 1.15, py) + ln('M-4.700 ' + (e - 2.5) + 'l3.200 1.100M4.700 ' + (e - 2.5) + 'l-3.200 1.100', 0.75) + D.path('M-2.200 ' + (m - 0.5) + 'q2.200 .6 4.400 0 -.3 2.300 -2.200 2.300t-2.200 -2.300z', INK) + D.path('M-1.700 ' + (m - 0.35) + 'q1.700 .5 3.400 0v.7q-1.700 .4 -3.400 0z', '#ffffff');
    else if (mood === 'gulp') o += ey(2.5, 0.75, py) + ln('M-1.700 ' + (m + 0.4) + 'q.85 -1 1.700 0t1.700 0') + D.path('M6.800 ' + (e - 1.6) + 'q1.700 2.400 0 3.300 -1.700 -.9 0 -3.300z', '#6fd0ff');
    else if (held) o += ey(2.5, 1, 0) + D.oval(0, m + 0.3, 1.3, 1.5, INK) + D.oval(0, m + 1, 0.8, 0.6, '#ff7a9a');
    else if (mood === 'stare') o += ey(2.3, 1, py) + ln('M-4.600 ' + (e - 1.9) + 'h3.600M4.600 ' + (e - 1.9) + 'h-3.600', 0.8) + ln('M-1.500 ' + m + 'h3');
    else o += ey(2.3, 1.15, py) + ln('M-1.600 ' + (m - 0.3) + 'q1.600 1.300 3.200 0');
    o += K.txt(0, -2.7, v, 9.6, INK);
    return '<svg viewBox="-7.8 -20.500 15.6 22">' + (mood === 'dizzy' ? '<g transform="translate(0 .3) scale(1.180 .62)">' + o + '</g>' : o) + '</svg>';
  };

  /* ------------------------------------------------------------ the two captains. Feet on 0, 0, about 17 wide */
  var pie = function (y, k) { return P.at(0, y, k || 1, D.path('M-6.400 .5q-1.400 -3.600 1.600 -4.400 .2 -3.600 3.400 -2.800 2.800 -2.600 4.600 .2 3.600 -.4 3 3 2.200 2.600 -.6 4.400 -.2 2.600 -2.600 1.800 -1.800 2.600 -4 .8 -2.600 1.600 -3.800 -.8 -2.200 .4 -1.600 -2.200z', CREAM, 'stroke="#e8cfa6" stroke-width=".5"') + D.oval(-2.4, -2, 1.4, 1.7, '#ffffff') + D.oval(2.4, -2, 1.4, 1.7, '#ffffff') + D.circ(-2.2, -1.8, 0.85, INK) + D.circ(2.6, -1.8, 0.85, INK) + D.path('M-1.800 1.200q1.900 1 3.800 0l-.4 2.600q-1.300 1.300 -2.600 0z', '#ff7a9a', 'stroke="#c2456a" stroke-width=".3"') + D.circ(0.6, -6.6, 1.1, '#e8344e') + D.path('M.7 -7.600q.4 -1.600 1.600 -1.800', 'none', 'stroke="#4d8a3a" stroke-width=".4"')); };
  // cream: how many pies he has had. It never quite comes off
  var rex = function (mood, cream, hat) {
    var g = P.grad(['#a9e08a', '#5fbf62', '#2f8a58'], 'ball'), h = P.grad(['#b8e99a', '#66c566', '#3a9a5c'], 'ball'), o = g.def + h.def + D.oval(0, 0.2, 8.4, 1.3, 'rgba(40,16,30,.28)'), sl = mood === 'sleep', ro = mood === 'roar', ln = function (d, w) { return D.path(d, 'none', 'stroke="#21402f" stroke-width="' + (w || 0.7) + '"'); }, i;
    o += D.path('M3 -1.500Q9 -.5 10.400 -5.600 8.400 -3.600 4 -5.600z', g.url) + D.oval(-3, -0.6, 2.8, 1.4, '#2f8a58') + D.oval(3, -0.6, 2.8, 1.4, '#2f8a58') + D.oval(0, -4.8, 5.6, 4.9, g.url) + D.oval(-0.4, -4, 3.5, 3.6, '#fff0b8', 'opacity=".85"');
    o += [-1, 1].map(function (q) { return D.path(ro ? 'M' + q * 4.6 + ' -6.800l' + q * 2.8 + ' -2.400' : 'M' + q * 4.4 + ' -6.400q' + q * 2.6 + ' .2 ' + q * 2 + ' 2.400', 'none', 'stroke="#4aa95c" stroke-width="1.500"'); }).join('');
    for (i = 0; i < 4; i++) o += D.poly([[5 + i * 0.7, -17.4 + i * 2.6], [8.8 + i * 0.3, -17.8 + i * 2.8], [6.2 + i * 0.6, -14.8 + i * 2.5]], '#ff9f43');
    o += D.path('M-7.400 -12.600Q-8 -18.800 -1 -18.800 7.400 -18.800 7.400 -13 7.400 -7.800 0 -7.800 -7 -7.800 -7.400 -12.600z', h.url) + D.oval(-1.4, -10.6, 6.2, 3, '#c6efa6', 'opacity=".75"') + D.circ(-3.4, -12, 0.5, '#2f6b48') + D.circ(-0.6, -12, 0.5, '#2f6b48');
    var ey = function (r, k) { return [-3.2, 2.6].map(function (x) { return D.circ(x, -15.4, r, '#ffffff') + D.circ(x + 0.3, -15.1, k, INK) + D.circ(x + 0.7, -15.6, k * 0.36, '#ffffff'); }).join(''); };
    if (sl) o += ln('M-4.800 -15q1.600 1.200 3.200 0M1 -15q1.600 1.200 3.200 0') + D.circ(-1.4, -9.8, 0.9, '#7a2f3a');
    else if (mood === 'peek') o += D.circ(-3.2, -15.4, 2.1, '#ffffff') + D.circ(-2.9, -15.1, 1.1, INK) + ln('M1 -15q1.600 1.200 3.200 0') + ln('M-4 -9.800h5');
    else if (ro) o += ey(2.3, 1) + ln('M-5.400 -18l3.400 1.300M5 -18l-3.400 1.300', 0.9) + D.path('M-5.200 -11.200q4 -1 8.400 0 0 4.200 -4.200 4.200t-4.200 -4.200z', '#8c2f3c') + D.poly([[-4.6, -11.3], [-3.6, -9.8], [-2.6, -11.5]], '#ffffff') + D.poly([[0.4, -11.5], [1.4, -9.8], [2.4, -11.3]], '#ffffff') + D.oval(-1, -8, 2, 0.9, '#ff7a9a');
    else if (mood === 'gulp') o += ey(2.5, 0.8) + ln('M-4 -9.600q1.200 -1.200 2.400 0t2.400 0') + D.path('M8.200 -16.500q1.700 2.400 0 3.300 -1.700 -.9 0 -3.300z', '#6fd0ff');
    else o += ey(2.2, 1.1) + D.rect(-5.6, -18, 4.8, 1.9, '#66c566') + D.rect(0.4, -18, 4.8, 1.9, '#66c566') + ln('M-4.600 -10q3.600 2.200 7.400 -.6') + D.poly([[-2.6, -9.2], [-1.8, -7.9], [-1, -9.1]], '#ffffff');
    if (hat) o += D.oval(0, -18.4, 8.4, 1.7, '#e9bd5c') + D.path('M-4.400 -18.600Q-4 -23.400 0 -23.400T4.400 -18.600z', '#f4d27a') + D.path('M-4.400 -19.300q4.400 1.400 8.800 0v1.300q-4.400 1.400 -8.800 0z', '#e4572e');
    for (i = 0; i < Math.min(4, cream || 0); i++) { var q = [[-5.6, -8.6], [5.4, -10.4], [-6.4, -13.6], [3.6, -7.6]][i]; o += D.oval(q[0], q[1], 1.7, 1.2, CREAM) + D.circ(q[0] + 0.7, q[1] - 0.8, 0.9, CREAM); }
    if (mood === 'pie') o += pie(-12.6, 1.12);
    return '<svg viewBox="-10.500 -24 21 25.500">' + o + '</svg>';
  };
  var hero = function (e, col, mood) {
    var g = P.grad([P.light(col, 0.3), col, P.dark(col, 0.25)], 'ball'), up = mood === 'yay', o = g.def + D.oval(0, 0.2, 7.4, 1.2, 'rgba(40,16,30,.28)') + D.oval(-2.6, -0.6, 2.3, 1.2, P.dark(col, 0.35)) + D.oval(2.6, -0.6, 2.3, 1.2, P.dark(col, 0.35)) + D.path('M-4.600 -7.500Q-9.500 -4 -7 -.4 -4 -2 0 -1.800 4 -2 7 -.4 9.500 -4 4.600 -7.500z', P.dark(col, 0.2)) + D.oval(0, -4.4, 4.8, 4.2, g.url);
    o += [-1, 1].map(function (q) { return D.path(up ? 'M' + q * 4 + ' -6l' + q * 3.4 + ' -4' : 'M' + q * 4 + ' -6q' + q * 3 + ' .5 ' + q * 2.4 + ' 2.800', 'none', 'stroke="' + P.light(col, 0.2) + '" stroke-width="1.700"'); }).join('');
    return '<svg viewBox="-10.500 -24 21 25.500">' + o + D.pic(e, 0, -12.6, 13.4) + (mood === 'pie' ? pie(-12.4, 1.1) : '') + '</svg>';
  };
  var CREAMPIE = '<svg viewBox="-7 -6 14 11" style="width:100%;height:100%">' + D.poly([[-6, 0], [6, 0], [4.4, 4], [-4.4, 4]], '#e2a050') + D.path('M-6.200 0q-.6 -3 2.200 -2.800 .6 -3 4 -2.600 3.200 -.6 4 2.600 2.800 -.2 2.200 2.800z', CREAM) + D.circ(0, -5, 1, '#e8344e') + '</svg>';

  S.shell.add('duel', function (spec) {
    ring = spec.ring === 'beach' ? 'beach' : 'tent';
    return K.build('duel', spec, {
      picks: ['🦊', '🐸', '🐼', '🐯', '🦁', '🤖'], pickKey: 'fighters', pickLabel: 'Pick this fighter', lines: ['Pick your captain!', 'Wake up Rex! Tap 3 times.'], intro: 'Pick a captain. Wake up Rex!',
      host: '🦓', hostLabel: 'The referee', emoji: '🏆', done: 'Rex loves pie!', last: 'Last duel. You can do it!', askSize: 4.3, finale: 3400, cheerAt: [50, 29], star: function () { return '🥧'; },
      read: function (o, name) {
        var c = o.cards, m = o.slots || (c || []).length, small = o.goal === 'small', all = [];
        if (!Array.isArray(c) || c.length < 2 || c.length > 4 || !c.every(function (v) { return v % 1 === 0 && v >= 1 && v <= 9; }) || c.slice().sort().some(function (v, i, l) { return i && l[i - 1] === v; }) || m < 2 || m > c.length) fail('duel', name + ' needs 2 to 4 different `cards` (1 to 9) and `slots` no more than the cards');
        (function walk(pre, rest) { if (pre.length === m) { all.push(+pre.join('')); return; } rest.forEach(function (v, i) { walk(pre.concat(v), rest.slice(0, i).concat(rest.slice(i + 1))); }); })([], c);
        all.sort(function (a, b) { return small ? a - b : b - a; });
        if (all.indexOf(o.trap) < 1) fail('duel', name + ' needs a `trap`: a number the cards can make that is not the best one');
        return { cards: c, m: m, small: small, best: all[0], rival: all[1], trap: o.trap };
      },
      like: function (r) { return r.small ? 'small' : 'big'; },
      data: function () { return { made: '' }; },
      say: function (G) { return 'Drag your cards onto the mats. ' + (G.r.small ? 'Go lower than Rex!' : 'Make a bigger number than Rex!'); },
      ask: function (G) { return G.r.small ? 'Limbo! The lowest number wins. Go under ' + G.r.rival + '!' : 'Rex sends ' + G.r.rival + '. Make a bigger number!'; }, action: 'Duel!',
      win: function (G) { return 'Yes! ' + G.r.best + (G.r.small ? ' is less than ' : ' is greater than ') + G.r.rival + '.'; },
      why: function (G) { return 'The left place counts the most. Send your ' + (G.r.small ? 'smallest' : 'biggest') + ' card there first.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r; return ['Drag a card onto every mat.', { at: 1, say: 'The left place bumps first!' }, { at: r.m, say: r.best + (r.small ? ' is lower' : ' is bigger') + '. Duel!' }]; },
      lesson: function (G) {
        var r = G.r, b = String(r.best), v = String(r.rival), i = 0, top = PLACE[r.m - 1], n = function (d, p) { return d + ' ' + (d === '1' ? PLACE[p].slice(0, -1) : PLACE[p]); }; while (b.charAt(i) === v.charAt(i)) i += 1;
        var p = r.m - 1 - i, one = b.charAt(i) === '1';
        return ['The left place counts ' + top + '. It is worth the most!', { at: 1, say: r.small ? 'So the smallest card goes there. Then the next smallest: ' + b.charAt(1) + '.' : 'So the biggest card goes there. Then the next biggest: ' + b.charAt(1) + '.' },
          { at: r.m, say: (i ? 'They start the same. Then ' : '') + n(b.charAt(i), p) + (r.small ? (one ? ' is' : ' are') + ' less than ' : one ? ' beats ' : ' beat ') + n(v.charAt(i), p) + '!' }];
      },
      steps: function (G, slip) { return String(slip ? G.r.trap : G.r.best).split('').map(function (ch, j) { return { drag: 'k' + (G.r.cards.indexOf(+ch) + 1), to: 's' + j }; }); },
      check: function (r, d) { return d.made === String(r.best); }, trap: function (r, d) { return d.made === String(r.trap); },
      ready: function (r, d) { return d.made.length === r.m; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.cards.length, m = r.m, rv = String(r.rival), RY = 51, MY = 80, BY = 102.5, CX = 60, pitch = m > 3 ? 18.4 : m > 2 ? 20 : 24, bp = n > 3 ? 20 : 23, F = null, run = 0, at = r.cards.map(function () { return -1; }), was = '', held = -1, party = false, tick = 0;
        var sx = function (j) { return CX + (j - (m - 1) / 2) * pitch; }, hx = function (i) { return 50 + (i - (n - 1) / 2) * bp; }, col = function () { return TEAM[X.pick()] || '#f07f32'; }, cream = function () { return X.memo.cream || 0; };
        var V = K.view(X, 0, 22, 100, 102, 3), mats = [], cards = [], foes = [], j;
        for (j = 0; j < m; j++) mats.push(st.zone({ id: 's' + j, x: sx(j) - pitch / 2 + 0.6, y: MY - 21, w: pitch - 1.2, h: 23, look: 'ghost', showLabel: false, label: 'The mat for the ' + PLACE[m - 1 - j], accepts: 'card', capacity: 1, swap: true, onDrop: function (sp, z) {
          // a card that lands on a taken mat changes places with the one that stood there
          var i = sp.value, to = +z.id.slice(1), other = at.indexOf(to), from = at[i]; if (other >= 0 && other !== i && from >= 0 && from !== to) cards[other].place('s' + from); sound('chop'); fx.boom(st, 'dust', sx(to), MY, { n: 7, size: 0.8 }); } }));
        rv.split('').forEach(function (v, k) { foes.push(X.g(st.sprite({ id: 'r' + k, html: card(+v, REX, 'idle', 0.6), w: 15.6, h: 22, x: sx(k), y: RY - 9.5, z: 8, label: 'Rex\'s card ' + v }))); });
        r.cards.forEach(function (v, i) {
          var sp = X.g(st.sprite({ id: 'k' + (i + 1), kind: 'card', value: i, drag: true, html: card(v, col(), 'idle', -0.6), w: 15.6, h: 22, x: hx(i), y: BY - 9.5, z: 12, label: 'Card ' + v }));
          sp.el.addEventListener('pointerdown', function () { if (st.locked) return; if (F && !X.won()) { calm(); X.say(X.askFor()); X.draw(); } held = i; dress(i); sound('tick'); }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (held === i) { held = -1; dress(i); } }); });
          cards.push(sp);
        });
        // the captains stand at the left
        var dino = X.g(st.sprite({ id: 'rex', html: '', w: 21, h: 25.5, x: 11.5, y: RY - 10.8, z: 7, label: 'Rex the dinosaur', tap: X.act(function () { tick += 1; sound(tick % 3 ? 'toot' : 'chop'); if (tick % 3 === 0) fx.boom(st, 'smoke', 11, 36, { n: 8 }); hop(dino, 5); }) })), me = X.g(st.sprite({ html: '', w: 21, h: 25.5, x: 11.5, y: MY - 10.8, z: 7, label: 'Your captain' })); me.el.style.pointerEvents = 'none';
        var big = function (m) { return '<div style="width:100%;height:100%;pointer-events:none">' + rex(m, 0) + '</div>'; }, bed = K.view(X, 0, 22, 100, 102, 3, true);
        X.play({ html: big('sleep'), w: 50, h: 60, x: 50, y: 64, label: 'Rex, fast asleep', hand: [60, 72], onTap: function (k, sp) { sp.set({ html: big(['sleep', 'peek', 'gulp', 'roar'][k]), w: 50, h: 60 }); if (k === 3) { sound('chop'); fx.shake(st, 1.6); fx.boom(st, 'star', 50, 50, { n: 16 }); } } });

        var inner = function (sp) { return sp.el.querySelector('svg'); }, go = function (sp, frames, ms) { var e = inner(sp); if (fx.calm || !e || !e.animate) return; e.animate(frames, { duration: ms, easing: 'ease-in-out' }); };
        var hop = function (sp, up) { go(sp, [{ transform: 'none' }, { transform: 'translateY(-' + up + 'cqw) scale(.96,1.06)', offset: 0.4 }, { transform: 'scale(1.08,.92)', offset: 0.85 }, { transform: 'none' }], 380); };
        var mine = function (j) { return at.indexOf(j); }, decide = function () { for (var i = 0; i < m; i++) if (d.made.charAt(i) !== rv.charAt(i)) return i; return -1; }, better = function (a, b) { return r.small ? a < b : a > b; };
        // how the two cards of one place look at each other. The last round gives nothing away
        var mood = function (a, b, j) { if (F) { if (j === F.i0 && F.hit) return better(a, b) ? 'happy' : 'dizzy'; if (F.hit && j > F.i0 && F.i0 >= 0) return 'sleep'; return j <= F.at ? 'stare' : 'idle'; } if (X.solo && !X.won()) return 'idle'; return a === b ? 'stare' : better(a, b) ? 'happy' : 'gulp'; };
        var faces = {}, put = function (sp, key, html) { if (faces[sp.id] === key) return; faces[sp.id] = key; sp.set({ html: html(), w: 15.6, h: 22 }); };
        var dress = function (i) { var j = at[i], v = r.cards[i], mo = held === i ? 'wow' : j < 0 ? (X.won() ? 'happy' : 'idle') : mood(v, +rv.charAt(j), j), c = col(); put(cards[i], v + mo + c, function () { return card(v, c, mo, j < 0 ? 0 : -0.7); }); };
        var calm = function () { run += 1; F = null; X.wave += 1; };
        // the duel. Place by place, the biggest first. The first place that is not the same decides it
        var fight = function (then) {
          run += 1; var my = run, i0 = decide(), end = i0 < 0 ? m - 1 : i0, step = 560; F = { at: -1, i0: i0, hit: false, pie: 0 };
          var bump = function (j) { X.sk.after(j * step + 60, function () {
            if (my !== run) return; F.at = j; X.draw(); var a = cards[mine(j)], b = foes[j], last = j === i0, win = last && better(r.cards[mine(j)], +rv.charAt(j)), dn = function (y, sq) { return [{ transform: 'none' }, { transform: 'translateY(' + y * -0.25 + 'cqw)', offset: 0.22 }, { transform: 'translateY(' + y + 'cqw) scale(1.12,.86)', offset: 0.46 }, { transform: 'translateY(' + y * (sq ? 0.6 : -0.3) + 'cqw)', offset: 0.72 }, { transform: 'none' }]; };
            go(a, dn(-7, last && win), 440); go(b, dn(6.5, last && !win), 440);
            X.sk.after(200, function () {
              if (my !== run) return; sound(last ? 'chop' : 'tick'); fx.boom(st, last ? 'star' : 'smoke', sx(j), 57, { n: last ? 14 : 7, size: last ? 1.1 : 0.8 }); if (!last) { if (i0 < 0 || j < i0) fx.note(st, sx(j), 57, 'same!', '#ffe27a'); return; }
              fx.shake(st, 1.2); var out = win ? b : a, q = win ? 1 : -1; go(out, [{ transform: 'none' }, { transform: 'translate(3cqw,' + -15 * (win ? 0.6 : 1) + 'cqw) rotate(200deg) scale(.9)', offset: 0.45 }, { transform: 'translate(0,0) rotate(' + 360 * q + 'deg)' }], 420);
              X.sk.after(400, function () { if (my !== run) return; F.hit = true; sound('pop'); X.draw(); });
            });
          }); };
          for (var k = 0; k <= end; k++) bump(k);
          X.sk.after((end + 1) * step + 180, function () {
            if (my !== run) return; var win = i0 >= 0 && better(+d.made.charAt(i0), +rv.charAt(i0)), from = win ? [12, MY - 16] : [12, RY - 14], to = win ? [12, RY - 12] : [12, MY - 12]; F.hit = true;
            var splat = function (p, who) { if (my !== run) return; F.pie |= who; sound('pop'); fx.boom(st, 'bubble', p[0], p[1], { n: 14, colors: ['#fff6e6', '#ffe9c4', '#ffffff'] }); X.draw(); };
            if (i0 < 0) { splat([12, RY - 12], 1); splat([12, MY - 12], 2); } else fx.fly(st, '🥧', from, to, { html: CREAMPIE, size: 12, high: 2, ms: 380, spin: 360, then: function () { splat(to, win ? 1 : 2); } });
            if (then) then(win);
          });
        };
        // the cards on the mats are the answer: read them again after every drag, also when a card walks back to the bench
        st.on('change', function () {
          if (!X.started() || X.won()) return; var now = r.cards.map(function () { return -1; }); mats.forEach(function (z, j) { z.sprites.forEach(function (sp) { now[sp.value] = j; }); });
          var key = now.join(); if (key === was) return; was = key; at = now; d.moved = now.some(function (v) { return v >= 0; }); d.made = mats.every(function (z) { return z.count; }) ? mats.map(function (z) { return r.cards[z.sprites[0].value]; }).join('') : '';
          calm(); X.say(X.askFor()); X.draw();
        });
        var wantAt = function () { var b = String(r.best), j; for (j = 0; j < m; j++) if (mine(j) < 0 || r.cards[mine(j)] !== +b.charAt(j)) return [r.cards.indexOf(+b.charAt(j)), j]; return null; };
        return {
          picked: function () { X.draw(); },
          begin: function () { sound('toot'); foes.forEach(function (f, k) { X.sk.after(k * 110, function () { hop(f, 7); }); }); },
          draw: function () {
            var s = '', j, on = X.started(), won = X.won(), c = col();
            bed.set(X.step() < 2 ? (X.step() ? '' : P.at(50, 91.6, 2.35, rex('sleep', 0).replace(/<\/?svg[^>]*>/g, ''))) + D.text(74, 50, 'z', 9, '#ffffff', 'middle', '#5a3a78') + D.text(81, 43, 'z', 6, '#ffffff', 'middle', '#5a3a78') : '');
            // the crowd, the ledge Rex's cards stand on, the names of the places
            s += '<g opacity="' + (ring === 'beach' ? 0.9 : 0.8) + '">' + P.crowd(24, 31.5, 74, 11, won, 9) + '</g>' + D.rect(22.5, RY - 0.6, 76, 2, '#7a4a2a', 1) + D.rect(22.5, RY - 1, 76, 1.3, '#d79a5c', 0.6);
            if (F && F.at >= 0) { j = F.i0 >= 0 && F.hit ? F.i0 : F.at; s += '<g opacity=".85">' + P.beam(sx(j), 20, sx(j), MY + 3, pitch, '#fff3a8') + '</g>'; }
            for (j = 0; j < m; j++) {
              var x = sx(j), hit = F && F.hit && F.i0 === j, w = pitch - 1.8, nm = PLACE[m - 1 - j];
              s += D.oval(x, MY + 0.4, pitch / 2 - 0.9, 2.6, P.dark(c, 0.1), 'opacity=".85"') + D.oval(x, MY - 0.1, pitch / 2 - 1.9, 1.9, P.light(c, 0.35));
              if (mine(j) < 0) s += D.rect(x - 6.4, MY - 17.4, 12.8, 16, 'rgba(255,255,255,.38)', 2.4, 'stroke="' + P.dark(c, 0.15) + '" stroke-width=".7" stroke-dasharray="1.800 1.300"');
              if (r.small) continue; s += hit ? D.rect(x - w / 2 - 0.7, 52.4, w + 1.4, 7.4, '#ffd23f', 2, 'class="k-glow"') : ''; s += P.plank(x, 56, w, 5.6, nm, nm.length * 1.78 > w - 3.4 ? (w - 3.4) / nm.length / 0.56 : 3.5);
            }
            // a limbo round: a striped pole, and the taller card bumps its head on it
            if (r.small) { s += D.line(24, 61.4, 24, MY + 2, '#8a5a34', 1.4) + D.line(97, 61.4, 97, MY + 2, '#8a5a34', 1.4) + D.rect(22.4, 52.7, 76.2, 6.6, '#ffffff', 3.3, 'stroke="#b3322a" stroke-width=".5"'); for (j = 0; j < 9; j++) s += D.poly([[25 + j * 8.2, 53], [29 + j * 8.2, 53], [27 + j * 8.2, 59], [23 + j * 8.2, 59]], '#ff6b5a', 'opacity=".55"'); for (j = 0; j < m; j++) { nm = PLACE[m - 1 - j]; w = nm.length * 1.95 + 3; s += D.rect(sx(j) - w / 2, 53.2, w, 5.6, F && F.hit && F.i0 === j ? '#ffd23f' : '#fffaf0', 2) + K.txt(sx(j), 57.2, nm, 3.4, '#4a2408'); } }
            s += P.at(11.5, 56, 1, D.rect(-9.2, -2.9, 18.4, 5.8, r.small ? '#1f9d8a' : '#e4572e', 1.6) + K.txt(0, 1.25, r.small ? 'low wins' : 'big wins', 3.7, '#ffffff'));
            if (on && !won) s += D.rect(50 - n * bp / 2, BY - 0.8, n * bp, 2.6, '#c98a4f', 1) + D.rect(50 - n * bp / 2 + 3, BY + 1.6, 2.4, 3, '#8a5a34') + D.rect(50 + n * bp / 2 - 5.4, BY + 1.6, 2.4, 3, '#8a5a34') + D.rect(50 - n * bp / 2, BY - 0.8, n * bp, 0.9, '#efc08a', 0.5);
            // where the next card belongs, for the first try with help
            var next = !won && !F && held < 0 && (X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help) ? wantAt() : null; if (next && at[next[0]] < 0 && !X.demo) { var x0 = hx(next[0]), y0 = BY - tall(r.cards[next[0]]) - 5, x1 = sx(next[1]), y1 = MY - 6; s += D.path('M' + x0 + ' ' + y0 + 'Q' + (x0 + x1) / 2 + ' ' + (y0 - 5) + ' ' + x1 + ' ' + (y1 + 3), 'none', 'stroke="#ffffff" stroke-width="2.600" opacity=".7"') + D.arrow(x0 + (x1 - x0) * 0.75, y0 - 3.4, x1, y1, '#e8590c', 1); }
            V.set(s);
            foes.forEach(function (f, k) { var v = +rv.charAt(k), i = mine(k), mo = i < 0 ? 'idle' : mood(v, r.cards[i], k); put(f, v + mo, function () { return card(v, REX, mo, 0.7); }); }); r.cards.forEach(function (v, i) { dress(i); });
            var rm = F && F.pie & 1 ? 'pie' : F && F.pie & 2 ? 'roar' : 'smug', k1 = rm + cream() + r.small; if (dino.__k !== k1) { dino.__k = k1; dino.set({ html: rex(rm, cream(), r.small || ring === 'beach'), w: 21, h: 25.5 }); } var hm = F && F.pie & 2 ? 'pie' : F && F.pie & 1 ? 'yay' : 'idle', k2 = hm + X.pick(); if (me.__k !== k2) { me.__k = k2; me.set({ html: hero(X.pick(), c, hm), w: 21, h: 25.5 }); }
            X.go(d.made.length === m || won ? [50, n > m ? 114.8 : 107, 72, n > m ? 12 : 14] : null, 'Duel!');
          },
          point: function () { if (F || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var w = wantAt(); return w ? (at[w[0]] < 0 ? [hx(w[0]) + 1, BY - 6] : [sx(at[w[0]]) + 1, MY - 6]) : null; },
          miss: function () {
            var i0 = decide(), a = d.made.charAt(i0), b = rv.charAt(i0); X.say('The ' + PLACE[m - 1] + ' bump first!');
            fight(function () { X.say(i0 < 0 ? 'A tie! Pie for everybody. Can you do better?' : X.solo ? 'Splat! Rex wins this one.' : 'Splat! In the ' + PLACE[m - 1 - i0] + ', ' + b + (r.small ? ' is lower than ' : ' is more than ') + a + '.'); X.later(4600, function () { run += 1; F = null; X.say(X.askFor()); }); });
          },
          win: function () {
            var i0 = decide(); X.say('The ' + PLACE[m - 1] + ' bump first!');
            fight(function () { if (!X.demo) X.memo.cream = cream() + 1; X.say(i0 < 0 ? r.best + '!' : r.best + (r.small ? ' goes lower!' : ' wins!') + ' The ' + PLACE[m - 1 - i0] + (PLACE[m - 1 - i0] ? ' decide it.' : '')); cards.forEach(function (c, i) { if (at[i] >= 0) X.sk.after(200 + at[i] * 90, function () { hop(c, 6); }); }); if (X.solo) { party = true; fx.finale(X); X.sk.after(900, function () { X.say('Rex: "Yum! Best day ever!"'); }); } });
          }
        };
      }
    });
  });
})();
