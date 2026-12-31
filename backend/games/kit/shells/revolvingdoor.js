/* Sidekick game shell: revolvingdoor. Revolving Door, the front door of a grand hotel, seen from above (grades 7 and 8). It sits on core.js, look.js, pieces.js.
   Two glass panes cross at a brass hub and make four rooms. Everything is drawn to scale. A guest who is wider than the room gets jammed in the glass, a guest
   who is too narrow stands in a draft, and only when everything fits does the door turn and fling them into the lobby.
   swing the glass (7.G.B.5-1). Only the child's own room has a number, so the number the guest needs has to be turned into it:
     next: 130                     the guest in the room next door needs 130: two rooms on one straight pane      answer 50
     next: 65, across: 115         two guests, one setting: next door and straight across an X                    answer 115
     kind: 'next', across: 115     only the guest straight across: the twin of the child's room                   answer 115, slip: takes it from 180
     next: 62, square: true        both rooms share a square corner                                               answer 28
     next: 55, sofa: 90            three rooms on one straight pane, one is full of sofa                           answer 35
     fix: true                     with any of these: the doorman already tried the slip and somebody is stuck. The child repairs it
                                   The slip: the room next door is thought to be the same size. The trap is `next` itself.
   open a feather (7.G.B.5-2). Peacocks stand at the hub. The child opens ONE feather to x degrees, and every feather in the door copies it:
     across: ['3x', 60]            vertical rooms are equal                    x = 20    slip: adds them to 180, x = 40
     line: ['2x', 'x + 60']        rooms on one straight pane make 180         x = 40    slip: sets them equal, x = 60
     corner: ['3x', 'x + 10']      rooms in a square corner make 90            x = 20    slip: sets them equal, x = 5
                                   A side is a feathers and a suitcase of b degrees: '3x', 'x + 60', '3x + 10', or only a number (a sofa). The shell works out both numbers.
   Round keys: the ones above; turn (how far the whole door is turned, in degrees), guest and guest2 ('gown' 'umbrella' 'accordion' 'pizza'); teach, ask, why, win, say, hint or hints, tag.
   (`kind: 'next'` is only needed for the straight-across round, so that it is not taken for a feather round.)
   Limits: rooms from 20 to 160 degrees, x from 3 to 60, at most 5 feathers on a side, whole numbers.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), lost (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RAD = Math.PI / 180;
  var BRASS = '#d8a13a', BRASS2 = '#8f6216', INK = '#16201d';
  var T = K.look('revolvingdoor', { sound: 'pluck|-1', fx: 'whoosh', sleek: { bg: ['#f8efe0', '#ecdcc2'], acc: '#b5213f', acc2: '#1c7a66', light: true, pattern: 'none', crew: { style: 'cap', gear: 'none', skin: '#8d5a3b', hair: '#1d1a22', top: '#b5213f' } }, art: function (p) {
    var s = '', y = p.top + 61.4, i, a, T0 = p.T, w = P.grad(['#fbf4e8', '#efe0c8']);
    s += w.def + D.rect(0, 0, 100, T0, w.url);
    // marble rays from the hub, and square brass corners
    for (i = 0; i < 36; i += 2) { a = i * 10 * RAD; var b = (i + 1) * 10 * RAD; s += D.poly([[50 + 32 * Math.cos(a), y + 32 * Math.sin(a)], [50 + 120 * Math.cos(a), y + 120 * Math.sin(a)], [50 + 120 * Math.cos(b), y + 120 * Math.sin(b)], [50 + 32 * Math.cos(b), y + 32 * Math.sin(b)]], '#dcc7a2', 'opacity=".42"'); }
    [[0, p.top, 1, 1], [100, p.top, -1, 1]].forEach(function (q) { for (i = 0; i < 4; i++) s += D.path('M' + (q[0] + q[2] * (3 + i * 3.4)) + ' ' + (q[1] - 1) + 'v' + (13 - i * 3.4) + 'a3 3 0 0 ' + (q[2] > 0 ? 1 : 0) + ' ' + q[2] * -3 + ' 3', 'none', 'stroke="' + (i % 2 ? '#1c7a66' : BRASS) + '" stroke-width="1" opacity=".8"'); });
    return s;
  } });

  /* ---------------------------------------------------------------- shapes round the hub. Angles run the usual way: 0 is right, 90 is up */
  var CX = 50, CY = 61.4, R = 30, f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, abs = Math.abs;
  var pt = function (a, r) { return [CX + r * Math.cos(a * RAD), CY - r * Math.sin(a * RAD)]; }, xy = function (p) { return f2(p[0]) + ' ' + f2(p[1]); };
  var wedge = function (a0, a1, r0, r1, c, more) { if (a1 - a0 < 0.3) return ''; if (a1 - a0 > 359) a1 = a0 + 359; var big = a1 - a0 > 180 ? 1 : 0; return D.path('M' + xy(pt(a0, r0)) + 'L' + xy(pt(a0, r1)) + 'A' + r1 + ' ' + r1 + ' 0 ' + big + ' 0 ' + xy(pt(a1, r1)) + 'L' + xy(pt(a1, r0)) + 'A' + r0 + ' ' + r0 + ' 0 ' + big + ' 1 ' + xy(pt(a0, r0)) + 'Z', c, more); };
  var bow = function (a0, a1, r, c, w, more) { return D.path('M' + xy(pt(a0, r)) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 0 ' + xy(pt(a1, r)), 'none', 'stroke="' + c + '" stroke-width="' + w + '" ' + (more || '')); };
  var spoke = function (a, r0, r1, c, w, more) { var p = pt(a, r0), q = pt(a, r1); return D.line(p[0], p[1], q[0], q[1], c, w, more); };
  var glass = function (a, full, hot) { var s = '', q = full ? [a, a + 180] : [a]; q.forEach(function (b) { s += spoke(b, 2, R - 0.6, 'rgba(8,30,26,.35)', 2.3) + spoke(b, 2, R - 0.8, hot ? '#e8fff7' : '#bfe9dc', 1.5) + spoke(b, 5, R - 3, '#ffffff', 0.4) + D.circ(pt(b, R - 0.6)[0], pt(b, R - 0.6)[1], 1.25, BRASS, 'stroke="' + BRASS2 + '" stroke-width=".3"'); }); return s; };
  var pill = function (x, y, t, o) { o = o || {}; var z = o.size || 4, w = o.w || String(t).replace(/[^\x20-\x7E°×−]/g, 'm').length * z * 0.58 + 4; x = clamp(x, w / 2 + 1, 99 - w / 2); return D.rect(x - w / 2, y - z * 0.8 + 0.5, w, z * 1.6, 'rgba(60,30,10,.25)', z * 0.8) + D.rect(x - w / 2, y - z * 0.8, w, z * 1.6, o.bg || '#fffaf0', z * 0.8, 'stroke="' + (o.line || BRASS) + '" stroke-width=".5"') + K.txt(x, y + z * 0.35, t, z, o.ink || INK); };
  // a sign outside the door, in front of the middle of a room
  var sign = function (a, t, o) { return pill(CX + (R + 10.5) * Math.cos(a * RAD), CY - (R + 3.6) * Math.sin(a * RAD), t, o); };

  /* ---------------------------------------------------------------- the guests. Their heads are near the hub, and what they wear or carry spreads to the rim */
  var SKIN = { gown: '#e2ab82', umbrella: '#5e3a26', accordion: '#f0c3a0', pizza: '#c68a5e' }, NAME = { gown: 'ball gown', umbrella: 'umbrella', accordion: 'accordion', pizza: 'party pizza slice' }, GUESTS = ['gown', 'umbrella', 'accordion', 'pizza'];
  var headAt = function (mid, width) { return pt(mid, clamp(3.7 / Math.sin(Math.max(12, Math.min(85, width / 2)) * RAD), 7.4, 12)); };
  var eyes = function (x, y, mood) { return mood === 'ouch' ? D.path('M' + (x - 1.5) + ' ' + (y - 0.6) + 'l.9 .9m0 -.9l-.9 .9M' + (x + 0.6) + ' ' + (y - 0.6) + 'l.9 .9m0 -.9l-.9 .9', 'none', 'stroke="#17131a" stroke-width=".38"') + D.oval(x, y + 1.5, 0.6, 0.5, '#6e2a26') : D.circ(x - 1, y - 0.1, 0.36, '#17131a') + D.circ(x + 1, y - 0.1, 0.36, '#17131a') + (mood === 'yay' ? D.path('M' + (x - 1) + ' ' + (y + 0.9) + 'q1 1.5 2 0z', '#6e2a26') : D.path('M' + (x - 0.7) + ' ' + (y + 1.2) + 'q.7 .4 1.4 0', 'none', 'stroke="#6e2a26" stroke-width=".34"')); };
  var face = function (who, x, y, mood, k) {
    var sk = SKIN[who] || '#c68a5e', s = D.oval(0, 3.3, 2.9, 0.8, 'rgba(8,30,26,.28)');
    if (who === 'gown') s += D.circ(0, -3.1, 1.6, '#3b2419') + D.circ(0, 0, 2.9, '#3b2419') + D.oval(0, 0.5, 2.3, 2.4, sk) + D.path('M-1.900 -1.500l.6 -1.300 .7 .8 .6 -1.200 .6 1.200 .7 -.8 .6 1.300z', '#ffd86b') + D.circ(-2.4, 1.6, 0.4, '#fff3b0') + D.circ(2.4, 1.6, 0.4, '#fff3b0');
    else if (who === 'umbrella') s += D.circ(0, 0, 2.7, sk) + D.path('M-3.600 -1.300h7.200q-.4 -.9 -1.700 -.9l-.3 -2.900q-1.600 -.7 -3.200 0l-.3 2.900q-1.300 0 -1.700 .9z', '#1b2430') + D.rect(-1.75, -2.9, 3.5, 0.7, '#b5213f');
    else if (who === 'accordion') s += D.circ(0, 0, 2.7, sk) + D.path('M-3 -1.200q.2 -2.600 3.600 -2.500 2.900 .3 2.500 2.100 -3 -1.200 -6.100 .4z', '#5a6b3a') + D.path('M-1.800 1.100q.9 -.9 1.800 0 .9 -.9 1.800 0 -.3 .8 -1.800 .3 -1.500 .5 -1.800 -.3z', '#5a2e1b');
    else if (who === 'pizza') s += D.circ(0, 0, 2.7, sk) + D.path('M-2.800 -1q0 -2.500 2.800 -2.500t2.800 2.500z', '#e4573d') + D.path('M.4 -1.500q3 -.2 3.800 .8 -1.800 .5 -3.800 .2z', '#b53a26');
    else s += D.circ(0, 0, 2.7, sk);
    return P.at(x, y, k || 1.2, s + eyes(0, 0.4, mood));
  };
  // what a guest carries, from angle a0 to a1. squash (0 to 1): how crumpled it is
  var gear = function (who, a0, a1, r0, r1) {
    var s = '', w = a1 - a0, i, n, a, p; if (w < 1) return '';
    if (who === 'gown') { n = Math.max(3, Math.round(w / 9)); for (i = 0; i < n; i++) { p = pt(a0 + (i + 0.5) * w / n, r1 - 1.9); s += D.circ(p[0], p[1], Math.min(2.6, w / n * 0.26 + 0.35), i % 2 ? '#ffb7c5' : '#ff9db1'); } s += wedge(a0, a1, r0, r1 - 1.7, '#e8577a') + wedge(a0, a1, r0 + (r1 - r0) * 0.52, r0 + (r1 - r0) * 0.6, '#ff9db1') + wedge(a0, a1, r0, r0 + 2.2, '#b52a52'); for (i = 1; i < n; i++) s += spoke(a0 + i * w / n, r0 + 2.4, r1 - 2.2, i % 2 ? '#c93c62' : '#ff86a0', 0.5); return s; }
    if (who === 'umbrella') { n = Math.max(2, Math.round(w / 22)); for (i = 0; i < n; i++) { a = a0 + i * w / n; var b = a + w / n, q = pt((a + b) / 2, r1 - 3.4); s += D.path('M' + xy(pt(a, r0)) + 'L' + xy(pt(a, r1)) + 'Q' + xy(q) + ' ' + xy(pt(b, r1)) + 'L' + xy(pt(b, r0)) + 'Z', i % 2 ? '#f7f2e4' : '#2d6fb7', 'stroke="#173a63" stroke-width=".35"'); } for (i = 0; i <= n; i++) { p = pt(a0 + i * w / n, r1); s += D.circ(p[0], p[1], 0.6, BRASS); } return s; }
    if (who === 'accordion') { n = Math.max(3, Math.round(w / 6)); for (i = 0; i < n; i++) s += wedge(a0 + i * w / n, a0 + (i + 1) * w / n, r0, r1 - (i % 2 ? 1.5 : 0.4), i % 2 ? '#7d1f2f' : '#d24a4a', 'stroke="#4d101c" stroke-width=".25"'); var e = Math.min(9, w * 0.16); s += wedge(a0, a0 + e, r0, r1 - 0.3, '#22262e') + wedge(a1 - e, a1, r0, r1 - 0.3, '#22262e'); for (i = 0; i < 5; i++) { a = r0 + 3 + i * (r1 - r0 - 5) / 4.4; p = pt(a0 + e / 2, a); s += D.circ(p[0], p[1], 0.55, '#ffffff'); p = pt(a1 - e / 2, a); s += D.circ(p[0], p[1], 0.55, '#ffd86b'); } return s; }
    s += wedge(a0, a1, r0, r1 - 0.3, '#c9803a') + wedge(a0, a1, r0, r1 - 3, '#ffd05c') + wedge(a0, a1, r1 - 4, r1 - 3, '#e8573a'); n = Math.round(w / 7); for (i = 0; i < n; i++) { a = a0 + 4 + (i * 0.618 + 0.2) % 1 * (w - 8); p = pt(a, r0 + 3.4 + (i * 0.7548 + 0.1) % 1 * (r1 - r0 - 10)); s += i % 3 === 2 ? D.oval(p[0], p[1], 0.9, 0.5, '#4f8a3c', 'transform="rotate(' + i * 47 + ' ' + f2(p[0]) + ' ' + f2(p[1]) + ')"') : D.circ(p[0], p[1], 1.35, '#c8402b') + D.circ(p[0] - 0.3, p[1] - 0.3, 0.45, '#e8735c'); } return s;
  };
  var BIRD = [{ a: '#1f9e6e', b: '#0f6f58', eye: '#1d4fbf', body: '#1b57c9' }, { a: '#f4ead2', b: '#d9c49a', eye: '#b5213f', body: '#fffaf0' }];
  var feather = function (a0, a1, c, first) { var w = a1 - a0, m = (a0 + a1) / 2, s = '', e, k; if (w < 0.4) return ''; e = pt(m, R - 5.4); k = clamp(w * 0.13, 0.35, 3); s += wedge(a0 + Math.min(0.5, w * 0.08), a1 - Math.min(0.5, w * 0.08), 5, R - 1.4, first ? P.light(c.a, 0.18) : c.a, 'stroke="' + (first ? '#ffcf4a' : c.b) + '" stroke-width="' + (first ? 0.9 : 0.5) + '"') + spoke(m, 6, R - 8, c.b, Math.min(0.7, w * 0.06)); if (w > 8) for (var i = 0; i < 4; i++) { var r = 11 + i * 2.8; s += bow(m - w * 0.3, m + w * 0.3, r, c.b, 0.35, 'opacity=".6"'); } return s + D.circ(e[0], e[1], k, '#ffcf4a') + D.circ(e[0], e[1], k * 0.7, '#27c3b0') + D.circ(e[0], e[1], k * 0.42, c.eye); };
  var quills = function (m, n, c) { var s = '', i, p; for (i = 0; i < n; i++) { p = pt(m + (i - (n - 1) / 2) * 7.5, R - 6.5); s += D.line(pt(m, 8)[0], pt(m, 8)[1], p[0], p[1], c.b, 1.7) + D.line(pt(m, 8)[0], pt(m, 8)[1], p[0], p[1], c.a, 0.9) + D.circ(p[0], p[1], 1.9, c.a, 'stroke="' + c.b + '" stroke-width=".4"') + D.circ(p[0], p[1], 1.2, '#ffcf4a') + D.circ(p[0], p[1], 0.7, c.eye); } return s; };
  var peacock = function (x, y, c, mood, z) { var s = D.oval(0, 3.6, 2.8, 0.8, 'rgba(8,30,26,.3)') + [-1.5, 0, 1.5].map(function (v) { return D.line(v * 0.3, -2.4, v, -5, c.b, 0.35) + D.circ(v, -5.1, 0.55, '#ffcf4a'); }).join('') + D.path('M-2.500 3.600q-.6 -7 2.500 -7t2.500 7z', c.body, 'stroke="' + P.dark('#1b57c9', 0.35) + '" stroke-width=".3"') + D.poly([[-0.7, 0.2], [0.7, 0.2], [0, 1.5]], '#f2a31b'); return P.at(x, y, z || 1.25, s + (mood === 'ouch' ? D.path('M-1.500 -1.400l.9 .8m0 -.8l-.9 .8M.6 -1.400l.9 .8m0 -.8l-.9 .8', 'none', 'stroke="#17131a" stroke-width=".4"') : D.circ(-0.95, -0.9, 0.62, '#ffffff') + D.circ(0.95, -0.9, 0.62, '#ffffff') + D.circ(-0.85, -0.85, 0.32, '#17131a') + D.circ(0.85, -0.85, 0.32, '#17131a'))); };
  var trunk = function (a0, a1, t) { var m = (a0 + a1) / 2, w = a1 - a0, p = pt(m, R - 7), s = wedge(a0 + 0.4, a1 - 0.4, 6, R - 1.4, '#a9713f', 'stroke="#5d3717" stroke-width=".6"') + wedge(a0 + 0.4, a1 - 0.4, 10.6, 12, '#5d3717') + wedge(a0 + 0.4, a1 - 0.4, R - 4, R - 2.8, '#5d3717'); return s + (t && w >= 14 ? D.text(p[0], p[1] + 1.4, t, 4, INK, 'middle', '#ffe7bd') : ''); };
  var couch = function (a0, a1, t) { var m = (a0 + a1) / 2, p = pt(m, 17), i, n = Math.max(2, Math.round((a1 - a0) / 26)), w = (a1 - a0) / n, s = wedge(a0 + 0.5, a1 - 0.5, 5, R - 1.4, '#7a2f63', 'stroke="#4c163c" stroke-width=".6"'); for (i = 0; i < n; i++) s += wedge(a0 + i * w + 1.6, a0 + (i + 1) * w - 1.6, 8, R - 7, '#a5478a', 'stroke="#c96fae" stroke-width=".4"'); return s + wedge(a0 + 0.5, a1 - 0.5, R - 6, R - 1.4, '#8f3a76', 'stroke="#4c163c" stroke-width=".4"') + D.text(p[0], p[1] + 1.8, t, 5, INK, 'middle', '#ffe3f4'); };
  var palm = function (a) { var p = pt(a, 16), s = '', i; for (i = 0; i < 9; i++) s += D.oval(p[0], p[1] - 3.3, 1.2, 3.4, i % 2 ? '#3f9d63' : '#2c7d4d', 'transform="rotate(' + i * 40 + ' ' + f2(p[0]) + ' ' + f2(p[1]) + ')"'); return D.circ(p[0], p[1], 3, '#c96f3b', 'stroke="#8a431c" stroke-width=".5"') + s + D.circ(p[0], p[1], 0.9, '#245f3c'); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(go); else if (then) then(); }; requestAnimationFrame(go); };

  /* ---------------------------------------------------------------- numbers */
  var side = function (t) { if (typeof t === 'number') return { a: 0, b: t }; var m = /^\s*(\d*)\s*x\s*(?:\+\s*(\d+))?\s*$/.exec(String(t)); return m ? { a: +(m[1] || 1), b: +(m[2] || 0) } : null; };
  var write = function (q) { return q.a ? (q.a > 1 ? q.a : '') + 'x' + (q.b ? ' + ' + q.b : '') : q.b + '°'; }, whole = function (q) { return q.b && q.a ? '(' + write(q) + ')' : q.a ? write(q) : String(q.b); };
  var SUM = { line: 180, corner: 90 }, taps = function (v) { return Math.floor(abs(v) / 10) + abs(v) % 10; };
  var span = function (q, x) { return q.a * x + q.b; };

  S.shell.add('revolvingdoor', function (spec) {
    return K.build('revolvingdoor', spec, {
      picks: ['🎩', '🧳', '👜', '🎺', '🛎️', '🌂'], pickKey: 'lost', pickLabel: 'Lost in the door last night', lines: ['What got lost in the door last night?', 'Spin the door. Tap 3 times.'], intro: 'Pick what got lost in the door. Then spin it out.', host: '🛎️', hostLabel: 'The doorman', emoji: '🛎️', done: 'Everybody is in. Nobody is sure how.', last: 'Last guests tonight. You run the door.', askSize: 4, cheerAt: [50, 60], height: 122, pickY: 108,
      like: function (r) { return r.kind; },
      read: function (o, name) {
        var no = function (t) { fail('revolvingdoor', name + ' ' + t); }, r = { turn: +o.turn || 0 }, i = 0, rel;
        if (o.next || typeof o.across === 'number') {
          var lone = !o.next; if (lone) o = Object.assign({}, o, { next: 180 - o.across });
          r.job = 'swing'; r.next = o.next; r.kind = o.square ? 'square' : o.sofa ? 'sofa' : Array.isArray(o.across) ? '' : lone ? 'cross' : o.across ? 'both' : 'next'; if (!r.kind) no('has two games in it. Use `next` or a feather round');
          r.sofa = o.sofa || 0; r.all = o.square ? 90 : 180; r.ans = r.all - r.sofa - r.next; r.trap = r.next; r.lo = 5; r.hi = r.all - r.sofa - 5; if (r.next % 1 || r.sofa % 1 || r.ans < 20 || r.ans > 160 || r.next < 20 || r.ans === r.trap) no('needs rooms from 20 to 160 degrees, and `next` must not be the same as the answer'); if (r.trap > r.hi) no('has a trap that does not fit in the door');
          if (r.kind === 'both' && o.across !== r.ans) no('needs `across` ' + r.ans + ', the partner of `next` on the straight pane'); r.g = o.guest; r.g2 = o.guest2; if ([r.g, r.g2].some(function (g) { return g && !NAME[g]; })) no('has a guest nobody knows');
          r.from = r.kind === 'square' ? 45 : r.kind === 'sofa' ? Math.round((180 - r.sofa) / 10) * 5 : 90; if (r.from === r.ans || r.from === r.trap) r.from += 10; if (o.fix) { r.fix = true; r.from = r.trap; } return r;
        }
        rel = o.across ? 'across' : o.line ? 'line' : o.corner ? 'corner' : no('needs `next`, `across`, `line` or `corner`'); r.job = 'tail'; r.kind = rel; r.p = side(o[rel][0]); r.q = side(o[rel][1]); if (!r.p || !r.q || !r.p.a || r.p.a > 5 || r.q.a > 5) no("needs two sides like '3x', 'x + 30' or a number, feathers first");
        var add = function (all) { return (all - r.p.b - r.q.b) / (r.p.a + r.q.a); }, same = function () { return (r.q.b - r.p.b) / (r.p.a - r.q.a); }; r.ans = rel === 'across' ? same() : add(SUM[rel]); r.trap = rel === 'across' ? add(180) : same();
        [r.ans, r.trap].forEach(function (v, i) { if (!(v >= 3 && v <= 60) || v % 1) no('gives x = ' + v + (i ? ' for the slip' : '') + '. It must be a whole number from 3 to 60'); }); if (r.ans === r.trap) no('has the same x for the slip');
        r.w1 = span(r.p, r.ans); r.w2 = span(r.q, r.ans); if ([r.w1, r.w2].some(function (w) { return w < 15 || w > 160; })) no('has a room under 15 or over 160 degrees'); r.lo = 0; r.hi = 60; r.from = 0; return r;
      },
      data: function (G) { return { v: G.r.from }; },
      say: function (G) { return G.r.job === 'swing' ? 'Swing the glass until the guest will fit. Then turn the door.' : 'Open the gold feather to x. Every feather copies it.'; },
      ask: function (G) {
        var r = G.r, g = who(G); if (r.fix) return r.kind === 'cross' ? 'The ' + NAME[g] + ' across needs ' + r.ans + '°. The doorman set your room to ' + r.trap + '°. Fix it.' : 'Next door needs ' + r.next + '°, so the doorman set your room to ' + r.trap + '° too. Fix it.'; if (r.kind === 'cross') return 'The ' + NAME[g] + ' straight across needs ' + r.ans + '°. Set your room so it fits.'; if (r.kind === 'next') return 'The ' + NAME[g] + ' next door needs ' + r.next + '°. Set your room so it fits.'; if (r.kind === 'both') return 'The ' + NAME[g] + ' needs ' + r.next + '°, the ' + NAME[who2(G)] + ' ' + r.ans + '°. Fit both.';
        if (r.kind === 'square') return 'You share a square corner. The ' + NAME[g] + ' needs ' + r.next + '°.'; if (r.kind === 'sofa') return 'A sofa takes ' + r.sofa + '° of your side. The ' + NAME[g] + ' needs ' + r.next + '°.';
        if (!G.teach && !G.demo) return 'The tails are ' + write(r.p) + ' and ' + write(r.q) + '. How far does one feather open?';
        return r.kind === 'across' ? 'Straight across: ' + write(r.p) + ' and ' + write(r.q) + '. How far does one feather open?' : r.kind === 'line' ? 'One straight pane: ' + write(r.p) + ' and ' + write(r.q) + '. How far does one feather open?' : 'One square corner: ' + write(r.p) + ' and ' + write(r.q) + '. How far does one feather open?';
      },
      action: 'Turn the door',
      win: function (G) { var r = G.r; if (r.kind === 'cross') return 'Straight across: ' + r.ans + '° and ' + r.ans + '°. Vertical angles are equal.'; if (r.job === 'swing') return r.kind === 'both' ? r.ans + '° + ' + r.next + '° = 180°. Straight across: ' + r.ans + '° again.' : (r.sofa ? r.sofa + '° + ' : '') + r.ans + '° + ' + r.next + '° = ' + r.all + '°. ' + (r.kind === 'square' ? 'Complementary.' : r.kind === 'sofa' ? 'One straight pane.' : 'Supplementary.'); var one = write(r.p).replace('°', ''), two = write(r.q).replace('°', ''); return one + (r.kind === 'across' ? ' = ' + two : ' + ' + two + ' = ' + SUM[r.kind]) + ', so x = ' + r.ans + '. The rooms: ' + r.w1 + '° and ' + r.w2 + '°.'; },
      why: function (G) { var r = G.r, one = r.p && write(r.p).replace('°', ''), two = r.q && write(r.q).replace('°', ''); if (r.kind === 'cross') return 'Straight across is the twin of your room. Nothing to take away.'; if (r.job === 'swing') return r.kind === 'square' ? 'Next door is not a copy of your room. The two share 90°.' : r.kind === 'sofa' ? 'Next door is not a copy of your room. All three share 180°.' : 'Next door is not a copy of your room. Two rooms on one straight pane share 180°.'; return r.kind === 'across' ? one + ' + ' + two + ' = 180? That is for side by side. Straight across is the same size.' : one + ' = ' + two + '? That is for straight across. Side by side they share ' + SUM[r.kind] + '°.'; },
      tell: function (G, d) { var r = G.r; if (d.v === r.trap) return null; if (r.kind === 'cross') return 'Straight across got ' + d.v + '°, just like your room. The ' + NAME[who(G)] + ' needs ' + r.ans + '°.'; if (r.job === 'swing') { var n = r.all - r.sofa - d.v; return 'Next door got ' + n + '°. The ' + NAME[who(G)] + ' needs ' + r.next + '°.'; } var a = span(r.p, d.v), b = span(r.q, d.v); return r.kind === 'across' ? 'x = ' + d.v + ' gives ' + a + '° and ' + b + '°. Straight across must be equal.' : 'x = ' + d.v + ' gives ' + a + '° and ' + b + '°. That is ' + (a + b) + '°, not ' + SUM[r.kind] + '°.'; },
      how: function (G) { var r = G.r; return r.job === 'swing' ? ['You run the room with the number.', 'Swing the glass and the room next door changes too.'] : ['The gold feather opens x degrees.', 'Every other feather copies it when the door turns.']; },
      lesson: function (G) {
        var r = G.r, n = taps(r.ans - r.from), p = write(r.p || { a: 1 }), q = r.q && write(r.q);
        if (r.kind === 'cross') return ['Two straight panes make an X. Straight across is the twin of your room.', { at: n, say: 'So your room is ' + r.ans + '° too.' }];
        if (r.job === 'swing') return [r.kind === 'square' ? 'Side by side in a square corner: together 90°.' : 'Side by side on one straight pane: together 180°.', { at: n, say: (r.sofa ? 'Take away the sofa and the ' + NAME[who(G)] + ': ' : 'Take away the ' + NAME[who(G)] + ': ') + r.all + ' − ' + (r.sofa ? r.sofa + ' − ' : '') + r.next + ' = ' + r.ans + '.' }].concat(r.kind === 'both' ? ['Straight across is the twin of your room: ' + r.ans + '°.'] : []);
        if (r.kind === 'across') return ['Two straight panes make an X. Straight across is equal.', 'So ' + p.replace('°', '') + ' = ' + q.replace('°', '') + '.', { at: n, say: r.q.a ? 'Take away ' + write({ a: r.q.a, b: 0 }) + (r.p.b ? ' and ' + r.p.b : '') + ' on both sides: ' + write({ a: r.p.a - r.q.a, b: 0 }) + ' = ' + (r.q.b - r.p.b) + '. x = ' + r.ans + '.' : 'x = ' + (r.p.b ? '(' + r.q.b + ' − ' + r.p.b + ')' : r.q.b) + ' ÷ ' + r.p.a + ' = ' + r.ans + '.' }];
        return ['Side by side ' + (r.kind === 'line' ? 'on one straight pane: together 180°.' : 'in a square corner: together 90°.'), 'So ' + p + ' + ' + q.replace('°', '') + ' = ' + SUM[r.kind] + '.', { at: n, say: write({ a: r.p.a + r.q.a, b: 0 }) + ' = ' + (SUM[r.kind] - r.p.b - r.q.b) + ', so x = ' + r.ans + '.' }];
      },
      steps: function (G, slip) { if (slip && G.r.fix) return [{ tap: 'more' }, { tap: 'less' }]; var r = G.r, v = (slip ? r.trap : r.ans) - r.from, out = [], big = Math.floor(abs(v) / 10), one = abs(v) % 10; if (big) out.push({ tap: v < 0 ? 'less10' : 'more10', times: big }); if (one) out.push({ tap: v < 0 ? 'less' : 'more', times: one }); return out; },
      check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.trap; }, ready: function (r, d) { return d.moved && (r.job === 'swing' || d.v > 0); },
      scene: scene
    });
  });
  function who(G) { return G.r.g || GUESTS[G.index % 4]; }
  function who2(G) { var g = who(G); return G.r.g2 || GUESTS[(GUESTS.indexOf(g) + 1) % 4]; }

  function scene(X) {
    var r = X.r, d = X.d, st = X.stage, G = X.G, V = K.view(X, 0, 24, 100, 78, 3, true), t0 = r.turn, swing = r.job === 'swing', g1 = swing && r.kind !== 'cross' ? who(G) : '', g2 = r.kind === 'both' ? who2(G) : r.kind === 'cross' ? who(G) : '', open = -1, live = function () { return X.started() && !X.won(); }, spinning = 0, warm = 0;
    var came = X.memo.came || (X.memo.came = []);

    /* ---- the warm-up: spin the door, and out flies what was lost */
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 58, h: 58, x: CX, y: CY, label: 'The door', hand: [62, 72], onTap: function (n) {
      sound('chop'); var from = warm; tween(X, 620, function (k) { warm = from + (1 - Math.pow(1 - k, 3)) * 180 * n; draw(); });
      if (n < 3) fx.fly(st, ['🧤', '🧦', '🔑'][n], [CX, CY], [n === 1 ? 12 : 88, 40], { size: 9, spin: 400, ms: 700 }); else { fx.boom(st, 'star', CX, CY, { n: 20 }); }
      fx.fly(st, X.pick(), [CX, CY], [[14, 88], [88, 84], [50, 20]][n - 1], { size: 8 + n * 3, spin: 500, ms: 800, high: 24 });
    } });

    /* ---- hands: swing the pane or open the first feather */
    var shut = function () { open = -1; };
    var set = function (v) { v = clamp(v, r.lo, r.hi); if (v === d.v) return false; shut(); d.v = v; d.moved = true; return true; };
    var by = function (dv) { return function () { if (set(d.v + dv)) sound(abs(dv) > 1 ? 'pop' : 'tick'); else sound('no'); }; };
    [['less10', '−10°', 13, -10, 'Ten degrees less'], ['less', '−1°', 37.6, -1, 'One degree less'], ['more', '+1°', 62.4, 1, 'One degree more'], ['more10', '+10°', 87, 10, 'Ten degrees more']].forEach(function (k) { X.key(k[0], k[1], k[2], 22.5, false, k[4], by(k[3]), 5, 111); });
    var aim = function (x, y) { return Math.atan2(CY - y, x - CX) / RAD - t0; }, near = function (a) { return ((a + 180) % 360 + 360) % 360 - 180; }, hold = null;
    K.touch(st, { x: 14, y: 29, w: 72, h: 65, z: 8, dir: 'turn', relative: true, on: live, at: function () { return open >= 0 ? null : pt(t0 + d.v, R - 1.500); },
      start: function (p) { var a = aim(p[0], p[1]), far = Math.sqrt(Math.pow(p[0] - CX, 2) + Math.pow(p[1] - CY, 2)), e1 = near(a - d.v), full = swing && (r.kind === 'next' || r.kind === 'both' || r.kind === 'cross'), e2 = near(a - d.v - 180); hold = far < 5 || far > R + 8 ? null : full && abs(e2) < abs(e1) ? e2 + 180 : e1; if (hold == null) K.nope(st, p[0], p[1]); },
      value: function () { return hold == null ? NaN : d.v; }, want: function (x, y) { if (hold == null) return null; var v = d.v + near(aim(x, y) - hold - d.v); return clamp(Math.round(v / 5) * 5, r.lo, r.hi); }, set: function (v) { if (set(v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });

    /* ---- the rooms, as [from, to] */
    var rooms = function () { var v = d.v; return r.kind === 'square' ? { me: [0, v], next: [v, 90] } : r.kind === 'sofa' ? { me: [0, v], next: [v, 180 - r.sofa], sofa: [180 - r.sofa, 180] } : { me: [0, v], next: [v, 180], across: [180, 180 + v] }; };
    var tails = function () { var a = r.w1; return r.kind === 'across' ? [[0, a], [180, 180 + a]] : [[0, a], [a, a + r.w2]]; };
    var mid = function (q) { return t0 + (q[0] + q[1]) / 2; }, cracks = function (a) { var s = '', i; for (i = 0; i < 4; i++) { var p = pt(a, 10 + i * 4.6); s += D.path('M' + xy(p) + 'l' + [2.2, -1.8, 1.6, -2.4][i] + ' ' + [-1.6, -1.4, 1.8, 1.2][i] + 'l' + [-0.4, -1.4, 1.4, -0.6][i] + ' ' + [-1.5, 0.8, 0.6, 1.7][i], 'none', 'stroke="#ffffff" stroke-width=".55"'); } return s; };

    /* ---- a guest in a room: waiting with everything folded, or spread out to its true size */
    var guest = function (g, room, need, k) {
      var a0 = t0 + room[0], a1 = t0 + room[1], w = room[1] - room[0], m = (a0 + a1) / 2, h = headAt(m, w), s = '', fits = w === need;
      if (k < 0) { s = gear(g, m - 5, m + 5, 9, R - 4.5); return s + face(g, h[0], h[1], 'ok'); }
      var n = Math.max(8, need * k), from = fits ? a0 : w > need ? m - n / 2 : a0; if (w < need) from = room === rooms().across ? a0 : a1 - n; s = gear(g, from, from + n, 5.5, R - 1);
      return s + (w < need && k > 0.6 ? cracks(from === a0 ? a1 : a0) : '') + face(g, h[0], h[1], fits ? 'yay' : 'ouch');
    };
    var tail = function (q, room, c, k, x, first) {
      var s = '', i, a0 = t0 + room[0], a1 = t0 + room[1], h = headAt((a0 + a1) / 2, room[1] - room[0]); if (q.b) s += q.a ? trunk(a1 - q.b, a1, q.b + '°') : couch(a0, a1, q.b + '°'); if (!q.a) return s;
      if (k < 0 || !x) { var lead = first && x > 0 ? x : 0, rest = q.a - (lead ? 1 : 0), room0 = a0 + lead, room1 = a1 - (q.b || 0); if (rest) s += quills(room1 - room0 > 8 ? (room0 + room1) / 2 : a0 + (room[1] - room[0]) / 2, rest, c); if (lead) s += feather(a0, a0 + lead, c, true); } else for (i = q.a - 1; i >= 0; i--) { var w = first && !i ? x : x * k; s += feather(a0 + i * x * k, a0 + i * x * k + w, c, first && !i); }
      var end = q.a * x, space = room[1] - room[0] - q.b, off = k >= 0 && end !== space; return s + (k > 0.7 && end > space ? cracks(q.b ? a1 - q.b : a1) : '') + peacock(h[0], h[1], c, off && open > 0.7 && x ? 'ouch' : 'ok');
    };
    var share = function () { var help = (X.demo || X.help || X.won()) && X.started(), s = ''; if (!help) return ''; var full = r.kind === 'square' || r.kind === 'corner' ? 90 : 180, o = { bg: '#1c7a66', line: '#0f5546', ink: '#ffffff', size: 3.6 };
      if (r.kind === 'across') { var q = tails(); return bow(t0 + q[0][0], t0 + q[0][1], R + 1.9, '#1c7a66', 1.3) + bow(t0 + q[1][0], t0 + q[1][1], R + 1.9, '#1c7a66', 1.3) + (X.won() ? '' : sign(t0 + (q[0][1] + 180) / 2, 'across: equal', o)); }
      if (r.kind === 'cross') { var m = rooms(); return bow(t0 + m.me[0], t0 + m.me[1], R + 1.9, '#1c7a66', 1.3) + bow(t0 + m.across[0], t0 + m.across[1], R + 1.9, '#1c7a66', 1.3) + (X.won() ? '' : sign(mid(m.next), 'across: equal', o)); }
      s = bow(t0, t0 + full, R + 1.9, '#1c7a66', 1.3); return X.won() ? s : s + sign(swing && full === 180 && !r.sofa ? t0 + (d.v + 540) / 2 : t0 + full / 2 + 180, 'together ' + full + '°', o); };

    // the corner for x that is not taken by a sign
    var low = function (q) { var far = function (a) { var g = near(a - 220), h = near(a - 320); return [abs(g), abs(h)]; }, a = far(mid(q[0])), b = r.q.a ? far(mid(q[1])) : [180, 180]; return Math.min(a[0], b[0]) >= Math.min(a[1], b[1]); };
    var draw = function () {
      var s = '', on = X.started(), q, k = open, c1 = P.grad(['#2b7a68', '#17503f']), i, x = d.v, all = open >= 0 || X.won(), shy = !all && !(X.demo || X.help);
      // the ring, the carpet and the lobby line of guests who made it
      s += c1.def + D.oval(CX, CY + 1.6, R + 3, R + 3, 'rgba(70,40,10,.22)') + D.circ(CX, CY, R + 2.6, BRASS) + D.circ(CX, CY, R + 1.9, '#f6dc9c') + D.circ(CX, CY, R + 0.6, BRASS2) + D.circ(CX, CY, R, c1.url) + bow(0, 359, R - 2.6, '#3f9a83', 0.4, 'opacity=".7"');
      s += D.rect(0, 97.6, 100, 4.4, '#b5213f') + D.rect(0, 97.6, 100, 0.6, BRASS) + D.rect(0, 101.4, 100, 0.6, BRASS);
      if (!on) { V.set(s + '<g transform="rotate(' + f2(warm) + ' ' + CX + ' ' + CY + ')">' + glass(20, true) + glass(110, true) + '</g>' + palm(65) + palm(245) + hub() + (X.step() === 1 ? pill(CX, CY + 15, 'Spin me', { size: 4.4 }) : '')); return; }
      came.forEach(function (g, i) { var gx = 5.5 + i * 8.1; s += /^bird/.test(g) ? peacock(gx, 95.8, BIRD[+g[4]], 'ok', 1) : face(g, gx, 96, 'yay', 1.05); });
      s += '<g data-door="1">';
      if (swing) {
        q = rooms(); s += wedge(t0 + q.me[0], t0 + q.me[1], 2, R - 0.4, '#8fd9bf', 'opacity=".85"');
        if (r.kind === 'square') s += palm(t0 + 135) + palm(t0 + 225) + palm(t0 + 315); else if (r.kind === 'sofa') s += couch(t0 + q.sofa[0], t0 + q.sofa[1], r.sofa + '°') + palm(t0 + 225) + palm(t0 + 315); else s += (g2 ? '' : palm(mid(q.across))) + (g1 ? '' : palm(mid(q.next)) + palm(mid(q.next) + 180));
        var glassy = glass(t0, true) + (r.kind === 'square' ? glass(t0 + 90, true) + glass(t0 + x, false, true) : r.kind === 'sofa' ? glass(t0 + 180 - r.sofa, false) + glass(t0 + x, false, true) : glass(t0 + x, true, true)), jam = all && g1 && q.next[1] - q.next[0] < r.next || (all && g2 && x < r.ans);
        var people = (g1 ? guest(g1, q.next, r.next, X.won() ? 1 : k) : '') + (g2 ? guest(g2, q.across, r.ans, X.won() ? 1 : k) : ''); s += jam ? glassy + people : people + glassy;
        if (r.kind === 'square') { var z = 3.6, m = [pt(t0, z), pt(t0 + 45, z * 1.414), pt(t0 + 90, z)]; s += D.path('M' + xy(m[0]) + 'L' + xy(m[1]) + 'L' + xy(m[2]), 'none', 'stroke="#ffffff" stroke-width=".7"'); }
        s += hub() + '</g>'; var n = pt(mid(q.me), x < 26 ? 20.5 : 16.5); s += pill(n[0], n[1], x + '°', { size: 4.8, bg: '#16201d', ink: '#ffd86b' });
        s += share() + (g1 ? sign(mid(q.next), 'needs ' + r.next + '°') : '') + (g2 ? sign(mid(q.across), 'needs ' + r.ans + '°') : '');
      } else {
        q = tails(); var kk = X.won() ? 1 : k >= 0 ? k : shy ? -1 : 1, w1 = r.w1, over = kk > 0 && (r.p.a * x * kk > r.w1 - r.p.b + 0.01 || r.q.a * x * kk > r.w2 - r.q.b + 0.01);
        if (r.kind === 'across') s += palm(t0 + (w1 + 180) / 2) + palm(t0 + (w1 + 540) / 2); else if (r.kind === 'line') s += palm(t0 + 225) + palm(t0 + 315); else s += palm(t0 + 135) + palm(t0 + 225) + palm(t0 + 315);
        var panes = glass(t0, true) + (r.kind === 'across' ? glass(t0 + w1, true) : glass(t0 + w1, false) + (r.kind === 'corner' ? glass(t0 + 90, true) : '')), birds = tail(r.p, q[0], BIRD[0], kk, x, true) + tail(r.q, q[1], BIRD[1], kk, x, false); s += over ? panes + birds : birds + panes;
        if (r.kind === 'corner') { var z2 = 3.6, m2 = [pt(t0, z2), pt(t0 + 45, z2 * 1.414), pt(t0 + 90, z2)]; s += D.path('M' + xy(m2[0]) + 'L' + xy(m2[1]) + 'L' + xy(m2[2]), 'none', 'stroke="#ffffff" stroke-width=".7"'); }
        s += hub() + '</g>' + share() + sign(mid(q[0]), write(r.p), { size: 4.8 }) + (r.q.a ? sign(mid(q[1]), write(r.q), { size: 4.8 }) : '') + pill(low(q) ? 11 : 89, 92, 'x = ' + x + '°', { size: 4.8, bg: '#16201d', ink: '#ffd86b' });
      }
      V.set(s); if (spinning) turnTo(spinning);
    };
    var hub = function () { return D.circ(CX, CY, 3, BRASS2) + D.circ(CX, CY - 0.2, 2.6, BRASS) + D.circ(CX - 0.7, CY - 0.9, 0.8, '#fff0c0'); };
    var turnTo = function (a) { var e = V.sprite.el.querySelector('[data-door]'); if (e) e.setAttribute('transform', 'rotate(' + f2(a) + ' ' + CX + ' ' + CY + ')'); };
    var show = function (then) { tween(X, 420, function (k) { open = Math.max(0.05, k < 1 ? k * 1.08 : 1); if (open > 1) open = 1; draw(); }, then); };
    return {
      draw: draw,
      point: function () { if (open >= 0) return null; if (!X.help && !X.demo) return X.teach && !d.moved ? pt(t0 + d.v + (swing ? 17 : 14), R - 11) : null; if (d.v === r.ans) return null; var v = r.ans - d.v; return abs(v) >= 10 ? [v < 0 ? 17 : 91, 118] : [v < 0 ? 41 : 66, 118]; },
      miss: function () {
        var small, big; if (swing) { var n = r.all - r.sofa - d.v; small = (!!g1 && n < r.next) || (!!g2 && d.v < r.ans); big = !small; } else { small = r.p.a * d.v > r.w1 - r.p.b; big = !small; }
        show(function () { if (X.won()) return; sound(small ? 'chop' : 'toot'); if (small) { fx.shake(st, 1); fx.boom(st, 'smoke', CX, CY - 10, { n: 10 }); } else if (swing) fx.boom(st, 'petal', CX, CY, { n: 16, colors: ['#ffffff', '#c9e8f5'] }); else fx.boom(st, 'petal', CX, CY - 6, { n: 26, colors: ['#1f9e6e', '#27c3b0', '#ffcf4a', '#f4ead2'] }); });
        X.say(swing ? small ? 'Jammed! The ' + NAME[g2 && d.v < r.ans ? g2 : g1] + ' is stuck in the glass.' : 'There is a draft in here. Hats are leaving.' : small ? 'Feathers through the glass! Somebody sneezed.' : 'A draft gets in. There go the feathers.');
        X.later(5200, shut);
      },
      begin: function () { draw(); },
      win: function () {
        shut(); (swing ? [g1, g2].filter(Boolean) : ['bird0'].concat(r.q.a ? ['bird1'] : [])).forEach(function (g) { if (came.length < 12) came.push(g); });
        show(function () { sound('ding'); fx.boom(st, 'spark', CX, CY, { n: 26 }); tween(X, 1500, function (k) { spinning = 720 * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); turnTo(spinning); }, function () { spinning = 0; turnTo(0); fx.boom(st, 'confetti', CX, CY, { n: 30 }); if (X.index === X.total - 1) fx.finale(X, ['#b5213f', '#d8a13a', '#1c7a66']); }); });
        X.say(X.index === X.total - 1 ? 'Everybody turns! The lobby is full.' : swing ? 'A perfect fit. Round we go.' : 'Every feather touches glass. Round we go.');
      }
    };
  }
})();
