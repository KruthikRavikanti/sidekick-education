/* Sidekick game shell: munch. Shape Muncher. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A huge muncher sits at the table with its mouth wide open. Its bib shows the one shape it eats. Six to eight shapes lie on plates. The child grabs a shape
   and tosses it into the mouth, where it lies on the tongue (and can be taken out again). Then: Munch! It chews. What it eats goes down with a burp, and it
   gets spots of the shape it ate. What it does not eat comes flying back: PTOOEY!

       eat:  'tri'                                   what it eats: tri, sq, rect, circ or hex; a solid: cube, cone, cyl or ball; or a whole family: 'flat' or 'solid'
       menu: ['tri', 'sq', 'tri small', 'circ', 'tri turn', 'rect']
                                                     each plate: a shape, then any of small, turn, thin
                                                     other shapes for a plate: open (three sides that do not close) and curvy (three corners, curved sides)
       name: true                                    the bib shows only the word ("square"). Tapping the bib peeks.

   The slip in the picture: a look-alike is spat back onto its plate with its corners marked (a square shows 4, the bib shows 3), and the muncher stares at a
   shape that was left, which turns itself upright or grows for a moment: it is the same shape.
   Round keys: eat, menu (6 to 8 plates, at least 2 to eat and 2 to leave), name, trap (the plates tossed in the known slip, counted from 1, like [1] or [1, 3, 6]),
               teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), munchers (six emoji; 🦖 🐸 🐻 🦊 🐷 🤖 have a drawn face). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var WORD = { tri: 'triangle', sq: 'square', rect: 'rectangle', circ: 'circle', hex: 'hexagon', cube: 'cube', cone: 'cone', cyl: 'cylinder', ball: 'ball', flat: 'flat shape', solid: 'solid shape' }, SOLID = { cube: 1, cone: 1, cyl: 1, ball: 1 }, FLAT = { tri: 1, sq: 1, rect: 1, circ: 1, hex: 1 };
  var TINT = ['#ff7fa8', '#4db4f5', '#ffbe2e', '#3fc7b5', '#a583ef', '#ff9748', '#7cc957', '#ff6f61'], FUR = { '🦖': '#5fc46c', '🐸': '#86d05a', '🐻': '#bd8050', '🦊': '#f28a41', '🐷': '#ff9fb8', '🤖': '#7fb0dc' };
  var KINDS = { tri: 1, sq: 1, rect: 1, circ: 1, hex: 1, open: 1, curvy: 1, cube: 1, cone: 1, cyl: 1, ball: 1 };
  var fitsEat = function (eat, kind) { return eat === 'flat' ? !!FLAT[kind] : eat === 'solid' ? !!SOLID[kind] : kind === eat; };
  var has = function (it, m) { return it.mods.indexOf(m) >= 0; };

  /* ------------------------------------------------ the shapes, in a box of 100 around 0, 0. dots: show the corners */
  var HEX = [0, 1, 2, 3, 4, 5].map(function (i) { return [40 * Math.cos(Math.PI / 3 * i), 40 * Math.sin(Math.PI / 3 * i)]; });
  var turnOf = function (it) { return !has(it, 'turn') ? 0 : it.kind === 'sq' ? 45 : it.kind === 'tri' ? 180 : it.kind === 'rect' ? 90 : 30; }, sizeOf = function (it) { return has(it, 'small') ? 0.5 : 1; };
  var body = function (kind, thin, c, k, dots) {
    var dk = P.dark(c, 0.38), st = 'stroke="' + dk + '" stroke-width="' + (3 / k).toFixed(1) + '" stroke-linejoin="round"', g = P.grad([P.light(c, 0.22), c]), s = g.def, pts = kind === 'tri' ? (thin ? [[0, -42], [16, 40], [-16, 40]] : [[0, -38], [40, 34], [-40, 34]]) : kind === 'sq' ? [[-32, -32], [32, -32], [32, 32], [-32, 32]] : kind === 'rect' ? (thin ? [[-44, -12], [44, -12], [44, 12], [-44, 12]] : [[-42, -24], [42, -24], [42, 24], [-42, 24]]) : kind === 'hex' ? HEX : null, m, ink = 'stroke="#ffffff" stroke-width="' + (2.6 / k).toFixed(1) + '" opacity=".55"';
    if (pts) { m = pts.reduce(function (a, p) { return [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length]; }, [0, 0]); s += D.poly(pts, g.url, st) + D.poly(pts.map(function (p) { return [m[0] + (p[0] - m[0]) * (thin ? 0.6 : 0.72), m[1] + (p[1] - m[1]) * (thin ? 0.6 : 0.72)]; }), 'none', ink); if (dots) s += pts.map(function (p) { return D.circ(p[0], p[1], 8 / k, '#e63946', 'stroke="#ffffff" stroke-width="' + (2.4 / k).toFixed(1) + '"'); }).join(''); }
    else if (kind === 'circ') s += D.circ(0, 0, 38, g.url, st) + D.circ(0, 0, 28, 'none', ink);
    else if (kind === 'open') s += D.path('M0 -38L-40 34H40L22 2', 'none', 'stroke="' + dk + '" stroke-width="13"') + D.path('M0 -38L-40 34H40L22 2', 'none', 'stroke="' + c + '" stroke-width="8"') + (dots ? D.line(1, -36, 22, 0, '#e63946', 5, 'stroke-dasharray="1 9"') + D.circ(11, -18, 15, 'none', 'stroke="#e63946" stroke-width="4"') : '');
    else if (kind === 'curvy') s += '<path d="M0 -38Q48 -10 40 34 0 50 -40 34 -48 -10 0 -38Z" fill="' + g.url + '" ' + st + '/>' + (dots ? '<path d="M8 -34Q52 -8 45 30M-8 -34Q-52 -8 -45 30" fill="none" stroke="#e63946" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10"/>' : '<path d="M0 -26Q34 -4 29 25 0 36 -29 25 -34 -4 0 -26Z" fill="none" ' + ink + '/>');
    else if (kind === 'cube') s += D.poly([[0, -40], [36, -22], [0, -4], [-36, -22]], P.light(c, 0.45), st) + D.poly([[-36, -22], [0, -4], [0, 40], [-36, 22]], c, st) + D.poly([[36, -22], [0, -4], [0, 40], [36, 22]], P.dark(c, 0.26), st);
    else if (kind === 'cone') s += '<path d="M0 -42L36 26A36 11 0 0 1 -36 26Z" fill="' + c + '" ' + st + '/><path d="M0 -42L36 26A36 11 0 0 1 4 37Z" fill="' + P.dark(c, 0.3) + '" opacity=".75"/><path d="M-6 -20L-22 22" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".5"/>';
    else if (kind === 'cyl') s += '<path d="M-32 -26V26A32 11 0 0 0 32 26V-26Z" fill="' + c + '" ' + st + '/><path d="M6 -15V37A32 11 0 0 0 32 26V-26Z" fill="' + P.dark(c, 0.3) + '" opacity=".75"/>' + D.oval(0, -26, 32, 11, P.light(c, 0.45), st) + '<path d="M-22 -8V24" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".5"/>';
    else if (kind === 'ball') { m = P.grad([P.light(c, 0.7), c, P.dark(c, 0.36)], 'ball'); s += m.def + D.circ(0, 0, 38, m.url, st) + '<ellipse cx="-13" cy="-16" rx="10" ry="6.500" fill="#fff" opacity=".75" transform="rotate(-35 -13 -16)"/>'; }
    return s;
  };
  var drawn = function (it, c, dots) { var k = sizeOf(it); return '<g class="mm-in" transform="rotate(' + turnOf(it) + ') scale(' + k + ')">' + body(it.kind, has(it, 'thin'), c, k, dots) + '</g>'; };

  /* ------------------------------------------------ the muncher: a head as wide as the table. mouth: open, wide, shut, chew1, chew2, spit, yuck, smile, burp */
  var SPOTS = [[50, 28.5], [22.5, 42], [77.5, 42], [13, 59], [87, 59], [27, 74.5], [16, 50], [84, 50], [36, 75.500], [15, 68], [85, 68], [64, 75.500], [27.5, 30], [72.5, 30], [73, 74.5], [50, 36]];
  var face = function (e, mouth, spots, lid) {
    var c = FUR[e] || '#9b6fe0', g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.14)], 'ball'), dk = P.dark(c, 0.26), lt = P.light(c, 0.5), s = g.def, i, x, bot = e === '🤖', two = function (dx, y, r, col, more) { return D.circ(50 - dx, y, r, col, more) + D.circ(50 + dx, y, r, col, more); };
    if (e === '🦖') for (i = 0; i < 7; i++) { x = 23 + i * 9; s += D.poly([[x - 5, 34 + Math.pow((x - 50) / 30, 2) * 7], [x + (x - 50) * 0.14, 19.5 + Math.pow((x - 50) / 30, 2) * 8], [x + 5, 34 + Math.pow((x - 50) / 30, 2) * 7]], i % 2 ? '#ffb43b' : '#ff8f3b', 'stroke="#d9661f" stroke-width=".5"'); }
    if (e === '🐻') s += two(30, 33, 9, dk) + two(30, 33, 5, lt); if (e === '🦊') s += D.poly([[11, 48], [13, 19], [38, 30]], dk, 'stroke="' + dk + '" stroke-width="3"') + D.poly([[89, 48], [87, 19], [62, 30]], dk, 'stroke="' + dk + '" stroke-width="3"') + D.poly([[15, 42], [16.5, 25], [30, 31]], '#ffd9c4') + D.poly([[85, 42], [83.5, 25], [70, 31]], '#ffd9c4');
    if (e === '🐷') s += D.path('M10 46Q4 22 20 24q12 2 18 9z', dk) + D.path('M90 46Q96 22 80 24q-12 2 -18 9z', dk); if (e === '🐸') s += two(15, 33, 10.5, g.url) + two(15, 33, 10.5, c); if (!FUR[e]) s += D.path('M22 40Q14 26 18 20q8 6 14 12z', '#ffd9a0') + D.path('M78 40Q86 26 82 20q-8 6 -14 12z', '#ffd9a0') + D.pic(e, 50, 26, 9);
    if (bot) s += D.line(50, 30, 50, 22, '#6b7487', 1.6) + D.circ(50, 21.5, 2.6, '#ff5d73', 'class="k-glow"') + D.rect(3.5, 48, 6, 18, dk, 2) + D.rect(90.5, 48, 6, 18, dk, 2) + D.rect(8, 27.500, 84, 54, dk, 13) + D.rect(8, 26, 84, 54, g.url, 13, 'stroke="' + dk + '" stroke-width=".7"') + [[14, 32], [86, 32], [14, 74], [86, 74]].map(function (p) { return D.circ(p[0], p[1], 1.3, lt, 'stroke="' + dk + '" stroke-width=".4"'); }).join('');
    else s += D.path('M7 66Q4 36 26 29.500 50 23 74 29.500 96 36 93 66 91 82.500 50 82.500 9 82.500 7 66z', dk) + D.path('M7 64Q4 36 26 28.500 50 22 74 28.500 96 36 93 64 91 81 50 81 9 81 7 64z', g.url, 'stroke="' + dk + '" stroke-width=".7"') + D.path('M24 33q10 -5 22 -5.500', 'none', 'stroke="#ffffff" stroke-width="2" opacity=".35"');
    if (e === '🦊') s += D.path('M8 60q12 -2 22 -13 10 -5 20 0 10 -5 20 0 10 11 22 13 -1 20 -42 20.500 -41 -.5 -42 -20.500z', '#fff4e6'); else if (!bot) s += D.oval(50, 62, 39, 17.5, lt, 'opacity=".4"');
    (spots || []).forEach(function (q, j) { var p = SPOTS[j % SPOTS.length]; s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + ((j * 47) % 60 - 30) + ') scale(.1)"><g ' + (q.fresh && !fx.calm ? 'class="k-pop"' : '') + '>' + body(q.kind, false, P.mix(TINT[(j * 3 + 1) % 8], c, 0.12), 1) + '</g></g>'; });
    // the nose
    if (e === '🐷') s += D.oval(50, 42.5, 8.5, 5, dk) + D.oval(50, 41.8, 8.5, 5, P.light(c, 0.2)) + two(3, 41.8, 1.5, '#b5475f'); else if (e === '🐻' || e === '🦊') s += D.oval(50, 42, 4.6, 3, '#432a22') + D.oval(48.6, 41.1, 1.4, 0.7, '#ffffff', 'opacity=".6"'); else if (!bot) s += two(3, 42.5, 1, P.dark(c, 0.45));
    var id = 'mu' + (face.n = (face.n || 0) + 1), hole = { open: 'M17 49Q50 43 83 49 87 72 50 73.500 13 72 17 49z', wide: 'M14 48Q50 40 86 48 91 75 50 76.500 9 75 14 48z', burp: 'M34 56Q50 40 66 56 70 74 50 75 30 74 34 56z', spit: 'M43 61Q50 54 57 61 58 69 50 69.500 42 69 43 61z' }[mouth];
    if (hole) { var w = mouth === 'spit' ? 0 : mouth === 'burp' ? 9 : 27, m = P.grad(['#5c1226', '#8f2338', '#b23a4c']); s += m.def + '<clipPath id="' + id + '"><path d="' + hole + '"/></clipPath>' + D.path(hole, P.dark(c, 0.4), 'stroke="' + P.dark(c, 0.4) + '" stroke-width="3.4"') + '<g clip-path="url(#' + id + ')">' + D.rect(0, 38, 100, 42, m.url) + (w ? D.oval(50, 75.500, w + 1, 10, '#d8476a') + D.oval(50, 74.500, w, 9, '#ff7d97') + D.path('M50 68v8', 'none', 'stroke="#d8476a" stroke-width="1.100" opacity=".7"') : '') + '</g>';
      if (w > 9) for (i = 0; i < 8; i++) { x = 24 + i * 7.4; var ty = 46.4 + Math.pow((x - 50) / 33, 2) * 2 - (mouth === 'wide' ? 2 : 0); s += bot ? D.rect(x - 2.8, ty, 5.6, 4.4, '#eef3fa', 0.8, 'stroke="#aab6c8" stroke-width=".4"') : D.path('M' + (x - 3) + ' ' + ty + 'h6q-.4 5 -3 5t-3 -5z', '#ffffff', 'stroke="#e3d5c6" stroke-width=".3"'); } }
    else if (mouth === 'chew1' || mouth === 'chew2') { var a = mouth === 'chew1', ck = P.grad([P.light(c, 0.5), P.light(c, 0.12), P.dark(c, 0.12)], 'ball'); s += ck.def + D.circ(a ? 15 : 19, 61, a ? 13 : 8.5, ck.url) + D.circ(a ? 81 : 85, 61, a ? 8.5 : 13, ck.url) + D.path(a ? 'M32 60q9 6 18 1t18 1' : 'M32 63q9 -5 18 0t18 -2', 'none', 'stroke="#5c1226" stroke-width="2.4"') + [0, 1, 2, 3].map(function (q) { return D.circ(34 + q * 11, a ? 70 + q % 2 * 3 : 73 - q % 2 * 3, 0.9, TINT[q]); }).join(''); }
    else if (mouth === 'yuck') s += D.path('M27 66q8 -10 23 -8 15 -2 23 8', 'none', 'stroke="#5c1226" stroke-width="2.400"') + D.path('M41 59.500q9 -2.500 18 0 1.500 15 -9 16 -10.500 -1 -9 -16z', '#ff7d97', 'stroke="#d8476a" stroke-width=".8"') + D.path('M50 61v9', 'none', 'stroke="#d8476a" stroke-width="1"');
    else s += D.path('M24 54Q50 78 76 54', 'none', 'stroke="#5c1226" stroke-width="2.400"') + D.path('M21 55.500q2 -3 5 -2.500M79 55.500q-2 -3 -5 -2.500', 'none', 'stroke="#5c1226" stroke-width="1.800"');
    return s + (lid || mouth === 'open' || mouth === 'wide' || /^chew/.test(mouth) ? '' : two(33, 55, 4, '#ff6f91', 'opacity=".3"'));
  };
  // the eyes look at whatever the child holds. mood: look, happy, yuck
  var eyes = function (e, mood, at) {
    var y = 33.5, dx = e === '🐸' ? 15 : 14, r = 7.4, s = ''; [50 - dx, 50 + dx].forEach(function (x, i) {
      if (mood === 'happy') { s += D.path('M' + (x - 5.5) + ' ' + (y + 2) + 'q5.500 -8 11 0', 'none', 'stroke="#2a1b33" stroke-width="2.200"'); return; } if (mood === 'yuck') { s += D.path(i ? 'M' + (x + 4.5) + ' ' + (y - 4) + 'l-9 4 9 4' : 'M' + (x - 4.5) + ' ' + (y - 4) + 'l9 4 -9 4', 'none', 'stroke="#2a1b33" stroke-width="2.200"'); return; }
      var vx = at[0] - x, vy = at[1] - y, l = Math.hypot(vx, vy) || 1, k = Math.min(3.4, l * 0.12); s += D.circ(x, y + 0.6, r, 'rgba(30,15,40,.25)') + D.circ(x, y, r, '#ffffff', 'stroke="rgba(30,15,40,.35)" stroke-width=".4"') + D.circ(x + vx / l * k, y + vy / l * k, 3.7, '#2a1b33') + D.circ(x + vx / l * k + 1.300, y + vy / l * k - 1.400, 1.200, '#ffffff'); });
    return s;
  };

  // the kitchen: tiles, pans, a shelf, and a table with a checked cloth
  K.look('munch', { world: 'wall:#cdeee2:tiles|none|0||wood|-3', host: '🧑‍🍳', fx: 'chomp', art: function (p) {
    var T = p.T, y = p.top, t = y + 86, w = P.grad(['#a8dccb', '#d3f1e6', '#bfe6d8']), c = P.grad(['#ffffff', '#ffe9e4']), s = w.def + c.def + D.rect(0, 0, 100, T, w.url), i, j;
    for (i = 0; i < 12; i++) for (j = 0; j < 16; j++) s += D.rect(i * 9 - 4 + (j % 2) * 4.5, j * 7.4 - 2, 8.4, 6.8, '#ffffff', 0.8, 'opacity="' + (0.16 + ((i * 7 + j * 5) % 5) * 0.05) + '"');
    // pans on a rail
    s += D.rect(0, 14.4, 100, 1.300, '#8a93a8') + D.rect(0, 14.400, 100, 0.500, '#c3cad8'); [[27, '#e4572e', 5.2], [40, '#4d9de0', 4.2], [52, '#ffb02e', 4.8], [65, '#5b6b8c', 5.2]].forEach(function (q) { s += D.path('M' + (q[0] - 1) + ' 16.500q0 -3 1.800 -2.600', 'none', 'stroke="#6b7487" stroke-width=".8"') + D.line(q[0], 16.500, q[0], 23, P.dark(q[1], 0.45), 1.900) + D.circ(q[0], 24.500 + q[2], q[2] + 0.5, P.dark(q[1], 0.35)) + D.circ(q[0], 24 + q[2], q[2], q[1]) + D.circ(q[0], 24 + q[2], q[2] * 0.72, P.dark(q[1], 0.16)) + D.path('M' + (q[0] - q[2] * 0.4) + ' ' + (22.600 + q[2]) + 'q' + q[2] * 0.3 + ' ' + -q[2] * 0.4 + ' ' + q[2] * 0.7 + ' -.2', 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".45"'); });
    s += D.rect(0, t, 100, T - t, c.url); for (i = 0; i < 10; i++) s += D.rect(i * 10, t, 5, T - t, '#f2605a', 0, 'opacity=".34"'); for (j = 0; j < 5; j++) s += D.rect(0, t + 2 + j * 10, 100, 5, '#f2605a', 0, 'opacity=".34"');
    return s + D.rect(0, t - 0.6, 100, 1.800, '#d8433d') + D.rect(0, t + 1.200, 100, 1, 'rgba(90,20,15,.18)');
  } });

  // the words of the lesson: what makes the shape, what may change about it, and why a look-alike stays on its plate
  var IDEA = { tri: 'A triangle has 3 straight sides and 3 corners.', sq: 'A square has 4 sides, all the same length.', rect: 'A rectangle has 4 sides and 4 square corners.', circ: 'A circle is round. It has no corners at all.', hex: 'A hexagon has 6 straight sides.',
    cube: 'A cube is solid, like a box. You can hold it.', ball: 'A ball is solid and round. You can roll it.', cone: 'A cone is solid. It has one point, like a party hat.', cyl: 'A cylinder is solid, like a can.', flat: 'Flat shapes lie down, like paper.', solid: 'Solid shapes are not flat. You could hold them.' };
  function tell(r) {
    var w = WORD[r.eat], an = (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w, good = r.items.filter(function (it, i) { return r.good[i]; }), rest = r.items.filter(function (it, i) { return !r.good[i]; }), any = function (k) { return rest.some(function (it) { return it.kind === k; }); }, l = [IDEA[r.eat]], i, m, twin = { cube: 'sq', ball: 'circ', cone: 'tri', cyl: 'rect' }[r.eat];
    for (i = 1; i < good.length && l.length < 2; i++) {
      m = good[i].mods; if (!m.length || r.eat === 'flat' || r.eat === 'solid') continue;
      l.push({ at: i, say: m.length > 1 ? (m.indexOf('thin') >= 0 ? 'Skinny' : 'Tiny') + ' and turned? Still ' + an + '!' : m[0] === 'turn' ? 'Tip your head! A turned ' + w + ' is still ' + an + '.' : m[0] === 'small' ? 'A tiny ' + w + ' is still ' + an + '.' : 'A skinny ' + w + ' is still ' + an + '.' });
    }
    if (r.eat === 'flat' || r.eat === 'solid') l.push({ at: 1, say: r.eat === 'flat' ? 'It has just one color. No dark side!' : 'See the darker side? That shows it is solid.' });
    m = any('open') ? (any('curvy') ? 'One is open. One has curvy sides. They stay.' : 'One has an open side, so it stays.') : any('curvy') ? 'The curvy one stays. Its sides are not straight.' : twin && any(twin) ? 'The ' + WORD[twin] + ' is flat like paper, so it stays.' : r.eat === 'flat' ? 'The ' + WORD[rest[0].kind] + ' is solid, so it stays.' : r.eat === 'solid' ? 'The ' + WORD[rest[0].kind] + ' is flat, so it stays.'
      : r.eat === 'sq' && any('rect') ? 'The rectangle has 2 long sides, so it stays.' : r.eat === 'circ' ? 'The others have corners, so they stay.' : r.eat === 'hex' ? 'The circle has no sides, so it stays.' : r.eat === 'tri' ? 'The others do not have 3 sides, so they stay.' : 'No 4 square corners? Then it stays on the plate.';
    return l.concat([{ at: good.length, say: m }]);
  }
  var picked = function (list) { return list.map(function (v, i) { return v ? i + 1 : 0; }).filter(Boolean).join(); };

  S.shell.add('munch', function (spec) {
    return K.build('munch', spec, {
      picks: ['🦖', '🐸', '🐻', '🦊', '🐷', '🤖'], pickKey: 'munchers', pickLabel: 'This muncher', lines: ['Pick a muncher!', 'Tickle it! Tap 3 times.'], intro: 'Pick a muncher. Tickle it!',
      host: '🧑‍🍳', hostLabel: 'The cook', emoji: '🦖', done: 'All full!', last: 'Last meal. You can do it!', askSize: 4.4, cheerAt: [50, 92], height: 124, pickY: 104, like: function (r) { return r.eat; },
      read: function (o, name) {
        if (!WORD[o.eat]) fail('munch', name + ' needs `eat`: tri, sq, rect, circ, hex, cube, cone, cyl, ball, flat or solid');
        if (!Array.isArray(o.menu) || o.menu.length < 6 || o.menu.length > 8) fail('munch', name + ' needs a `menu` of 6 to 8 plates');
        var items = o.menu.map(function (t) { var w = String(t).split(/\s+/); if (!KINDS[w[0]]) fail('munch', name + ' has a plate it cannot draw: ' + t); if (o.eat === 'rect' && w[0] === 'sq') fail('munch', name + ': leave squares off a rectangle menu, a square is a rectangle too'); return { kind: w[0], mods: w.slice(1) }; });
        var good = items.map(function (it) { return fitsEat(o.eat, it.kind); }), n = good.filter(Boolean).length; if (n < 2 || items.length - n < 2) fail('munch', name + ' needs at least 2 plates to eat and 2 to leave');
        var trap = Array.isArray(o.trap) ? o.trap.slice().sort(function (a, b) { return a - b; }) : []; if (!trap.length || trap.some(function (v) { return v % 1 || v < 1 || v > items.length; }) || String(trap) === picked(good)) fail('munch', name + ' needs a `trap`: the plates picked in the known slip (from 1), and not the right set');
        return { eat: o.eat, items: items, good: good, trap: trap, name: !!o.name };
      },
      data: function (G) { return { on: G.r.items.map(function () { return false; }) }; },
      say: function (G) { return G.r.name ? 'Toss every shape it asks for into the big mouth.' : 'Toss every shape that matches the bib into the big mouth.'; },
      ask: function (G) { return 'Feed it every ' + WORD[G.r.eat] + '!'; }, action: 'Munch!',
      how: function (G) { var r = G.r; return [r.eat === 'flat' || r.eat === 'solid' ? 'Today it eats only ' + r.eat + ' shapes.' : 'It eats only the shape on its bib.', { at: 1, say: 'Toss in every ' + WORD[r.eat] + '. Leave the others!' }]; },
      lesson: function (G) { return tell(G.r); },
      win: function (G) { var r = G.r; return r.eat === 'flat' || r.eat === 'solid' ? 'Yes! Every ' + WORD[r.eat] + '.' : 'Yes! Every ' + WORD[r.eat] + ', big or small, any way up.'; },
      why: function (G) { var r = G.r; return SOLID[r.eat] || r.eat === 'flat' || r.eat === 'solid' ? 'Flat shapes are like paper. Solid shapes you could hold in your hand.' : 'Count the sides and corners. Size, color and which way up do not change the shape.'; },
      steps: function (G, slip) { var r = G.r, out = []; r.items.forEach(function (it, i) { if (slip ? r.trap.indexOf(i + 1) >= 0 : r.good[i]) out.push({ drag: 'f' + (i + 1), to: 'mouth' }); }); return out; },
      check: function (r, d) { return picked(d.on) === picked(r.good); },
      trap: function (r, d) { return picked(d.on) === r.trap.join(); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, n = r.items.length, V = K.view(X, 0, -1, 100, 125, 3, true), E = K.view(X, 0, 20, 100, 30, 5, true), B = K.view(X, 0, 66, 100, 26, 6, true), cols = n > 6 ? 4 : 3, sps = [], phase = 'open', mood = 'look', look = [50, 90], tickled = 0, held = false, mark = {}, peek = !r.name || X.demo || X.help, chews = 0, line = 0; M.spots = M.spots || [];
        var word = WORD[r.eat], tint = function (i) { return TINT[(i * 3 + X.index) % TINT.length]; }, me = function () { return X.pick(); };
        var plate = function (i) { var row = Math.floor(i / cols), k = Math.min(cols, n - row * cols); return [50 + ((i % cols) - (k - 1) / 2) * (cols === 4 ? 23.5 : 28), 96 + row * 17.4]; };
        // the places on the tongue. More shapes, smaller places
        var seat = function (i) { var on = [], j, k, q; for (j = 0; j < n; j++) if (d.on[j]) on.push(j); k = on.length; q = on.indexOf(i); if (k <= 4) return [50 + (q - (k - 1) / 2) * 14.5, 63 - Math.abs(q - (k - 1) / 2) * 0.8, 14.5]; var top = Math.ceil(k / 2), row = q < top ? 0 : 1; if (row) { q -= top; k -= top; } else k = top; return [50 + (q - (k - 1) / 2) * 13.4, row ? 67 : 56, 11.8]; };
        var html = function (i) { return '<svg viewBox="-50 -50 100 100" style="width:100%;height:100%">' + drawn(r.items[i], tint(i), mark[i]) + '</svg>'; }, was = {};
        var after = function (ms, fn) { var mine = line; X.sk.after(ms, function () { if (mine !== line) return; fn(); X.draw(); }); };   // a scene that stops when the child does something
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 54, x: 50, y: 55, label: 'The muncher', hand: [58, 66], onTap: function (k) { tickled = k; sound('toot'); fx.shake(st, 0.4 + k * 0.3); fx.boom(st, 'spark', 34 + k * 8, 52, { n: 12 }); fx.note(st, 28 + k * 12, 46, ['Hee hee!', 'Ha ha ha!', 'HUNGRY!'][k - 1], '#ffe27a'); } });
        X.PICKS.forEach(function (e, i) { var b = st.sprites['pick' + (i + 1)], q = b && FUR[e] && b.el.querySelector('.lk-pick'); if (q) q.innerHTML = '<svg viewBox="2 15 96 72" style="width:84%;height:84%;overflow:visible">' + face(e, 'smile', null, true) + eyes(e, 'look', [50, 90]) + '</svg>'; });

        /* ---------- hands: a shape is tossed from its plate into the mouth, and can be fetched back */
        var toss = function (i, into) { return into; }, settle = function (i, jump) { var a = d.on[i] ? seat(i) : plate(i).concat(17), sp = sps[i]; if (was[i] !== a[2] + '|' + !!mark[i]) { was[i] = a[2] + '|' + !!mark[i]; sp.set({ html: html(i), w: a[2], h: a[2] }); } sp.setHome(a[0], a[1]); if (!sp.el.classList.contains('sk-held') && (sp.x !== a[0] || sp.y !== a[1])) sp.moveTo(a[0], a[1], jump ? { jump: true } : null); };
        var act = function (into) { return function (sp) {
          if (sp.zoneRef) sp.zoneRef._remove(sp); held = false; look = [50, 90]; var i = sp.nr, from = [sp.x, sp.y]; if (X.won() || !X.started()) { sp.moveTo(sp.homeX, sp.homeY); return; } line += 1; X.wave += 1; phase = 'open'; mood = 'look'; X.say(X.askFor());
          if (d.on[i] === into) { settle(i); X.draw(); return; } d.on[i] = into; d.moved = d.on.some(Boolean); mark[i] = false; if (!into) { sound('tick'); X.draw(); return; }
          sound('pop'); var a = seat(i); if (fx.calm) { X.draw(); fx.boom(st, 'splash', a[0], a[1], { n: 6 }); return; }
          sp.flying = true; X.draw(); fx.fly(st, '', from, [a[0], a[1]], { html: '<svg viewBox="-50 -50 100 100" style="width:100%">' + drawn(r.items[i], tint(i)) + '</svg>', size: 15, ms: 380, high: Math.max(6, (from[1] - a[1]) * 0.7), spin: 360, then: function () { sp.flying = false; if (d.on[i] && !X.won() && phase === 'open') { sp.show(); sp.pop(); sound('chop'); fx.boom(st, 'splash', a[0], a[1] + 4, { n: 7, size: 0.6, colors: ['#ffc2d0', '#ffffff'] }); } } });
        }; };
        var zone = function (id, x, y, w, h, into) { var z = st.zone({ id: id, x: x, y: y, w: w, h: h, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: into ? 'The big mouth' : 'The table', accepts: 'shape', onDrop: act(into) }); ['box-shadow', 'transform', 'animation'].forEach(function (k) { z.el.style.setProperty(k, 'none', 'important'); }); return z; };
        zone('mouth', 2, 24, 96, 60, true); zone('table', 0, 88, 100, 36, false);
        r.items.forEach(function (it, i) {
          var a = plate(i), sp = X.g(st.sprite({ id: 'f' + (i + 1), html: '', w: 17, h: 17, x: a[0], y: a[1], z: 14, drag: true, kind: 'shape', label: 'Shape ' + (i + 1) })); sp.nr = i; sps.push(sp);
          sp.el.addEventListener('pointermove', function () { if (!sp.el.classList.contains('sk-held')) return; look = [sp.x, sp.y]; if (phase !== 'open') { line += 1; phase = 'open'; mood = 'look'; } if (!held) { held = true; X.draw(); } else E.set(eyes(me(), mood, look)); });
          ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (held) { held = false; look = [50, 90]; X.draw(); } }); });
        });
        var bib = K.hot(X, 'bib', 50, 79.5, 25, 14, 'The bib of the muncher', function () { if (!peek) { peek = true; sound('pop'); after(2600, function () { if (!X.help) peek = false; }); } else sound('tick'); }, 7);
        var napkin = function () { // the bib: the shape it eats and its name
          var s = D.path('M30 73q20 7 40 0', 'none', 'stroke="#d8433d" stroke-width="1.600"') + D.path('M37 75h26q1.500 0 1.500 1.500v8q0 4.500 -4.500 4.500h-20q-4.500 0 -4.500 -4.500v-8q0 -1.500 1.500 -1.500z', 'rgba(90,20,15,.25)', 'transform="translate(0 .9)"') + D.path('M37 74h26q1.500 0 1.500 1.500v8q0 4.500 -4.500 4.500h-20q-4.500 0 -4.500 -4.500v-8q0 -1.500 1.500 -1.500z', '#fffdf6', 'stroke="#d8433d" stroke-width=".9"'), w = r.eat === 'flat' || r.eat === 'solid' ? r.eat : word, fs = Math.min(5, 25 / w.length / 0.56);
          if (!peek) return s + K.txt(50, 82.6, w, fs, '#8a2a20'); var l = r.eat === 'flat' ? ['sq', 'circ', 'tri'] : r.eat === 'solid' ? ['cube', 'ball', 'cone'] : [r.eat], dots = Object.keys(mark).some(function (k) { return mark[k]; }) && FLAT[r.eat]; l.forEach(function (k, i) { s += '<g transform="translate(' + (50 + (i - (l.length - 1) / 2) * 7.5) + ' 78.6) scale(' + (l.length > 1 ? 0.068 : 0.088) + ')">' + body(k, false, '#ffbe2e', 1, dots) + '</g>'; }); return s + K.txt(50, 86.4, w, Math.min(3.6, fs), '#8a2a20');
        };
        var cutlery = function () { var s = '', h = P.dark(FUR[me()] || '#9b6fe0', 0.08), paw = function (x) { return D.circ(x, 88.5, 4.4, P.dark(h, 0.25)) + D.circ(x, 88, 4.4, h) + D.path('M' + (x - 2.4) + ' 85.500v3.400M' + (x + 0.1) + ' 84.800v3.800M' + (x + 2.500) + ' 85.500v3.400', 'none', 'stroke="' + P.dark(h, 0.35) + '" stroke-width=".7"'); }; s += D.line(5, 92, 5, 74, '#aeb7c8', 1.300) + D.path('M2.400 66v6q0 2.600 2.600 2.600t2.600 -2.600v-6M5 66v8', 'none', 'stroke="#c4ccda" stroke-width="1.200"') + paw(5); if (!d.moved || X.won()) s += D.line(95, 92, 95, 76, '#aeb7c8', 1.300) + D.oval(95, 70.500, 2.800, 4.200, '#c4ccda') + paw(95); return s; };
        var mouthNow = function () { return X.started() ? (phase === 'open' ? (held ? 'wide' : 'open') : phase) : tickled === 3 ? 'open' : tickled ? 'burp' : 'smile'; };
        var nextOne = function () { var i; for (i = 0; i < n; i++) if (d.on[i] !== r.good[i]) return i; return -1; };
        var chew = function (times, then) { chews = 0; phase = 'chew1'; X.draw(); sound('chop'); var go = function () { chews += 1; if (chews >= times) { then(); return; } phase = chews % 2 ? 'chew2' : 'chew1'; sound('chop'); after(170, go); }; after(170, go); };
        // a shape that was left shows what it is: it turns itself upright, or grows, and goes back
        var show = function (i) { var it = r.items[i], g = sps[i].el.querySelector('.mm-in'); sps[i].pop(); if (!g || !g.animate || fx.calm || !it.mods.length) return; var a = 'rotate(' + turnOf(it) + 'deg) scale(' + sizeOf(it) + ')', b = 'rotate(0deg) scale(1)'; g.animate([{ transform: a }, { transform: b, offset: 0.25 }, { transform: b, offset: 0.75 }, { transform: a }], { duration: 2600, easing: 'ease-in-out' }); };
        return {
          draw: function () {
            var s = '', i, a, live = X.started(), out = X.won(), shut = phase !== 'open', nx = nextOne(), hint = live && !out && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) && nx >= 0 && !d.on[nx] && !X.solo;
            var big = out && phase === 'smile' && X.index === X.total - 1; s += '<g ' + (big ? 'class="k-bob"' : tickled && !live ? 'class="k-shake"' : '') + '>' + face(me(), mouthNow(), M.spots) + '</g>'; V.set(s + (live ? r.items.map(function (it, j) { a = plate(j); return D.oval(a[0], a[1] + 1.200, 9.3, 8.6, 'rgba(90,20,15,.18)') + D.circ(a[0], a[1], 8.7, '#ffffff', 'stroke="#d9dfe8" stroke-width=".5"') + D.circ(a[0], a[1], 6.300, 'none', 'stroke="#e6ebf2" stroke-width=".7"'); }).join('') : ''));
            E.set(eyes(me(), live ? mood : tickled ? 'happy' : 'look', look)); a = hint ? plate(nx) : null; B.set(live ? cutlery() + napkin() : cutlery());
            sps.forEach(function (sp, j) { settle(j); if (!live || sp.flying || (d.on[j] && shut)) sp.hide(); else sp.show(); });
            if (!live) bib.hide(); else bib.show();
            X.go(out && X.demo ? [50, 117.500, 60, 10] : [82, 80, 31, 9.500], 'Munch!');
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || phase !== 'open') return null; var i = nextOne(), a; if (i < 0) return null; a = d.on[i] ? seat(i) : plate(i); return [a[0] + 1, a[1] + 3]; },
          miss: function () {
            var bad = [], left = [], i, it, why; for (i = 0; i < n; i++) { if (d.on[i] && !r.good[i]) bad.push(i); if (!d.on[i] && r.good[i]) left.push(i); } line += 1; peek = true; var places = bad.map(function (j) { return seat(j); }); bad.forEach(function (j) { d.on[j] = false; mark[j] = !SOLID[r.eat] && r.eat !== 'flat' && r.eat !== 'solid'; }); d.moved = d.on.some(Boolean); it = r.items[(bad.length ? bad : left)[0]];
            if (bad.length) {
              why = it.kind === 'open' ? 'That one is not closed.' : it.kind === 'curvy' ? 'Those sides are curved.' : r.eat === 'flat' ? 'A ' + WORD[it.kind] + ' is solid.' : r.eat === 'solid' || (SOLID[r.eat] && FLAT[it.kind]) ? 'A ' + WORD[it.kind] + ' is flat.' : 'That is a ' + WORD[it.kind] + '.'; X.say('Hmm. Let me taste that...'); mood = 'look';
              chew(4, function () { phase = 'spit'; mood = 'yuck'; sound('no'); K.sound('toot'); fx.shake(st, 0.9); fx.note(st, 50, 52, 'PTOOEY!', '#c8f56a'); fx.boom(st, 'splash', 50, 64, { n: 34, colors: ['#c8f56a', '#9adf4f', '#ffffff'] }); X.say('Yuck! ' + (X.solo ? 'Not that one!' : why));
                bad.forEach(function (j, q) { var a = plate(j), sp = sps[j]; if (fx.calm) return; sp.flying = true; fx.fly(st, '', [50, 63], a, { html: '<svg viewBox="-50 -50 100 100" style="width:100%">' + drawn(r.items[j], tint(j)) + '</svg>', size: 17, ms: 620 + q * 130, high: 20, spin: 540, then: function () { sp.flying = false; if (!d.on[j]) { sp.show(); sp.pop(); sound('chop'); fx.boom(st, 'dust', a[0], a[1] + 5, { n: 8 }); } } }); });
                after(900, function () { phase = 'yuck'; after(1500, function () { phase = 'open'; mood = 'look'; }); }); });
              if (fx.calm) { phase = 'open'; X.say('Yuck! ' + (X.solo ? 'Not that one!' : why)); }
            } else {
              look = plate(left[0]); sound('no'); fx.shake(st, 0.6); fx.note(st, 50, 56, 'Grrrumble!', '#ffe27a'); X.say(X.solo ? 'Still hungry! Look again.' : r.eat === 'flat' || r.eat === 'solid' ? 'Still hungry! A ' + WORD[it.kind] + ' is ' + r.eat + ' too!' : 'Still hungry! A ' + (has(it, 'turn') ? 'turned ' : has(it, 'small') ? 'tiny ' : has(it, 'thin') ? 'skinny ' : '') + word + ' is still a ' + word + '!'); if (!X.solo) after(400, function () { left.forEach(show); });
              after(3600, function () { look = [50, 90]; });
            }
          },
          win: function () {
            var kinds = r.items.filter(function (it, i) { return r.good[i]; }).map(function (it) { return it.kind; }); line += 1; mood = 'happy'; X.say('Yum yum yum...');
            var full = function () { phase = 'burp'; mood = 'look'; look = [50, 10]; sound('toot'); fx.shake(st, 0.8 + X.index * 0.4); fx.note(st, 50, 50, ['burp', 'Burp!', 'BURP!', 'BUUURP!', 'BUUUUURP!', 'BUUUUURP!'][X.index], '#ffffff'); fx.boom(st, 'bubble', 50, 58, { n: 14 + X.index * 6 }); X.say(X.index % 2 ? 'Oh dear! Bless you!' : 'Bless you!'); };
            var spotty = function () { phase = 'smile'; mood = 'happy'; M.spots.forEach(function (q) { q.fresh = false; }); for (var i = 0; i < 3; i++) M.spots.push({ kind: kinds[i % kinds.length], fresh: true }); fx.boom(st, 'star', 50, 40, { n: 18 }); X.say(X.demo ? 'Yum! Every ' + word + '!' : M.spots.length > 3 ? 'Look! Even more spots!' : 'Look! It has ' + (r.eat === 'flat' || r.eat === 'solid' ? 'shape' : word) + ' spots now!'); if (X.index === X.total - 1 && !X.demo) fx.finale(X); };
            if (fx.calm) { full(); spotty(); return; } chew(5, function () { full(); after(900, spotty); });
          }
        };
      }
    });
  });
})();
