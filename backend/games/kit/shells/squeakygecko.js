/* Sidekick game shell: squeakygecko. Squeaky Gecko: a window washer with sticky toes and very shy customers. It sits on core.js, look.js, pieces.js.
   One window is the whole. A squeegee swipe cleans 1/10 of it (a strip), a dab of the sponge 1/100 (a small square), a rub with the toothbrush 1/1000 (a sliver).
   A bucket cleans a whole window. All of it is drawn to scale, and the child wipes the glass with a finger. Somebody lives in there, and wants exactly that much clean.
     kind: 'wash', num: '0.04', trap: '0.4'         pick up the right tool and wipe just this much of the glass. num up to 9.999
     kind: 'sign', say it in words: num: '0.047', trap: '0.0047'      the customer calls "forty-seven thousandths!". Slide the 4 and the 7 along the hooks. The
                                                    trap sits one place too far right (the first place after the point taken for "oneths"). num: '2.43' works too: the 2 hangs there already
     kind: 'tool', num: '0.35', trap: 'squeegee'    35 wipes, but with what? Give Gecko one tool. 35 swipes of the squeegee are 3 and a half windows, and a flood
     kind: 'light' with done: true                  somebody already sat them down by "short is bigger". The child swaps them (say who in the ask)
     kind: 'light', nums: ['0.5', '0.52', '0.508']  a sunroom from the inside. Bat wants the least light, Cat the middle, Sunflower the most (two or three rooms, one
                                                    pair may be equal: then twins move in). The trap, shorter is bigger, makes itself. All numbers under 1, or all from 1 to 2
   Round keys: kind and its keys, who (seal, cow, hippo, giraffe, croc, bear, pig, hen: who lives there); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), place ('outside' | 'inside'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#26324a', heads = 0, PLACE = 'outside';
  var TOOLS = ['bucket', 'squeegee', 'sponge', 'brush'], SIZE = { bucket: 1000, squeegee: 100, sponge: 10, brush: 1 }, NAME = { bucket: 'whole', squeegee: 'tenth', sponge: 'hundredth', brush: 'thousandth' }, HUE = { bucket: '#ffc93c', squeegee: '#5cc8f2', sponge: '#8fd66a', brush: '#ff9ec4' };
  var WHO = {
    seal: ['🦭', '🛁', '🫧', '#bfe6f5', 'Seal is in the tub.'], cow: ['🐄', '🩰', '🎶', '#ffd9e6', 'Cow is dancing ballet.'], hippo: ['🦛', '👗', '🎀', '#e6dcff', 'Hippo tries on a tutu.'], giraffe: ['🦒', '🧣', '🧣', '#ffe9b8', 'Giraffe is out of scarf.'],
    croc: ['🐊', '🪥', '🫧', '#d5f3d8', 'Croc brushes 66 teeth.'], bear: ['🐻', '🛏', '💤', '#d7e0f7', 'Bear sleeps until spring.'], pig: ['🐷', '🎤', '🎶', '#ffe0cc', 'Pig is singing opera.'], hen: ['🐔', '🎸', '🎶', '#fff0b8', 'Hen has band practice.']
  };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };
  // '2.063' in thousandths: 2063
  var mil = function (s) { var m = /^(\d)(?:\.(\d{1,3}))?$/.exec(String(s)); return m ? +m[1] * 1000 + +((m[2] || '') + '000').slice(0, 3) : NaN; };
  var LOW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var words = function (n) { return n < 20 ? LOW[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + LOW[n % 10] : '') : LOW[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + words(n % 100) : ''); };
  var many = function (n, t) { return n + ' ' + t + (n === 1 ? '' : 's'); };
  // 2.063 = 2 + 0.06 + 0.003
  var parts = function (v) { var o = [Math.floor(v / 1000)], a = Math.floor(v / 100) % 10, b = Math.floor(v / 10) % 10, c = v % 10; o = o[0] ? o : []; if (a) o.push('0.' + a); if (b) o.push('0.0' + b); if (c) o.push('0.00' + c); return o; };

  // ---- the gecko, seen on a wall from outside. (x, y) is the middle of the tummy, 30 tall at size 1
  var gecko = function (x, y, s, mood, o) {
    o = o || {}; var g = P.grad(['#c9ec62', '#7ccf4f', '#3fa35a'], 'ball'), h = P.grad(['#d6f27a', '#8bd655', '#4db05c'], 'ball'), t = g.def + h.def, wow = mood === 'wow';
    var foot = function (a, b, k) { var q = '', i, r; for (i = -2; i <= 2; i++) { r = (k + i * 34) * Math.PI / 180; q += D.line(a, b, a + Math.cos(r) * 2.5, b + Math.sin(r) * 2.5, '#5fbf52', 1) + D.circ(a + Math.cos(r) * 2.9, b + Math.sin(r) * 2.9, 0.95, '#ffd1a1'); } return q + D.circ(a, b, 1.3, '#5fbf52'); };
    t += D.path('M0 7q0 7 5 7.500t5.500 -4q0 -3.200 -3 -3', 'none', 'stroke="#3f9f56" stroke-width="3.400"') + D.path('M0 7q0 7 5 7.500t5.500 -4', 'none', 'stroke="#7ccf4f" stroke-width="2"');
    [['M-3 -3.500q-6 0 -7 -5.500', -10, -9.500, -110], ['M3 -3.500q6 0 7 -5.500', 10, -9.500, -70], ['M-3 4.500q-6 0 -7.500 5', -10.500, 10, 125], ['M3 4.500q5 0 6 3.500', 9.500, 8, 40]].forEach(function (q, i) { if (o.hold && i === 1) { t += D.path('M3 -3.500q7 1 9 -6', 'none', 'stroke="#5fbf52" stroke-width="2.600"') + D.circ(12, -10, 1.700, '#7ccf4f') + tool(o.hold, 13.500, -13.500, 0.95); return; } t += D.path(q[0], 'none', 'stroke="#5fbf52" stroke-width="2.600"') + foot(q[1], q[2], q[3]); });
    t += D.oval(0, 1, 4.900, 8, g.url) + D.oval(-1.600, 0, 1, 1.300, '#ffab5c') + D.oval(1.700, 3, 1.100, 1.300, '#ffab5c') + D.oval(1.200, -3, 0.8, 1, '#ffab5c') + D.oval(-1.200, 5.200, 0.7, 0.9, '#ffab5c');
    t += D.oval(0, -10, 6.600, 5.600, h.url) + [-1, 1].map(function (k) { return D.circ(k * 4.500, -13, 3, '#7ccf4f') + D.circ(k * 4.600, -13.200, 2.400, '#fffbe6') + (mood === 'yay' ? D.path('M' + (k * 4.600 - 1.400) + ' -12.800q1.400 -2.200 2.800 0', 'none', 'stroke="' + INK + '" stroke-width=".8"') : D.oval(k * 4.600 + (o.look || 0), -13.200, wow ? 0.6 : 0.9, wow ? 0.7 : 1.700, INK)) + D.oval(k * 5, -8.700, 1.200, 0.7, '#ff9d8a', 'opacity=".7"'); }).join('');
    t += wow ? D.oval(0, -7.300, 1.500, 1.700, '#7a2b3c') : D.path('M-3 -8q3 3 6 0', mood === 'yay' ? '#7a2b3c' : 'none', 'stroke="#2f6b3f" stroke-width=".7"') + (mood === 'yay' ? '' : D.path('M1.600 -7q.4 2.200 1.600 1.400', 'none', 'stroke="#ff7f8f" stroke-width=".9"'));
    if (o.hat) t += D.pic(o.hat, 0, -17.500, 8.500);
    return P.at(x, y, s, o.turn ? '<g transform="rotate(' + o.turn + ')">' + t + '</g>' : t, o.more);
  };
  // the four tools, about 10 wide, centered
  var tool = function (t, x, y, s) { return P.at(x, y, s || 1, t === 'bucket' ? D.pic('🪣', 0, 0, 11) : t === 'sponge' ? D.pic('🧽', 0, 0, 10) : t === 'brush' ? D.pic('🪥', 0, 0, 10) : D.rect(-0.9, -1.500, 1.800, 6.800, '#ff9f43', 0.9, 'stroke="#c96a1c" stroke-width=".3"') + D.rect(-5.500, -4.200, 11, 2.600, '#33415f', 0.8) + D.rect(-5.500, -5.200, 11, 1.400, '#7fdcf2', 0.4)); };
  // what is in the room: wall, floor and a very busy customer
  var room = function (who, x, y, s, o) { var w = WHO[who], g = P.grad([P.light(w[3], 0.45), w[3]]), k = s / 54, i, t = g.def + D.rect(0, 0, 54, 54, g.url); o = o || {}; for (i = 0; i < 6; i++) t += D.rect(i * 9 + 3, 0, 3, 43, '#ffffff', 0, 'opacity=".35"'); t += D.rect(0, 43, 54, 11, '#d99a62') + D.rect(0, 43, 54, 1.200, '#fff3dc') + D.oval(27, 48, 21, 3.600, '#e4577a', 'opacity=".75"') + D.rect(4, 6, 10, 12, '#ffffff', 1, 'stroke="#c98f57" stroke-width="1.200"') + D.pic('🌻', 9, 12, 7) + D.pic(w[2], 45, 13, 9, o.calm ? '' : 'class="k-bob"') + (who === 'seal' ? D.pic(w[0], 28, 27, 25, 'class="k-bob"') + D.pic(w[1], 27, 37, 31) : who === 'bear' ? D.pic(w[1], 27, 37, 34) + D.pic(w[0], 16, 26, 17) : who === 'hippo' ? D.pic(w[1], 43, 35, 17) + D.pic(w[0], 22, 33, 29, 'class="k-bob"') : D.pic(w[0], 24, 32, 31, 'class="k-bob"') + D.pic(w[1], 43, 38, 13)); return P.at(x, y, k, t); };
  // a small bat in a nightcap who does not like the sun
  var bat = function (mood) { var c = mood === 'oh' ? '#b45a8c' : '#7a68b8', w = P.dark(c, 0.22), s = ''; [-1, 1].forEach(function (k) { s += D.path('M' + k * 2.500 + ' -1q' + k * 2.500 + ' -5 ' + k * 7 + ' -4.500q' + k * -0.8 + ' 2 ' + k * 0.2 + ' 3.500q' + k * -2 + ' -.4 ' + k * -2.500 + ' 1.700q' + k * -1.600 + ' -.6 ' + k * -2.200 + ' 1.600z', w) + D.path('M' + k * 1.400 + ' -4.500l' + k * 2.200 + ' -4 ' + k * 0.8 + ' 5z', c) + D.path('M' + k * 2 + ' -5l' + k * 1.300 + ' -2 ' + k * 0.3 + ' 2.400z', '#ffb3cf') + D.oval(k * 1.500, 6, 1.100, 0.8, '#ffb35c'); });
    s += D.oval(0, 0.6, 4.600, 5.600, c) + D.oval(0, 2.400, 2.700, 3, '#d9cff5'); s += mood === 'oh' ? D.pic('🕶', 0, -1.600, 8) + D.oval(0, 1.800, 0.9, 1, '#5a2438') + D.pic('💦', 7, -6, 5) : mood === 'yay' ? D.path('M-2.700 -1.200q1 1 2 0M.7 -1.200q1 1 2 0', 'none', 'stroke="#26324a" stroke-width=".6"') + D.path('M-1 1.200q1 .9 2 0', 'none', 'stroke="#26324a" stroke-width=".5"') + D.pic('💤', 7, -6, 5) : D.circ(-1.700, -1.400, 1.600, '#fffbe6') + D.circ(1.700, -1.400, 1.600, '#fffbe6') + D.circ(-1.500, -1.200, 0.8, INK) + D.circ(1.900, -1.200, 0.8, INK) + D.path('M-1.300 1q1.300 1 2.600 0', 'none', 'stroke="#26324a" stroke-width=".5"') + D.path('M-.9 1.300l.4 .9 .4 -.7z', '#ffffff'); return s; };
  var clips = 0;
  // the dirt on a square of glass. holes: [[x, y, w, h], ...] in parts of the side (0 to 1)
  var dirt = function (x, y, s, holes, joke) {
    var id = 'sq' + (clips += 1), g = P.grad(['#a58a5c', '#7d6540', '#6b5a3c']), d = 'M0 0H1V1H0Z', t, r = function (v) { return Math.round(v * 10000) / 10000; };
    holes.forEach(function (h) { d += 'M' + r(h[0]) + ' ' + r(h[1]) + 'v' + r(h[3]) + 'h' + r(h[2]) + 'v-' + r(h[3]) + 'Z'; });
    t = g.def + '<clipPath id="' + id + '"><path clip-rule="evenodd" d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + '<rect width="1" height="1" fill="' + g.url + '"/>' + [[0.2, 0.2, 0.26], [0.72, 0.16, 0.2], [0.55, 0.62, 0.3], [0.1, 0.8, 0.22], [0.9, 0.85, 0.24]].map(function (c, i) { return '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + c[2] + '" ry="' + c[2] * 0.6 + '" fill="' + (i % 2 ? '#5d4b2f' : '#bda26d') + '" opacity=".35"/>'; }).join('') + [0.13, 0.37, 0.66, 0.84].map(function (a, i) { return '<path d="M' + a + ' ' + (0.05 + i * 0.1) + 'q.01 .2 -.004 .32" fill="none" stroke="#57462b" stroke-width=".012" stroke-linecap="round" opacity=".5"/>'; }).join('')
      + (joke ? '<g fill="none" stroke="#c9b27f" stroke-width=".022" stroke-linecap="round" opacity=".8"><circle cx=".62" cy=".36" r=".15"/><path d="M.57 .32v.03M.67 .32v.03M.55 .41q.07 .07 .14 0"/></g>' : '') + '</g>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + t + '</g>';
  };
  // the tidy way to clean v thousandths: strips, then squares, then slivers
  var tidy = function (v) { v = Math.max(0, Math.min(1000, v)); var a = Math.floor(v / 100 + 1e-9), b = Math.floor((v - a * 100) / 10 + 1e-9), c = v - a * 100 - b * 10, o = []; if (a) o.push([0, 0, a / 10, 1]); if (b) o.push([a / 10, 0, 0.1, b / 10]); if (c > 1e-6) o.push([a / 10, b / 10, 0.1, c / 100]); return o; };
  var shine = function (x, y, s) { return D.path('M' + (x + s * 0.08) + ' ' + (y + s * 0.34) + 'L' + (x + s * 0.34) + ' ' + (y + s * 0.08), 'none', 'stroke="#ffffff" stroke-width="' + s * 0.03 + '" opacity=".55"') + D.path('M' + (x + s * 0.08) + ' ' + (y + s * 0.46) + 'L' + (x + s * 0.2) + ' ' + (y + s * 0.34), 'none', 'stroke="#ffffff" stroke-width="' + s * 0.018 + '" opacity=".5"'); };
  var frame = function (x, y, s, c) { return D.rect(x - 1.700, y - 1.700, s + 3.400, s + 3.400, 'none', 1.600, 'stroke="' + (c || '#fff8ec') + '" stroke-width="3"') + D.rect(x - 0.2, y - 0.2, s + 0.4, s + 0.4, 'none', 0.4, 'stroke="#8d6b5a" stroke-width=".4"') + D.rect(x - 4, y + s + 2.600, s + 8, 2.800, c || '#fff8ec', 1, 'stroke="#d9a58d" stroke-width=".4"'); };
  var bubble = function (x, y, w, t, left) { return D.path('M' + (x + (left ? -1 : 1) * w * 0.25) + ' ' + (y + 3.500) + 'l' + (left ? -5 : 5) + ' 4.500 ' + (left ? 8 : -8) + ' -4.500z', '#ffffff') + D.rect(x - w / 2, y - 4.600, w, 9, '#ffffff', 4, 'stroke="#e3d8f0" stroke-width=".4"') + K.txt(x, y + 1.600, t, 4.400, INK); };

  K.look('squeakygecko', { world: 'none|none|0||pluck|2', host: '🦎', fx: 'splash', face: function (mood) { var id = 'sqf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#ffe3b0"/><g clip-path="url(#' + id + ')">' + gecko(50, 108, 5, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm', {}) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, s = '', i, j, g;
    if (PLACE === 'inside') {
      g = P.grad(['#3d3a72', '#54508f', '#6d63a6']); var f = P.grad(['#b9794a', '#8a5230']); s += g.def + f.def + D.rect(0, 0, 100, T, g.url);
      for (i = 0; i < 11; i++) for (j = 0; j < 9; j++) s += D.circ(i * 10 + (j % 2) * 5, 5 + j * 12, 0.8, '#ffffff', 'opacity=".07"') + D.path('M' + (i * 10 + (j % 2) * 5) + ' ' + (7 + j * 12) + 'q1.600 1.600 0 3.200q-1.600 -1.600 0 -3.200z', '#ffffff', 'opacity=".06"');
      s += D.rect(0, t + 82, 100, T - t - 82, f.url) + D.rect(0, t + 80, 100, 2.600, '#f0e2ff', 0, 'opacity=".85"'); for (i = 0; i < 5; i++) s += D.line(0, t + 89 + i * 9, 100, t + 89 + i * 9, '#74421f', 0.4, 'opacity=".6"'); for (i = 0; i < 9; i++) s += D.line((i * 37) % 100, t + 89 + (i % 4) * 9, (i * 37) % 100, t + 98 + (i % 4) * 9, '#74421f', 0.4, 'opacity=".6"');
      return s;
    }
    g = P.grad(['#7fd6ea', '#c9f0ee', '#fff0d6']); var w = P.grad(['#ff9e88', '#f7826f', '#e96a60']); s += g.def + w.def + D.rect(0, 0, 100, T, g.url) + P.sun(88, t - 12, 5) + P.cloud(20, t - 10, 0.9) + P.cloud(58, t - 17, 0.7);
    s += D.rect(0, t + 24, 100, T, w.url) + D.rect(0, t + 21.500, 100, 3.400, '#fff3e2') + D.rect(0, t + 24.600, 100, 0.8, '#c9574e', 0, 'opacity=".5"'); for (i = 0; i < 17; i++) s += D.rect(i * 6.200 + 0.6, t + 19.200, 3.800, 2.600, '#fff3e2', 0.6);
    for (j = 0; j < 14; j++) for (i = 0; i < 9; i++) if ((i * 7 + j * 5) % 4 === 0) s += D.rect(i * 12 + (j % 2) * 6, t + 29 + j * 7, 10, 3, j % 2 ? '#ffb3a0' : '#db5f56', 0.6, 'opacity=".28"');
    return s;
  } });

  // ---- outside: one big window, the order and the gecko
  var GX = 6, GY = 30.500, GS = 52;
  var slip = function (t, o) {   // the order: a number, or the words
    var s = D.rect(64, 27.500, 33, o.words ? 27 : 20, '#fffdf4', 2, 'stroke="#d9b98a" stroke-width=".5"') + D.rect(75, 25.800, 11, 3.400, '#8fa3c7', 1), ch, x, i, k; s += K.txt(80.500, 33.400, o.head || 'just', 3.500, '#7a6a58');
    if (o.words) { t.forEach(function (l, j) { s += K.txt(80.500, 39.400 + j * 5.300, l, l.length > 15 ? 3.500 : l.length > 12 ? 4 : 4.600, INK); }); return s; }
    ch = t.split(''); x = 80.500 - (ch.length - 1) * 5.200 / 2; for (i = 0; i < ch.length; i++) { k = i - 1; s += K.txt(x + i * 5.200 + (i > 1 ? 0 : i ? -0.2 : 0), 42.400, ch[i], 9, INK); if (o.show && i !== 1) s += D.rect(x + i * 5.200 - 2.300, 43.600, 4.600, 1.300, HUE[TOOLS[i ? k : 0]], 0.6); }
    return s;
  };
  // the tool board: four tiles. `count` shows how often each was used
  var board = function (X, onTap, extra) {
    var face = function (t, on) { return '<svg viewBox="-11.500 -9.500 23 19" style="width:100%;height:100%;overflow:visible">' + D.rect(-11.500, -8.300, 23, 18, P.dark(HUE[t], 0.3), 3) + D.rect(-11.500, -9.500, 23, 17.800, '#fffdf4', 3, on ? 'stroke="#ff7a3d" stroke-width="1.300"' : 'stroke="' + HUE[t] + '" stroke-width=".8"') + D.path('M-11 4.200h22v1.300q0 2.300 -2.300 2.300h-17.400q-2.300 0 -2.300 -2.300z', HUE[t]) + D.rect(-11, 2.500, 22, 2.500, HUE[t]) + tool(t, 0, -3.300, 1) + K.txt(0, 6.500, NAME[t], 3.450, INK) + '</svg>'; }, out = {};
    TOOLS.forEach(function (t, i) { var sp = X.g(X.stage.sprite(Object.assign({ id: t, html: face(t, false), w: 23, h: 19, x: 13 + i * 24.700, y: 100, z: 14, label: 'The ' + (t === 'brush' ? 'toothbrush' : t) + ', one ' + NAME[t], tap: X.act(function () { onTap(t); }) }, extra ? extra(t) : {}))), was = null; out[t] = function (on) { if (on !== was) { was = on; sp.set({ html: face(t, on), w: 23, h: 19 }); } }; });
    return function (now) { TOOLS.forEach(function (t) { out[t](t === now); }); };
  };
  // everything the three outside jobs share: the picture, the washing by itself, the shocked customer, the flood
  var outside = function (X, V) {
    var r = X.r, st = X.stage, A = { v: 0, holes: null, open: 0, up: 0, mood: 'calm', flood: 0, note: '', turn: 0, hold: '', wholes: 0, extra: function () { return ''; }, slip: function () { return ''; }, dy: 0 }, stop = null;
    A.paint = function () {
      var s = '', who = r.who, i, v = A.v, full = Math.floor(v / 1000), part = A.holes ? A.holes : tidy(v - full * 1000); if (!A.holes && full && v % 1000 === 0) { full -= 1; part = [[0, 0, 1, 1]]; }
      var n = A.holes ? A.wholes : full; s += room(who, GX, GY, GS, { calm: !A.open }); if (A.open < 1) s += '<g opacity="' + (1 - A.open) + '">' + dirt(GX, GY, GS, part, true) + '</g>'; s += shine(GX, GY, GS);
      if (A.up) s += '<clipPath id="sqw"><rect x="' + GX + '" y="' + GY + '" width="' + GS + '" height="' + GS + '"/></clipPath><g clip-path="url(#sqw)">' + D.pic(WHO[who][0], GX + 17, GY + GS + 14 - A.up * 28, 28) + '</g>' + (A.up > 0.9 ? bubble(GX + 32, GY + GS - 33, 34, A.note, true) : '');
      s += frame(GX, GY, GS) + A.slip();
      // whole windows that are done
      if (n) { var w = 7, per = 4; for (i = 0; i < Math.min(n, 8); i++) { var a = 69 + (i % per) * 7.800, b = 83.500 - Math.floor(i / per) * 9; s += D.rect(a - w / 2, b - w / 2, w, w, '#d7f4fb', 0.6, 'stroke="#fff8ec" stroke-width="1.100"') + D.line(a - 2, b, a, b - 2, '#ffffff', 0.6); } if (n > 8) s += K.txt(80, 73, n + ' windows!', 4, '#ffffff'); }
      s += gecko(77.500 + (A.gx || 0), (A.gy || 66), 0.800, A.mood, { hat: X.pick(), hold: A.hold, turn: A.turn, look: -0.6 }) + A.extra(); if (A.flood) s += '<g opacity=".9">' + P.water(0, 124 - A.flood * 58, 100, A.flood * 58 + 2, '#4fb9dd') + '</g>' + D.pic('🦆', 30, 121 - A.flood * 58, 10) + D.pic('🐠', 70, 131 - A.flood * 58, 8);
      V.set(s);
    };
    // wash v thousandths, then go on
    A.wash = function (v, then) { if (stop) stop(); var o = null; A.holes = null; stop = tween(X, Math.min(2000, 700 + v * 0.6), function (k) { A.v = k >= 1 ? v : Math.floor(v * k); var q = Math.floor(k * 9); if (q !== o) { o = q; sound('tick'); if (k < 1) fx.boom(st, 'bubble', GX + Math.min(1, (A.v % 1000) / 1000 + 0.04) * GS, GY + 8 + (q * 17) % 40, { n: 3 }); } A.paint(); }, then); };
    A.shock = function (much) {
      A.note = much ? 'EEK! Too much!' : 'Still so dark!'; A.mood = 'wow'; if (stop) stop(); stop = tween(X, 420, function (k) { A.up = k; A.paint(); }, function () { if (much) { fx.shake(st, 1); fx.fly(st, '🧼', [GX + 20, GY + 30], [80, 62], { size: 9, ms: 420, high: 14, spin: 1, then: function () { if (X.won()) return; fx.boom(st, 'splash', 80, 60, { n: 22 }); stop = tween(X, 500, function (k) { A.turn = 180 * k; A.paint(); }); } }); } else sound('toot'); });
    };
    A.wave = function () { if (stop) stop(); stop = tween(X, 900, function (k) { A.flood = Math.sin(k * 1.570); A.paint(); }); fx.boom(st, 'splash', 30, 90, { n: 50, size: 1.500 }); fx.boom(st, 'splash', 75, 90, { n: 50, size: 1.500 }); };
    A.rest = function () { if (stop) stop(); stop = null; A.up = A.flood = A.turn = 0; A.mood = 'calm'; };
    A.happy = function () { A.mood = 'yay'; A.up = 0; A.turn = 0; tween(X, 600, function (k) { A.open = k; A.paint(); }, function () { fx.boom(st, 'bubble', GX + 26, GY + 40, { n: 20 }); fx.boom(st, 'spark', GX + 26, GY + 26, { n: 26 }); fx.punch(st, 32, 56, 1.040); X.say(WHO[r.who][4]); }); };
    return A;
  };
  var NUM = function (o, no) { var v = mil(o.num); if (!(v > 0)) no('needs `num`, text like "0.047" or "2.063"'); if (o.who && !WHO[o.who]) no('knows these who: ' + Object.keys(WHO).join(', ')); return v; };
  var digits = function (v) { return [Math.floor(v / 1000), Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10]; };
  var PLACES = ['whole windows', 'tenths', 'hundredths', 'thousandths'];

  var KIND = {
    // ------------------------------------------------------------------ wipe just this much
    wash: {
      read: function (o, no) { var v = NUM(o, no), t = mil(o.trap); if (!(t > 0) || t === v) no('needs a `trap`: what the slip cleans, like "0.4" for "0.04"'); return { v: v, trap: t }; },
      data: function () { return { tool: '', o: 0, t: 0, h: 0, k: 0, cols: [], cells: [], bits: [], hist: [] }; }, height: 113, action: 'Ta-da!',
      say: function () { return 'Pick up a tool. Then rub the dirty window with your finger.'; },
      ask: function (r) { return WHO[r.who][4] + ' Clean only ' + r.num + ' of the window!'; },
      win: function (r) { var p = parts(r.v); return p.length > 1 ? r.num + ' = ' + p.join(' + ') + '.' : r.num + ' is ' + many(digits(r.v).filter(Boolean)[0], PLACES[digits(r.v).findIndex(Boolean)].slice(0, -1)) + '.'; },
      why: function () { return 'The first place after the point is tenths. There are no oneths!'; },
      tell: function (r, d) { var v = KIND.wash.sum(d); return v === r.trap ? null : v > r.v ? 'Too much! They want only ' + r.num + '.' : 'Not enough yet. They want ' + r.num + '.'; },
      sum: function (d) { return d.o * 1000 + d.t * 100 + d.h * 10 + d.k; },
      how: function (r) { return ['Pick a tool. Each one cleans its own size.', { at: 1, say: 'Now rub the glass. Clean only ' + r.num + ' of it.' }]; },
      lesson: function (r) { var g = digits(r.v), out = [], at = 0; if (g[0]) { out.push({ at: 0, say: 'In front of the point: ' + many(g[0], 'whole window') + '.' }); at += 1 + g[0]; } out.push({ at: at, say: 'First place after the point: tenths. Here ' + g[1] + '.' }); if (g[1]) at += 1 + g[1]; if (g[2] || g[3]) { out.push({ at: at + 1, say: 'Second place: hundredths. Here ' + g[2] + '.' }); if (g[2]) at += 1 + g[2]; } if (g[3]) out.push({ at: at + 1, say: 'Third place: thousandths. Here ' + g[3] + '.' }); if (!out[0].at) out[0] = out[0].say; return out; },
      steps: function (r, slip) { var g = digits(slip ? r.trap : r.v), out = []; TOOLS.forEach(function (t, i) { if (g[i]) out.push({ tap: t }, { tap: 'wipe', times: g[i] }); }); return out; },
      check: function (r, d) { return KIND.wash.sum(d) === r.v; }, trap: function (r, d) { return KIND.wash.sum(d) === r.trap; }, ready: function (r, d) { return KIND.wash.sum(d) > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, A = outside(X, V), KEYS = { bucket: 'o', squeegee: 't', sponge: 'h', brush: 'k' }, at = null, last = null, out = false, smear = [], el = null, down = null, rub = null, pics = {};
        var pickUp = function (t) { if (out) back(); smear = []; d.tool = t; sound('pop'); A.hold = t; if (X.teach >= 2) X.say(t === 'bucket' ? 'Splash! One whole window at a time.' : 'One rub cleans one ' + NAME[t] + '.'); }, show = board(X, pickUp);
        var used = function (c) { var a = [], i; if (d.cols.indexOf(c) >= 0) return null; for (i = 0; i < 10; i++) a.push(false); d.cells.concat(d.bits).forEach(function (q) { if (q[0] === c) a[q[1]] = true; }); return a; };
        var near = function (list, x) { return list.sort(function (a, b) { return Math.abs(a - x) - Math.abs(b - x); })[0]; };
        // a dirty square: in the strip that was begun, or in the clean new strip under the finger
        var square = function (p) { var on = [], no = [], c, u, i, rows = []; for (c = 0; c < 10; c++) { u = used(c); if (!u) continue; if (u.indexOf(true) < 0) no.push(c); else if (u.indexOf(false) >= 0) on.push(c); } c = on.length ? near(on, p[0]) : no.length ? near(no, p[0]) : -1; if (c < 0) return null; u = used(c); for (i = 0; i < 10; i++) if (!u[i]) rows.push(i); return [c, near(rows, p[1])]; };
        var wipe = function () {
          var t = d.tool, p = at || [t === 'squeegee' ? 0 : 9, 0], full = function () { sound('no'); X.say('No room left for that on this window!'); }, box, q, c, list; if (!t) { sound('no'); X.say('A finger only smears. Pick up a tool!'); if (smear.length > 11) smear.shift(); smear.push(at ? [GX + (p[0] + 0.5) * GS / 10, GY + (p[1] + 0.5) * GS / 10] : [GX + GS / 2 + smear.length, GY + GS / 2]); return; } if (out) back();
          if (t === 'bucket') { if (d.o >= 9) { sound('no'); return; } d.o += 1; d.hist.push(['o']); box = [0, 0, 1, 1]; fx.boom(st, 'splash', GX + GS / 2, GY + GS / 2, { n: 60, size: 1.600 }); fx.shake(st, 0.6); fx.fly(st, '✨', [GX + 26, GY + 26], [69 + ((d.o - 1) % 4) * 7.800, 83], { size: 10, ms: 500, high: 8 }); }
          else if (t === 'squeegee') { list = []; for (c = 0; c < 10; c++) { q = used(c); if (q && q.indexOf(true) < 0) list.push(c); } if (!list.length) return full(); c = near(list, p[0]); d.cols.push(c); d.t += 1; d.hist.push(['t']); box = [c / 10, 0, 0.1, 1]; if (!down) fx.fly(st, '', [GX + (c + 0.5) * GS / 10, GY], [GX + (c + 0.5) * GS / 10, GY + GS], { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + tool('squeegee', 0, 0, 1) + '</svg>', size: 11, ms: 320, high: 0 }); }
          else if (t === 'sponge') { q = square(p); if (!q) return full(); d.cells.push(q); d.h += 1; d.hist.push(['h']); box = [q[0] / 10, q[1] / 10, 0.1, 0.1]; }
          else { q = d.bits[d.bits.length - 1]; if (!q || q[2] >= 10) { q = square(p); if (!q) return full(); q = [q[0], q[1], 0]; d.bits.push(q); } q[2] += 1; d.k += 1; d.hist.push(['k']); box = [q[0] / 10, q[1] / 10 + (q[2] - 1) / 100, 0.1, 0.01]; }
          d.moved = true; last = box; sound(t === 'bucket' ? 'chop' : t === 'squeegee' ? 'ding' : t === 'sponge' ? 'pop' : 'tick'); var bx = GX + (box[0] + box[2] / 2) * GS, by = GY + (box[1] + box[3] / 2) * GS; if (t !== 'bucket') fx.boom(st, 'bubble', bx, by, { n: t === 'squeegee' ? 12 : 4 }); if (X.teach >= 1 || X.help) fx.note(st, Math.min(56, bx + 5), Math.max(33, by - 3), d[KEYS[t]], '#ffffff');
        };
        var undo = function () { var q = d.hist.pop(); if (!q) { sound('no'); X.say('Coo! Nothing to mess up yet.'); return; } if (out) back(); q = q[0]; d[q] -= 1; if (q === 't') d.cols.pop(); if (q === 'h') d.cells.pop(); if (q === 'k') { var b = d.bits[d.bits.length - 1]; b[2] -= 1; if (!b[2]) d.bits.pop(); } last = null; d.moved = d.hist.length > 0; sound('toot'); fx.fly(st, '🟤', [92, 87], [GX + 26, GY + 26], { size: 6, ms: 420, high: 14, then: function () { fx.boom(st, 'dust', GX + 26, GY + 26, { n: 10, colors: ['#7d6540', '#a58a5c'] }); } }); };
        K.hot(X, 'wipe', GX + GS / 2, GY + GS / 2, GS, GS, 'The dirty window', wipe); K.hot(X, 'undo', 92, 81, 14, 14, 'The pigeon. It puts the last bit of dirt back', undo, 12);
        // the finger holds the tool: every rub on the glass is one wipe of the size of that tool
        var unit = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, cell = function (p) { return [Math.max(0, Math.min(9, Math.floor((p[0] - GX) / GS * 10))), Math.max(0, Math.min(9, Math.floor((p[1] - GY) / GS * 10)))]; }, press = function (p) { at = cell(p); st.sprites.wipe.el.click(); at = null; };
        el = document.createElement('div'); el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:calc(' + GX + '*1cqw);top:calc(' + GY + '*1cqw);width:calc(' + GS + '*1cqw);height:calc(' + GS + '*1cqw);z-index:11;touch-action:none;pointer-events:none'; st.el.appendChild(el);
        rub = document.createElement('div'); rub.style.cssText = 'position:absolute;width:14cqw;height:14cqw;margin:-9cqw 0 0 -7cqw;z-index:30;pointer-events:none;display:none'; st.el.appendChild(rub);
        var hold = function (p) { if (!d.tool) return; if (pics.t !== d.tool) { pics.t = d.tool; rub.innerHTML = '<svg viewBox="-7 -7 14 14" style="width:100%;height:100%;overflow:visible">' + tool(d.tool, 0, 0, 1.200) + '</svg>'; } rub.style.display = 'block'; rub.style.left = 'calc(' + p[0] + '*1cqw)'; rub.style.top = 'calc(' + p[1] + '*1cqw)'; };
        el.addEventListener('pointerdown', function (e) { if (st.locked || !X.started() || X.won()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } var p = unit(e); down = { p: p, way: 0, n: 0 }; hold(p); if (d.tool === 'sponge' || d.tool === 'brush' || !d.tool) { down.n = 1; press(p); } });
        el.addEventListener('pointermove', function (e) { if (!down || st.locked || X.won()) return; var p = unit(e); down.way += Math.hypot(p[0] - down.p[0], p[1] - down.p[1]); down.p = p; hold(p); var need = d.tool === 'sponge' ? 5.200 : d.tool === 'brush' ? 3.200 : 1e9; if (!down.n && down.way > 9) { down.n = 1; down.way = 0; down.q = p; press(p); } else if (d.tool === 'squeegee' && down.q && Math.abs(p[0] - down.q[0]) > 5 && Math.abs(p[0] - down.q[0]) > Math.abs(p[1] - down.q[1])) { down.q = p; press(p); } while (down.n && down.way >= need) { down.way -= need; press(p); } });
        ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { if (down && !down.n && n === 'pointerup' && !X.won()) press(down.p); down = null; rub.style.display = 'none'; }); });
        var back = function () { out = false; A.rest(); };
        A.slip = function () { return slip(r.num, { show: X.help || X.demo || X.won(), head: 'clean just' }); };
        A.extra = function () { var s = smear.map(function (q, i) { return D.oval(q[0], q[1], 3.200, 2, '#8a7048', 'opacity=".75" transform="rotate(' + i * 40 + ' ' + q[0] + ' ' + q[1] + ')"') + D.oval(q[0] - 0.5, q[1] - 0.4, 1.500, 0.7, '#c9b27f', 'opacity=".8"'); }).join(''); if (last && !out && !X.won()) s += D.rect(GX + last[0] * GS, GY + last[1] * GS, last[2] * GS, Math.max(0.5, last[3] * GS), 'none', 0.3, 'stroke="#ffffff" stroke-width=".7" class="k-pop"'); return s + D.pic('🕊', 92.500, 77.500, 9.500) + D.rect(87, 82.600, 11, 5, '#fffdf4', 2, 'stroke="#d9b98a" stroke-width=".4"') + K.txt(92.500, 86.200, 'oops', 3.300, INK); };
        // how often each tool was used, on the tiles
        var tags = TOOLS.map(function (t, i) { var sp = X.g(st.sprite({ html: '', w: 9, h: 7, x: 13 + i * 24.700 + 8, y: 91.500, z: 16, label: 'times used' })); sp.el.style.pointerEvents = 'none'; return sp; }), seen = [];
        return { draw: function () {
            el.style.pointerEvents = X.started() && !X.won() ? 'auto' : 'none'; A.holes = X.won() && A.done ? null : [].concat(d.cols.map(function (c) { return [c / 10, 0, 0.1, 1]; }), d.cells.map(function (q) { return [q[0] / 10, q[1] / 10, 0.1, 0.1]; }), d.bits.map(function (q) { return [q[0] / 10, q[1] / 10, 0.1, q[2] / 100]; })); A.wholes = d.o; A.hold = d.tool; show(d.tool); A.paint();
            TOOLS.forEach(function (t, i) { var n = d[KEYS[t]]; if (seen[i] !== n) { seen[i] = n; tags[i].set({ html: n ? '<div style="width:100%;height:100%;display:grid;place-items:center;border-radius:3.5cqw;background:#ff7a3d;color:#fff;font:700 4.4cqw/1 Fredoka,sans-serif">' + n + '</div>' : '', w: 9, h: 7 }); } });
          },
          point: function () { if (!X.help && !X.demo) return X.teach >= 2 && d.tool && !d.moved ? [GX + 30, GY + 30] : null; var g = digits(r.v), have = [d.o, d.t, d.h, d.k], i; for (i = 0; i < 4; i++) if (have[i] > g[i]) return [95, 85]; for (i = 0; i < 4; i++) if (have[i] < g[i]) return d.tool === TOOLS[i] ? [GX + 30, GY + 30] : [16 + i * 24.700, 106]; return null; },
          miss: function () { var v = KIND.wash.sum(d); out = true; A.shock(v > r.v); X.say(v > r.v ? 'Way too clean! Now everybody can look in.' : 'Too little! It is still dark in there.'); X.later(5200, function () { back(); X.say(X.askFor()); }); },
          win: function () { A.happy(); } };
      }
    },
    // ------------------------------------------------------------------ the customer says it in words: slide the digits to their places
    sign: {
      read: function (o, no) { var v = NUM(o, no), m = /^(\d)\.(\d+)$/.exec(String(o.num)); if (!m || !+m[2]) no('needs `num` under 10'); var w = +m[1]; m = [m[0], m[2]]; var n = +m[1], len = String(n).length, e = m[1].length, ans = 2 + e - len; if (n > 999 || ans + len > 6 || ans < 1) no('`num` has 1 to 3 digits after its zeros'); if (o.trap !== w + '.0' + m[1]) no('needs `trap`: "' + w + '.0' + m[1] + '", one place too far'); return { w: w, from: w ? 6 - len : 0, v: v, n: n, len: len, ans: ans, trap: ans + 1, size: PLACES[e], text: (w ? words(w) + ' and ' : '') + words(n) + ' ' + (n === 1 ? PLACES[e].slice(0, -1) : PLACES[e]) }; },
      data: function (r) { return { p: r.from }; }, height: 124, action: 'Wash it!',
      say: function () { return 'Slide the digits along the hooks until they say it right.'; },
      ask: function (r) { return WHO[r.who][4] + ' "' + r.text.charAt(0).toUpperCase() + r.text.slice(1) + ', please!"'; },
      win: function (r) { return r.text.charAt(0).toUpperCase() + r.text.slice(1) + ' is ' + r.num + '.'; },
      why: function () { return 'Right after the point come tenths. There are no oneths!'; }, tell: function (r, d) { return d.p === r.trap ? null : d.p < r.ans ? 'That is far too much! Slide on to the right.' : 'That is too little. Slide back to the left.'; },
      how: function (r) { return ['Slide the ' + r.n + ' along the hooks.', { at: Math.abs(r.ans - r.from), say: 'The last digit hangs on the ' + r.size + ' hook.' }]; },
      lesson: function (r) { return ['Find the point. The first hook after it is tenths.', { at: 1, say: 'Then hundredths, then thousandths.' }, { at: Math.abs(r.ans - r.from), say: 'The last digit, ' + r.n % 10 + ', goes on ' + r.size + '.' }]; },
      steps: function (r, slip) { var n = (slip ? r.trap : r.ans) - r.from; return n ? [{ tap: n > 0 ? 'right' : 'left', times: Math.abs(n) }] : [{ tap: 'left' }, { tap: 'right' }]; },
      check: function (r, d) { return d.p === r.ans; }, trap: function (r, d) { return d.p === r.trap; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, A = outside(X, V), HX = [7.200, 19.800, 35, 52.300, 71.700, 91.700], out = false, base = 0, shift = 0, WORD = ['tens', 'ones', 'tenths', 'hundredths', 'thousandths'], max = 6 - r.len, dg = String(r.n).split('');
        var back = function () { out = false; A.rest(); A.v = 0; }, move = function (k) { return function () { if (d.p + k < (r.w ? 2 : 0) || d.p + k > max) { sound('no'); return; } if (out) back(); d.p += k; d.moved = true; sound('tick'); fx.boom(st, 'dust', HX[d.p], 92, { n: 3 }); }; };
        X.key('left', '◀', 30, 26, false, 'Slide the digits one place left', move(-1), 5.500, 117.500, 11); X.key('right', '▶', 70, 26, true, 'Slide the digits one place right', move(1), 5.500, 117.500, 11);
        K.touch(st, { x: 1, y: 88, w: 98, h: 22, z: 12, on: function () { return X.started() && !X.won(); }, relative: true, start: function (p) { base = d.p; shift = p[0]; }, value: function () { return d.p; }, want: function (px) { return Math.max(r.w ? 2 : 0, Math.min(max, base + Math.round((px - shift) / 16.500))); }, inc: 'right', dec: 'left' });
        A.slip = function () { var w = r.text.split(' '), l = [''], i; w.forEach(function (q) { if ((l[l.length - 1] + ' ' + q).length > 14 && l[l.length - 1]) l.push(q); else l[l.length - 1] = (l[l.length - 1] + ' ' + q).trim(); }); return slip(l, { words: true, head: 'clean only' }); }; A.gy = 72;
        A.extra = function () {
          var s = '', i, end = d.p + r.len - 1, help = X.teach >= 1 || X.help || X.won(), w = P.grad(['#fffdf4', '#ffeccc']); s += w.def + D.rect(0.5, 88.500, 99, 22.500, '#33415f', 3) + D.rect(1.200, 89.200, 97.600, 1, '#5f719c', 0.5);
          for (i = 0; i < 6; i++) { var on = i >= d.p && i <= end, zero = !on && ((i >= 1 && i < d.p) || (i > end && i <= 1)); s += D.path('M' + HX[i] + ' 90v2', 'none', 'stroke="#c9d3ea" stroke-width=".9"') + D.rect(HX[i] - 5.800, 91.500, 11.600, 12, on ? w.url : 'rgba(255,255,255,.1)', 2, on ? 'stroke="#ff9f43" stroke-width="1"' : 'stroke="#7f8fb8" stroke-width=".5" stroke-dasharray="1.400 1.200"') + (on ? K.txt(HX[i], 101, dg[i - d.p], 9.500, INK) : zero ? r.w && i === 1 ? K.txt(HX[i], 101, r.w, 9.500, '#ffffff') : K.txt(HX[i], 100.500, 0, 8, '#aebbdc') : ''); if (i === 1 || (help && i > 1 && i < 5)) s += D.rect(HX[i] - [0, 5.800, 6.200, 8.900, 9.700][i], 104.900, [0, 11.600, 12.400, 17.800, 19.400][i], 4.600, HUE[TOOLS[i - 1]], 1.600) + K.txt(HX[i], 108.200, WORD[i], 2.750, INK); }
          return s + D.circ(27.400, 102, 1.700, '#ffffff');
        };
        var val = function () { return r.w * 1000 + r.n * Math.pow(10, 4 - (d.p + r.len - 1)); };
        return { draw: function () { A.paint(); },
          point: function () { if (!X.help && !X.demo) return X.teach >= 1 && !d.moved ? [r.from ? 34 : 74, 121] : null; return d.p === r.ans ? null : d.p < r.ans ? [74, 121] : [34, 121]; },
          miss: function () { var v = val(), big = !r.w && v >= 1000; out = true; X.say('You wrote it so. Look what Gecko does!'); A.wash(v, function () { if (X.won()) return; if (big) { X.say(Math.floor(v / 1000) + (v < 2000 ? ' whole window! ' : ' whole windows! ') + 'What a flood!'); A.wave(); } else { X.say(v > r.v ? 'Way too clean! Now everybody can look in.' : 'Only that tiny bit? It is still dark!'); A.shock(v > r.v); } }); X.later(6800, function () { back(); X.say(X.askFor()); }); },
          win: function () { A.wash(r.v, function () { A.happy(); }); } };
      }
    },
    // ------------------------------------------------------------------ 0.35 is 35 of what? Give Gecko one tool
    tool: {
      read: function (o, no) { var v = NUM(o, no), m = /^0\.(\d+)$/.exec(String(o.num)); if (!m || m[1].length < 2) no('needs `num` under 1 with 2 or 3 digits after the point'); var i = m[1].length; if (o.trap !== TOOLS[i - 1]) no('needs `trap`: "' + TOOLS[i - 1] + '", the tool one place too big'); return { v: v, n: +m[1], ans: TOOLS[i], trap: o.trap, size: PLACES[i], big: PLACES[i - 1] }; },
      data: function () { return { tool: '' }; }, height: 113, action: 'Go, Gecko!',
      say: function () { return 'Give Gecko one tool. Then he wipes all by himself.'; },
      ask: function (r) { return 'Clean ' + r.num + ' of the window. Gecko wipes ' + r.n + ' times. With what?'; },
      win: function (r) { return r.num + ' is ' + r.n + ' ' + r.size + '.'; },
      why: function (r) { return 'Tenths come first after the point. So ' + r.num + ' is ' + r.n + ' ' + r.size + '.'; }, tell: function (r, d) { return d.tool === r.trap ? null : SIZE[d.tool] > SIZE[r.ans] ? 'Much too big a tool for ' + r.n + ' wipes!' : 'Much too small a tool for ' + r.n + ' wipes!'; },
      how: function (r) { return ['Drag one tool to Gecko.', { at: 1, say: 'He wipes ' + r.n + ' times. It must clean ' + r.num + '.' }]; },
      lesson: function (r) { return ['Read the places: tenths, hundredths' + (r.ans === 'brush' ? ', thousandths' : '') + '.', 'The last digit of ' + r.num + ' stands on ' + r.size + '.', { at: 1, say: 'So it is ' + r.n + ' ' + r.size + '.' }]; },
      steps: function (r, slip) { return [{ drag: slip ? r.trap : r.ans, to: 'hand' }]; },
      check: function (r, d) { return d.tool === r.ans; }, trap: function (r, d) { return d.tool === r.trap; }, ready: function (r, d) { return !!d.tool; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, A = outside(X, V), out = false, back = function () { out = false; A.rest(); A.v = 0; }, give = function (t) { if (out) back(); d.tool = t; d.moved = true; A.hold = t; sound('ding'); fx.boom(st, 'bubble', 86, 60, { n: 10 }); };
        st.zone({ id: 'hand', x: 62, y: 49, w: 37, h: 41, look: 'ghost', layout: 'free', label: 'Gecko', showLabel: false, accepts: 'tool', onDrop: function (sp) { sp.home(); if (X.won() || !X.started()) return; X.act(function () { give(sp.id); })(); } }).el.style.opacity = 0;
        var show = board(X, function (t) { if (st.picked) st._pick(null); give(t); }, function () { return { drag: true, kind: 'tool' }; });
        A.slip = function () { return slip(r.num, { show: X.help || X.demo || X.won(), head: 'clean just' }); };
        A.extra = function () { return D.rect(63, 82, 35, 8, '#33415f', 3) + K.txt(80.500, 87.600, r.n + ' ×  ' + (d.tool ? '' : '?'), 5, '#ffffff') + (d.tool ? tool(d.tool, 90, 86, 0.6) : ''); };
        return { draw: function () { show(d.tool); A.paint(); },
          point: function () { return (X.help || X.demo) && d.tool !== r.ans ? [16 + TOOLS.indexOf(r.ans) * 24.700, 106] : null; },
          miss: function () { var v = r.n * SIZE[d.tool], big = v >= 1000; out = true; X.say(r.n + ' ' + (d.tool === 'bucket' ? 'buckets' : d.tool === 'sponge' ? 'dabs' : d.tool === 'brush' ? 'tiny rubs' : 'wide swipes') + '. Here he goes!'); A.wash(v, function () { if (X.won()) return; if (big) { X.say((v % 1000 ? 'That is more than ' : 'That is ') + Math.floor(v / 1000) + (v < 2000 ? ' whole window! ' : ' whole windows! ') + 'A flood!'); A.wave(); } else { X.say(v > r.v ? 'Way too clean! Now everybody can look in.' : 'Only that tiny bit? It is still dark!'); A.shock(v > r.v); } }); X.later(6800, function () { back(); X.say(X.askFor()); }); },
          win: function () { A.wash(r.v, function () { A.happy(); }); } };
      }
    },
    // ------------------------------------------------------------------ the sunroom: who moves in where?
    light: {
      read: function (o, no) {
        var n = o.nums, v = Array.isArray(n) ? n.map(mil) : [], i, hi = v.every(function (q) { return q > 1000 && q < 2000; }); if (v.length < 2 || v.length > 3 || v.some(isNaN) || !(hi || v.every(function (q) { return q > 0 && q < 1000; }))) no('needs `nums`: 2 or 3 decimals as text, all under 1 or all between 1 and 2');
        var len = function (s) { return String(s).split('.')[1].length; }, by = function (cmp) { return n.map(function (q, j) { return j; }).sort(cmp); }, order = by(function (a, b) { return v[a] - v[b]; }), slip = by(function (a, b) { return len(n[b]) - len(n[a]) || v[a] - v[b]; });   // short is bigger
        var low = v.length === 3 && v[order[0]] === v[order[1]], high = v.length === 3 && v[order[1]] === v[order[2]]; if ((low && high) || (v.length === 2 && v[0] === v[1])) no('needs numbers that are not all the same');
        var team = v.length === 2 ? ['bat', 'sun'] : low ? ['cat', 'cat', 'sun'] : high ? ['bat', 'sun', 'sun'] : ['bat', 'cat', 'sun'], ans = [], trap = []; order.forEach(function (rm, j) { ans[rm] = team[j]; }); slip.forEach(function (rm, j) { trap[rm] = team[j]; }); if (ans.join() === trap.join()) no('needs a short number that is not the biggest, or the slip wins'); i = Math.max.apply(null, n.map(len));
        return { nums: n.map(String), v: v, hi: hi, team: team, twin: low || high, ans: ans, trap: trap, order: order, pad: n.map(function (s) { return (s + '000').slice(0, 2 + i); }), rooms: v.length, done: !!o.done };
      },
      data: function (r) { var w = r.trap.slice(); return { at: r.team.map(function (t) { if (!r.done) return -1; var k = w.indexOf(t); w[k] = null; return k; }) }; }, height: 123, action: 'Let the sun in!',
      say: function (r) { return r.done ? 'Drag them to other rooms until everybody has the light they like.' : 'Drag everybody to a room with just the light they like.'; },
      ask: function (r) { return r.twin ? (r.team[1] === 'cat' ? 'The cat twins want the same light. Sunflower wants the most!' : 'The sunflower twins want the same light. Bat wants the least!') : r.rooms === 2 ? 'The numbers say how much gets washed. Where is the most light?' : 'Bat wants the least light, Sunflower the most!'; },
      win: function (r) { return r.order.map(function (k, j) { return (j ? (r.v[r.order[j - 1]] === r.v[k] ? ' = ' : ' < ') : '') + r.nums[k]; }).join('') + '.'; },
      why: function (r) { return 'Short does not mean bigger. Write them equally long: ' + r.pad.join(', ') + '.'; }, tell: function (r, d) { return KIND.light.trap(r, d) ? null : 'Compare tenths first, then hundredths, then thousandths.'; },
      how: function (r) { return ['Each window gets washed as much as its number says.', { at: 1, say: 'More glass washed, more light. Fill every room.' }]; },
      lesson: function (r) { return ['Give all numbers the same length with zeros:', r.pad.join(', ') + '. Zeros at the end add nothing.', { at: 1, say: 'Now compare: tenths, then hundredths' + (r.pad[0].length > 4 ? ', then thousandths.' : '.') }]; },
      steps: function (r, slip) { var w = (slip ? r.trap : r.ans).slice(); return r.team.map(function (t, i) { var k = w.indexOf(t); w[k] = null; return { drag: 't' + i, to: 'room' + k }; }); },
      line: function (r, d) { var a = []; d.at.forEach(function (k, i) { if (k >= 0) a[k] = r.team[i]; }); return a.join(); },
      check: function (r, d) { return KIND.light.line(r, d) === r.ans.join(); }, trap: function (r, d) { return KIND.light.line(r, d) === r.trap.join(); }, ready: function (r, d) { return d.at.every(function (k) { return k >= 0; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, n = r.rooms, s0 = r.hi ? 17.500 : n === 2 ? 30 : 27, CX = n === 2 ? [27, 73] : [18.500, 50, 81.500], WY = 36.500, lit = 0, out = false, stop = null, sp = [], half = n === 2 ? 20 : 14.500, FACE = { bat: '🦇', cat: '🐈', sun: '🌻' }, LIKE = { bat: 'least light', cat: r.twin ? 'same light' : 'middle', sun: r.twin && r.team[1] === 'sun' ? 'same light' : 'most light' }, TY = 112;
        var body = function (t, mood, cap) { return '<svg viewBox="-10 -9 20 19" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 6.400, 6, 1.200, 'rgba(20,10,40,.3)') + (t === 'sun' ? D.rect(-3.600, 2.200, 7.200, 5, '#e8683f', 1) + D.rect(-4.300, 1.400, 8.600, 1.800, '#ff8a5e', 0.6) + (mood === 'oh' ? '<g transform="rotate(38 0 2)">' + D.pic('🥀', 0, -4, 12) + '</g>' : D.pic('🌻', 0, -4, mood === 'yay' ? 15 : 13, mood === 'yay' ? 'class="k-bob"' : '')) : t === 'bat' ? '<g ' + (mood ? 'class="' + (mood === 'oh' ? 'k-shake' : 'k-bob') + '"' : '') + '>' + bat(mood) + '</g>' : D.pic(mood === 'oh' ? '🙀' : '🐈', 0, 0, 14, mood === 'yay' ? 'class="k-bob"' : '')) + (cap ? D.rect(-10.500, 8, 21, 4.600, '#fffdf4', 2) + K.txt(0, 11.400, LIKE[t], 3.200, INK) : '') + '</svg>'; };
        var home = function (i) { return [n === 2 ? [32, 68][i] : [18.500, 50, 81.500][i], TY - 2]; };
        var back = function () { out = false; if (stop) stop(); stop = null; lit = 0; }, shine2 = function (then, ms) { if (stop) stop(); var o = -1; stop = tween(X, ms || 1300, function (k) { lit = k; var q = Math.floor(k * 7); if (q !== o) { o = q; sound('tick'); } paint(); }, then); };
        CX.slice(0, n).forEach(function (x, k) { st.zone({ id: 'room' + k, x: x - half, y: 28, w: half * 2, h: 72, look: 'ghost', layout: 'free', label: 'Room ' + (k + 1) + ', ' + r.nums[k], showLabel: false, accepts: 'guest', onDrop: function (q) { q.home(); if (X.won() || !X.started()) return; X.act(function () { if (out) back(); var i = q.value, j = d.at.indexOf(k); if (j >= 0 && j !== i) d.at[j] = d.at[i]; d.at[i] = k; d.moved = true; sound('pop'); fx.boom(st, 'dust', x, 98, { n: 8 }); if ((X.help || X.demo) && lit < 1) shine2(null, 900); })(); } }).el.style.opacity = 0; });
        r.team.forEach(function (t, i) { var p = home(i); sp[i] = X.g(st.sprite({ id: 't' + i, html: body(t, '', true), w: 20, h: 19, x: p[0], y: p[1], z: 16, drag: true, kind: 'guest', value: i, label: (t === 'sun' ? 'Sunflower' : t === 'bat' ? 'Bat' : 'Cat') + ', ' + LIKE[t] })); });
        var faces = [], paint = function () {
          var s = '', k, x, y, v, pad = lit > 0.98 || X.help || X.won(), sky = P.grad(['#8fdcff', '#e8fbff']), S1; s += sky.def;
          for (k = 0; k < n; k++) {
            x = CX[k]; v = r.v[k] / 1000 * lit; y = WY; var lo = Math.min.apply(null, r.v), strong = 0.2 + 0.8 * (r.v[k] - lo) / (Math.max.apply(null, r.v) - lo), bw = s0 / 2, bot = 98; S1 = r.hi ? s0 * 2 + 1.500 : s0;
            // light falls out of the window onto the floor, as strong as the washed part is big
            if (lit) s += D.poly([[x - bw, y + S1], [x + bw, y + S1], [x + half - 1, bot], [x - half + 1, bot]], '#ffe873', 'opacity="' + (0.04 + strong * 0.6 * lit).toFixed(3) + '"') + D.oval(x, bot, half - 1, 3, '#fff6c4', 'opacity="' + (0.1 + strong * 0.8 * lit).toFixed(3) + '"');
            [0, 1].slice(0, r.hi ? 2 : 1).forEach(function (q) { var yy = y + q * (s0 + 1.500), part = r.hi ? (q ? Math.max(0, v - 1) : Math.min(1, v)) : v; s += D.rect(x - bw, yy, s0, s0, sky.url) + P.sun(x + bw * 0.45, yy + s0 * 0.3, s0 * 0.1) + P.cloud(x - bw * 0.35, yy + s0 * 0.66, s0 / 30) + dirt(x - bw, yy, s0, tidy(Math.round(part * 1000)), false) + D.rect(x - bw - 0.8, yy - 0.8, s0 + 1.600, s0 + 1.600, 'none', 0.8, 'stroke="#fff3e2" stroke-width="1.600"'); });
            s += D.rect(x - bw - 2.500, y + S1 + 1, s0 + 5, 2, '#fff3e2', 0.8);
            // the number of this room, and the zeros that make them equally long
            var a = r.nums[k], z = pad ? r.pad[k].slice(a.length) : '', wd = 24; s += D.rect(x - wd / 2, 26.500, wd, 8, '#fffdf4', 2, 'stroke="#d9b98a" stroke-width=".5"') + '<text x="' + x + '" y="32.900" font-size="6.600" font-weight="700" text-anchor="middle" font-family="Fredoka,sans-serif" fill="' + INK + '">' + a + '<tspan fill="#f0802f">' + z + '</tspan></text>';
          }
          if (lit > 0 && lit < 1) s += gecko(CX[Math.min(n - 1, Math.floor(lit * n))], WY + 12, 0.6, 'yay', { hat: X.pick() }); else s += gecko(n === 2 ? 50 : 34.300, n === 2 ? 54 : 74, 0.620, X.won() ? 'yay' : out ? 'wow' : 'calm', { hat: X.pick() });
          s += D.rect(1, 101, 98, 21.500, 'rgba(38,22,60,.32)', 4); V.set(s);
        };
        return { draw: function () {
            paint(); r.team.forEach(function (t, i) { var k = d.at[i], p = k < 0 ? home(i) : [CX[k], 88], m = '', e; if (k >= 0 && (out || X.won()) ) { e = r.v[r.order[i]]; m = r.v[k] === e ? 'yay' : 'oh'; } e = m + (k < 0); if (faces[i] !== e) { faces[i] = e; sp[i].set({ html: body(t, m, k < 0), w: 20, h: 19 }); } if (sp[i].homeX !== p[0] || sp[i].homeY !== p[1]) { sp[i].homeX = p[0]; sp[i].homeY = p[1]; sp[i].moveTo(p[0], p[1]); } });
          },
                    point: function () { if (!X.help && !(X.teach && !d.moved)) return null; var w = r.ans.slice(), i, k; for (i = 0; i < n; i++) { k = d.at[i]; if (k >= 0 && w[k] === r.team[i]) w[k] = null; else if (k >= 0) return [CX[k] + 3, 92]; } for (i = 0; i < n; i++) if (d.at[i] < 0) return [home(i)[0] + 4, home(i)[1] + 5]; return null; },
          miss: function () { shine2(function () { if (X.won()) return; out = true; var b = r.team.indexOf('bat'), sun = r.team.length - 1; X.say(b >= 0 && r.v[d.at[b]] !== r.v[r.order[b]] ? 'Ouch, too bright! Bat needs sunglasses.' : r.v[d.at[sun]] !== r.v[r.order[sun]] ? 'Oh no, Sunflower hangs her head. Too dark!' : 'The light is not right for everybody.'); fx.shake(st, 0.7); r.team.forEach(function (t, i) { if (r.v[d.at[i]] !== r.v[r.order[i]]) fx.boom(st, t === 'bat' ? 'smoke' : 'dust', CX[d.at[i]], 84, { n: 14 }); }); X.draw(); }, 1100); X.later(6400, function () { back(); X.say(X.askFor()); }); },
          win: function () { shine2(function () { r.team.forEach(function (t, i) { fx.boom(st, t === 'sun' ? 'petal' : 'star', CX[d.at[i]], 82, { n: 14 }); }); fx.punch(st, 50, 70, 1.040); X.draw(); }, 1100); } };
      }
    }
  };

  S.shell.add('squeakygecko', function (spec) {
    PLACE = spec.place === 'inside' ? 'inside' : 'outside'; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('squeakygecko', spec, {
      picks: ['🧢', '🎩', '👑', '🎀', '🌸', '🪖'], pickKey: 'hats', pickLabel: 'Gecko wears this', lines: ['Pick a hat for Gecko!', 'Tickle his tummy 3 times!'], intro: 'Pick a hat for Gecko. Then tickle him!',
      host: '🦎', hostLabel: 'Gecko', emoji: '🦎', done: 'Squeaky clean!', last: 'Last one. You can do it!', askSize: 4.100, cheerAt: [50, 50],
      read: function (o, nm) { var no = function (t) { fail('squeakygecko', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: wash, sign, tool or light'); r = k.read(o, no); r.kind = o.kind; r.num = o.num; r.who = o.who || 'seal'; return r; },
      like: function (r) { return r.kind + (r.done ? ' done' : '') + (r.kind === 'light' ? r.rooms + (r.twin ? ' twins' : '') + (r.hi ? ' high' : '') : ''); },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, toy = function (m, a) { return '<svg viewBox="-22 -26 44 46" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + gecko(0, 0, 1.150, m, { hat: X.pick(), turn: a }) + '</svg>'; };
        X.play({ html: toy('calm'), w: 48, h: 50, x: 50, y: 66, label: 'Gecko', hand: [56, 74], onTap: function (k, s) { if (k < 3) s.set({ html: toy(k % 2 ? 'yay' : 'wow', k * 40 - 60), w: 48, h: 50 }); sound('toot'); fx.boom(X.stage, 'bubble', 50, 66, { n: 6 + k * 5 }); fx.punch(X.stage, 50, 66, 1.030); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? gecko(50, 66, 1.350, 'calm', {}) : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy('calm'), w: 48, h: 50 }); };
        H.win = function () { win(); if (X.solo) fx.finale(X, ['#8fd66a', '#5cc8f2', '#ffc93c', '#ff9ec4']); };
        return H;
      }
    });
  });
})();
