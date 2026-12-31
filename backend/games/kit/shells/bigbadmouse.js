/* Sidekick game shell: bigbadmouse. Big Bad Mouse: a tiny mouse scares a lazy cat with his own shadow. It sits on core.js, look.js, pieces.js.
   The shadow is always as tall as the one in the light, times the mark the lamp stands on, drawn to scale. Mark 1 is a shadow just as tall as he is.
     kind: 'grow', big: 35, times: 5, one: 7      the plan says 35 = 5 x 7 and he is 7 tall. Slide the lamp until his shadow is 35. trap: mark 6 (him and 5 more)
           hide: 'big'      the plan says ? = 5 x 7: only "5 times as tall" is told.   hide: 'times'   35 = ? x 7: how many times as tall is it?
     kind: 'hat', big: 24, times: 3, one: 8       the lamp makes a shadow 3 times as tall, and it must be 24. Pull his hat up until he is 8 tall, in the dark. trap: 24 / (3 + 1) = 6, whole
     kind: 'cast', big: 18, times: 3, one: 6, other: 10       "18 is 3 times as many as 6." In the dark: drag the right animal into the light and set the lamp. trap: 18 in the light, 3 x 18 = 54
           words: 0 "18 is 3 times as many as 6."   1 "3 times as many as 6 is 18."   2 "The cat has 18 crumbs, 3 times as many as the mouse. The mouse has 6."
   Limits: times 2 to 7 (8 for cast), one 3 to 12, big up to 63, whole numbers; for hat rather big up to 30, or he gets tiny. other: a third animal, now and then smaller than one; big must not be one of its multiples. Who is the right one changes: a tiny elephant, a big mouse.
   Round keys: kind and the ones above (grow: hide); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), room ('green' | 'plum'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33233f', ROOM = 'green', SHADE = '#2b2340';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var many = function (id, n) { var out = []; for (var i = 0; i < n; i++) out.push({ tap: id }); return out; };

  // ---- the animals. Everyone stands on (x, y) and is exactly h tall. sil: a shadow. boo: 0 nothing, 1 glowing eyes and teeth. hat: how much of h is hat, 0 to 1
  var WHO = {
    mouse: function (c, sil) { return D.path('M2 -1.200q4.500 .800 4.600 -2.600q0 -1.600 -1.300 -1.500', 'none', 'stroke="' + c('#e79aa8') + '" stroke-width=".55"') + D.oval(-1.300, -0.450, 1.300, 0.500, c('#e79aa8')) + D.oval(1.300, -0.450, 1.300, 0.500, c('#e79aa8')) + D.oval(0, -2.900, 2.500, 2.700, c('#a9a4bb')) + D.oval(0, -2.600, 1.500, 1.900, c('#e6e2ef'))
      + D.path('M-2 -3.900q-1.700 -.500 -2.100 -2.200M2 -3.900q1.700 -.500 2.100 -2.200', 'none', 'stroke="' + c('#a9a4bb') + '" stroke-width="1.100"') + D.circ(-2.500, -7.900, 2.050, c('#a9a4bb')) + D.circ(2.500, -7.900, 2.050, c('#a9a4bb')) + (sil ? '' : D.circ(-2.500, -7.900, 1.300, '#f3b3c0') + D.circ(2.500, -7.900, 1.300, '#f3b3c0')) + D.oval(0, -6.300, 2.700, 2.300, c('#b7b2c8'))
      + (sil ? '' : D.circ(-1, -6.700, 0.550, INK) + D.circ(1, -6.700, 0.550, INK) + D.circ(-0.850, -6.900, 0.180, '#ffffff') + D.circ(1.150, -6.900, 0.180, '#ffffff') + D.oval(0, -5.600, 0.550, 0.400, '#e4607c') + D.path('M-.700 -4.900q.700 .600 1.400 0M-1.300 -5.500l-1.900 -.300M-1.300 -5.200l-1.900 .400M1.300 -5.500l1.900 -.300M1.300 -5.200l1.900 .400', 'none', 'stroke="' + INK + '" stroke-width=".2"')); },
    elephant: function (c, sil) { return D.rect(-3.400, -3, 2.200, 3, c('#7f8fb8'), 0.700) + D.rect(1.200, -3, 2.200, 3, c('#7f8fb8'), 0.700) + D.oval(0, -4, 4, 3.200, c('#93a3cc')) + D.oval(-3.900, -7, 2.700, 2.800, c('#7f8fb8')) + D.oval(3.900, -7, 2.700, 2.800, c('#7f8fb8')) + (sil ? '' : D.oval(-3.900, -7, 1.600, 1.900, '#f0b7c4') + D.oval(3.900, -7, 1.600, 1.900, '#f0b7c4')) + D.oval(0, -7.200, 2.900, 2.800, c('#93a3cc')) + D.path('M0 -6.400q-.300 3 .600 4 1 .800 1.700 -.200', 'none', 'stroke="' + c('#93a3cc') + '" stroke-width="1.500"')
      + (sil ? '' : D.circ(-1.200, -7.600, 0.480, INK) + D.circ(1.200, -7.600, 0.480, INK) + D.path('M-.700 -5q.700 .300 1.500 0M-.500 -4q.700 .300 1.500 0', 'none', 'stroke="#7384b0" stroke-width=".25"')); },
    frog: function (c, sil) { return D.oval(-3, -0.700, 2, 0.700, c('#4c9a4f')) + D.oval(3, -0.700, 2, 0.700, c('#4c9a4f')) + D.oval(0, -3.300, 3.700, 3.200, c('#6cc06a')) + D.oval(0, -2.700, 2.300, 2.200, c('#d8f0b8')) + D.circ(-2, -8.300, 1.700, c('#6cc06a')) + D.circ(2, -8.300, 1.700, c('#6cc06a')) + D.oval(0, -6.700, 3.900, 2.300, c('#6cc06a')) + (sil ? '' : D.circ(-2, -8.400, 1.050, '#ffffff') + D.circ(2, -8.400, 1.050, '#ffffff') + D.circ(-2, -8.300, 0.550, INK) + D.circ(2, -8.300, 0.550, INK) + D.path('M-2.300 -6q2.300 1.600 4.600 0', 'none', 'stroke="' + INK + '" stroke-width=".3"')); }
  };
  var EYES = { mouse: [1, -6.700], elephant: [1.200, -7.600], frog: [2, -8.300] };
  var hero = function (kind, x, y, h, o) {
    o = o || {}; var hat = o.hat || 0, k = h * (1 - hat) / 10, tone = o.sil ? (typeof o.sil === 'string' ? o.sil : SHADE) : '', c = function (v) { return tone || v; }, s = P.at(x, y, k, WHO[kind](c, !!o.sil), o.more), H = h * hat, w = h * (1 - hat), i, n = o.bands || 0, e = EYES[kind];
    if (hat) { var by = y - w * 0.930, top = y - h; s += D.rect(x - w * 0.200, top, w * 0.400, by - top, c('#e4506b'), w * 0.040); if (!o.sil) for (i = 0; i < n; i++) if (i % 2) s += D.rect(x - w * 0.200, by - (by - top) * (i + 1) / n, w * 0.400, (by - top) / n, '#ffffff'); s += D.rect(x - w * 0.360, by - w * 0.050, w * 0.720, w * 0.100, c('#b9304b'), w * 0.050); }
    if (o.boo) s += P.at(x, y, k, D.path('M-1.900 -7.500l1.500 .700 -1.500 .500zM1.900 -7.500l-1.500 .700 1.500 .500z', '#ffe14d') + D.path('M-1.900 -5.300l.600 .900 .600 -.900 .700 .900 .700 -.900 .600 .900 .600 -.900z', '#ffe14d'));
    return s;
  };
  // in the dark only the eyes shine
  var eyes = function (kind, x, y, h, hat) { var e = EYES[kind], k = h * (1 - (hat || 0)) / 10, r = Math.max(0.900, k * 0.750); return [-1, 1].map(function (m) { var ex = x + m * Math.max(e[0] * k, r * 1.200), ey = y + e[1] * k; return D.oval(ex, ey, r, r * 1.150, '#fff7c2') + D.oval(ex, ey, r * 0.450, r * 0.700, INK); }).join(''); };

  // ---- Baron, the cat, in his armchair. (x, y): the floor under the chair. mood: bored, laugh, hug, gone
  var catHead = function (x, y, k, mood) {
    var C = '#f2a65a', d = '#c97b31', eye = function (e) { return mood === 'laugh' ? D.path('M' + (e - 1.300) + ' .200l1.300 -1.200 1.300 1.200', 'none', 'stroke="' + INK + '" stroke-width=".7"') : mood === 'fright' ? D.circ(e, -0.600, 1.900, '#ffffff') + D.circ(e, -0.600, 0.500, INK) : mood === 'hug' ? D.circ(e, -0.500, 1.500, '#ffffff') + D.circ(e, -0.300, 0.700, INK) : D.oval(e, -0.200, 1.300, 1.200, '#ffffff') + D.circ(e, 0.100, 0.700, INK) + D.path('M' + (e - 1.500) + ' -.500q1.500 -1.600 3 0z', d); };
    return P.at(x, y, k, D.path('M-5 -1.500l-.600 -5.200 4 2.200zM5 -1.500l.600 -5.200 -4 2.200z', C, 'stroke="' + d + '" stroke-width=".4"') + D.oval(0, 0, 5.600, 4.600, C, 'stroke="' + d + '" stroke-width=".4"') + D.path('M-1.300 -4.300l.300 1.500M0 -4.500v1.700M1.300 -4.300l-.300 1.500', 'none', 'stroke="' + d + '" stroke-width=".7"') + D.oval(0, 1.800, 2.700, 1.800, '#fff0d9') + eye(-2.400) + eye(2.400) + D.path('M-.700 .900h1.400l-.700 .800z', '#e8607f')
      + (mood === 'laugh' ? D.path('M-1.700 2q1.700 2.900 3.400 0z', '#8a2f4a') : mood === 'fright' ? D.oval(0, 3, 1.100, 1.300, '#8a2f4a') : D.path('M-1.300 2.100q.650 .900 1.300 0 .650 .900 1.300 0', 'none', 'stroke="' + INK + '" stroke-width=".4"')) + D.path('M-3.600 1.600l-2.900 -.300M-3.600 2.400l-2.700 .600M3.600 1.600l2.900 -.300M3.600 2.400l2.700 .600', 'none', 'stroke="' + INK + '" stroke-width=".25"'));
  };
  var chair = function (x, y, k, mood, extra) {
    var s = D.oval(0, 0.300, 12, 1.400, 'rgba(20,10,35,.30)') + D.rect(-8, -23, 16, 20, '#7a3b5e', 5) + D.rect(-6.500, -21.500, 13, 16, '#94496f', 4) + D.circ(-2.500, -17, 0.500, '#7a3b5e') + D.circ(2.500, -17, 0.500, '#7a3b5e');
    if (mood !== 'gone') s += D.path('M5 -5q6.500 -1.500 5.500 -7', 'none', 'stroke="#f2a65a" stroke-width="1.700"') + D.oval(0, -7, 5.400, 5.600, '#f2a65a', 'stroke="#c97b31" stroke-width=".4"') + D.oval(0, -6, 3.200, 4.200, '#fff0d9') + catHead(0, -14.500, 1, mood === 'hug' ? 'hug' : mood === 'laugh' ? 'laugh' : 'bored');
    s += (extra || '') + D.rect(-11, -11, 4.600, 11, '#8a4268', 2.200) + D.rect(6.400, -11, 4.600, 11, '#8a4268', 2.200) + D.rect(-8, -4.500, 16, 4.500, '#7a3b5e', 1.400); if (mood === 'hug') s += D.path('M-5.500 -8q4 2.500 5.500 .5 1.500 2 5.500 -.5', 'none', 'stroke="#f2a65a" stroke-width="1.900"');
    return mood === 'laugh' || mood === 'hug' ? '<g class="k-shake">' + P.at(x, y, k, s) + '</g>' : P.at(x, y, k, s);
  };
  // Baron in the air: every hair stands up
  var leap = function (x, y, k) { var i, d = '', a, r, q; for (i = 0; i < 26; i++) { a = i / 26 * Math.PI * 2; r = i % 2 ? 1 : 1.420; q = [Math.cos(a) * 9 * r, Math.sin(a) * 5 * r]; d += (i ? 'L' : 'M') + f2(q[0]) + ' ' + f2(q[1]); } return '<g class="k-shake">' + P.at(x, y, k, D.path('M7 0q5 -4 3.500 -12', 'none', 'stroke="#f2a65a" stroke-width="3"') + D.path('M-6 3l-2.500 5.500M-2.500 4.500l-1 5.500M3 4.500l1.500 5.500M6.500 3l3 5', 'none', 'stroke="#f2a65a" stroke-width="2.200"') + D.path(d + 'z', '#f2a65a', 'stroke="#c97b31" stroke-width=".4"') + catHead(-8.500, -3.500, 1.150, 'fright')) + '</g>'; };
  // the lamp on its little wheels
  var lamp = function (x, y, on, more) { return P.at(x, y, 1, D.circ(-2, -0.900, 0.900, INK) + D.circ(2, -0.900, 0.900, INK) + D.rect(-3.200, -2.600, 6.400, 1.400, '#5a4a78', 0.700) + D.line(0, -2.600, -0.600, -6, '#5a4a78', 1) + D.path('M-3 -8.800l5.600 -2.200 1.700 4.200 -5.600 2.300z', '#ef6f5e', 'stroke="#b6432f" stroke-width=".4"') + D.oval(3.500, -8.900, 0.900, 2.300, on ? '#fff6c9' : '#8f86a8', 'transform="rotate(-22 3.500 -8.900)"') + (on ? P.glow(4, -9, 6, '#fff3b0', 0.700) : ''), more); };
  var tag = function (x, y, t, c, w) { w = w || Math.max(8, String(t).length * 2.700 + 4); return D.rect(x - w / 2, y - 3.400, w, 6.600, c || '#ffffff', 3.200, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(x, y + 1.500, t, 4.300, INK); };
  // the plan on the wall. Shadow violet, times yellow, the one in the light orange
  var PART = ['#d9c8ff', '#ffe58a', '#ffc9a3'];
  var board = function (x, y, a, k, b) { var w = 44, one = function (cx, t, c, q) { return D.rect(cx - q / 2, y - 3.700, q, 7.200, c, 1.400) + K.txt(cx, y + 1.600, t, 4.800, INK); }; return D.rect(x, y - 6.200, w, 12.400, '#6b4a35', 1.600) + D.rect(x + 1.100, y - 5.100, w - 2.200, 10.200, '#fff8e6', 1) + one(x + 8, a, PART[0], 9.500) + K.txt(x + 15.600, y + 1.500, '=', 5, INK) + one(x + 22, k, PART[1], 7.500) + K.txt(x + 28.700, y + 1.500, '×', 5, INK) + one(x + 36, b, PART[2], 9.500); };

  K.look('bigbadmouse', { world: 'none|none|0||pluck|-1', host: '🐭', fx: 'zing',
    face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#ffe9a8"/>' + hero('mouse', 58, 94, 82, { sil: '#e7c676' }) + hero('mouse', 44, 97, 70) + (mood === 'oh' ? D.circ(37, 50, 6, '#ffffff', 'stroke="' + INK + '" stroke-width="1.500"') + D.circ(51, 50, 6, '#ffffff', 'stroke="' + INK + '" stroke-width="1.500"') + D.circ(37, 50, 2, INK) + D.circ(51, 50, 2, INK) : ''); },
    art: function (p) {
      var T = p.T, plum = ROOM === 'plum', w = P.grad(plum ? ['#5b3a6b', '#7c4f82'] : ['#2f5d62', '#3f7a78']), fl = P.grad(plum ? ['#7a5240', '#5b3b30'] : ['#9a6a48', '#734a34']), y = p.top + (p.H > 119 ? 86 : 94), s = w.def + fl.def + D.rect(0, 0, 100, y, w.url), i, j;
      for (i = 0; i < 11; i++) for (j = 0; j < 9; j++) s += D.path('M' + (i * 10 + (j % 2 ? 5 : 0)) + ' ' + (j * 14 + 4) + 'l2 3 -2 3 -2 -3z', '#ffffff', 'opacity=".07"');
      s += D.rect(0, y - 4, 100, 4, plum ? '#4a2c57' : '#254a4e') + D.rect(0, y, 100, T - y, fl.url); for (i = 0; i < 6; i++) s += D.line(0, y + 5 + i * 7, 100, y + 5 + i * 7, 'rgba(30,12,8,.25)', 0.400);
      s += D.rect(80, 36, 15, 12, '#c9973a', 1) + D.rect(81.300, 37.300, 12.400, 9.400, '#bfe3ee', 0.400) + D.path('M81.300 44l4 -3 3 2 5.400 -3.500v7.200h-12.400z', '#6fae7a') + catHead(87.500, 43.500, 0.550, 'bored'); return s;
    } });

  // ---- the show: who stands in the light, how tall the shadow is, what Baron does. FL: the floor
  var show = function (X, V, o) {
    var r = X.r, st = X.stage, FL = o.floor, HX = o.at, SX = 68, me = { lit: !o.dark, end: null, cur: null }, snack = X.pick();
    me.high = function () { return o.one() * o.times(); };
    me.paint = function (more) {
      var s = o.s, one = o.one(), kind = o.kind(), h = me.cur == null ? me.high() : me.cur, out = '', lx = o.lamp(), i, e = me.end, H = h * s, hh = one * s, top = FL - H, away = e === 'big';
      var baron = function (m, extra) { return chair(88, FL + 3, 0.900, m, extra); }, g = P.grad(['#140d2600', '#140d26', '#140d26', '#140d26', '#140d26', '#140d26', '#140d26']), id = 'bb' + (show.n = (show.n || 0) + 1);
      if (!me.lit) out += baron('bored') + g.def.replace(/stop-color="#140d2600"/, 'stop-color="#140d26" stop-opacity="0"') + D.rect(0, 0, 100, 126, g.url, 0, 'opacity=".80"') + [-1, 1].map(function (m) { return D.oval(88 + m * 2.200, FL - 10.300, 1.250, 1.050, '#d6f58a') + D.oval(88 + m * 2.200, FL - 10.200, 0.450, 0.900, INK); }).join('');
      else out += D.path('M' + f2(lx + 4) + ' ' + f2(FL - 5) + 'L' + (SX - 34) + ' 22H104V' + FL + 'z', '#fff0b0', 'opacity=".16"') + D.oval(SX + 2, FL - 34, 42, 40, '#ffedaa', 'opacity=".34"');
      if (me.lit && kind) out += '<clipPath id="' + id + '"><rect x="-5" y="21" width="110" height="110"/></clipPath><g opacity=".86" clip-path="url(#' + id + ')">' + hero(kind, SX, FL, H, { sil: true, hat: o.hat ? o.hat() : 0, boo: e === 'win' || e === 'big' ? 1 : 0 }) + '</g>';
      // after a try: how many of him make the shadow. They stand on his head, and he himself is the first
      var stack = ''; if (me.lit && kind && hh < 30 && (e || (X.help && o.count))) for (i = 1; i <= Math.min(12, Math.round(h / one)); i++) { if (FL - i * hh < 24) break; if (i > 1 || away) stack += '<g opacity="' + (i === 1 ? 0.750 : 0.550) + '">' + hero(kind, HX, FL + 2 - (i - 1) * hh, hh, { hat: o.hat ? o.hat() : 0 }) + '</g>'; stack += D.circ(HX - hh * 0.420 - 2.600, FL - (i - 0.500) * hh - (i === 1 ? 1.500 : 0), 2.300, '#ffe58a', 'stroke="' + INK + '" stroke-width=".35"') + K.txt(HX - hh * 0.420 - 2.600, FL - (i - 0.500) * hh + (i === 1 ? -0.400 : 1.100), i, 3.100, INK); }
      out += o.board() + cheese(X);
      if (o.goal && (me.lit || o.dark)) out += D.line(SX - 17, FL - o.goal * s, SX + 17, FL - o.goal * s, '#ffe14d', 0.600, 'stroke-dasharray="2 1.400"') + tag(SX - 22, FL - o.goal * s, o.goal, PART[0]);
      if (!me.lit) out += ''; else if (e !== 'win') out += baron(e === 'small' ? 'laugh' : e === 'big' ? 'hug' : 'bored', away ? hero(kind, 0, -4.500, clamp(hh / 0.900, 8, 24), { hat: o.hat ? o.hat() : 0 }) : ''); else out += baron('gone') + leap(88, 37, 0.850) + D.pic(snack, 88, FL - 6, 6);
      out += o.floorBits ? o.floorBits(me) : '';
      if (kind && !away) { if (me.lit) out += D.oval(HX, FL + 2.300, Math.min(14, hh * 0.400), 1, 'rgba(20,10,35,.35)') + hero(kind, HX, FL + 2, hh, { hat: o.hat ? o.hat() : 0, bands: o.bands ? o.bands() : 0 }); else out += o.see ? D.oval(HX, FL + 1, 13, 3, '#fff0b0', 'opacity=".25"') + hero(kind, HX, FL + 2, hh, { hat: o.hat ? o.hat() : 0, bands: o.bands ? o.bands() : 0 }) : eyes(kind, HX, FL + 2, hh); }
      out += stack + lamp(lx, o.rail || FL + 9, me.lit);
      if (kind && !away && (me.lit || o.see)) out += tag(o.tagX || HX - 1, FL + 6.500, one, PART[2]);
      if (e && kind) out += top < 24 ? tag(SX, 32, '↑ ' + f2(h) + ' tall', PART[0], 26) : tag(SX, Math.max(29, top - 4.500), f2(h) + ' tall', PART[0], 20);
      V.set(out + (more || ''));
    };
    // the lamp goes on, or he goes BOO, and then we see
    me.go = function (then) {
      var want = me.high(), goal = r.big; X.busy = true; sound('pop');
      var end = function () { X.busy = false; me.cur = null; me.end = want === goal ? 'win' : want < goal ? 'small' : 'big'; me.paint(); then(me.end, want); };
      if (me.lit) { tween(X, 420, function (q) { me.cur = want * (1 + 0.050 * Math.sin(q * Math.PI * 4)); me.paint(); }, end); return; }
      me.lit = true; fx.flash(st, '#fff6d0'); tween(X, 700, function (q) { me.cur = o.one() + (want - o.one()) * (1 - Math.pow(1 - q, 3)); me.paint(); }, end);
    };
    me.reset = function () { me.end = null; me.cur = null; me.lit = !o.dark; };
    me.miss = function () { me.go(function (e, want) { X.say(e === 'small' ? 'Only ' + want + ' tall. Baron giggles.' : e === 'big' ? want + ' tall! Help! Scared of his own shadow.' : X.askFor()); fx.shake(st, e === 'big' ? 1.200 : 0.500); sound('no'); if (e === 'big') fx.boom(st, 'dust', 88, FL - 6, { n: 16 }); }); X.later(6600, function () { me.reset(); X.say(X.askFor()); }); };
    me.win = function () { me.go(function () { X.memo.loot = (X.memo.loot || 0) + 1; fx.boom(st, 'star', 86, 44, { n: 22 }); fx.shake(st, 0.800); fx.punch(st, 70, 60, 1.050); sound('ding'); if (X.index === X.total - 1) fx.finale(X); me.paint(); }); };
    return me;
  };
  // the snacks he has won so far, on a shelf
  var cheese = function (X) { var n = X.memo.loot || 0, i, s = ''; if (!n) return ''; s = D.rect(5, 47.500, 6 + n * 7, 1.500, '#6b4a35', 0.600); for (i = 0; i < n; i++) s += D.pic(X.pick(), 11 + i * 7, 44.200, 5.800); return s; };

  var RX = 7, RS = 5.200, mark = function (n) { return RX + (n - 1) * RS; };
  // the marks on the floor. The first one is "just as tall as he is"
  var rail = function (y, n, names) { var s = D.line(RX, y, mark(8), y, '#3a2230', 1.400) + D.line(RX, y, mark(8), y, '#caa27e', 0.500), i; for (i = 1; i <= 8; i++) s += D.line(mark(i), y - 1, mark(i), y + 1.600, '#ffe9c4', 0.600) + (names ? K.txt(mark(i), y + 5.600, i, 3.300, '#ffe9c4') : ''); return s + (names === 2 ? K.txt(2.800, y + 5.600, '×', 3.600, '#ffe58a') : ''); };
  var lampHands = function (X, y, set, live) {
    var d = X.d, st = X.stage; K.hot(X, 'lamp', 20, y, 9.6, 9.6, 'The lamp one mark closer', function () { set(d.n + 1); });
    K.touch(st, { x: 0, y: y - 11, w: 48, h: 18, z: 12, on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, value: function () { return live() ? d.n : -1; }, want: function (x) { return clamp(Math.round((x - RX) / RS) + 1, 1, 8); }, set: function (v) { set(v); X.draw(); st.changed(); } });
    return function () { var sp = st.sprites.lamp, x = Math.max(5, mark(Math.min(8, d.n + 1))); if (sp && Math.abs(sp.x - x) > 0.1) sp.moveTo(x, y - 2, { jump: true }); };
  };
  var facts = function (o, no, top) { if (!int(o.times, 2, top) || !int(o.one, 3, 12) || o.times * o.one !== o.big || o.big > 63) no('needs `big` = `times` x `one`, times 2 to ' + top + ', one 3 to 12, big up to 63'); return { big: o.big, times: o.times, one: o.one }; };

  var KIND = {
    grow: {
      read: function (o, no) { var r = facts(o, no, 7); if (o.hide != null && o.hide !== 'big' && o.hide !== 'times') no('`hide` is \'big\' or \'times\''); r.hide = o.hide || ''; r.ans = r.times; r.t = r.times + 1; return r; }, data: function () { return { n: 1 }; }, action: 'BOO!', height: 118,
      say: function () { return 'Slide the lamp. Closer to him makes the shadow taller.'; },
      ask: function (r) { return r.hide === 'big' ? 'Pip is ' + r.one + ' tall. Make his shadow ' + r.times + ' times as tall!' : r.hide === 'times' ? 'Pip is ' + r.one + ' tall. His shadow must be ' + r.big + '. How many times as tall is that?' : 'Pip is ' + r.one + ' tall. Read the plan and make his shadow ' + r.big + ' tall!'; },
      win: function (r) { return r.big + ' is ' + r.times + ' times as many as ' + r.one + '.'; },
      why: function (r) { return r.times + ' times as tall is ' + r.times + ' of him in all. He is the first one! You made ' + r.t + ' of him.'; },
      tell: function (r, d) { return d.n === r.t ? (r.hide === 'times' ? 'That is ' + r.t + ' of him, and one is too many. He is the first one himself!' : null) : 'That is ' + d.n + ' of him: ' + d.n + ' × ' + r.one + ' = ' + d.n * r.one + '. ' + (r.hide === 'big' ? 'We need ' + r.times + ' of him.' : r.hide ? 'We need ' + r.big + '.' : 'The plan says ' + r.big + '.'); },
      how: function () { return ['Slide the lamp. The shadow grows by one more mouse at every mark.', { at: 1, say: 'At the first mark it is just as tall as he is.' }]; },
      lesson: function (r) { return ['One of him is ' + r.one + ' tall. That is 1 time.', { at: 1, say: (r.hide === 'big' ? 'Count ' + r.times + ' of him.' : 'Count by ' + r.one + 's up to ' + r.big + '.') + ' He is the first ' + r.one + '.' }, { at: Math.max(1, r.times - 2), say: 'That is ' + r.times + ' of him. ' + r.big + ' is ' + r.times + ' times as many as ' + r.one + '.' }]; },
      steps: function (r, slip) { return many('lamp', (slip ? r.t : r.ans) - 1); }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t || r.hide === 'times' && r.times > 2 && d.n === r.times - 1; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, from = 1, W = show(X, V, { floor: 94, at: 47, s: 49 / ((r.times + 1.150) * r.one), one: function () { return r.one; }, times: function () { return d.n; }, kind: function () { return 'mouse'; }, lamp: function () { return mark(d.n); }, rail: 106, count: true, tagX: 53,
          board: function () { return board(4, 32, r.hide === 'big' && !W.end ? '?' : r.hide === 'big' ? d.n * r.one : r.big, r.hide === 'times' && W.end !== 'win' ? '?' : r.hide === 'big' && W.end ? d.n : r.times, r.one); }, floorBits: function () { return rail(106, 8, X.help || X.demo ? 1 : 0); } });
        var set = function (v) { v = clamp(v, 1, 8); if (W.end) { W.reset(); X.wave += 1; X.say(X.askFor()); } if (v === d.n) return; var a = d.n * r.one, b = v * r.one; d.n = v; d.moved = true; sound(v % 2 ? 'tick' : 'pop'); from += 1; var mine = from; tween(X, 200, function (q) { if (mine !== from || W.end || X.busy) return; W.cur = q >= 1 ? null : a + (b - a) * q; W.paint(); }); };
        var put = lampHands(X, 106, set, function () { return !W.end; });
        return { draw: function () { put(); W.paint(); }, point: function () { return W.end ? null : X.help && d.n !== r.ans ? [mark(r.ans) + 1, 109] : X.teach >= 1 && !d.moved ? [mark(1) + 3, 109] : null; }, miss: W.miss, win: W.win };
      }
    },
    hat: {
      read: function (o, no) { var r = facts(o, no, 7), t = r.big / (r.times + 1); if (r.one < 5 || !int(t, 5, 12)) no('needs one from 5 and big / (times + 1) whole, 5 to 12'); r.ans = r.one; r.t = t; return r; }, data: function () { return { n: 4 }; }, action: 'Lights on!', height: 118,
      say: function () { return 'Pull his hat up or push it down.'; },
      ask: function (r) { return 'The shadow must be ' + r.big + '. That is ' + r.times + ' times as tall as Pip with his hat!'; },
      win: function (r) { return r.big + ' = ' + r.times + ' × ' + r.one + '. ' + r.big + ' is ' + r.times + ' times as many as ' + r.one + '.'; },
      why: function (r) { return 'You made ' + (r.times + 1) + ' parts of ' + r.big + '. But ' + r.times + ' times as tall is only ' + r.times + ' of him: ' + r.times * r.t + '.'; },
      tell: function (r, d) { return d.n === r.t ? null : r.times + ' × ' + d.n + ' = ' + r.times * d.n + '. The shadow must be ' + r.big + '.'; },
      how: function () { return ['Pull the hat. He gets taller, hat and all.', { at: 1, say: 'Then the lamp makes his shadow.' }]; },
      lesson: function (r) { return ['The shadow is ' + r.times + ' of him, one on top of the other.', { at: 1, say: r.times + ' of him are ' + r.big + '. So ' + r.big + ' = ' + r.times + ' × ?' }, { at: 2, say: r.times + ' × ' + r.one + ' = ' + r.big + '. He is ' + r.one + ' tall.' }]; },
      steps: function (r, slip) { return many('hat', (slip ? r.t : r.ans) - 4); }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, s = Math.min(3.200, 45 / r.big), HX = 34;
        var W = show(X, V, { dark: true, see: true, floor: 94, at: HX, s: s, goal: r.big, one: function () { return d.n; }, times: function () { return r.times; }, kind: function () { return 'mouse'; }, hat: function () { return (d.n - 3) / d.n; }, bands: function () { return d.n - 3; }, lamp: function () { return 11; }, rail: 106, tagX: HX + 13,
          board: function () { return board(4, 32, r.big, r.times, W.end === 'win' ? d.n : '?'); }, floorBits: function () { return tag(24, 104, 'times ' + r.times, PART[1], 19); } });
        var set = function (v) { v = clamp(v, 4, 12); if (W.end) { W.reset(); X.wave += 1; X.say(X.askFor()); } if (v === d.n) return; sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = true; };
        K.hot(X, 'hat', HX, 70, 9.6, 9.6, 'The hat one taller', function () { set(d.n + 1); });
        K.touch(st, { x: HX - 18, y: 50, w: 36, h: 50, z: 12, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, at: function () { return W.end ? null : [HX + 9, 96 - d.n * s]; }, value: function () { return W.end ? -1 : d.n; }, want: function (x, y) { return clamp(Math.round((96 - y) / s), 4, 12); }, set: function (v) { set(v); X.draw(); st.changed(); } });
        return { draw: function () { var sp = st.sprites.hat, y = 96 - Math.min(12, d.n + 1) * s; if (sp && Math.abs(sp.y - y) > 0.1) sp.moveTo(HX, y, { jump: true }); W.paint(); },
          point: function () { return W.end ? null : X.help && d.n !== r.ans ? [HX + 10, 98 - r.ans * s] : X.teach >= 1 && !d.moved ? [HX + 10, 98 - d.n * s] : null; }, miss: W.miss, win: W.win };
      }
    },
    cast: {
      read: function (o, no) { var r = facts(o, no, 8); if (!int(o.other, 3, 20) || o.other === o.one || r.big % o.other === 0) no('needs `other`, 3 to 20, that does not go into `big`'); if (o.words != null && !int(o.words, 0, 2)) no('`words` is 0, 1 or 2'); r.other = o.other; r.words = o.words || 0; return r; }, data: function () { return { n: 1, who: -1 }; }, action: 'Lights on!', height: 124,
      say: function () { return 'Drag one animal to the light. Then slide the lamp.'; },
      ask: function (r) { return r.words === 1 ? 'Play this: ' + r.times + ' times as many as ' + r.one + ' is\u00a0' + r.big + '.' : r.words === 2 ? 'Baron has ' + r.big + ' crumbs, ' + r.times + ' times as many as Pip. Pip has ' + r.one + '. Play it!' : 'Play this: ' + r.big + ' is ' + r.times + ' times as many as\u00a0' + r.one + '.'; },
      win: function (r) { return r.big + ' = ' + r.times + ' × ' + r.one + '. The big number is the shadow.'; },
      why: function (r) { return 'You made ' + r.big + ' bigger: ' + r.times + ' × ' + r.big + ' = ' + r.times * r.big + '. But ' + r.big + ' is already the big one!'; },
      tell: function (r, d) { var v = [r.one, r.big, r.other][d.who]; return KIND.cast.trap(r, d) ? null : d.n + ' × ' + v + ' = ' + d.n * v + '. The shadow must be the ' + r.big + '.'; },
      how: function () { return ['Drag one of them to the light. It is dark, so you see only eyes.', { drag: true, say: 'Slide the lamp to the times.' }].map(function (q) { return typeof q === 'string' ? q : { at: 1, say: q.say }; }); },
      lesson: function (r) { return ['Which number is the big one? ' + r.big + '. So ' + r.big + ' is the shadow.', { at: 1, say: 'It is ' + r.times + ' times as many as ' + r.one + '. The ' + r.one + ' stands in the light.' }, { at: 2, say: r.big + ' = ' + r.times + ' × ' + r.one + '.' }]; },
      steps: function (r, slip) { return [{ drag: 'who' + (slip ? 1 : 0), to: 'light' }].concat(many('lamp', r.times - 1)); },
      check: function (r, d) { return d.who >= 0 && [r.one, r.big, r.other][d.who] * d.n === r.big; }, trap: function (r, d) { return d.who === 1 && d.n === r.times; }, ready: function (r, d) { return d.who >= 0 && d.n > 1; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, FL = 86, SZ = [r.one, r.big, r.other], NAME = r.words === 2 || X.demo ? ['mouse', 'elephant', 'frog'] : [['mouse', 'elephant', 'frog'], ['frog', 'mouse', 'elephant'], ['elephant', 'frog', 'mouse']][X.index % 3], s = 40 / r.big, order = [[1, 0, 2], [0, 2, 1], [2, 1, 0], [0, 1, 2], [1, 2, 0]][(X.index + (X.demo ? 1 : 0)) % 5];
        var W = show(X, V, { dark: true, floor: FL, at: 47, s: s, one: function () { return d.who < 0 ? 1 : SZ[d.who]; }, times: function () { return d.n; }, kind: function () { return d.who < 0 ? null : NAME[d.who]; }, lamp: function () { return mark(d.n); }, rail: 97, count: true, tagX: 53,
          board: function () { return board(4, 32, W.end ? d.n * SZ[d.who] : '?', d.n > 1 ? d.n : '?', d.who < 0 ? '?' : SZ[d.who]); },
          floorBits: function (me) { return (me.lit ? '' : D.oval(47, FL + 2, 11, 2.600, 'none', 'stroke="#ffe9b0" stroke-width=".6" stroke-dasharray="1.800 1.400"') + (d.who < 0 ? K.txt(47, FL - 3, '?', 7, '#ffe9b0') : '')) + rail(97, 8, 2) + D.rect(-2, 106.500, 104, 20, '#4a2f2a') + D.rect(-2, 106.500, 104, 1.600, '#6d4a3c'); } });
        var wake = function () { if (W.end) { W.reset(); X.wave += 1; X.say(X.askFor()); } };
        var set = function (v) { wake(); v = clamp(v, 1, 8); if (v === d.n) return; d.n = v; d.moved = true; sound('tick'); };
        var put = lampHands(X, 97, set, function () { return !W.end; });
        // the three on the bench. Not to scale there: the number says how tall they are
        order.forEach(function (i, j) { var h = [9, 13, 11][i], html = '<svg viewBox="0 0 26 16" style="width:100%;height:100%;overflow:visible">' + hero(NAME[i], 9, 15, h) + tag(19.500, 10, SZ[i], PART[2], 11) + '</svg>'; var sp = X.g(st.sprite({ id: 'who' + i, html: html, w: 26, h: 16, x: 18 + j * 32, y: 115, z: 14, drag: true, kind: 'one', label: 'The ' + NAME[i] + ', ' + SZ[i] + ' tall' })); });
        st.zone({ id: 'light', x: 16, y: 40, w: 62, h: 49, look: 'ghost', layout: 'free', label: 'In front of the lamp', showLabel: false, accepts: 'one', onDrop: function (sp) { sp.home(); if (!X.started() || X.won() || X.busy) return; wake(); X.wave += 1; d.who = +sp.id.slice(3); d.moved = true; sound('pop'); fx.boom(st, 'dust', 47, FL, { n: 8 }); X.draw(); st.changed(); } });
        return { draw: function () { put(); [0, 1, 2].forEach(function (i) { var sp = st.sprites['who' + i]; if (sp && X.started()) { if (d.who === i) sp.hide(); else sp.show(); } }); W.paint(); },
          point: function () { if (W.end) return null; if (X.help && d.who !== 0) return [18 + order.indexOf(0) * 32 + 2, 119]; if (X.teach >= 1 && d.who < 0) return [50, FL + 5];   // where to, never whom
            if (X.teach >= 1 && d.who >= 0 && d.n === 1) return [mark(1) + 3, 100]; return null; }, miss: W.miss, win: W.win };
      }
    }
  };

  S.shell.add('bigbadmouse', function (spec) {
    ROOM = spec.room === 'plum' ? 'plum' : 'green';
    return K.build('bigbadmouse', spec, {
      picks: ['🧀', '🍪', '🧁', '🥨', '🍇', '🥕'], pickKey: 'snacks', pickLabel: 'Take this from the cat', lines: ['Baron the cat took all the snacks! Which one is yours?', 'Wake Pip up! Tap 3 times.'], intro: 'Pick a snack to win back.', emoji: '🐭', done: 'All the snacks are back!', last: 'Last scare!', askSize: 4.200, host: '🐭', hostLabel: 'Pip the mouse',
      read: function (o, nm) { var no = function (t) { fail('bigbadmouse', nm + ' (' + (o.kind || 'no kind') + ') ' + t); }; if (!KIND[o.kind]) no('needs `kind`: grow, hat or cast'); var r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      height: function (G) { return KIND[G.r.kind].height; }, action: function (G) { return KIND[G.r.kind].action; }, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: function (G) { return KIND[G.r.kind].say(G.r); }, ask: function (G) { return KIND[G.r.kind].ask(G.r); }, win: function (G) { return KIND[G.r.kind].win(G.r); }, why: function (G) { return KIND[G.r.kind].why(G.r); }, tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); },
      how: function (G) { return KIND[G.r.kind].how(G.r); }, lesson: function (G) { return KIND[G.r.kind].lesson(G.r); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready ? KIND[r.kind].ready(r, d) : d.moved; },
      scene: function (X) {
        var V = K.view(X, 0, 23, 100, 103), H = KIND[X.r.kind].scene(X, V), draw = H.draw, n = 0;
        // the warm-up: Pip practises. Every tap his shadow gets a bit braver
        if (X.gate) { var fl = X.r.kind === 'cast' ? 86 : 94, W = K.view(X, 0, 23, 100, 103, 4, true), paint = function () { W.set(X.step() > 1 ? '' : D.oval(62, fl - 36, 38, 34, '#ffedaa', 'opacity=".35"') + '<g opacity=".86">' + hero('mouse', 66, fl, 18 + n * 13, { sil: true, boo: n ? 1 : 0 }) + '</g>' + hero('mouse', 40, fl + 1, 20) + chair(88, fl + 3, 0.800, 'bored')); };
          X.play({ html: '<div class="lk-hot"></div>', w: 34, h: 34, x: 42, y: fl - 11, label: 'Wake Pip up', hand: [46, fl - 3], onTap: function (k) { n = k; fx.shake(X.stage, 0.400); paint(); } }); H.draw = function () { paint(); draw(); }; }
        return H;
      }
    });
  });
})();
