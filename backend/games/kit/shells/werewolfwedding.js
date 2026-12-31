/* Sidekick game shell: werewolfwedding. Werewolf Wedding: two sheep get married on a hill at full moon, and best man Kevin is a werewolf. It sits on core.js, look.js, pieces.js.
   Two sorts of game, one for each half of the evening. The first round says which one it is.
   A. The cloud. Pull a cloud out of the chimney, hand over hand (4 units of pull are 5 minutes), until it hides the moon as long as the party part takes. Then watch: too short, and
      Kevin goes POOF (fluffy, glasses still on). Too long, and everybody has gone home and he stands in the rain. Everything is minutes, 5 to 330.
     kind: 'whole', act: 'arch', h: 1, m: 20              one part of the party, 1 hour 20 minutes long: 80. trap: an hour as 100 minutes, 120
     kind: 'then', act: 'dinner', h: 1, m: 30, plus: 40   two parts, one after the other: 130. trap: 170
     kind: 'left', act: 'dance', h: 2, m: 0, minus: 45    a part that has begun already: 75 are left. trap: 155
     act: arch cake dinner dance lamp (what stands on the hill)          h: 1 to 3, m: 0 to 55 in fives, plus and minus: 5 to 55 in fives
   B. The howl. Push Kevin's nose up: the longer he howls, the more cousins come, one for every O (1 to 36). Then they use up what there is, each one its part.
     kind: 'howl', goods: 'shampoo', have: 4, part: 2     4 liters, each cousin needs 1/2 liter: 8 cousins. trap: half of 4, 2 cousins
     kind: 'first', goods: 'sausage', have: 6, gone: 2, part: 4     Kevin takes 2 himself, then 1/4 for each: 16 cousins. trap: 1
     kind: 'howl', goods: 'sausage', have: 8, each: 2     the look-alike: each cousin eats 2 WHOLE pounds, so 4 cousins. trap: 16 (tag: 'counts_halves_for_wholes')
     goods: shampoo (liters) ribbon (yards) sausage (pounds)       part: 2 to 5, what is left must be a multiple of it     dec: true writes 0.5 and not 1/2
   Round keys: kind and the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), gifts (six emoji), rounds (3 to 6, all from A or all from B). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2c2350', HOWL = false;
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var many = function (id, n) { var out = []; for (; n > 0; n -= 12) out.push({ tap: id, times: Math.min(12, n) }); return out; };   // the robot takes at most 20 taps in one step
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---------------------------------------------------------------- who is at the wedding
  var fluff = function (cx, cy, rx, ry, n, c, more) { var i, d = '', p = function (k) { var a = k / n * Math.PI * 2 - 0.3; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }, a = p(0), b; d = 'M' + f2(a[0]) + ' ' + f2(a[1]); for (i = 1; i <= n; i++) { b = p(i); var r = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.56; d += 'A' + f2(r) + ' ' + f2(r) + ' 0 0 1 ' + f2(b[0]) + ' ' + f2(b[1]); a = b; } return D.path(d + 'z', c, more); };
  var specs = function (y, w) { return D.circ(-2.3, y, 2, '#ffffff', 'opacity=".9" stroke="#1d1836" stroke-width=".55"') + D.circ(2.3, y, 2, '#ffffff', 'opacity=".9" stroke="#1d1836" stroke-width=".55"') + D.line(-0.4, y, 0.4, y, '#1d1836', 0.5) + D.circ(-2.1, y + 0.1, w ? 0.6 : 0.85, '#1d1836') + D.circ(2.1, y + 0.1, w ? 0.6 : 0.85, '#1d1836'); };
  var tie = function (y, c, s) { s = s || 1; return D.path('M0 ' + y + 'l' + f2(-2.6 * s) + ' ' + f2(-1.4 * s) + 'v' + f2(2.8 * s) + 'zM0 ' + y + 'l' + f2(2.6 * s) + ' ' + f2(-1.4 * s) + 'v' + f2(2.8 * s) + 'z', c, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".3"') + D.circ(0, y, 0.6 * s, P.dark(c, 0.15)); };
  // Kevin before the moon gets him. st 1: ears, 2: ears, nose and tail
  var man = function (x, y, s, o) {
    o = o || {}; var g = o.st || 0, w = o.mood === 'wow', F = '#9c6b45', b = (g > 1 ? fluff(6.5, -7, 2.4, 3.6, 9, F) : '');
    b += D.oval(-2.3, -0.5, 2.1, 0.9, '#17132b') + D.oval(2.3, -0.5, 2.1, 0.9, '#17132b') + D.rect(-3.8, -7.5, 3.2, 7, '#352f5b', 0.8) + D.rect(0.6, -7.5, 3.2, 7, '#352f5b', 0.8) + D.rect(-5, -15.6, 10, 9.4, '#443c74', 3) + D.poly([[-2.2, -15.6], [2.2, -15.6], [0, -9]], '#ffffff') + D.path('M-4.600 -13.500q-2.400 2.500 -1.600 6', 'none', 'stroke="#443c74" stroke-width="2"') + D.circ(-6.1, -7, 1, '#f0c09a');
    b += o.hold ? D.path('M4.600 -13.500q2.800 .5 3 -2.500', 'none', 'stroke="#443c74" stroke-width="2"') + D.circ(7.7, -16.4, 1.1, '#f0c09a') : D.path('M4.600 -13.500q2.400 2.500 1.600 6', 'none', 'stroke="#443c74" stroke-width="2"') + D.circ(6.1, -7, 1, '#f0c09a');
    b += tie(-14.7, '#ff5d73', 0.8) + D.circ(0, -20.2, 5.1, g > 1 ? '#d9a071' : '#f0c09a') + (g ? D.poly([[-5, -22], [-5.6, -28], [-1.4, -24.8]], F) + D.poly([[5, -22], [5.6, -28], [1.4, -24.8]], F) + D.poly([[-4.4, -23.5], [-4.8, -26.3], [-2.6, -24.8]], '#ffb3c4') + D.poly([[4.4, -23.5], [4.8, -26.3], [2.6, -24.8]], '#ffb3c4') : D.circ(-5, -19.6, 1, '#e6ae85') + D.circ(5, -19.6, 1, '#e6ae85'));
    b += D.path('M-5.300 -20.400q-.5 -6 5.300 -6.200 5.900 .2 5.400 6 -1.500 -2.700 -4 -3.300 -4 .3 -6.700 3.500z', '#6b4226') + specs(-20, w) + (g > 1 ? D.oval(0, -17.9, 1.3, 0.9, '#2a1c1c') : '') + (w ? D.oval(0, -16.6, 0.9, 1.1, '#7a2c3e') : D.path('M-1.500 -17q1.500 1.500 3 0', 'none', 'stroke="#7a2c3e" stroke-width=".6"'));
    return P.at(x, y, s, (o.flat ? '' : D.oval(0, 0, 7, 1.1, 'rgba(20,10,40,.28)')) + b);
  };
  var umbrella = function (x, y, s) { var i, o = D.line(0, 0, 0, -14, '#e9dfff', 0.8) + D.path('M0 0q0 2 -1.700 1.600', 'none', 'stroke="#e9dfff" stroke-width=".8"'); o += D.path('M-11 -13q1 -9.500 11 -9.800 10 .3 11 9.800 -1.900 -1.600 -3.700 0 -1.800 -1.600 -3.600 0 -1.800 -1.600 -3.700 0 -1.800 -1.600 -3.700 0 -1.800 -1.600 -3.600 0 -1.900 -1.600 -3.700 0z', '#ff7aa2'); for (i = -1; i < 2; i += 2) o += D.path('M0 -22.800q' + 5 * i + ' 3 ' + 3.7 * i + ' 9.800', 'none', 'stroke="#d94d7c" stroke-width=".5"'); return P.at(x, y, s, o); };
  // a fluffy werewolf from the front. o: c, mood (calm yay wow sad), glasses, tie, foam, stink, chew
  var wolf = function (x, y, s, o) {
    o = o || {}; var c = o.c || '#9c6b45', d = P.dark(c, 0.28), l = P.light(c, 0.55), ln = 'stroke="' + d + '" stroke-width=".45"', m = o.mood || 'calm', b = fluff(6.6, -5.5, 2.6, 4, 9, c, ln) + fluff(0, -6, 6.2, 5.6, 12, c, ln) + D.oval(0, -4.6, 3.4, 3.6, l) + D.oval(-3, -0.6, 2.2, 1.2, d) + D.oval(3, -0.6, 2.2, 1.2, d);
    b += D.poly([[-5.8, -15.5], [-5.6, -22.4], [-1.2, -18.4]], c, ln) + D.poly([[5.8, -15.5], [5.6, -22.4], [1.2, -18.4]], c, ln) + D.poly([[-5, -17], [-4.9, -20.4], [-2.6, -18.4]], '#ffb3c4') + D.poly([[5, -17], [4.9, -20.4], [2.6, -18.4]], '#ffb3c4') + fluff(0, -13.8, 6, 5, 13, c, ln) + D.oval(0, -11.7, 3.1, 2.3, l);
    if (o.glasses) b += specs(-15, m === 'wow'); else [-2.3, 2.3].forEach(function (q) { b += m === 'yay' ? D.path('M' + (q - 1.2) + ' -14.700q1.200 -1.900 2.400 0', 'none', 'stroke="#1d1836" stroke-width=".7"') : D.circ(q, -15, 1.5, '#ffffff') + D.circ(q, m === 'sad' ? -14.6 : -15, 0.8, '#1d1836'); });
    b += D.oval(0, -13, 1.2, 0.85, '#1d1836') + (m === 'sad' ? D.path('M-1.500 -10.200q1.500 -1.500 3 0', 'none', 'stroke="#1d1836" stroke-width=".5"') : m === 'wow' ? D.oval(0, -10.6, 1, 1.2, '#8a2f4a') : D.path('M-2 -11.600q2 3.600 4 0z', '#8a2f4a') + D.poly([[-1.3, -11.5], [-0.5, -11.5], [-0.9, -10.6]], '#ffffff'));
    if (o.tie) b += tie(-8.6, o.tie, 1.1); if (o.chew) b += D.rect(-3.6, -11.8, 7.2, 2.5, '#c9573a', 1.2, 'stroke="#8d3320" stroke-width=".4"');
    if (o.foam) b += [[-4.4, -17.6, 2.2], [-1.6, -19.4, 2.6], [1.9, -19.2, 2.8], [4.7, -17.4, 2], [0, -21.2, 2]].map(function (q) { return D.circ(q[0], q[1], q[2], '#ffffff', 'stroke="#cfe6fb" stroke-width=".35"'); }).join('');
    if (o.stink) b += D.path('M-6 -22q-1.500 -2 0 -4t0 -4M0 -23.500q-1.500 -2 0 -4t0 -4M6 -22q-1.500 -2 0 -4t0 -4', 'none', 'stroke="#a7d94c" stroke-width=".9" class="k-bob"');
    return P.at(x, y, s, (o.flat ? '' : D.oval(0, 0, 7.5, 1.2, 'rgba(20,10,40,.28)')) + b, o.more);
  };
  // Kevin from the side. a: 0 to 1, how high the nose is. Returns the picture and where the howl comes out
  var howler = function (x, y, s, a, fat) {
    var c = '#9c6b45', d = P.dark(c, 0.28), l = P.light(c, 0.55), ln = 'stroke="' + d + '" stroke-width=".45"', h = 1 + a * 0.16, g = (a ? 6 + a * 62 : -14), r = g * Math.PI / 180, nx = 2.2, ny = -15.5 * h, mx = 12.4, my = -2.8, w = fat || 1;
    var head = fluff(0, -3, 5, 4.7, 12, c, ln) + D.poly([[-3.8, -5.6], [-6.4, -11.4], [0.6, -7.4]], c, ln) + D.poly([[-3.4, -6.6], [-5, -9.8], [-1, -7.4]], '#ffb3c4') + D.path('M3 -5.600q5 .2 8.600 .4 1.200 .4 1 1.500l-.200 1.600q-4.400 2.800 -9 2.500z', l, ln) + D.oval(12, -5.2, 1.3, 1, '#1d1836') + (a ? D.oval(mx - 0.2, my + 0.1, 1, 1.7, '#8a2f4a') : D.path('M5 -1.600q3.500 1.400 7 -.4', 'none', 'stroke="#1d1836" stroke-width=".5"')) + D.circ(3, -5, 2.1, '#ffffff', 'opacity=".92" stroke="#1d1836" stroke-width=".55"') + D.line(0.9, -5, -2.6, -5, '#1d1836', 0.45) + (a ? D.path('M1.900 -4.900q1.100 1.100 2.200 0', 'none', 'stroke="#1d1836" stroke-width=".55"') : D.circ(3.4, -4.9, 0.8, '#1d1836'));
    var b = D.oval(0, 0, 9 * w, 1.4, 'rgba(20,10,40,.28)') + fluff(-8 * w, -4, 3.2, 4.4, 10, c, ln) + fluff(-1, -7.6 * h, 6.4 * w, 7.8 * h, 13, c, ln) + D.oval(2.2, -6.5 * h, 3 * w, 5 * h, l) + D.rect(2.4, -6, 2.8, 6, c, 1.2, ln) + D.oval(4.4, -0.6, 2.3, 1.2, d) + D.oval(-4, -0.6, 3, 1.3, d) + '<g transform="translate(' + nx + ' ' + f2(ny) + ') rotate(' + f2(-g) + ')">' + head + '</g><g transform="translate(3 ' + f2(ny + 2.6) + ')">' + tie(0, '#ff5d73', 1) + '</g>';
    return { svg: P.at(x, y, s, b), mouth: [x + s * (nx + mx * Math.cos(r) + my * Math.sin(r)), y + s * (ny - mx * Math.sin(r) + my * Math.cos(r))] };
  };
  // a sheep. who: bride, groom, grandpa or a guest (0, 1, 2 ...)
  var sheep = function (x, y, s, who, mood, more) {
    var F = '#4b4266', wow = mood === 'wow', b = D.oval(0, 0, 7, 1.1, 'rgba(20,10,40,.28)') + D.rect(-3.6, -3, 1.5, 3, F, 0.6) + D.rect(2.1, -3, 1.5, 3, F, 0.6) + fluff(0, -6.6, 6, 4.6, 11, '#ffffff', 'stroke="#c9c3e6" stroke-width=".5"') + D.oval(-3.8, -12.6, 1.9, 0.9, F, 'transform="rotate(-16 -3.8 -12.6)"') + D.oval(3.8, -12.6, 1.9, 0.9, F, 'transform="rotate(16 3.8 -12.6)"') + D.oval(0, -11.5, 3, 3.7, F);
    b += D.circ(-1.2, -12.4, wow ? 1.2 : 0.95, '#ffffff') + D.circ(1.2, -12.4, wow ? 1.2 : 0.95, '#ffffff') + D.circ(-1.1, -12.3, 0.45, '#17132b') + D.circ(1.1, -12.3, 0.45, '#17132b') + (wow ? D.oval(0, -9.6, 0.8, 1, '#ff9fb0') : D.path('M-1 -9.900q1 1.100 2 0', 'none', 'stroke="#ffc3d0" stroke-width=".5"')) + fluff(0, -15.2, 2.8, 1.7, 8, '#ffffff', 'stroke="#c9c3e6" stroke-width=".4"');
    if (who === 'bride') b = D.path('M-3.500 -16q-5 7 -5.500 15.500h18q-.5 -8.500 -5.500 -15.500z', '#ffffff', 'opacity=".45"') + b + [-2, 0, 2].map(function (q, i) { return D.circ(q, -17, 1.1, ['#ff8fab', '#ffd45c', '#ff8fab'][i]); }).join('');
    else if (who === 'groom') b += D.rect(-3.4, -17.4, 6.8, 1, '#2d2747', 0.4) + D.rect(-2.2, -21.6, 4.4, 4.4, '#2d2747', 0.5) + D.rect(-2.2, -18.6, 4.4, 0.9, '#ff5d73') + '<g transform="translate(0 -7)">' + tie(0, '#ff5d73', 0.8) + '</g>';
    else if (who === 'grandpa') b += fluff(0, -7.6, 2, 2.4, 8, '#e8e4f5', 'stroke="#c9c3e6" stroke-width=".4"') + D.path('M-2.300 -13.900l1.700 .5M2.300 -13.900l-1.700 .5', 'none', 'stroke="#ffffff" stroke-width=".8"');
    else b += '<g transform="translate(0 -7.200)">' + tie(0, ['#ffd45c', '#7fd8c9', '#ff8fab', '#8fb8ff', '#ffb26b'][who % 5], 0.9) + '</g>';
    return more ? '<g ' + more + '>' + P.at(x, y, s, b) + '</g>' : P.at(x, y, s, b);   // a class that moves goes round the outside, or it would undo the place
  };

  K.look('werewolfwedding', { world: 'none|none|0||pluck|0', host: '🐺', fx: 'whoosh',
    face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#3b3478"/><circle cx="66" cy="34" r="26" fill="#fff1c1"/>' + wolf(50, 100, 4.1, { glasses: true, tie: '#ff5d73', mood: mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm', flat: true }); },
    art: function (p) {
      var T = p.T, t = p.top, sky = P.grad(['#1d1a4a', '#3d3585', '#8a63b8', '#f0a6b8']), hill = P.grad(['#5b8f7a', '#3f6f68', '#2c5058']), far = P.grad(['#6a5aa5', '#54498c']), i, r = 11, s = sky.def + hill.def + far.def + D.rect(0, 0, 100, T, sky.url), y = t + 62;
      for (i = 0; i < 46; i++) { r = (r * 73 + 29) % 211; var q = (r * 37 + 11) % 197; s += D.circ(r / 2.11, q / 197 * (t + 42), 0.25 + (r % 4) * 0.12, '#ffffff', 'opacity="' + f2(0.35 + (q % 6) / 10) + '"'); }
      s += D.path('M0 ' + (y + 6) + 'q14 -13 27 -5t26 -7 27 5 20 -4v40H0z', far.url); for (i = 0; i < 9; i++) s += P.pine(4 + i * 11.7, y + 5 + (i % 3) * 1.5, 0.55 + (i % 2) * 0.16, '#4b4a8e');
      s += D.path('M0 ' + (y + 11) + 'q26 -9 52 -5t48 2v' + (T - y) + 'H0z', hill.url);
      if (!HOWL) { // the cottage, whose chimney makes the clouds
        s += D.rect(1, y - 2, 17, 17, '#ffe3c2', 1) + D.poly([[-3, y - 1], [9.5, y - 13], [22, y - 1]], '#c4567d') + D.rect(6.3, y - 17, 5.4, 11, '#a9684f', 0.5) + D.rect(5.4, y - 18, 7.2, 2.2, '#8a4e3a', 0.6) + D.rect(3.4, y + 3, 4.6, 4.6, '#ffd45c', 0.5, 'stroke="#a9684f" stroke-width=".6"') + D.line(5.7, y + 3, 5.7, y + 7.6, '#a9684f', 0.4) + D.path('M11 ' + (y + 15) + 'v-7q0 -2.600 2.600 -2.600t2.600 2.600v7z', '#8a4e3a');
      } else s += P.pine(4, y + 14, 1.1, '#2f6a68') + P.pine(38.5, y + 9, 0.7, '#2f6a68');
      s += P.grass(0, y + 25, 100, '#6fae8a', 34) + P.grass(0, T - 12, 100, '#4f8a78', 30);
      [[7, 0], [30, 1], [50, 2], [88, 3], [96, 1]].forEach(function (q) { s += P.flower(q[0], T - 7 - q[1] * 1.5, 0.55, ['#ffd45c', '#ff8fab', '#ffffff', '#b9a7ff'][q[1]]); });
      return s;
    } });

  var MOON = [81, 37], moon = function (x, y, r) { return P.glow(x, y, r * 2.6, '#fff1c1', 0.45) + P.moon(x, y, r); };
  var board = function (x, y, w, h) { return D.rect(x, y + 0.8, w, h, 'rgba(15,10,40,.35)', 2.4) + D.rect(x, y, w, h, '#fffaf0', 2.4, 'stroke="#c9a27c" stroke-width=".6"'); };

  // a drag area where a short tap counts too: it presses the key `id`
  var tapToo = function (X, id, el) { var a = null; if (!el) return; el.addEventListener('pointerdown', function (e) { a = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', function (e) { var sp = X.stage.sprites[id]; if (a && sp && Math.hypot(e.clientX - a[0], e.clientY - a[1]) < 5) sp.el.click(); a = null; }); };

  // ================================================================ A. the cloud over the moon
  var U = 0.8, LANE = 54, CAP = 330, PUFF = [6.7, 7.9, 7, 8.3, 7.3];
  var hrs = function (n) { return n + (n === 1 ? ' hour' : ' hours'); }, span = function (h, m) { return hrs(h) + (m ? ' ' + m + ' minutes' : ''); };
  var ACT = {
    arch: { name: 'The wedding', bite: '💐', ask: 'The wedding takes ' }, cake: { name: 'The cake', bite: '🍰', ask: 'Eating this huge cake takes ' }, dinner: { name: 'Dinner', bite: '🍖', ask: 'Dinner takes ' },
    dance: { name: 'The dance', bite: '🎵', ask: 'The dance takes ' }, lamp: { name: 'The lantern walk', bite: '🎈', ask: 'The walk takes ' }
  };
  // the cloud from tail to front. The puffs hang on the front, so they move with the finger
  var cloud = function (tail, front, y, tags) {
    var i, x, a = [], s = '', len = front - tail; for (i = 0, x = front - 6; x > tail + 3 && i < 60; i++, x -= 8) if (x > -14 && x < 114) a.push([x, y + (i % 2 ? 1.1 : -1.1), PUFF[i % 5] * Math.min(1, (x - tail + 3) / 11)]);
    if (len < 11) a = [[tail + len * 0.5, y, 3 + len * 0.28]]; else a.push([tail + 3.5, y + 1, 4.6]);
    a.forEach(function (q) { s += D.circ(q[0], q[1] + 1.5, q[2], '#a69fda'); }); a.forEach(function (q) { s += D.circ(q[0], q[1], q[2], '#f5f2ff'); }); a.forEach(function (q) { s += D.circ(q[0] - q[2] * 0.25, q[1] - q[2] * 0.4, q[2] * 0.42, '#ffffff'); });
    (tags || []).forEach(function (q) { x = front - q * 60 * U; if (x > 8 && x < 97) s += D.line(x, y - 9, x, y + 9, '#ff5d73', 0.8) + D.rect(clamp(x, 9, 91) - 8.5, y - 13.4, 17, 5.4, '#ff5d73', 2) + K.txt(clamp(x, 9, 91), y - 9.4, hrs(q), 4, '#ffffff'); });
    return s;
  };
  var evening = function (X, S1, S2, S3) {
    var r = X.r, d = X.d, st = X.stage, ph = 'build', t = r.t0, gone = 0, up = 0, idx = X.index, end = r.t0 + r.ans, last = X.index === X.total - 1;
    var sky = function () {
      var n = d.n, s = moon(MOON[0], MOON[1], 8), y, tail, front, k;
      if (ph === 'build') { front = 15 + Math.max(n * U, 4); s += D.circ(9, 60, 3, '#d9d3f5') + D.circ(10.5, 56.5, 3.8, '#e9e5fb') + cloud(12, front, LANE, X.help ? [1, 2, 3, 4, 5].filter(function (h) { return h * 60 <= n; }) : null); s += front > 62 ? K.txt(clamp(front / 2 + 5, 42, 54), LANE + 2.6, n + ' minutes', 7.6, INK) : D.text(front + 24, LANE + 2.6, n + (n === 1 ? ' minute' : ' minutes'), 7, '#ffffff', 'middle', '#2c2350'); }
      else { k = Math.max(0, r.t0 + n - t); y = LANE + (MOON[1] - LANE) * up; tail = MOON[0] - 11 - k * U + gone * 60; front = Math.max(tail + n * U, MOON[0] + 11 + gone * 60); if (ph === 'lift') { tail = 12 + (tail - 12) * up; front = 15 + n * U + (front - 15 - n * U) * up; } if (gone < 1) s += cloud(tail, front, y); }
      if (ph === 'poof' || ph === 'happy') s += D.poly([[MOON[0] - 6, MOON[1] + 6], [MOON[0] + 3, MOON[1] + 8], [ph === 'poof' ? 58 : 48, 97], [ph === 'poof' ? 34 : 24, 97]], '#fff1c1', 'opacity=".22"');
      S1.set(s);
    };
    var hillside = function () {
      var s = '', i, wow = ph === 'poof', off = ph === 'rain' || ph === 'home', act = r.act, bob = ph === 'run' ? 'class="k-bob"' : '', jump = wow ? 5 : 0, G = [[24, 99, 0.95], [13, 97, 0.8], [94, 100, 0.95], [5, 100, 0.95]];
      // lanterns: one more is lit for every part of the party that went well
      s += D.path('M20 66Q58 78 100 63', 'none', 'stroke="#2c2350" stroke-width=".5"'); for (i = 0; i < 5; i++) { var lx = 31 + i * 15, ly = 66 + [3.6, 5.4, 5.8, 4.4, 1.7][i], lit = (X.memo.lit || 0) > i; s += (lit ? P.glow(lx, ly + 2.8, 7, '#ffd45c', 0.75) : '') + D.oval(lx, ly + 2.8, 2.2, 2.7, lit ? ['#ffd45c', '#ff9fb8', '#a8e6cf', '#ffd45c', '#b9a7ff'][i] : '#6b629c') + D.rect(lx - 1, ly - 0.2, 2, 0.8, '#2c2350'); }
      if (act === 'arch') { s += D.path('M56 98v-14a12 13 0 0 1 24 0v14', 'none', 'stroke="#7fb08a" stroke-width="2.2"'); for (i = 0; i < 17; i++) { var a = Math.PI * (i - 3) / 10, fx1 = i < 3 ? 56 : i > 13 ? 80 : 68 - Math.cos(a) * 12, fy = i < 3 ? 97 - i * 4.5 : i > 13 ? 84 + (i - 14) * 4.5 : 84 - Math.sin(a) * 13; s += D.circ(fx1, fy, 1.9, ['#ff8fab', '#ffffff', '#ffd45c'][i % 3]); } }
      if (act === 'dance') for (i = 0; i < 8; i++) s += D.poly([[50 + i * 5, 95], [55 + i * 5, 95], [56 + i * 5.4 - 1, 101], [50 + i * 5.4 - 1, 101]], ['#ff8fab', '#ffd45c', '#7fd8c9', '#b9a7ff'][i % 4], 'opacity=".85"');
      if (act === 'cake') { [[15, 9, '#ffd0dc'], [11, 8, '#fff4e0'], [7, 7, '#ffd0dc']].reduce(function (y, q, j) { s += D.rect(68 - q[0] / 2 - 2, y - q[1], q[0] + 4, q[1], q[2], 1.2, 'stroke="#d98ba4" stroke-width=".4"') + D.path('M' + (66 - q[0] / 2) + ' ' + (y - q[1] + 1.6) + Array(Math.round((q[0] + 4) / 3) + 1).join('q' + f2((q[0] + 4) / Math.round((q[0] + 4) / 3) / 2) + ' 2.4 ' + f2((q[0] + 4) / Math.round((q[0] + 4) / 3)) + ' 0'), 'none', 'stroke="#ffffff" stroke-width="1.5"'); return y - q[1]; }, 99); s += D.circ(68, 73.5, 1.6, '#ff5d73') + (off ? '' : ''); }
      if (!off) {
        var px = act === 'cake' ? [54, 83] : [61.5, 75]; s += sheep(px[0], 98 - jump, 1.15, 'bride', wow ? 'wow' : '', bob) + sheep(px[1], 98 - jump * 0.7, 1.15, 'groom', wow ? 'wow' : '', bob);
        if (act === 'dinner') s += sheep(88, 97 - jump, 1, 'grandpa', wow ? 'wow' : ''); for (i = 0; i < Math.min(4, 1 + idx); i++) if (act !== 'dinner' || i !== 2) s += sheep(G[i][0], G[i][1] - jump * (0.6 + (i % 2) * 0.5), G[i][2], i, wow ? 'wow' : '');
        if (act === 'lamp') s += [54, 82.5].map(function (x) { return P.glow(x, 85, 7, '#ffd45c', 0.8) + D.line(x, 88, x, 95, '#7a4a2a', 0.7) + D.oval(x, 85, 2.3, 2.9, '#ffd45c'); }).join('');
        if (act === 'dance' && (ph === 'run' || ph === 'build')) s += D.pic('🎵', 68, 80, 6, 'class="k-bob"') + D.pic('🎵', 86, 84, 5, 'class="k-bob"');
      }
      if (act === 'dinner') { s += D.rect(53, 92, 42, 2.4, '#ffffff', 0.8) + D.path('M54 94h40l1 7H53z', '#efe9ff'); for (i = 0; i < 5; i++) s += D.oval(58 + i * 8, 92, 2.9, 0.9, '#d9d3f5') + D.pic(['🥕', '🍪', '🥨', '🥕', '🍪'][i], 58 + i * 8, 90.3, 4); }
      if (ph === 'poof') s += wolf(46, 99, 1.45, { glasses: true, tie: '#ff5d73', mood: 'yay' }) + D.pic(ACT[act].bite, 46, 85, 8);
      else if (ph === 'happy') s += wolf(36, 99, 1.3, { glasses: true, tie: '#ff5d73', mood: 'yay' }) + D.pic('❤️', 50, 76, 6, 'class="k-bob"');
      else { s += man(36, 99, 1.18, { mood: off ? 'wow' : '', hold: ph === 'build' }); if (ph === 'build' || ph === 'lift') s += umbrella(45.1, 79.6, 0.98); }
      if (off) s += D.oval(36, 100, 12, 1.8, '#8fd0f5', 'opacity=".8"') + D.pic('🧦', 82, 98, 5) + D.pic('🎈', 63, 97, 5);
      S2.set(s);
    };
    // the program: the party part as blocks drawn to scale, and (after a miss, and while it is played) the cloud under it
    var strip = function () {
      var bar = ph !== 'build' || X.help, all = Math.max(end, r.t0 + r.t, bar ? r.t0 + d.n : 0) * 1.04, k = 88 / all, x = 6, y = 104.6, s = board(3, 102.4, 94, bar ? 16.6 : 9.6), i;
      var block = function (m, txt, c, small) { var w = m * k; s += D.rect(x + 0.2, y, w - 0.4, 5.6, c, 0.9) + (w > 4 ? K.txt(x + w / 2, y + 4.1, w > small * 2 ? txt : w > 10 ? m + ' min' : m, w > small * 2 ? 3.5 : 3.2, INK) : ''); x += w; };
      for (i = 0; i < r.h; i++) if (!i && r.t0) { s += D.rect(x + 0.2, y, 60 * k - 0.4, 5.6, '#cabdff', 0.9) + (bar ? K.txt(x + (60 + r.t0) * k / 2, y + 4.1, 60 - r.t0, 3.2, INK) : ''); x += 60 * k; } else block(60, X.help || X.demo ? '60 minutes' : '1 hour', i % 2 ? '#b9a7ff' : '#cabdff', X.help || X.demo ? 9.5 : 6); if (r.m) block(r.m, r.m + ' minutes', '#ffd98a', 10.5); if (r.plus) block(r.plus, 'Grandpa: ' + r.plus, '#a8e6cf', 8.5);
      if (r.t0) { s += D.rect(6, y - 0.4, r.t0 * k, 6.4, '#4b4266', 0.9, 'opacity=".78"') + K.txt(6 + r.t0 * k / 2, y + 4.1, r.t0 * k > 22 ? r.t0 + ' are over' : r.t0 * k > 10.5 ? r.t0 + ' over' : r.t0, r.t0 * k > 13.5 ? 3.5 : 2.8, '#ffffff'); }
      if (bar) { var w = d.n * k; s += D.rect(6 + r.t0 * k, y + 6.8, w, 5.6, '#ffffff', 2.4, 'stroke="#8d84c9" stroke-width=".6"') + K.txt(6 + r.t0 * k + Math.max(w / 2, 9), y + 10.9, 'cloud ' + d.n, 3.6, INK); if (ph !== 'build') { var c = 6 + t * k; s += D.line(c, y - 1.4, c, y + 13, '#ff5d73', 0.9) + D.circ(c, y - 1.6, 1.3, '#ff5d73'); } }
      S3.set(s);
    };
    var paint = function () { sky(); hillside(); strip(); }, back = function () { ph = 'build'; t = r.t0; gone = 0; up = 0; fx.weather(st, null); };
    var play = function (then) {
      var stop = r.t0 + d.n, first = Math.min(end, stop); X.busy = true; ph = 'lift'; sound('air'); tween(X, 650, function (k) { up = k * k * (3 - 2 * k); sky(); }, function () { up = 1; ph = 'run'; paint(); tween(X, clamp((first - r.t0) * 14, 500, 2100), function (k) { t = r.t0 + (first - r.t0) * k; sky(); strip(); }, function () { t = first; then(stop); }); });
      if (!fx.calm) hillside();
    };
    return {
      draw: paint, ended: function () { return ph !== 'build'; }, back: back,
      miss: function () { play(function (stop) {
        if (stop < end) { ph = 'poof'; sound('chop'); paint(); if (!fx.calm) tween(X, 500, function (k) { gone = k; sky(); }, function () { gone = 1; sky(); }); else gone = 1; paint(); fx.boom(st, 'smoke', 46, 88, { n: 18, size: 1.3 }); fx.shake(st, 1); X.say('The cloud is gone too soon. POOF! Hello, ' + ACT[r.act].bite.replace('🎵', 'dance floor').replace('💐', 'flowers').replace('🍰', 'cake').replace('🍖', 'dinner').replace('🎈', 'balloons') + '!'); X.busy = false; }
        else { ph = 'home'; X.say('Everybody went home. The cloud is still here!'); paint(); fx.weather(st, 'rain', { rate: 0.6 }); tween(X, 1500, function (k) { t = end + (stop - end) * k; sky(); strip(); }, function () { ph = 'rain'; X.busy = false; paint(); }); }
      }); X.later(7000, function () { back(); X.say(X.askFor()); }); },
      win: function () { play(function () { X.busy = false; X.memo.lit = (X.memo.lit || 0) + 1; paint(); fx.boom(st, 'petal', 68, 80, { n: 26 }); sound('ding');
        var out = function () { gone = 1; ph = 'happy'; paint(); fx.boom(st, 'smoke', 36, 88, { n: 14 }); fx.boom(st, 'star', 36, 80, { n: 10 }); }; if (fx.calm) { out(); return; } X.sk.after(500, function () { tween(X, 450, function (k) { gone = k; sky(); }, out); }); }); },
      scene: function () {
        var x0 = 0, v0 = 0, set = function (v) { v = clamp(v, 0, CAP); if (ph !== 'build') { back(); X.wave += 1; X.say(X.askFor()); } if (v === d.n) return; sound(v % 60 ? 'tick' : 'pop'); if (v > d.n && v % 10 === 0) fx.boom(st, 'dust', 13, 57, { n: 3, colors: ['#f5f2ff'] }); d.n = v; d.moved = v > 0; };
        K.hot(X, 'ten', 9.5, 71, 17, 12, 'The cottage blows 10 more minutes of cloud', function () { set(d.n + 10); fx.boom(st, 'smoke', 9, 56, { n: 5 }); }, 13); K.hot(X, 'five', 50, LANE, 9.6, 9.6, '5 more minutes of cloud', function () { set(d.n + 5); });
        tapToo(X, 'five', K.touch(st, { x: 0, y: 44, w: 100, h: 20.5, z: 12, on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, relative: true, start: function (p) { x0 = p[0]; v0 = d.n; sound('tick'); }, value: function () { return ph !== 'build' ? -1 : d.n; }, want: function (x) { return clamp(v0 + Math.round((x - x0) / 4) * 5, 0, CAP); }, set: function (v) { set(v); X.draw(); st.changed(); } }));
      },
      point: function () { return ph !== 'build' ? null : X.teach >= 1 && !d.moved ? [21, 60] : null; }
    };
  };

  // ================================================================ B. one howl, many cousins
  var GOODS = {
    shampoo: { unit: ['liter', 'liters'], of: 'shampoo', one: 'bottle', need: 'A cousin needs ', first: 'Kevin uses ' }, ribbon: { unit: ['yard', 'yards'], of: 'ribbon', one: 'roll', need: 'A cousin needs ', first: 'Kevin wears ' }, sausage: { unit: ['pound', 'pounds'], of: 'sausage', one: 'sausage', need: 'A cousin eats ', first: 'Kevin eats ' }
  };
  var FUR = ['#8a93b8', '#b98a5e', '#7d74a8', '#c9a27c', '#94a89a', '#a87a8a'], ONE = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth' }, ALL = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths' };
  var bit = function (r) { return r.dec ? String(K.nice(1 / r.part)) : '{1/' + r.part + '}'; }, amount = function (n, g) { return n + ' ' + GOODS[g].unit[n === 1 ? 0 : 1]; };
  var OAT = function (i, c) { return [c > 5 ? 44.5 + (i % 6) * 10 : 45.5 + (i % 5) * 12, 33 + Math.floor(i / c) * 7.6]; }, SEAT = function (i, c) { return [c > 5 ? 48 + (i % 6) * 9.3 : 49.5 + (i % 5) * 10.8, 76 - Math.floor(i / c) * 7.6]; };
  // one bottle, ribbon or sausage. full: how many of its parts are still there. cuts: are the parts marked
  var piece = function (g, x, y, w, h, n, full, cuts, tag) {
    var s = '', i, k = full / n, c;
    if (g === 'shampoo') { s += D.rect(x + w * 0.3, y - h - 2.4, w * 0.4, 2.8, '#ff7aa2', 0.5) + D.rect(x, y - h, w, h, '#ffffff', 1.4, 'opacity=".55"') + (full ? D.rect(x + 0.4, y - (h - 0.6) * k, w - 0.8, (h - 0.6) * k - 0.2, '#7fd8c9', 1.1) : '') + D.rect(x, y - h, w, h, 'none', 1.4, 'stroke="#ffffff" stroke-width=".6"'); if (cuts) for (i = 1; i < n; i++) s += D.line(x, y - h * i / n, x + w, y - h * i / n, INK, 0.5, 'stroke-dasharray="1 .9"'); }
    else { c = g === 'ribbon' ? '#ff7aa2' : '#c9573a'; s += D.rect(x, y - h, w, h, 'none', g === 'ribbon' ? 0.4 : h / 2, 'stroke="#ffffff" stroke-width=".4" stroke-dasharray="1.2 1" opacity=".7"') + (full ? D.rect(x, y - h, w * k, h, c, g === 'ribbon' ? 0.4 : h / 2, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".4"') + D.rect(x + 1, y - h + h * 0.18, Math.max(0, w * k - 2), h * 0.2, '#ffffff', 0.4, 'opacity=".45"') : ''); if (cuts) for (i = 1; i < n; i++) s += D.line(x + w * i / n, y - h - 0.5, x + w * i / n, y + 0.5, '#ffffff', 0.7); }
    return s + (tag ? g === 'shampoo' ? D.pic('🐺', x + w / 2, y - h / 2, Math.min(6, w)) : K.txt(x + w / 2, y - h * 0.22, 'Kevin', Math.min(3.6, h * 0.9), '#ffffff') : '');
  };
  var party = function (X, S1, S2, S3) {
    var r = X.r, d = X.d, st = X.stage, ph = 'build', here = 0, kev = false, COL = Math.max(r.ans, r.t) > 30 ? 6 : 5, TOP = COL * 6;
    var lay = function (i) { var n = r.have, w, cols, rows, h; if (r.goods === 'shampoo') { w = Math.min(7.4, 52 / n - 1); return [71.5 - n * (w + 1) / 2 + i * (w + 1) + 0.5, 100, w, 15]; } cols = n > 5 ? 2 : 1; rows = Math.ceil(n / cols); h = Math.min(4, 17 / rows - 1); w = cols === 2 ? 25 : 40; return [cols === 2 ? 45.5 + (i % 2) * 27 : 52, 100 - (rows - 1 - Math.floor(i / cols)) * (h + 1), w, h]; };
    var things = function () { var s = '', i, left = r.ans - Math.min(here, r.ans), q, full; for (i = 0; i < r.have; i++) { q = lay(i); if (i < r.gone) full = kev ? 0 : r.part; else { full = r.each ? clamp(left * r.each - i, 0, 1) : clamp(left - (i - r.gone) * r.part, 0, r.part); if (ph === 'eat' || ph === 'full') full = 0; } s += piece(r.goods, q[0], q[1], q[2], q[3], r.part, full, (X.help || X.won() || X.demo) && i >= r.gone, i < r.gone); } if (r.each && (X.help || X.won() || X.demo)) for (i = 0; i < r.have; i += r.each) { q = lay(i); var q2 = lay(i + r.each - 1); s += D.rect(Math.min(q[0], q2[0]) - 0.6, q[1] - q[3] - 0.6, Math.max(q[0], q2[0]) + q[2] - Math.min(q[0], q2[0]) + 1.2, q2[1] - q[1] + q[3] + 1.2, 'none', 1, 'stroke="#ffd45c" stroke-width=".7" stroke-dasharray="1.4 1"'); } return s; };
    var guests = function () {
      var s = '', i, q, n = Math.min(here, d.n), w; for (i = n - 1; i >= 0; i--) { q = SEAT(i, COL); w = i < r.ans; s += wolf(q[0], q[1], 0.76, { c: FUR[(i * 5 + Math.floor(i / 6)) % 6], mood: w ? 'yay' : 'sad', flat: true, foam: w && r.goods === 'shampoo', tie: w && r.goods === 'ribbon' ? ['#ff5d73', '#ffd45c', '#7fd8c9'][i % 3] : null, chew: w && r.goods === 'sausage', stink: !w && r.goods === 'shampoo' }); if (!w && r.goods !== 'shampoo') s += K.txt(q[0] + 6, q[1] - 13, '?', 6, '#ffd45c'); }
      return s;
    };
    var sky = function () {
      var s = moon(21, 45, 9), i, q, n = d.n; (X.memo.photos || []).forEach(function (c, j) { var x = 6 + j * 9; s += D.line(x - 6, 25.6, x + 9, 25.6, '#e9dfff', 0.4) + '<g transform="rotate(' + (j % 2 ? 4 : -4) + ' ' + x + ' 26)">' + D.rect(x - 3.4, 26, 6.8, 7.6, '#ffffff', 0.4) + D.rect(x - 2.7, 26.7, 5.4, 5, '#6a5aa5', 0.2) + wolf(x, 32.4, 0.24, { c: FUR[c % 6], mood: 'yay', flat: true }) + '</g>'; });
      for (i = here; i < n; i++) { q = OAT(i, COL); s += '<g' + (i === n - 1 && ph === 'build' ? ' class="k-pop"' : '') + '>' + D.text(q[0], q[1] + 2.4, 'O', 7.4 + (i % 2) * 0.7, i % 5 === 4 ? '#ffd45c' : '#ffffff', 'middle', '#5a4aa8') + '</g>'; }
      if (n && ph === 'build') { q = howler(22, 99, 1.62, n / TOP).mouth; s += D.text(clamp(q[0] + 4, 10, 44), clamp(q[1] - 1, 33, 90), 'A', 5, '#ffffff', 'middle', '#5a4aa8') + ''; }
      S1.set(s);
    };
    var ground = function () {
      var s = '', i; if (ph !== 'build') s += guests(); s += things();
      if (ph === 'foam') { s += D.path('M42 101v-40q28 -16 58 0v40z', '#ffffff'); for (i = 0; i < 40; i++) { var row = Math.floor(i / 8), fxx = 43 + (i % 8) * 8 + (row % 2) * 4, fy = 57 + row * 10 - Math.sin((i % 8) / 7 * Math.PI) * (row ? 2 : 6); s += D.circ(fxx, fy, 6 + (i * 7 % 5) * 0.7, '#ffffff', 'stroke="#c3def5" stroke-width=".6"'); } for (i = 0; i < Math.min(5, d.n); i++) s = D.poly([[48.5 + i * 10, 50], [48.5 + i * 10, 38], [53 + i * 10, 46]], FUR[i]) + D.poly([[53 + i * 10, 46], [57.5 + i * 10, 38], [57.5 + i * 10, 50]], FUR[i]) + s; }
      if (ph === 'tied') { for (i = 0; i < 6; i++) s += D.path('M41 ' + (58 + i * 7) + 'q29 ' + (i % 2 ? 9 : -7) + ' 58 0', 'none', 'stroke="' + (i % 2 ? '#ff9fc0' : '#ff7aa2') + '" stroke-width="3.6"'); s += D.pic('🎀', 70, 58, 24, 'class="k-bob"'); }
      s += howler(22, 99, 1.62, ph === 'build' ? d.n / TOP : 0, ph === 'eat' ? 1.75 : 1).svg; if (ph === 'eat') s += D.pic('🌭', 41, 92, 7);
      if (X.won() && ph === 'photo') s += D.pic('📸', 37, 92, 8);
      S2.set(s);
    };
    var sign = function () {
      var s = board(3, 102.4, 40, 16) + board(45.5, 102.4, 51.5, 16), n = d.n, g = GOODS[r.goods], w = r.goods === 'shampoo' ? 5.4 : 0, q = lay(0); s += K.txt(23, 111.6, n, 9, INK) + K.txt(23, 116.4, n === 1 ? 'cousin' : 'cousins', 4, INK);
      s += wolf(52, 116.8, 0.62, { c: FUR[0], flat: true }) + K.txt(72, 107.6, 'for 1 cousin:', 3.8, INK); s += r.each ? K.txt(72.5, 115, r.each + ' ' + g.unit[1], 4.6, INK) : r.dec ? K.txt(71, 115.4, K.nice(1 / r.part) + ' ' + g.unit[0], 5.4, INK) : D.frac(63, 112.2, 1, r.part, 4.4, INK) + K.txt(75, 114.8, g.unit[0], 4.8, INK);
      if (r.each && !w) for (var e = 0; e < r.each; e++) s += piece(r.goods, 86, 115.8 - e * 3.4, 9, 2.8, 1, 1, false); else s += w ? D.rect(89.6, 104.4, 2.6, 2, '#ff7aa2', 0.4) + D.rect(88, 106.2, 5.8, 10.8, '#ffffff', 1.2, 'stroke="' + INK + '" stroke-width=".5"') + D.rect(88.4, 116.7 - 10.2 / r.part, 5, 10.2 / r.part, '#7fd8c9', 0.9) : piece(r.goods, 86, 114.4, 9, 3, 1, 1, false); S3.set(s);
    };
    var paint = function () { sky(); ground(); sign(); }, back = function () { ph = 'build'; here = 0; kev = false; };
    var come = function (then) {
      X.busy = true; ph = 'run'; here = 0; kev = false; paint(); var n = d.n, i = 0, gap = clamp(2300 / n, 70, 260), next = function () { if (fx.calm) { here = n; kev = true; paint(); then(); return; } if (!st.el.isConnected) return; if (i >= n) { then(); return; } i += 1; here = i; sound(i <= r.ans ? 'pop' : 'tick'); sky(); ground(); X.sk.after(gap, next); };
      if (r.gone && !fx.calm) { X.sk.after(350, function () { kev = true; sound('chop'); ground(); X.sk.after(500, next); }); } else { kev = true; next(); }
    };
    return {
      draw: paint, ended: function () { return ph !== 'build'; }, back: back,
      miss: function () { come(function () {
        X.busy = false; var g = r.goods; if (d.n < r.ans) { ph = g === 'shampoo' ? 'foam' : g === 'ribbon' ? 'tied' : 'eat'; X.say(g === 'shampoo' ? 'So much shampoo is left over. FOAM ATTACK!' : g === 'ribbon' ? 'So much ribbon is left over. Everybody gets wrapped!' : 'So much sausage is left over. Kevin eats it ALL.'); paint(); if (g === 'shampoo') fx.boom(st, 'bubble', 70, 70, { n: 22 }); fx.shake(st, 0.9); }
        else { ph = 'full'; X.say(g === 'shampoo' ? 'The bottles are empty! Some cousins still stink.' : g === 'ribbon' ? 'The ribbon is used up! Some cousins have no bow.' : 'The sausages are gone! Some cousins are still hungry.'); paint(); fx.shake(st, 0.6); }
      }); X.later(7000, function () { back(); X.say(X.askFor()); }); },
      win: function () { come(function () { X.busy = false; ph = 'photo'; X.memo.photos = (X.memo.photos || []).concat([X.index]); paint(); sound('ding'); fx.flash(st, '#ffffff'); fx.boom(st, 'star', 70, 56, { n: 18 }); }); },
      scene: function () {
        var y0 = 0, v0 = 0, set = function (v) { v = clamp(v, 0, TOP); if (ph !== 'build') { back(); X.wave += 1; X.say(X.askFor()); } if (v === d.n) return; sound(v % 5 ? 'tick' : 'pop'); d.n = v; d.moved = v > 0; };
        K.hot(X, 'five', 21, 45, 17, 17, 'The moon makes him howl for five more', function () { set(d.n + 5); }, 13); K.hot(X, 'one', 22, 84, 9.6, 9.6, 'Howl for one more cousin', function () { set(d.n + 1); });
        tapToo(X, 'one', K.touch(st, { x: 2, y: 36, w: 48, h: 65, z: 12, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, relative: true, start: function (p) { y0 = p[1]; v0 = d.n; sound('tick'); }, value: function () { return ph !== 'build' ? -1 : d.n; }, want: function (x, y) { return clamp(v0 + Math.round((y0 - y) / 2.2), 0, TOP); }, set: function (v) { set(v); X.draw(); st.changed(); } }));
      },
      point: function () { return ph !== 'build' ? null : X.teach >= 1 && !d.moved ? [40, 80] : null; }
    };
  };

  // ================================================================ the rounds
  var cl = function (o, no, r) { var ok5 = function (v, a) { return int(v, a, 55) && v % 5 === 0; }; if (!ACT[o.act] || !int(o.h, 1, 3) || !ok5(o.m || 0, 0)) no('needs `act` (arch, cake, dinner, dance or lamp), `h` (1 to 3) and `m` (0 to 55 in fives)'); r.act = o.act; r.h = o.h; r.m = o.m || 0; r.plus = 0; r.t0 = 0; return ok5; };
  var close = function (r, no) { r.ans = r.h * 60 + r.m + r.plus - r.t0; r.t = r.h * 100 + r.m + r.plus - r.t0; if (r.ans < 20 || r.t > CAP) no('is too short or too long: the answer from 20, the trap up to ' + CAP); return r; };
  var gs = function (o, no, r) { if (o.each != null) { if (!GOODS[o.goods] || !int(o.each, 2, 3) || !int(o.have, 4, 12) || o.have % o.each || o.have * o.each > 36 || o.gone || o.part) no('with `each` (2 or 3 whole units for one cousin) needs `have` (4 to 12), a multiple of it'); r.goods = o.goods; r.have = r.n = o.have; r.each = o.each; r.part = 1; r.gone = 0; r.dec = false; r.ans = o.have / o.each; r.t = o.have * o.each; return r; } r.goods = o.goods; r.have = o.have; r.part = o.part; r.gone = o.gone || 0; r.dec = o.dec === true; var n = r.have - r.gone; if (!GOODS[o.goods] || !int(o.have, 1, 16) || !int(o.part, 2, 5) || !int(r.gone, 0, 6) || n < 1 || n % o.part || n * o.part > 36 || (r.dec && o.part === 3)) no('needs `goods` (shampoo, ribbon, sausage), `have` and `part` (2 to 5): what is left must be a multiple of `part`, and at most 36 cousins'); r.ans = n * r.part; r.t = n / r.part; r.n = n; return r; };
  var A = { set: evening, action: 'Party time!', say: 'Grab the cloud and pull it to the right. Pull again for more!', data: function () { return { n: 0 }; },
    steps: function (r, slip) { var n = slip ? r.t : r.ans; return many('ten', Math.floor(n / 10)).concat(many('five', n % 10 / 5)); },
    how: function () { return ['Grab the cloud and pull. Or tap the house: it puffs!', { at: 2, say: 'It must hide the moon until the party part is over.' }]; },
    why: function (r) { return 'That is ' + r.t + ' minutes, as if 1 hour had 100. A clock starts a new hour after 60!'; },
    tell: function (r, d) { return d.n === r.t ? null : d.n < r.ans ? 'Too short! 1 hour is 60 minutes. Now add the rest.' : 'Too long! 1 hour is 60 minutes. Count again.'; } };
  var H = { set: party, action: 'Come, cousins!', say: 'Push Kevin’s nose up. Every O calls one cousin.', data: function () { return { n: 0 }; },
    steps: function (r, slip) { var n = slip ? r.t : r.ans; return many('five', Math.floor(n / 5)).concat(many('one', n % 5)); },
    how: function (r) { return ['Push his nose up, or tap the moon. One O is one cousin.', { at: 1, say: 'Each one gets ' + (r.each ? amount(r.each, r.goods) : bit(r) + ' ' + GOODS[r.goods].unit[0]) + '. Nothing may be left over!' }]; },
    why: function (r) { if (r.each) return 'Read again: each one takes ' + r.each + ' whole ' + GOODS[r.goods].unit[1] + ', not a part of one. ' + r.have + ' ' + GOODS[r.goods].unit[1] + ' are gone fast!'; return r.t + ' is one ' + ONE[r.part] + ' of ' + r.n + '. Count how many ' + ALL[r.part] + ' there are!'; },
    tell: function (r, d) { return d.n === r.t ? null : r.gone && d.n === r.have * r.part ? 'Kevin takes his ' + r.gone + ' first. How much is left?' : r.each ? 'One cousin takes ' + amount(r.each, r.goods) + '. How many times can you take that from ' + r.have + '?' : 'How many cousins does ONE ' + GOODS[r.goods].unit[0] + ' make happy?'; } };
  var KIND = {
    whole: Object.assign({}, A, { read: function (o, no) { var r = {}; cl(o, no, r); return close(r, no); }, ask: function (r) { return ACT[r.act].ask + span(r.h, r.m) + '. How many minutes of cloud?'; }, win: function (r) { return hrs(r.h) + ' = ' + r.h * 60 + ' minutes. ' + (r.m ? r.h * 60 + ' + ' + r.m + ' = ' + r.ans + ' minutes!' : 'Just in time!'); },
      lesson: function (r) { var L = ['One hour is 60 minutes, not 100.']; if (r.h > 1) L.push({ at: 6, say: r.h + ' hours are ' + Array(r.h + 1).join(' + 60').slice(3) + ' = ' + r.h * 60 + ' minutes.' }); if (r.m) L.push({ at: r.h * 6 + 1, say: 'Then ' + r.m + ' more: ' + r.h * 60 + ' + ' + r.m + ' = ' + r.ans + '.' }); return L; } }),
    then: Object.assign({}, A, { read: function (o, no) { var r = {}, f = cl(o, no, r); if (!f(o.plus, 5)) no('needs `plus` (5 to 55 in fives)'); r.plus = o.plus; return close(r, no); }, ask: function (r) { return ACT[r.act].ask + span(r.h, r.m) + '. Then Grandpa sings ' + r.plus + ' minutes. How many minutes of cloud?'; }, win: function (r) { return r.h * 60 + r.m + ' + ' + r.plus + ' = ' + r.ans + ' minutes. Even Grandpa got to sing!'; },
      lesson: function (r) { return ['One hour is 60 minutes, not 100.', { at: 5, say: span(r.h, r.m) + ' are ' + (r.h * 60 + r.m) + ' minutes.' }, { at: Math.floor((r.h * 60 + r.m) / 10) + 1, say: 'Grandpa sings ' + r.plus + ' more. That makes ' + r.ans + '.' }]; } }),
    left: Object.assign({}, A, { read: function (o, no) { var r = {}, f = cl(o, no, r); if (!f(o.minus, 5)) no('needs `minus` (5 to 55 in fives)'); r.t0 = o.minus; return close(r, no); }, ask: function (r) { return ACT[r.act].ask + span(r.h, r.m) + '. ' + r.t0 + ' minutes are over. How many minutes of cloud now?'; }, win: function (r) { return r.h * 60 + r.m + ' − ' + r.t0 + ' = ' + r.ans + ' minutes. Just in time!'; },
      lesson: function (r) { return ['One hour is 60 minutes, not 100.', { at: 2, say: 'The whole part is ' + (r.h * 60 + r.m) + ' minutes long.' }, { at: 5, say: r.t0 + ' are over: ' + (r.h * 60 + r.m) + ' − ' + r.t0 + ' = ' + r.ans + '.' }]; } }),
    howl: Object.assign({}, H, { read: function (o, no) { return gs(o, no, {}); }, ask: function (r) { return amount(r.have, r.goods) + ' of ' + GOODS[r.goods].of + '. ' + GOODS[r.goods].need + (r.each ? amount(r.each, r.goods) : bit(r) + ' ' + GOODS[r.goods].unit[0]) + '. How many cousins?'; }, win: function (r) { if (r.each) return 'Family photo! ' + r.have + ' ÷ ' + r.each + ' = ' + r.ans + ' cousins. Big appetites, small family.'; return 'Family photo! ' + r.n + ' × ' + r.part + ' = ' + r.ans + ' cousins, and nothing is left over.'; },
      lesson: function (r) { var g = GOODS[r.goods]; if (r.each) return ['One cousin takes ' + amount(r.each, r.goods) + ', whole ones.', { at: 1, say: 'Make groups of ' + r.each + ' until the ' + r.have + ' are gone.' }, { at: 2, say: r.have + ' in groups of ' + r.each + ' make ' + r.ans + ' groups. ' + r.ans + ' cousins!' }]; return ['Cut one ' + g.unit[0] + ' into ' + ALL[r.part] + ': enough for ' + r.part + ' cousins.', { at: 1, say: 'There are ' + r.n + ' ' + g.unit[1] + ', and each one feeds ' + r.part + '.' }, { at: 2, say: r.n + ' groups of ' + r.part + ' make ' + r.ans + ' cousins.' }]; } }),
    first: Object.assign({}, H, { read: function (o, no) { var r = gs(o, no, {}); if (!r.gone) no('needs `gone` (1 to 6): what Kevin takes himself'); return r; }, ask: function (r) { return amount(r.have, r.goods) + ' of ' + GOODS[r.goods].of + '. ' + GOODS[r.goods].first + r.gone + '. ' + bit(r) + ' ' + GOODS[r.goods].unit[0] + ' each. How many cousins?'; }, win: function (r) { return r.have + ' − ' + r.gone + ' = ' + r.n + ', and ' + r.n + ' × ' + r.part + ' = ' + r.ans + ' cousins. Say cheese!'; },
      lesson: function (r) { var g = GOODS[r.goods]; return ['Kevin takes ' + r.gone + '. So ' + r.n + ' ' + g.unit[1] + ' are left.', { at: 1, say: 'One ' + g.unit[0] + ' in ' + ALL[r.part] + ' is enough for ' + r.part + '.' }, { at: 2, say: r.n + ' groups of ' + r.part + ' make ' + r.ans + ' cousins.' }]; } })
  };

  S.shell.add('werewolfwedding', function (spec) {
    var f0 = (spec.rounds || [])[0] || {}; HOWL = f0.kind === 'howl' || f0.kind === 'first'; var on = function (key) { return function (G) { var f = KIND[G.r.kind][key]; return typeof f === 'function' ? f(G.r) : f; }; };
    return K.build('werewolfwedding', spec, {
      picks: ['💐', '🎁', '🧁', '🎩', '🌹', '🍪'], pickKey: 'gifts', pickLabel: 'Kevin brings this', lines: ['Pick a wedding gift for the sheep!', 'Tap Kevin 3 times. It is full moon!'], intro: 'Pick a gift. Then tap Kevin!',
      host: '🐺', hostLabel: 'Kevin the best man', emoji: '🐺', done: HOWL ? 'What a family!' : '“We always knew, Kevin!” say the sheep.', last: HOWL ? 'The last howl. You can do it!' : 'The last part. You can do it!', askSize: 3.8, cheerAt: [50, 30], height: 120,
      read: function (o, name) { var no = function (t) { fail('werewolfwedding', name + ' ' + t); }, k = KIND[o.kind]; if (!k) no('needs `kind`: whole, then, left, howl or first'); if ((o.kind === 'howl' || o.kind === 'first') !== HOWL) no('belongs to the other game: keep cloud rounds and howl rounds apart'); var r = k.read(o, no); r.kind = o.kind; return r; },
      data: function (G) { return KIND[G.r.kind].data(G.r); }, like: function (r) { return r.kind; },
      say: on('say'), ask: on('ask'), action: on('action'), win: on('win'), why: on('why'), how: on('how'), lesson: on('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); },
      steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var S1 = K.view(X, 0, 24, 100, 62, 3), S2 = K.view(X, 0, 40, 100, 63, 4), S3 = K.view(X, 0, 101, 100, 19, 5), E = KIND[X.r.kind].set(X, S1, S2, S3), n = 0;
        // the warm-up: three taps on Kevin, and the moon does the rest
        var toy = function () { return '<svg viewBox="-30 -34 60 68" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + moon(13, -14, 15) + (n < 3 ? man(0, 30, 1.95, { st: n, mood: n ? 'wow' : '' }) : wolf(0, 31, 2.3, { glasses: true, tie: '#ff5d73', mood: 'yay' })) + D.pic(X.pick(), -20, 22, 12) + '</svg>'; };
        var wait = K.view(X, 20, 28, 60, 68, 5, true), shown = function () { wait.set(X.step() === 0 ? '<g transform="translate(50 62)">' + toy().replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' : ''); }; shown();
        X.play({ html: toy(), w: 60, h: 68, x: 50, y: 62, hand: [58, 80], label: 'Kevin', onTap: function (k, sp) { n = Math.min(3, k); sp.set({ html: toy(), w: 60, h: 68 }); fx.boom(X.stage, n === 3 ? 'star' : 'smoke', 50, 66, { n: n === 3 ? 22 : 10 }); } });
        E.scene(); var toySp = X.stage.sprites.play;
        return { draw: function () { if (X.step() === 2) E.draw(); }, point: E.point, miss: E.miss, picked: function () { shown(); if (toySp) toySp.set({ html: toy(), w: 60, h: 68 }); }, win: function () { E.win(); if (X.index === X.total - 1 && !X.demo) X.sk.after(3300, function () { fx.finale(X, ['#ffd45c', '#ff8fab', '#b9a7ff', '#7fd8c9']); }); } };
      }
    });
  });
})();
