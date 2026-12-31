/* Sidekick game shell: penthouse. Penthouse Truce, two old towers above an evening city (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Madame Quill and Mr. Boom own a tower each and have not spoken since 1987. Every floor in town is x meters high. Two jobs, two pictures:
     kind: 'level', eq: '5x − 3 = 2x + 12'      both roofs carry one dinner table. On the plan the child knocks floors (x) and meters (1) out from under the towers or jacks
                                them up, until one tower is only floors and the other only meters: 3x = 15. Then sets how high one floor is. The real towers rise with
                                that number, out of the equation as it was, and the table is level or the soup slides. − 3 is a tower that stands 3 m deep in the
                                ground. The trap makes itself: x taken off one tower only, 5x = 15. eq: ax ± b = cx ± d or b − x = cx + d, a and c up to 6, numbers
                                up to 20. The answer and the slip must be whole numbers up to 14
     kind: 'floor', eq: '2/3x + 1 = 5'          part of a floor is as long as a known wall. Pull the wall to 4 m, slice it in 2 equal slabs, crane 3 of them up: 6 m. Then the
                                new tenant moves in, who never takes off his stilts. The trap makes itself: only times 3 (12 m, he gets lost in there) or only ÷ 2 (2 m)
                                eq: p/qx, 0.4x or 1.5x, then ± a number, = a number up to 24. The top of the fraction is 2 to 6, the bottom 2 to 10, the answer up to 30
   Round keys: kind, eq; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), soups (six emoji: what is for dinner), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PAPER = '#0f4468', CHALK = '#cdeeff', ROSE = '#e58e73', MINT = '#7fd1be', serial = 0;
  var T = K.look('penthouse', { sound: 'pluck|-4', fx: 'thud', host: '🍲', sleek: { bg: ['#123845', '#8c4a49'], acc: '#ffcf70', acc2: '#7fd1be', pattern: 'none', crew: { style: 'crop', gear: 'none', skin: '#c68a5e', hair: '#1d1a22', top: '#14181f' } },
    art: function (p) { var s = '', i, x = -4, h, r = 7; for (i = 0; i < 17; i++) { r = (r * 37 + 11) % 97; h = 16 + r % 34; s += D.rect(x, p.T - h - 26, 5 + r % 5, h + 30, '#0e2c38', 0.400, 'opacity=".55"'); if (r % 3) s += D.rect(x + 1.500, p.T - h - 22, 1, 1.400, '#ffcf70', 0, 'opacity=".55"') + D.rect(x + 3.300, p.T - h - 16, 1, 1.400, '#ffcf70', 0, 'opacity=".4"'); x += 5.500 + r % 4; } return P.glow(82, p.top - 6, 20, '#ffd9a0', 0.350) + D.circ(82, p.top - 6, 5, '#ffe6bd') + s; } });
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, abs = Math.abs;
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var xs = function (n) { return abs(n) === 1 ? 'x' : abs(n) + 'x'; }, side = function (s, m) { return !s ? String(m) : s < 0 ? (m ? m + ' − ' + xs(s) : '−' + xs(s)) : xs(s) + (m ? (m < 0 ? ' − ' : ' + ') + abs(m) : ''); };
  var did = function (s, m) { var o = []; if (s) o.push((s < 0 ? '− ' : '+ ') + xs(s)); if (m) o.push((m < 0 ? '− ' : '+ ') + abs(m)); return o.join('  '); };

  // ---- the two of them, sitting. (x, y) is the seat, 14 tall. who 0: Madame Quill, 1: Mr. Boom. look: 1 or -1, which way. o: mood, wet (soup in the lap)
  var owner = function (x, y, s, who, look, o) {
    o = o || {}; var sk = who ? '#e8b48f' : '#8d5a3b', t = '', wow = o.mood === 'wow', yay = o.mood === 'yay';
    t += D.path('M-4.500 0q-1 -7.500 4.500 -7.500t4.500 7.500z', who ? '#2d5f73' : '#a8324f') + (who ? D.poly([[-1.200, -7.200], [1.200, -7.200], [0, -3]], '#ffffff') + D.poly([[-1.600, -6.600], [0, -5.900], [-1.600, -5.200]], '#ffcf70') + D.poly([[1.600, -6.600], [0, -5.900], [1.600, -5.200]], '#ffcf70') : [-2, -1, 0, 1, 2].map(function (i) { return D.circ(i * 0.900, -6.200 + (2 - abs(i)) * 0.450, 0.500, '#ffffff'); }).join(''));
    t += D.circ(0, -10.500, 3.700, sk) + D.circ(look * 3.400, -10.100, 0.900, sk);
    if (who) t += D.path('M-2.900 -8.600q' + (1.500 + look * 1.200) + ' -2 ' + (2.900 + look * 0.600) + ' 0q1.500 -1.800 3.600 .3', 'none', 'stroke="#f3f0ea" stroke-width="1.500"') + D.path('M-3.700 -11q-.8 1 -.3 2M3.700 -11q.8 1 .3 2', 'none', 'stroke="#f3f0ea" stroke-width="1.100"') + D.circ(look * 1.200, -11.200, 1.450, 'none', 'stroke="#ffcf70" stroke-width=".45"');
    else t += D.path('M-3.900 -10.200q-.6 -4.800 3.900 -4.800t3.900 4.800q-1.600 -2.600 -3.900 -2.600t-3.900 2.600z', '#dfe3ea') + D.circ(-look * 0.800, -15.600, 2, '#dfe3ea') + D.circ(look * 1.200 - 2.300, -8.800, 0.500, '#ffcf70');
    t += wow ? D.circ(look * 0.200 - 0.900, -11, 0.850, '#ffffff') + D.circ(look * 0.200 + 1.500, -11, 0.850, '#ffffff') + D.circ(look * 0.200 - 0.900, -11, 0.400, '#14181f') + D.circ(look * 0.200 + 1.500, -11, 0.400, '#14181f') : yay ? D.path('M' + (look * 0.600 - 1.700) + ' -10.900q.7 -1 1.400 0M' + (look * 0.600 + 0.600) + ' -10.900q.7 -1 1.400 0', 'none', 'stroke="#14181f" stroke-width=".55"') : D.path('M' + (look * 0.900 - 1.500) + ' -11h1.200M' + (look * 0.900 + 0.700) + ' -11h1.200', 'none', 'stroke="#14181f" stroke-width=".6"');
    if (!who) t += yay ? D.path('M-1 -8.700q1.200 1.300 2.400 0', 'none', 'stroke="#5e2418" stroke-width=".55"') : D.path(wow ? 'M0 -8.900a.6 .7 0 1 0 1.200 0a.6 .7 0 1 0 -1.200 0' : 'M-.6 -8.300h1.800', wow ? '#5e2418' : 'none', 'stroke="#5e2418" stroke-width=".5"');
    if (o.wet) t += D.path('M-5 -1.500q1 -4 5 -3.500t5 3q1 2.500 -1 2.500h-8q-2 0 -1 -2z', '#ff9f43') + D.circ(-2, -2.200, 0.900, '#7cb518') + D.circ(2, -1.600, 0.800, '#ffe27a') + D.path('M-3 -14.500q3 -2.500 6 0l-.8 1.300q-2.200 -1.200 -4.400 0z', '#ff9f43');
    return P.at(x, y, s, t, o.more);
  };
  // ---- the tenant on stilts, h tall with his hat, feet at (x, y). o: bend 0 to 1, mood
  var tenant = function (x, y, h, o) {
    o = o || {}; var s = Math.min(1, h / 24), top = h / s, t = '', wow = o.mood === 'wow', yay = o.mood === 'yay', b = o.bend || 0, hip = top - 17;
    t += D.path('M-1.700 ' + -hip + 'L-2.600 0h1.900L.1 ' + -hip + 'zM.2 ' + -hip + 'L1.200 0h1.900L2.100 ' + -hip + 'z', '#d9a35f', 'stroke="#8a5a2a" stroke-width=".35"') + D.path('M-2.300 ' + (-hip - 1) + 'l-.7 ' + hip * 0.720 + 'h2.700l.4 ' + -hip * 0.500 + 'l.5 ' + hip * 0.500 + 'h2.900l-.7 ' + -hip * 0.720 + 'z', '#33506e') + D.line(-1.500, -hip * 0.900, -1.900, -hip * 0.350, '#5f7f9f', 0.350) + D.line(1.900, -hip * 0.900, 2.400, -hip * 0.350, '#5f7f9f', 0.350);
    var up = '<g transform="translate(0 ' + -hip + ') rotate(' + b * 100 + ')">' + D.path('M-3 1q-.6 -8 3 -8t3 8z', '#c9485b') + D.path('M-2.800 -5q-3 2 ' + (yay ? '-4 -4' : '-2.400 5') + 'M2.800 -5q3 2 ' + (yay ? '4 -4' : '2.400 5'), 'none', 'stroke="#c9485b" stroke-width="1.500"') + D.circ(0, -9.300, 2.500, '#f0c3a0') + D.path('M-2.500 -9.700q-.3 -1.900 .7 -2.300M2.500 -9.700q.3 -1.900 -.7 -2.300', 'none', 'stroke="#7a4a22" stroke-width=".8"') + (wow ? D.circ(-0.900, -9.700, 0.600, '#ffffff') + D.circ(0.900, -9.700, 0.600, '#ffffff') + D.circ(-0.900, -9.700, 0.300, '#14181f') + D.circ(0.900, -9.700, 0.300, '#14181f') + D.oval(0, -7.900, 0.500, 0.600, '#5e2418') : D.circ(-0.900, -9.600, 0.350, '#14181f') + D.circ(0.900, -9.600, 0.350, '#14181f') + D.path('M-1 -8.200q1 .9 2 0', 'none', 'stroke="#5e2418" stroke-width=".4"')) + (o.bare ? '' : D.rect(-3.300, -12, 6.600, 0.900, '#14181f', 0.400) + D.rect(-2.100, -17, 4.200, 5.300, '#14181f', 0.400) + D.rect(-2.100, -13, 4.200, 0.900, '#c9485b')) + '</g>';
    return P.at(x, y, s, t + up);
  };
  var hat = function (x, y, s) { return P.at(x, y, s, D.rect(-3.300, -0.900, 6.600, 0.900, '#14181f', 0.400) + D.rect(-2.100, -6, 4.200, 5.300, '#14181f', 0.400) + D.rect(-2.100, -1.900, 4.200, 0.900, '#c9485b')); };
  // the sum on its sign, with real fractions. sz: size
  var sign = function (parts, x, y, sz, c) { var w = parts.map(function (q, i) { return (i === parts.length - 1 && i > 1 ? 2.200 : 0) + (Array.isArray(q) ? Math.max(String(q[0]).length, String(q[1]).length) * sz * 0.500 + 1 : String(q).length * sz * 0.560); }), all = w.reduce(function (a, b) { return a + b; }, 0), at = x - all / 2, s = ''; parts.forEach(function (q, i) { s += Array.isArray(q) ? D.frac(at + w[i] / 2, y - sz * 0.330, q[0], q[1], sz * 0.660, c) : K.txt(at + w[i] / 2, y, q, sz, c, 'middle', ' xml:space="preserve"'); at += w[i]; }); return s; };

  var one = function (t, no) { var m = /^(-?\d*)x(?: ([+-]) (\d+))?$/.exec(t), n = /^(\d+) - (\d*)x$/.exec(t); if (m) return [m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1], m[3] ? (m[2] === '-' ? -1 : 1) * +m[3] : 0]; if (n) return [-(n[2] || 1), +n[1]]; var z = /^(\d+) \+ (\d*)x$/.exec(t); if (z) return [+(z[2] || 1), +z[1]]; if (/^\d+$/.test(t)) return [0, +t]; no('cannot read "' + t + '"'); };
  var KIND = {
    // ------------------------------------------------------------------ one table on two roofs
    level: {
      read: function (o, no) {
        var t = String(o.eq || '').replace(/−/g, '-').split(' = '); if (t.length !== 2) no('needs `eq`, like "5x − 3 = 2x + 12"'); var L = one(t[0], no), R = one(t[1], no), hi = L[0] > R[0] ? 0 : 1, A = [L, R][hi], B = [L, R][1 - hi];
        if (A[0] === B[0] || !B[0] || A[0] > 6 || B[0] < -2 || Math.max(abs(L[1]), abs(R[1])) > 20) no('needs x on both sides, not the same number of them, up to 6x and up to 20 meters'); var N = B[1] - A[1], ans = N / (A[0] - B[0]), slip = N / A[0];
        if (!int(ans, 1, 14) || !int(slip, 1, 14) || ans === slip) no('must give whole numbers up to 14 for the answer and the slip, not ' + ans + ' and ' + slip); if (A[0] * slip + A[1] < 0 || B[0] * slip + B[1] < 0 || B[0] * ans + B[1] <= 0) no('gives a tower that is not there');
        return { s: [L[0], R[0]], m: [L[1], R[1]], hi: hi, lo: B[0], N: N, n: A[0] - B[0], ans: ans, slip: slip, text: side(L[0], L[1]) + ' = ' + side(R[0], R[1]), sort: B[0] < 0 ? 'hole' : hi ? 'right' : A[1] < 0 ? 'sunk' : 'plus' };
      },
      data: function (r) { return { s: r.s.slice(), m: r.m.slice(), x: 0 }; }, action: 'Dinner!',
      say: 'Tap or swipe a tower to knock pieces out. The keys jack it up. The table must stay level.', ask: function (r) { return 'Every floor is x meters high. How high is one?'; },
      win: function (r) { return 'x = ' + r.ans + ': ' + (r.s[0] * r.ans + r.m[0]) + ' m on the left, ' + (r.s[1] * r.ans + r.m[1]) + ' m on the right. Level.'; },
      why: function (r) { return r.lo > 0 ? 'You took ' + xs(r.lo) + ' off one tower only. Level stays level if both lose the same.' : 'You put ' + xs(r.lo) + ' under one tower only. Level stays level if both get the same.'; },
      tell: function (r, d) { if (KIND.level.trap(r, d)) return null; var a = d.s[0] - r.s[0], b = d.s[1] - r.s[1], p = d.m[0] - r.m[0], q = d.m[1] - r.m[1]; if (a !== b) return 'The floors: ' + (did(a, 0) || 'nothing') + ' on the left, ' + (did(b, 0) || 'nothing') + ' on the right. Do the same to both.'; if (p !== q) return 'The meters: ' + (did(0, p) || 'nothing') + ' on the left, ' + (did(0, q) || 'nothing') + ' on the right. Do the same to both.'; return pure(d) >= 0 ? xs(r.n) + ' = ' + r.N + '. So how high is one floor?' : 'Try it on the plan: only floors on one side, only meters on the other.'; },
      how: function () { return ['Knock pieces out of a tower, or jack it up.', { at: 1, say: 'We want only floors on one side, only meters on the other.' }, { at: 4, say: 'Then set how high one floor is.' }]; },
      lesson: function (r) { var c = abs(r.lo), m = r.m[r.hi], k = 2 * c; return [{ at: 0, say: (r.lo > 0 ? 'Take ' : 'Add ') + xs(c) + (r.lo > 0 ? ' off both towers.' : ' to both towers.') + ' Still level.' }].concat(m ? [{ at: k, say: 'Now ' + (m > 0 ? 'take ' + m + ' off both.' : 'add ' + -m + ' to both.') }] : [], [{ at: k + 2 * abs(m), say: xs(r.n) + ' = ' + r.N + ', so one floor is ' + r.N + ' ÷ ' + r.n + ' = ' + r.ans + ' m.' }]); },
      steps: function (r, slip) { var out = [], c = abs(r.lo), m = r.m[r.hi], sd = 'LR', push = function (id, n) { if (n) out.push(n > 1 ? { tap: id, times: n } : { tap: id }); }; [r.hi, 1 - r.hi].forEach(function (i) { if (slip && i === r.hi) return; push((r.lo > 0 ? 'knock' : 'plus') + 'X' + sd[i], c); }); [r.hi, 1 - r.hi].forEach(function (i) { push((m > 0 ? 'knock' : 'plus') + '1' + sd[i], abs(m)); }); push('up', slip ? r.slip : r.ans); return out; },
      check: function (r, d) { return d.x === r.ans; }, trap: function (r, d) { return d.x === r.slip && !(d.s[0] - r.s[0] === d.s[1] - r.s[1] && pure(d) >= 0); }, ready: function (r, d) { return d.x > 0; },
      scene: function (X, V) { return level(X, V); }
    },
    // ------------------------------------------------------------------ a part of x is known, and the tenant needs all of it
    floor: {
      read: function (o, no) {
        var m = /^(?:(\d+)\/(\d+)|(\d+\.\d))x(?: ([+-]) (\d+))? = (\d+)$/.exec(String(o.eq || '').replace(/−/g, '-')); if (!m) no('needs `eq`, like "2/3x + 1 = 5" or "0.4x − 2 = 4"'); var p = +m[1], q = +m[2], dec = m[3], g = function (a, b) { return b ? g(b, a % b) : a; }, k; if (dec) { p = Math.round(+dec * 10); q = 10; k = g(p, q); p /= k; q /= k; }
        var b = m[5] ? (m[4] === '-' ? -1 : 1) * +m[5] : 0, t = +m[6], w = t - b, ans = w / p * q; if (!int(p, 2, 6) || !int(q, 2, 10) || p === q || g(p, q) > 1) no('needs a fraction in lowest terms with 2 to 6 on top'); if (!int(t, 2, 24) || !int(w, 2, 24) || !int(ans, 1, 30) || w % p) no('must give a known wall up to 24 m, whole slabs and an answer up to 30');
        return { p: p, q: q, dec: dec || '', b: b, t: t, w: w, ans: ans, part: [dec ? dec : [p, q], 'x'], rest: (b ? (b < 0 ? '− ' : '+ ') + abs(b) + ' ' : '') + '= ' + t, name: dec ? dec + 'x' : '{' + p + '/' + q + '}x', sort: dec ? 'decimal' : b ? 'part' : 'bare' };
      },
      data: function (r) { return { w: r.t, k: 1, n: 0 }; }, action: 'Let him in',
      say: 'Pull the end of the wall. Slice it into equal slabs. Crane up one whole floor.', ask: function (r) { return 'The new tenant is x meters tall. He never takes off his stilts.'; },
      win: function (r) { return r.p + ' slabs are ' + r.w + ' m, so one is ' + r.w / r.p + ' m, and ' + r.q + ' of them make x = ' + r.ans + '.'; },
      why: function (r) { return r.name + ' is ' + r.p + ' slabs out of ' + r.q + '. Slice the ' + r.w + ' m into ' + r.p + ', and then take ' + r.q + ' of those.'; },
      tell: function (r, d) { if (KIND.floor.trap(r, d)) return null; if (d.w !== r.w && !r.b) return r.name + ' is ' + r.w + ' m, all of it. Pull the wall back to ' + r.w + ' m.'; if (d.w !== r.w) return r.name + ' is not ' + d.w + ' m yet. What do you do with the ' + (r.b > 0 ? '+ ' : '− ') + abs(r.b) + '?'; return d.n + ' slabs of ' + K.nice(f2(d.w / d.k)) + ' m are ' + K.nice(f2(d.w / d.k * d.n)) + ' m. Which part of a floor is one slab?'; },
      how: function (r) { return [r.b ? 'Pull the end of the wall until only the x part is left.' : 'This wall is only a part of one floor.', { at: abs(r.b), say: 'Swipe down to slice it into equal slabs.' }, { at: abs(r.b) + r.p - 1, say: 'Crane slabs up until the floor is whole.' }]; },
      lesson: function (r) { var k = abs(r.b); return (r.b ? [{ at: 0, say: (r.b > 0 ? 'Take ' + r.b + ' off' : 'Add ' + k + ' to') + ' both sides: ' + r.name + ' = ' + r.w + '.' }] : []).concat([{ at: k, say: (r.dec ? r.dec + ' is {' + r.p + '/' + r.q + '}. ' : '') + r.p + ' parts are ' + r.w + ' m, so one part is ' + r.w / r.p + ' m.' }, { at: k + r.p - 1, say: 'A whole x has ' + r.q + ' parts: ' + r.q + ' × ' + r.w / r.p + ' = ' + r.ans + '.' }]); },
      steps: function (r, slip) { var out = []; if (r.b) out.push({ tap: r.b > 0 ? 'less' : 'more', times: abs(r.b) }); if (!slip) out.push({ tap: 'cut', times: r.p - 1 }); out.push({ tap: 'lift', times: r.q }); return out; },
      check: function (r, d) { return d.n * d.w === r.ans * d.k; }, trap: function (r, d) { var h = d.n * d.w / d.k; return d.w === r.w && d.n > 0 && (h === r.w * r.q || h === r.w / r.p || (!!r.dec && h === r.w * 10)); }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) { return floor(X, V); }
    }
  };
  // which tower is only floors while the other is only meters: 0, 1 or -1
  var pure = function (d) { return d.s[0] > 0 && !d.m[0] && !d.s[1] && d.m[1] > 0 ? 0 : d.s[1] > 0 && !d.m[1] && !d.s[0] && d.m[0] > 0 ? 1 : -1; };
  var paper = function (x, y, w, h) { var s = D.rect(x + 0.800, y + 1, w, h, 'rgba(5,20,30,.4)', 1.500) + D.rect(x, y, w, h, PAPER, 1.500, 'stroke="#2c6f99" stroke-width=".5"'), i; for (i = 1; i * 5 < w; i++) s += D.line(x + i * 5, y + 0.500, x + i * 5, y + h - 0.500, 'rgba(205,238,255,.09)', 0.250); for (i = 1; i * 5 < h; i++) s += D.line(x + 0.500, y + i * 5, x + w - 0.500, y + i * 5, 'rgba(205,238,255,.09)', 0.250); return s; };

  // ==================================================================== the plan, then the real thing
  function level(X, V) {
    var r = X.r, d = X.d, st = X.stage, TX = [27, 73], TW = 21, GY = 85, FH = 6.300, MH = 1.350, run = 0, ph = 'plan', rise = 0, lay = 0, mood = '', bump = [0, 0], sd = 'LR';
    var back = function () { if (ph !== 'plan') { run += 1; ph = 'plan'; mood = ''; } }, slab = function (kind) { return '<svg viewBox="0 0 22 8" style="width:100%;height:100%;overflow:visible">' + (kind === 'X' ? D.rect(0, 0, 21, 6.300, 'rgba(205,238,255,.25)', 0.400, 'stroke="' + CHALK + '" stroke-width=".6"') + K.txt(10.500, 4.900, 'x', 5, CHALK) : D.rect(0, 0, 21, 1.500, ROSE, 0.300)) + '</svg>'; };
    // where the pieces of tower i lie: meters at the bottom, floors on them. A minus means the tower stands that deep in the ground
    var lie = function (i) { var s = d.s[i], m = d.m[i], base = GY + (s < 0 ? -s * FH : 0) + (m < 0 ? -m * MH : 0), my = base - Math.max(0, m) * MH; return { base: base, my: my, top: my - Math.max(0, s) * FH }; };
    var move = function (kind, by, i) { return function () {
      if (ph === 'plan' && by < 0 && d[kind === 'X' ? 's' : 'm'][i] <= 0) { sound('no'); X.say(kind === 'X' ? 'No floor there to knock out.' : 'No loose meters there. Jack it up instead?'); return; }
      back(); var key = kind === 'X' ? 's' : 'm'; if (by > 0 && d[key][i] >= (kind === 'X' ? 8 : 24)) { sound('no'); return; } var q = lie(i), y = kind === 'X' ? q.my - FH / 2 : q.base - MH; d[key][i] += by; d.moved = true; sound(by < 0 ? 'chop' : 'toot');
      if (by < 0) { fx.fly(st, '', [TX[i], y], [i ? 112 : -12, y - 6], { html: slab(kind), size: 20, ms: 420, high: 8, spin: i ? 60 : -60 }); fx.boom(st, 'dust', TX[i], y, { n: 8, colors: [CHALK, '#7fb5d3'] }); } else fx.boom(st, 'dust', TX[i], GY, { n: 10, colors: [CHALK, '#7fb5d3'] });
      bump[i] = by; var me = run += 1; tween(X, 260, function (k) { if (me === run) { bump[i] = by * (1 - k); paint(); } });
    }; };
    [0, 1].forEach(function (i) {
      K.hot(X, 'knockX' + sd[i], TX[i] - 6, 60, 10.800, 10, 'Knock one floor out of the ' + (i ? 'right' : 'left') + ' tower', move('X', -1, i)); K.hot(X, 'knock1' + sd[i], TX[i] + 6, 84, 10.800, 10, 'Knock one meter out of the ' + (i ? 'right' : 'left') + ' tower', move('1', -1, i));
      X.key('plusX' + sd[i], '+ x', TX[i] - 11, 20.500, false, 'Put one more floor under the ' + (i ? 'right' : 'left') + ' tower', move('X', 1, i), 5, 104.500, 11); X.key('plus1' + sd[i], '+ 1', TX[i] + 11, 20.500, false, 'Jack the ' + (i ? 'right' : 'left') + ' tower up one meter', move('1', 1, i), 5, 104.500, 11);
      var what = 'X', hit = 0; K.touch(st, { x: TX[i] - 14, y: 40, w: 28, h: 56, z: 12, on: function () { return X.started() && !X.won() && ph === 'plan'; }, start: function (p) { hit = 0; what = d.m[i] > 0 && (d.s[i] <= 0 || p[1] > Math.min(lie(i).my, lie(i).base - 3.200)) ? '1' : 'X'; }, tap: function () { return 'knock' + what + sd[i]; }, scrub: { x: [i ? 'swR' : 'swL', i ? 'swR' : 'swL'] }, per: 7 });
      K.hot(X, i ? 'swR' : 'swL', TX[i], 60, 9.600, 9.600, 'Swipe a piece out', function () { if (what === 'X' && hit) return; hit = 1; move(what, -1, i)(); });   // one swipe takes one floor, or as many meters as it is long
    });
    var setX = function (v) { if (ph !== 'plan') back(); if (v < 0 || v > 14) { sound('no'); return; } d.x = v; d.moved = true; sound('tick'); };
    X.key('down', '−', 38, 15, false, 'A floor is one meter lower', function () { setX(d.x - 1); }, 7, 119, 11.500); X.key('up', '+', 88, 15, true, 'A floor is one meter higher', function () { setX(d.x + 1); }, 7, 119, 11.500);
    X.key('plan', '↩', 13, 15, false, 'Back to the towers as they were', function () { back(); d.s = r.s.slice(); d.m = r.m.slice(); d.x = 0; d.moved = false; sound('chop'); }, 5.600, 119, 11.500);
    var x0 = 0, v0 = 0; K.touch(st, { x: 47, y: 112.500, w: 32, h: 13, z: 12, relative: true, on: function () { return X.started() && !X.won() && ph === 'plan'; }, start: function (p) { x0 = p[0]; v0 = d.x; }, value: function () { return d.x; }, want: function (px) { return Math.max(0, Math.min(14, v0 + Math.round((px - x0) / 4))); }, inc: 'up', dec: 'down' });
    var show = function (id, on) { var sp = st.sprites[id]; if (sp) { if (on) sp.show(); else sp.hide(); } };
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var won = X.won(), s, i, j, fin = pure(d), plan = ph === 'plan' && !won, help = X.help || X.demo; ['plusXL', 'plus1L', 'plusXR', 'plus1R'].forEach(function (id) { show(id, plan); }); ['up', 'down', 'plan'].forEach(function (id) { show(id, plan); }); ['swL', 'swR'].forEach(function (id) { var sp = st.sprites[id]; if (sp) sp.el.style.pointerEvents = 'none'; }); [0, 1].forEach(function (i) { var q = lie(i), a = st.sprites['knockX' + sd[i]], b = st.sprites['knock1' + sd[i]]; if (a) a.moveTo(TX[i] - 6, q.my - FH / 2, { jump: true }); if (b) b.moveTo(TX[i] + 6, q.base - 1.500, { jump: true }); });
      s = D.rect(17, 25.600, 66, 9.800, '#14181f', 1.500, 'stroke="#ffcf70" stroke-width=".6"') + K.txt(50, 33.200, r.text, 7, '#ffcf70');
      if (!plan) { V.set(s + real()); return; }
      s += paper(3, 37.500, 94, 59.500) + D.line(6, GY, 94, GY, CHALK, 0.700) + K.txt(50, 41.500, 'plan, not to scale', 3.200, 'rgba(205,238,255,.6)');
      for (i = 0; i < 2; i++) {
        var q = lie(i), x = TX[i] - TW / 2, dy = bump[i] < 0 ? bump[i] * 6 : 0, deep = q.base - GY; if (deep > 0) { s += D.rect(x - 1.500, GY, TW + 3, deep + 0.600, '#0a2f49', 0.300, 'stroke="' + CHALK + '" stroke-width=".4" stroke-dasharray="1.200 1"') + K.txt(x + TW + 3, GY + deep * 0.500 + 1.800, d.s[i] < 0 ? (d.m[i] < 0 ? '' : '− ' + xs(d.s[i])) : '− ' + -d.m[i], 4.600, '#ffcf70', 'start'); }
        for (j = 0; j < d.m[i]; j++) s += D.rect(x, q.base - (j + 1) * MH + 0.150, TW, MH - 0.300, ROSE, 0.200); if (d.m[i] > 0) s += K.txt(x - 1.200, Math.min(q.base - d.m[i] * MH / 2 + 1.600, GY - 0.800), d.m[i], 5, '#ffc4b3', 'end');
        s += '<g transform="translate(0 ' + f2(dy) + ')">'; for (j = 0; j < d.s[i]; j++) { var y = q.my - (j + 1) * FH; s += D.rect(x, y + 0.300, TW, FH - 0.600, 'rgba(205,238,255,.14)', 0.400, 'stroke="' + CHALK + '" stroke-width=".5"') + [2, 5.400, 14, 17.400].map(function (w) { return D.rect(x + w, y + 1.700, 1.900, 2.700, 'none', 0.200, 'stroke="' + CHALK + '" stroke-width=".3" opacity=".6"'); }).join('') + K.txt(x + TW / 2, y + 5, 'x', 5, '#ffffff'); }
        s += D.line(x - 2, q.top - 0.300, x + TW + 2, q.top - 0.300, '#ffcf70', 0.900) + '</g>' + K.txt(TX[i], Math.min(GY - 2, q.top + dy) - 2.200, side(d.s[i], d.m[i]), 5.600, '#ffcf70');
        // what was done to this tower so far
        var z = did(d.s[i] - r.s[i], d.m[i] - r.m[i]), other = did(d.s[1 - i] - r.s[1 - i], d.m[1 - i] - r.m[1 - i]); if (z) s += K.txt(TX[i], 95.900, z, 4.200, help && z !== other ? '#ff9d66' : MINT);
      }
      { var odd = d.s[0] - r.s[0] !== d.s[1] - r.s[1] || d.m[0] - r.m[0] !== d.m[1] - r.m[1]; /* only one side was changed so far: nobody knows if they are still equal */ s += K.txt(50, 66, '=', 9, odd ? '#ff9d66' : '#ffcf70') + (odd ? K.txt(50, 57.5, '?', 6.5, '#ff9d66') : ''); }
      { s += D.rect(47, 113.200, 32, 11.600, '#14181f', 1.500, 'stroke="#ffcf70" stroke-width="' + (fin >= 0 ? 1 : 0.400) + '"') + K.txt(63, 121.300, 'x = ' + (d.x || '?') + (d.x ? ' m' : ''), 6.400, '#ffcf70'); if (help && d.x && fin >= 0) for (j = 0; j < d.s[fin]; j++) { var o = 1 - fin, top = GY - (j + 1) * d.x * MH; if (top > GY - d.m[o] * MH - 0.100) s += D.rect(TX[o] - TW / 2 - 0.600, top, TW + 1.200, d.x * MH, 'none', 0.300, 'stroke="#ffffff" stroke-width=".7"'); } }
      V.set(s);
    }
    // the towers as the equation has them, with the child's x, to scale
    function real() {
      var G = 117, v = d.x, H = [0, 1].map(function (i) { return Math.max(0, r.s[i] * v + r.m[i]); }), U = 54 / Math.max(H[0], H[1], 8), s = '', i, j, X1 = [22, 78], W = 24, top, won = X.won(), n = Math.min(4, X.memo.meals || 0), pit = r.s.map(function (q, i) { return (q < 0 ? -q * v : 0) + (r.m[i] < 0 ? -r.m[i] : 0); });
      s += D.rect(0, G, 100, 13, '#0b2530') + D.rect(0, G, 100, 0.800, '#ffcf70', 0, 'opacity=".5"');
      for (i = 0; i < 2; i++) {
        var x = X1[i] - W / 2, h = H[i] * U * rise, c = i ? '#2f6478' : '#8a3b4d', g = P.grad([P.dark(c, 0.150), P.light(c, 0.160), P.dark(c, 0.250)], 'flat'); s += g.def + '<clipPath id="ph' + (serial += 1) + '"><rect x="0" y="0" width="100" height="' + G + '"/></clipPath><g clip-path="url(#ph' + serial + ')">'; var y0 = G + (H[i] ? (H[i] + pit[i]) * U - H[i] * U : 0) + (H[i] * U - h);   // the foot of the tower, under the street when it stands in a pit
        if (r.m[i] > 0) { s += D.rect(x - 0.800, y0 - r.m[i] * U, W + 1.600, r.m[i] * U, '#c98f79', 0.300); for (j = 1; j < r.m[i]; j++) s += D.line(x - 0.800, y0 - j * U, x + W + 0.800, y0 - j * U, 'rgba(60,20,10,.35)', 0.250); }
        for (j = 0; j < Math.max(0, r.s[i]); j++) { var fy = y0 - Math.max(0, r.m[i]) * U - (j + 1) * v * U, fh = v * U; s += D.rect(x, fy, W, fh, g.url) + D.rect(x - 0.600, fy, W + 1.200, 0.700, '#ffcf70', 0, 'opacity=".75"'); for (var k = 0; k < 4; k++) s += D.rect(x + 2.300 + k * 5.300, fy + fh * 0.280, 3.400, fh * 0.500, (j * 3 + k * 5 + i) % 4 ? '#ffe3a1' : '#23404d', 0.300); }
        s += '</g>' + D.rect(X1[i] - 7, G + 2.400, 14, 6.600, '#14181f', 1, 'stroke="#ffcf70" stroke-width=".4"') + K.txt(X1[i], G + 7.400, H[i] + ' m', 4.600, '#ffcf70');
      }
      top = [0, 1].map(function (i) { return G - H[i] * U * rise; }); if (!lay) return s;
      // the table across both roofs, and what the soup thinks of it
      var dx = X1[1] - X1[0], sl = (top[1] - top[0]) / dx, ang = Math.atan(sl) * 57.300, off = (1 - Math.min(1, lay)) * -13, lv = abs(sl) < 0.001, t = '', low = sl > 0 ? 1 : 0, slide = lv ? 0 : Math.max(0, lay - 1), len = dx / Math.cos(ang / 57.300) + 18, in_ = lv ? n * 5 + (won ? 5 : 0) : 0, half = len / 2;
      t += D.rect(-half, -7, len, 1.500, '#ffffff', 0.400) + D.path('M' + -half + ' -5.700h' + len + 'v2.600' + rep(12, function () { return 'q' + f2(-len / 48) + ' 1.800 ' + f2(-len / 24) + ' 0t' + f2(-len / 24) + ' 0'; }) + 'z', '#f4ead9') + D.rect(-half + 8, -5, 1.200, 5, '#8a5a2a') + D.rect(half - 9.200, -5, 1.200, 5, '#8a5a2a');
      var sx = (low ? 1 : -1) * slide * (half - 9), candle = function (cx) { return D.rect(cx - 0.500, -11, 1, 4, '#fff6e2') + '<g class="k-glow">' + D.oval(cx, -12.200, 0.650, 1.200, '#ffcf70') + '</g>'; }; if (lv) t += candle(-9) + candle(9); else t += D.rect(-3, -8, 4, 1, '#fff6e2', 0.300);
      if (slide < 0.950) t += P.at(sx, -7, 1, D.oval(0, -2.600, 5, 3, '#e9eef4', 'stroke="#9fb0c4" stroke-width=".4"') + D.rect(-1.600, -0.600, 3.200, 0.800, '#9fb0c4') + D.pic(X.pick(), 0, -7.600, 8.500));
      t += owner(-half + 4 + in_, -6.600, 1, 0, lv && (won || n > 1) ? 1 : -1, { mood: lv ? (won && n > 0 ? 'yay' : '') : 'wow', wet: !lv && slide >= 0.950 && !low }) + owner(half - 4 - in_, -6.600, 1, 1, lv && (won || n > 1) ? -1 : 1, { mood: lv ? (won && n > 0 ? 'yay' : '') : 'wow', wet: !lv && slide >= 0.950 && low === 1 });
      return s + '<g transform="translate(50 ' + f2((top[0] + top[1]) / 2 + off) + ') rotate(' + f2(ang * Math.min(1, lay)) + ')">' + t + '</g>';
    }
    var build = function (then) { var me = run += 1; ph = 'real'; rise = 0; lay = 0; sound('toot'); tween(X, 1100, function (k) { if (me !== run) return; rise = 1 - Math.pow(1 - k, 3); paint(); }, function () { if (me !== run) return; sound('chop'); fx.boom(st, 'dust', 22, 115, { n: 10 }); fx.boom(st, 'dust', 78, 115, { n: 10 }); tween(X, 650, function (k) { if (me !== run) return; lay = Math.max(0.010, k); paint(); }, function () { if (me !== run) return; sound('pop'); then(me); }); }); };
    return { draw: paint,
      point: function () {
        if (ph !== 'plan') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [50, 78] : null; var A = d.s[0] - r.s[0], B = d.s[1] - r.s[1], m = -r.m[r.hi], want = [-r.lo, -r.lo], i, at = function (i, kind, by) { return by > 0 ? [TX[i] + (kind === 'X' ? -8 : 14), 109] : [TX[i] + 3, kind === 'X' ? lie(i).my - 2 : lie(i).base - 1]; };
        for (i = 0; i < 2; i++) { var a = [A, B][i]; if (a !== want[i]) return at(i, 'X', want[i] - a); } for (i = 0; i < 2; i++) { var b = d.m[i] - r.m[i]; if (b !== m) return at(i, '1', m - b); } return d.x === r.ans ? null : d.x < r.ans ? [90, 124] : [40, 124];
      },
      miss: function () { build(function (me) { var H = [0, 1].map(function (i) { return Math.max(0, r.s[i] * d.x + r.m[i]); }), low = H[0] > H[1] ? 1 : 0; tween(X, 520, function (k) { if (me !== run) return; lay = 1 + k; paint(); }, function () { if (me !== run) return; sound('no'); fx.shake(st, 1.200); fx.boom(st, 'splash', low ? 88 : 12, 117 - H[low] * 54 / Math.max(H[0], H[1], 8) - 8, { n: 26, colors: ['#ff9f43', '#ffe27a', '#7cb518'] }); X.say(H[0] + ' m and ' + H[1] + ' m. The soup is now in ' + (low ? 'Mr. Boom\'s lap.' : 'Madame Quill\'s lap.')); }); }); X.later(8600, function () { back(); X.say(X.askFor()); }); },
      win: function () { build(function () { fx.boom(st, 'spark', 50, 50, { n: 26, colors: ['#ffcf70', '#ffffff', MINT] }); sound('yes'); }); X.say(['Level. They still look the other way.', '"Salt?" First word since 1987.', 'They both looked at the soup. Progress.', '"Your tower is not ugly," says Mr. Boom.', 'Dessert, two spoons. The truce holds.'][X.solo ? 4 : Math.min(3, X.memo.meals || 0)]); if (!X.demo) X.memo.meals = (X.memo.meals || 0) + 1; if (X.solo) X.sk.after(2500, function () { fx.finale(X, ['#ffcf70', '#7fd1be', '#e58e73', '#ffffff']); }); } };
  }
  function rep(n, f) { var s = '', i; for (i = 0; i < n; i++) s += f(i); return s; }

  // ==================================================================== slabs for one floor
  function floor(X, V) {
    var r = X.r, d = X.d, st = X.stage, run = 0, ph = 'plan', walk = 0, BX = 8, big = Math.max(r.t, r.w) + 1, U = 74 / big, G = 102, SX = 66, lifted = 0;
    var back = function () { if (ph !== 'plan') { run += 1; ph = 'plan'; } }, H = function () { return d.n * d.w / d.k; }, num = function (v) { return String(K.nice(f2(v))); }, nope = function (t) { sound('no'); X.say(t); };
    var len = function (by) { return function () { back(); if (d.w + by < 1 || d.w + by > big) { nope('The wall ends there.'); return; } d.w += by; d.moved = true; sound('tick'); }; };
    var cut = function (by) { return function () { back(); if (d.k + by < 1 || d.k + by > 10) { nope(by > 0 ? 'Ten slabs is plenty.' : 'It is in one piece.'); return; } d.k += by; d.moved = true; sound(by > 0 ? 'chop' : 'pop'); if (by > 0) fx.boom(st, 'dust', BX + d.w * U * (d.k - 1) / d.k, 56, { n: 10 }); }; };
    var lift = function (by) { return function () { back(); if (d.n + by < 0 || d.n + by > 10) { nope(by > 0 ? 'The crane says no.' : 'Nothing up there yet.'); return; } d.n += by; d.moved = true; sound(by > 0 ? 'toot' : 'tick'); if (by > 0) { var me = run += 1; tween(X, 260, function (k) { if (me === run) { lifted = 1 - k; paint(); } }); } }; };
    K.hot(X, 'more', 90.500, 45, 11, 10, 'Make the wall one meter longer', len(1)); K.hot(X, 'less', 90.500, 56, 11, 10, 'Make the wall one meter shorter', len(-1));
    X.key('cut', 'Slice', 14, 22, true, 'One more equal slab', cut(1), 4.600, 111, 11.500); X.key('glue', 'Glue', 37, 20, false, 'One slab less', cut(-1), 4.600, 111, 11.500); X.key('lift', 'Crane up', 63, 28, true, 'Crane one slab up', lift(1), 4.600, 111, 11.500); X.key('drop', 'Down', 88, 20, false, 'Take the top slab down', lift(-1), 4.600, 111, 11.500);
    K.touch(st, { x: 3, y: 38, w: 81, h: 24, z: 12, on: function () { return X.started() && !X.won() && ph === 'plan'; }, scrub: { x: ['less', 'more'] }, up: 'glue', down: 'cut', per: U > 7 ? 7 : 6, tap: function (px, py) { return py > 49 && px > BX - 1 && px < BX + d.w * U + 1 ? 'cut' : null; } });
    K.touch(st, { x: 40, y: 64, w: 56, h: 39, z: 12, on: function () { return X.started() && !X.won() && ph === 'plan'; }, scrub: { y: ['drop', 'lift'] }, per: 6, tap: 'lift' });
    var slabs = function (x, y, n, h, w, c) { var s = '', i; for (i = 0; i < n; i++) s += D.rect(x, y - (i + 1) * h + 0.200, w, h - 0.400, i % 2 ? '#d98f76' : ROSE, 0.300, 'stroke="#7a3b2c" stroke-width=".35"'); return s; };
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var won = X.won(), s, i, plan = ph === 'plan' && !won, help = X.help || X.demo; ['cut', 'glue', 'lift', 'drop'].forEach(function (id) { var sp = st.sprites[id]; if (sp) { if (plan) sp.show(); else sp.hide(); } }); ['less', 'more'].forEach(function (id) { var sp = st.sprites[id]; if (sp) { if (plan) sp.show(); else sp.hide(); } });
      s = D.rect(17, 25.200, 66, 11, '#14181f', 1.500, 'stroke="#ffcf70" stroke-width=".6"') + sign(r.part.concat([r.rest]), 50, 33.300, 6.600, '#ffcf70');
      if (!plan) { V.set(s + home()); return; }
      s += paper(3, 38, 94, 25);
      // the part of a floor under its cloth, and the wall that is just as long
      var w = r.w * U, dash = help ? r.p : 1; s += D.rect(BX, 40.500, w, 8, 'rgba(127,209,190,.35)', 0.600, 'stroke="' + MINT + '" stroke-width=".6"'); for (i = 1; i < dash; i++) s += D.line(BX + w * i / dash, 40.500, BX + w * i / dash, 48.500, MINT, 0.600, 'stroke-dasharray="1.200 .9"'); s += sign(r.part, BX + w / 2 / dash, 46.700, 5, '#ffffff');
      if (r.b > 0) s += D.rect(BX + w + 0.300, 40.500, r.b * U - 0.300, 8, '#ffcf70', 0.600) + K.txt(BX + w + r.b * U / 2, 46.400, r.b, 4.800, '#14181f'); if (r.b < 0) s += D.rect(BX + r.t * U, 40.500, -r.b * U, 8, 'rgba(10,30,45,.75)', 0.600, 'stroke="#ffcf70" stroke-width=".6" stroke-dasharray="1.300 1"') + K.txt(BX + (r.t - r.b / 2) * U, 46.400, '− ' + -r.b, 4.800, '#ffcf70');
      var L = d.w * U; for (i = 0; i < d.k; i++) s += D.rect(BX + L * i / d.k + (i ? 0.350 : 0), 51.300, L / d.k - (d.k > 1 ? 0.700 : 0), 7.600, i % 2 ? '#d98f76' : ROSE, 0.400, 'stroke="#7a3b2c" stroke-width=".35"'); s += L / d.k > 7 ? rep(d.k, function (j) { return K.txt(BX + L * (j + 0.500) / d.k, 56.900, num(d.w / d.k) + (d.k > 1 && L / d.k < 11 ? '' : ' m'), 4.300, '#3b1710'); }) : ''; for (i = 0; i <= d.w; i++) s += D.line(BX + i * U, 58.900, BX + i * U, 60.300, CHALK, 0.350);
      s += D.path('M' + (BX + L + 2.900) + ' 53.300l-1.700 1.800 1.700 1.800M' + (BX + L + 4.700) + ' 53.300l1.700 1.800 -1.700 1.800', 'none', 'stroke="#ffcf70" stroke-width=".9"');
      ['+ 1 m', '− 1 m'].forEach(function (t, j) { s += D.rect(85.200, 40.600 + j * 11, 10.600, 9.200, '#14181f', 1.300, 'stroke="#ffcf70" stroke-width=".6"') + K.txt(90.500, 46.500 + j * 11, t, 3.200, '#ffcf70'); });
      // the building site: a crane, and one floor going up
      var h = H(), sc = 32 / Math.max(h, 8, d.n > 5 ? h : 0), sh = d.w / d.k * sc, W = 27; s += D.rect(0, G, 100, 20, '#0b2530') + D.line(0, G, 100, G, '#ffcf70', 0.500) + D.rect(20, 66, 1.600, 36, '#ffcf70') + D.rect(14, 66, 62, 1.500, '#ffcf70') + rep(10, function (j) { return D.line(20, 69 + j * 3.300, 21.600, 70.600 + j * 3.300, '#8a6a22', 0.400); }) + D.poly([[14, 67.500], [20, 67.500], [14, 71.500]], '#8a6a22') + D.line(20.800, 62.900, 70, 66, '#ffcf70', 0.400);
      s += slabs(SX - W / 2, G, d.n - (lifted > 0 ? 1 : 0), sh, W); if (d.n && lifted > 0) s += slabs(SX - W / 2, G - (d.n - 1) * sh - lifted * 6, 1, sh, W); var top = G - d.n * sh; s += D.line(SX, 67, SX, Math.min(top - 1, 78), '#cdd8e0', 0.400) + D.path('M' + SX + ' ' + Math.min(top - 1, 78) + 'q1.600 1.600 0 2.600', 'none', 'stroke="#cdd8e0" stroke-width=".7"');
      if (help) for (i = 0; i < r.q; i++) { var g = 32 / Math.max(r.q * sh, 32) * sh; if (r.q * sh <= 33.500) s += D.rect(SX + W / 2 + 1.500, G - (i + 1) * sh, 3, sh, i < r.p ? 'rgba(127,209,190,.6)' : 'none', 0, 'stroke="' + MINT + '" stroke-width=".5"'); } if (help && r.q * sh <= 33.500) s += K.txt(SX + W / 2 + 6, G - r.q * sh / 2 + 1.800, 'x', 5.500, MINT, 'start');
      s += D.rect(26, 84, 24, 11, '#14181f', 1.300, 'stroke="#ffcf70" stroke-width=".5"') + K.txt(38, 88.300, 'one floor', 3.300, T.soft) + K.txt(38, 93.600, d.n ? num(h) + ' m' : '? m', 5, '#ffcf70');
      // he waits at the left, folded up
      s += tenant(8.500, G, 30, { bend: 0 }) + D.circ(8.500, 0, 0, 'none'); V.set(s);
    }
    // moving in: the floor and the man, both to scale
    function home() {
      var h = H(), a = r.ans, m = Math.max(h, a), sc = 54 / m, B = 113, x = 32, W = 56, ceil = B - h * sc, s = '', won = X.won(), low = h < a - 1e-9, hx = -8 + walk * (x + W / 2 - 2 + 8), tall = a * sc, i, done = walk >= 1; s += D.rect(0, B, 100, 12, '#0b2530') + D.rect(0, B, 100, 0.700, '#ffcf70', 0, 'opacity=".6"');
      s += D.rect(x, ceil, W, h * sc, '#f3dcc0') + rep(9, function (j) { return D.rect(x + 1 + j * 6.200, ceil, 3, h * sc, 'rgba(201,103,79,.12)'); }) + D.rect(x + W - 14, Math.max(ceil + 2, B - h * sc * 0.720), 10, Math.min(12, h * sc * 0.450), '#8fc7d8', 0.500, 'stroke="#8a5a2a" stroke-width=".8"');
      // whoever lives upstairs is in the bath
      var up = Math.min(16, ceil - 38); s += D.rect(x - 2, ceil - 2, W + 4, 2, '#8a3b4d'); if (up > 9) s += P.at(x + W / 2 + 15, ceil - 2, Math.min(1, up / 15), D.path('M-11 -7h22q0 6 -4 6h-14q-4 0 -4 -6z', '#ffffff', 'stroke="#9fb0c4" stroke-width=".5"') + D.oval(0, -7.300, 10, 1.600, '#bfeaf5') + D.circ(-4, -8.300, 1.500, '#ffffff') + D.circ(3, -8.500, 1.900, '#ffffff') + owner(0, -6.500, 0.720, 0, 1, { mood: low && done ? 'wow' : '' }));
      s += D.rect(x - 2, ceil, 2, h * sc * 0.180, '#8a3b4d') + D.rect(x + W, ceil, 2, h * sc, '#8a3b4d') + D.line(x + 6, ceil, x + 6, ceil + Math.min(8, h * sc * 0.180), '#8a5a2a', 0.500) + D.poly([[x + 3, ceil + Math.min(8, h * sc * 0.180) + 2.500], [x + 9, ceil + Math.min(8, h * sc * 0.180) + 2.500], [x + 6, ceil + Math.min(8, h * sc * 0.180)]], '#ffcf70');
      if (low && done) s += D.poly([[hx - 5, ceil + 0.300], [hx - 3, ceil - 2.600], [hx, ceil - 1.500], [hx + 3, ceil - 2.800], [hx + 5, ceil + 0.300]], '#4a1f2a');
      s += tenant(hx, B, tall, { mood: won && done ? 'yay' : done ? 'wow' : '', bend: low && done ? 0 : 0 }); if (!low && !won && done) s += K.txt(x + W / 2 - 15, ceil + (h - a) * sc * 0.400 + 9, 'hello?', 4.200, '#a0563f') + K.txt(x + W / 2 - 14, ceil + (h - a) * sc * 0.400 + 13.500, 'ello? ... lo?', 3.200, '#c08a72');
      s += D.line(26, B, 26, ceil, '#ffcf70', 0.600) + D.line(24.500, ceil, 27.500, ceil, '#ffcf70', 0.600) + D.line(24.500, B, 27.500, B, '#ffcf70', 0.600) + D.rect(3, B - 11, 20, 8, '#14181f', 1.200, 'stroke="#ffcf70" stroke-width=".5"') + K.txt(13, B - 5.200, num(h) + ' m', 5, '#ffcf70'); return s;
    }
    var visit = function (then) { var me = run += 1, beat = 0; ph = 'home'; walk = 0; sound('ding'); tween(X, 1300, function (k) { if (me !== run) return; walk = k; var b = Math.floor(k * 6); if (b !== beat) { beat = b; sound('tick'); } paint(); }, function () { if (me !== run) return; walk = 1; paint(); then(); }); };
    return { draw: paint,
      point: function () { if (ph !== 'plan') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [50, 66] : null; if (d.w !== r.w) return [92, d.w > r.w ? 60 : 49]; if (d.k !== r.p) return d.k < r.p ? [17, 116] : [39, 116]; return d.n === r.q ? null : d.n < r.q ? [66, 116] : [90, 116]; },
      miss: function () { visit(function () { var h = H(), low = h < r.ans; sound('no'); fx.shake(st, low ? 1.600 : 0.700); if (low) fx.boom(st, 'splash', 58, 113 - h * 54 / r.ans, { n: 24 }); X.say(low ? 'BONK. Upstairs, a top hat comes through the bathroom floor.' : 'He fits in there. So does his echo.'); }); X.later(7400, function () { back(); X.say(X.askFor()); }); },
      win: function () { visit(function () { fx.boom(st, 'confetti', 58, 60, { n: 40, colors: ['#ffcf70', '#7fd1be', '#e58e73', '#ffffff'] }); sound('yes'); }); X.say(['Not a hat\'s width to spare. "I will take it."', 'He bows. Slowly. It takes a while.', 'The lamp is just out of reach. Perfect.'][X.index % 3]); if (X.solo) X.sk.after(2100, function () { fx.finale(X, ['#ffcf70', '#7fd1be', '#e58e73', '#ffffff']); }); } };
  }

  S.shell.add('penthouse', function (spec) {
    var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('penthouse', spec, {
      picks: ['🍲', '🍜', '🥣', '🦞', '🍮', '🍝'], pickKey: 'soups', pickLabel: 'This is for dinner', lines: ['What is for dinner?', 'Two towers, two owners. Tap 3 times.'], intro: 'Pick what is for dinner. Then up to the roof!', pickY: 106,
      hostLabel: 'The waiter', emoji: '🍲', done: 'The truce holds.', last: 'Last course. No help this time.', askSize: 4.300, cheerAt: [50, 42],
      read: function (o, nm) { var no = function (t) { fail('penthouse', nm + ' ' + t); }, r; if (!KIND[o.kind]) no('needs `kind`: ' + Object.keys(KIND).join(' or ')); r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; }, height: function (G) { return G.r.kind === 'level' ? 127 : 121; }, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), why: of('why'), how: of('how'), lesson: of('lesson'), win: of('win'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        // the warm-up: two towers rise tap by tap, back to back, until the table fits
        var toy = function (k) { var s = '', i, j; [[-22, '#8a3b4d'], [22, '#2f6478']].forEach(function (q, n) { for (i = 0; i < k; i++) { s += D.rect(q[0] - 10, -(i + 1) * 13, 20, 13, q[1]) + D.rect(q[0] - 10.500, -(i + 1) * 13, 21, 0.800, '#ffcf70'); for (j = 0; j < 3; j++) s += D.rect(q[0] - 7 + j * 5.500, -(i + 1) * 13 + 4, 3.200, 5.500, (i + j + n) % 3 ? '#ffe3a1' : '#23404d', 0.300); } if (!k) s += D.rect(q[0] - 10, -2, 20, 2, q[1]); }); var y = -k * 13; s += owner(-20, y - (k === 3 ? 6 : 0), 1.150, 0, -1, {}) + owner(20, y - (k === 3 ? 6 : 0), 1.150, 1, 1, {}); if (k === 3) s += D.rect(-33, y - 6.500, 66, 1.600, '#ffffff', 0.400) + D.rect(-33, y - 5, 66, 3, '#f4ead9') + D.rect(-28, y - 2, 1.500, 2, '#8a5a2a') + D.rect(26.500, y - 2, 1.500, 2, '#8a5a2a') + D.oval(0, y - 9, 6, 3.200, '#e9eef4', 'stroke="#9fb0c4" stroke-width=".4"') + D.pic(X.pick(), 0, y - 13, 8); return '<svg viewBox="-40 -64 80 66" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + s + D.rect(-40, 0, 80, 1.200, '#ffcf70') + '</svg>'; };
        X.play({ html: toy(0), w: 80, h: 66, x: 50, y: 66, label: 'Raise the towers', hand: [54, 88], onTap: function (k, sp) { sp.set({ html: toy(k), w: 80, h: 66 }); fx.boom(X.stage, 'dust', 28, 97, { n: 8 }); fx.boom(X.stage, 'dust', 72, 97, { n: 8 }); } });
        var V0 = K.view(X, 0, 24, 100, 97, 2, true), V = K.view(X, 0, 24, 100, X.r.kind === 'level' ? 103 : 97, 3), sc = KIND[X.r.kind].scene(X, V), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? owner(30, 92, 2.700, 0, -1, {}) + owner(70, 92, 2.700, 1, 1, {}) + D.rect(10, 92, 80, 2, '#ffffff', 0.500) + D.rect(10, 94, 80, 4, '#f4ead9') : ''); draw(); };
        sc.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 80, h: 66 }); }; return sc;
      }
    });
  });
}());
