/* Sidekick game shell: randy. Randy Decides: a robot vacuum with googly eyes picks who washes the dishes (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Every night Randy drives over the kitchen floor and stops on some tile. All tiles are the same size, so all are equally likely. Whoever owns that tile washes.
   Three jobs:
     kind: 'chalk', tiles: [3, 5]      the floor is there: 3 pink tiles of Gus, 5 blue ones of Ada (then Omar's yellow and Lin's violet ones). Chalk circles on the tiles
                                for the top of the fraction and frames on the tiles for the bottom, with a sweep of the finger. The trap makes itself: 3/5, Gus's own tiles left
                                out of the bottom. Then Randy drives for some hundred nights and Gus has bought rubber gloves for all the wrong ones
     kind: 'chalk', nums: 6, hit: [5], want: 'a 5'       numbered tiles instead of colors
     kind: 'lay', want: [2, 7], mine: 2       the contract says 2/7. Gus's 2 tiles lie there. Pull the roll of blue tiles until the floor fits. Trap: 7 blue ones
     kind: 'log', ..., odd: -1        nobody: every stack is near its line, and all of it is just luck. Trap: a floor pulled up for nothing (say tag: 'any_difference_is_broken' in that round)
     kind: 'log', rooms: [10, 4, 6], nights: 100, seen: [40, 38, 22], odd: 1, what: 'raccoon', step: 10       what really happened: a stack of plates for every roommate.
                                Pull a chalk line to where the stack should end (4 of 20 tiles: 20 of 100 nights), then rip up the floor of the one that luck can not explain.
                                Trap: all lines right, nothing opened: "that is just luck". When all rooms have as many tiles there is one line for all of them
   Under the floor: magnet, raccoon, cheese, cake (Randy stops there too often), ghost, cactus, sock (he hardly dares to).
   Round keys: kind; tiles (2 to 4 numbers, up to 14 in all), nums (4 to 14), hit, want; mine (up to 6; at most 18 tiles in the end); rooms (3 or 4 numbers), nights (20 to 300), seen, odd (which one,
               from 0), what, step (what a line moves by); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), eyes (six emoji that ride on Randy), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2b2a1c', RED = '#cf4420', PETROL = '#23686d', serial = 0;
  var COL = ['#f2718c', '#62acd8', '#f4b93a', '#a283d6'], WHO = ['Gus', 'Ada', 'Omar', 'Lin'], SKIN = ['#f3c7a5', '#7a4a30', '#c98f62', '#f0cfa8', '#efb99a'], HAIR = ['#d4622a', '#1f1a1c', '#2b1e17', '#2a2430', '#e8e8e8'];
  K.look('randy', { sound: 'pluck|2', fx: 'chomp', host: '🤖', sleek: { bg: ['#f1f2c8', '#c5cd84'], acc: RED, acc2: PETROL, light: true, pattern: 'none', crew: { style: 'curls', gear: 'none', skin: '#f3c7a5', hair: '#d4622a', top: '#f2718c' } },
    art: function (p) { // a kitchen from 1974 that nobody has painted since: flowers on the wall, a shelf, a window at night
      var s = '', i, j, T = p.T, t = p.top, f = function (x, y, c) { return [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="' + x + '" cy="' + (y - 2.100) + '" rx="1.100" ry="1.900" fill="' + c + '" transform="rotate(' + a + ' ' + x + ' ' + y + ')"/>'; }).join('') + D.circ(x, y, 0.900, '#f7f4d8'); };
      s += '<g opacity=".30">'; for (j = 0; j * 13 < T; j++) for (i = 0; i < 8; i++) s += f(i * 14 + (j % 2) * 7, 5 + j * 13, (i + j) % 2 ? '#d98a3a' : '#8a9440'); return s + '</g>' + D.rect(0, t + 88, 100, T, '#b9793f', 0, 'opacity=".20"');
    } });
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); }, gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var fr = function (a, b) { return '{' + a + '/' + b + '}'; }, times = function (n) { return n === 1 ? '1 night' : n + ' nights'; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  // ---- Randy: flat, round, and very sure of himself. (x, y) is his middle. o: mood (calm, wow, yay), look [x, y] of the eyes, rider (emoji)
  var randy = function (x, y, s, o) {
    o = o || {}; var g = P.grad(['#4c5358', '#23272b']), lx = (o.look || [0, 0])[0], ly = (o.look || [0, 0])[1], wow = o.mood === 'wow', e = function (ex, k) { return D.circ(ex, -3.200, wow ? 3 : 2.600, '#ffffff', 'stroke="#23272b" stroke-width=".4"') + D.circ(ex + clamp(lx, -1, 1) * 1.100 + (wow ? k * 0.900 : 0), -3 + clamp(ly, -1, 1) * 1.100 + (wow ? 0.500 : 0), 1.250, '#17181a'); };
    return P.at(x, y, s, g.def + D.oval(0, 4.200, 9, 2, 'rgba(40,30,10,.28)') + D.path('M-9 0v2.200q0 3.800 9 3.800t9 -3.800v-2.200z', '#15181a') + D.oval(0, 0, 9, 4.800, g.url, 'stroke="#6b747a" stroke-width=".5"') + D.oval(0, 0.300, 3.200, 1.600, '#23272b', 'stroke="#7d878d" stroke-width=".3"') + D.circ(6, 1.200, 0.600, o.mood === 'yay' ? '#8df06a' : '#ffb347') + D.path('M-8.500 4.300q8.500 2.800 17 0', 'none', 'stroke="#cf4420" stroke-width="1"') + e(-2.900, -1) + e(2.900, 1) + (o.rider ? D.pic(o.rider, 0, -9, 6.500) : ''));
  };
  // ---- a roommate from the waist up. i: who. (x, y) is the middle of the bottom edge, 26 tall. o: mood calm wow yay tired, foam (0 to 1), hands 'prune' or 'gloves', head: only the head
  var mate = function (x, y, s, i, o) {
    o = o || {}; var sk = SKIN[i], h = HAIR[i], c = COL[i], m = o.mood || 'calm', t = '', k;
    if (!o.head) t += D.path('M-9 0q-.5 -10 6 -11h6q6.500 1 6 11z', c, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".4"') + D.path('M-3 -11q3 3 6 0l-1 -2h-4z', sk) + D.rect(-4.500, -7.500, 9, 7.500, '#f7f4d8', 1) + D.line(-3.500, -7.500, -4, -11, '#f7f4d8', 0.800) + D.line(3.500, -7.500, 4, -11, '#f7f4d8', 0.800);
    if (i === 1) t += D.path('M-6.200 -10q-1.500 -14 6.200 -14.500 7.700 .5 6.200 14.500l-2.500 .5h-7.400z', h); if (i === 3) t += D.path('M-5.500 -9q-2 -15 5.500 -15t5.500 15l-1.500 -1v-6h-8v6z', h);
    t += D.circ(-5.100, -17, 1.100, sk) + D.circ(5.100, -17, 1.100, sk) + D.path('M-5 -18q0 -5.500 5 -5.500t5 5.500v2q0 5 -5 5.500 -5 -.5 -5 -5.500z', sk);
    t += [[-4, -21, 2.300], [-1.800, -23.500, 2.700], [1.500, -23.700, 2.800], [4.200, -21.200, 2.300], [0, -22.300, 2.500]].map(function (q) { return i ? '' : D.circ(q[0], q[1], q[2], h); }).join('') + (i === 1 ? D.path('M-5.300 -16.500q-.5 -7.500 5.300 -7.500t5.300 7.500q-1.500 -3.500 -3 -4 -3.500 1.500 -6 .5 -1 1.500 -1.600 3.500z', h) : i === 2 ? D.path('M-5.200 -18q0 -6.500 5.200 -6.500t5.200 6.500l-1.200 -2.500q-4 -1.500 -8 0z', h) + D.path('M-4.900 -15q.5 5.200 4.900 5.200t4.900 -5.200l-1.200 1.300q-3.700 -2 -7.400 0z', h) : i === 3 ? D.path('M-5.300 -17q0 -7 5.300 -7t5.300 7l-1 -2.500h-8.600z', h) : '');
    if (i === 4) t += [[-5.200, -18.500], [-5.400, -16], [5.200, -18.500], [5.400, -16]].map(function (q) { return D.circ(q[0], q[1], 1.700, h); }).join('') + D.path('M-3.600 -13.600q1.800 -2.400 3.600 -.6 1.800 -1.800 3.600 .6 -1.800 1.400 -3.600 .4 -1.800 1 -3.600 -.4z', h);
    t += [-2.100, 2.100].map(function (e) { return m === 'wow' ? D.circ(e, -17, 1.500, '#ffffff') + D.circ(e, -17, 0.700, INK) : m === 'yay' ? D.path('M' + (e - 1.100) + ' -16.800q1.100 -1.600 2.200 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') : m === 'tired' ? D.line(e - 1.200, -17, e + 1.200, -17, INK, 0.600) + D.path('M' + (e - 1) + ' -15.900q1 .7 2 0', 'none', 'stroke="' + P.dark(sk, 0.35) + '" stroke-width=".4"') : D.circ(e, -17, 0.700, INK); }).join('');
    t += m === 'wow' ? D.oval(0, -13, 1.100, 1.300, '#7a2230') : m === 'yay' ? D.path('M-2 -13.800q2 .6 4 0 -.4 2.200 -2 2.200t-2 -2.200z', '#7a2230') : D.path(m === 'tired' ? 'M-1.600 -12.500q1.600 -.9 3.200 0' : 'M-1.600 -13.200q1.600 .9 3.200 0', 'none', 'stroke="' + (i === 2 ? '#f0c8a8' : '#7a2230') + '" stroke-width=".6"'); if (i === 3) t += D.circ(-2.100, -17, 1.900, 'none', 'stroke="' + INK + '" stroke-width=".35"') + D.circ(2.100, -17, 1.900, 'none', 'stroke="' + INK + '" stroke-width=".35"') + D.line(-0.300, -17, 0.300, -17, INK, 0.350);
    if (o.foam) for (k = 0; k < Math.round(o.foam * 15); k++) t += D.circ(-7 + (k * 0.618 % 1) * 14, -1 - (k * 0.382 % 1) * 10 * o.foam, 1.900 + (k % 3) * 0.500, '#ffffff', 'stroke="#cfe3e6" stroke-width=".25"');
    if (o.hands) [-1, 1].forEach(function (q) { t += D.path('M' + q * 8 + ' -3q' + q * 4 + ' -3 ' + q * 3.500 + ' -8', 'none', 'stroke="' + c + '" stroke-width="2.600"') + D.circ(q * 11.600, -12.500, 2.100, o.hands === 'gloves' ? '#9a4fd0' : sk) + [-1.300, 0, 1.300].map(function (z) { return D.line(q * 11.600 + z, -13.500, q * 11.600 + z * 1.500, -16, o.hands === 'gloves' ? '#9a4fd0' : sk, 1.100) + (o.hands === 'prune' ? D.line(q * 11.600 + z - 0.500, -13, q * 11.600 + z + 0.500, -12.500, P.dark(sk, 0.35), 0.300) : ''); }).join(''); });
    return P.at(x, y, s, t);
  };
  var plates = function (x, y, n, w) { var s = '', i; for (i = 0; i < n; i++) s += D.oval(x + (i % 3 - 1) * 0.350, y - i * 1.300, w / 2, 1.050, i % 4 === 3 ? '#cfe0e4' : '#ffffff', 'stroke="#8d9a86" stroke-width=".3"'); return s; };
  var tile = function (x, y, z, c, more) { return D.rect(x + 0.300, y + 0.300, z - 0.600, z - 0.600, c, z * 0.080, 'stroke="' + P.dark(c, 0.22) + '" stroke-width=".35" ' + (more || '')) + D.path('M' + f2(x + z * 0.150) + ' ' + f2(y + z * 0.320) + 'q' + f2(z * 0.050) + ' ' + f2(-z * 0.160) + ' ' + f2(z * 0.240) + ' ' + f2(-z * 0.170), 'none', 'stroke="#ffffff" stroke-width="' + f2(z * 0.050) + '" opacity=".7"'); };
  var paper = function (x, y, w, h) { return D.rect(x + 0.700, y + 0.900, w, h, 'rgba(60,50,10,.22)', 1.200) + D.rect(x, y, w, h, '#fffdf0', 1.200, 'stroke="#d4cc9a" stroke-width=".4"') + D.circ(x + w / 2, y + 0.500, 1.100, RED); };
  var frac = function (x, y, a, b, z, c) { return D.frac(x, y, a, b, z, c || INK); };

  var KIND = {
    // ------------------------------------------------------------------ the floor is there: chalk the fraction on it
    chalk: {
      read: function (o, no) {
        var own = [], i, m, n, num = o.nums != null; if (num) { n = o.nums; if (!int(n, 4, 14) || !Array.isArray(o.hit) || !o.hit.length || !o.hit.every(function (v) { return int(v, 1, n); }) || !o.want) no('needs `nums` (4 to 14), `hit` (some of these numbers) and `want`, such as "a 5"'); m = o.hit.length; for (i = 1; i <= n; i++) own.push(o.hit.indexOf(i) >= 0 ? 0 : 1); }
        else { var t = o.tiles || []; if (t.length < 2 || t.length > 4 || !t.every(function (v) { return int(v, 1, 9); })) no('needs `tiles`, 2 to 4 numbers from 1 to 9: Gus first'); n = sum(t); m = t[0]; t.forEach(function (k, w) { for (var j = 0; j < k; j++) own.push(w); }); var step = [0, 1, 1, 2, 1, 2, 5, 3, 3, 4, 3, 4, 5, 5, 5][n] || 1, mix = [], at = 0, k; for (k = 0; k < n; k++) { mix.push(own[at]); at = (at + step) % n; } own = mix; }
        if (n < 4 || n > 14 || m >= n || 2 * m === n || m === n - m) no('needs 4 to 14 tiles in all, and not just half of them for Gus'); return { own: own, n: n, m: m, num: num, hit: o.hit, wish: o.want, N: n * 100, a: m, b: n, ta: m, tb: n - m, sort: num ? 'numbers' : 'colors' };
      },
      data: function (r) { return { tool: 0, top: r.own.map(function () { return 0; }), bot: r.own.map(function () { return 0; }) }; }, action: 'Go, Randy!', height: 122,
      say: 'Sweep over tiles to chalk them. Circles count for the top, frames for the bottom.', ask: function (r) { return r.num ? 'If Randy stops on ' + r.wish + ', Gus washes. What is the chance?' : 'Randy stops on any tile. On pink, Gus washes. What is the chance?'; },
      win: function (r) { return r.m + ' of ' + r.n + (r.m === 1 ? ' tiles means' : ' tiles mean') + ' Gus. The chance is ' + fr(r.m, r.n) + '.'; },
      why: function (r) { return fr(r.m, r.n - r.m) + ' compares ' + (r.num ? 'those tiles' : 'pink') + ' with the rest. Randy can stop on all ' + r.n + ', also on ' + (r.num ? 'them' : 'the pink ones') + '.'; },
      tell: function (r, d) { if (KIND.chalk.trap(r, d)) return null; var a = sum(d.top), b = sum(d.bot); return a > b ? 'The top is bigger than the bottom. A chance never goes over 1.' : a !== r.m ? (r.num ? 'Circle just the tiles that are ' + r.wish + ': ' + r.m + '.' : 'Gus washes on pink. Circle the ' + r.m + ' pink tiles.') : 'On how many tiles can Randy stop? Frame every one of them.'; },
      how: function (r) { return ['Sweep over tiles: circles go to the top.', { at: r.m, say: 'Tap the bottom number. Now a sweep draws frames.' }]; },
      lesson: function (r) { return ['Top: the tiles that mean Gus. There are ' + r.m + '.', { at: r.m + 1, say: 'Bottom: every tile where Randy can stop.' }, { at: r.m + r.n, say: 'Also those of Gus: ' + r.n + ' in all. The chance is ' + fr(r.m, r.n) + '.' }]; },
      steps: function (r, slip) { var out = []; r.own.forEach(function (w, i) { if (w === 0) out.push({ tap: 'c' + i }); }); out.push({ tap: 'bot' }); r.own.forEach(function (w, i) { if (!slip || w !== 0) out.push({ tap: 'c' + i }); }); return out; },
      check: function (r, d) { var a = sum(d.top), b = sum(d.bot); return b > 0 && a * r.n === b * r.m; }, trap: function (r, d) { var a = sum(d.top), b = sum(d.bot); return b > 0 && a * (r.n - r.m) === b * r.m; }, ready: function (r, d) { return sum(d.top) > 0 && sum(d.bot) > 0; },
      scene: function (X, V) { return floor(X, V, true); }
    },
    // ------------------------------------------------------------------ the contract is there: lay the floor
    lay: {
      read: function (o, no) { var w = o.want || [], a = w[0], b = w[1], m = o.mine; if (!int(a, 1, 9) || !int(b, 3, 12) || a >= b || 2 * a === b || !int(m, 1, 6) || m * b % a || m * b / a + m > 18) no('needs `want` [top, bottom], not a half, and `mine` (1 to 6), so that the floor takes at most 18 tiles, the trap too'); return { a: a, b: b, m: m, ans: m * b / a - m, slip: m * b / a, N: 100 * b, sort: m === a ? 'same' : 'more' }; },
      data: function () { return { k: 0 }; }, action: 'Go, Randy!', height: 122,
      say: 'Pull the roll of blue tiles along the floor. Stop when the chance is right.', ask: function (r) { return 'Contract: Gus washes with a chance of ' + fr(r.a, r.b) + '. How many blue tiles?'; },
      win: function (r) { return r.m + ' pink and ' + r.ans + ' blue make ' + (r.m + r.ans) + ' tiles. ' + (r.m === r.a ? '' : fr(r.m, r.m + r.ans) + ' is ') + (r.m === r.a ? 'The chance is ' : '') + fr(r.a, r.b) + '.'; },
      why: function (r) { return 'With ' + r.slip + ' blue ones there are ' + (r.m + r.slip) + ' tiles, so the chance is only ' + fr(r.m, r.m + r.slip) + '. The bottom counts pink too.'; },
      tell: function (r, d) { return d.k === r.slip ? null : r.m + ' pink of ' + (r.m + d.k) + ' tiles is ' + fr(r.m, r.m + d.k) + '. The contract says ' + fr(r.a, r.b) + '.'; },
      how: function () { return ['The pink tiles mean Gus. Blue means Ada.', { at: 1, say: 'Pull the roll: more blue tiles, less work for Gus.' }]; },
      lesson: function (r) { var all = r.m + r.ans; return [r.m === r.a ? fr(r.a, r.b) + ' means ' + r.a + ' pink of ' + r.b + ' tiles in all.' : fr(r.a, r.b) + ' is the same as ' + fr(r.m, all) + ': ' + r.m + ' pink of ' + all + ' in all.', { at: 1, say: 'All tiles together, the pink ones too: ' + all + '.' }, { at: r.ans, say: all + ' − ' + r.m + ' = ' + r.ans + ' blue ones.' }]; },
      steps: function (r, slip) { return [{ tap: 'more', times: slip ? r.slip : r.ans }]; },
      check: function (r, d) { return d.k === r.ans; }, trap: function (r, d) { return d.k === r.slip; }, ready: function (r, d) { return d.k > 0; },
      scene: function (X, V) { return floor(X, V, false); }
    },
    // ------------------------------------------------------------------ what we expect, what we got, and what lies under the floor
    log: {
      read: function (o, no) {
        var t = o.rooms || [], n = sum(t), N = o.nights, q = o.seen || [], g = o.odd, st = o.step || 5; if (t.length < 3 || t.length > 4 || !t.every(function (v) { return int(v, 1, 14); }) || n > 40) no('needs `rooms`, 3 or 4 numbers of tiles, at most 40 in all'); if (!int(N, 20, 300) || q.length !== t.length || sum(q) !== N || !int(g, -1, t.length - 1)) no('needs `nights` (20 to 300), `seen` (one number for each room, together all nights) and `odd` (-1: nobody)');
        var e = t.map(function (v) { return v * N / n; }), z = q.map(function (v, i) { return (v - e[i]) / Math.sqrt(e[i] * (1 - t[i] / n)); }); if (!e.every(function (v) { return v % st === 0 && v / st <= 12; })) no('expects ' + e.join(', ') + ' nights, and `step` must divide them, 12 steps at most'); if (g < 0 && z.some(function (v) { return Math.abs(v) > 1.900; })) no('says nobody is odd, so every room must be near what we expect (1.9 spreads or less). Now: ' + z.map(f2).join(', ')); if (g >= 0 && (Math.abs(z[g]) < 3.500 || z.some(function (v, i) { var b = (N - q[g]) * t[i] / (n - t[g]); return i !== g && Math.abs(v) > 2.500 && !(z[g] > 0 && Math.abs(q[i] - b) < 2.500 * Math.sqrt(b)); }))) no('must be clear: the odd room far from what we expect (3.5 spreads or more), the others near (2.5 or less). Now: ' + z.map(f2).join(', '));
        if (g >= 0 && (!UNDER[o.what] || (z[g] > 0) !== UNDER[o.what][2])) no('needs `what` for ' + (z[g] > 0 ? 'too many stops: magnet, raccoon, cheese or cake' : 'too few stops: ghost, cactus or sock')); return { t: t, n: n, N: N, q: q, g: g, e: e, step: st, one: t.every(function (v) { return v === t[0]; }), what: o.what, hi: g >= 0 && z[g] > 0, off: z.map(Math.abs).indexOf(Math.max.apply(null, z.map(Math.abs))), sort: g < 0 ? 'nobody' : t.every(function (v) { return v === t[0]; }) ? 'same rooms' : 'other rooms' };
      },
      data: function (r) { return { l: (r.one ? [0] : r.t).map(function () { return 0; }), up: r.t.map(function () { return 0; }) }; }, action: 'Case closed', height: 122,
      say: function (r) { return 'Pull ' + (r.one ? 'the line' : 'each line') + ' to what we expect. Then pull up a floor if luck cannot explain it.'; },
      ask: function () { return 'How often should each one wash? And is all of this just luck?'; },
      win: function (r) { var w = WHO[r.g]; if (r.g < 0) return 'All near ' + (r.one ? 'the line' : 'their lines') + '. A little over, a little under: that is just luck.'; return w + ' has ' + r.t[r.g] + ' of ' + r.n + ' tiles, so about ' + r.e[r.g] + ' nights. ' + r.q[r.g] + ' is too far off for luck.'; },
      why: function (r) { if (r.g < 0) return 'Nothing under there! ' + r.q[r.off] + ' when we expect ' + r.e[r.off] + ' is near. Luck does that all the time.'; return 'Luck wobbles a little. But ' + r.q[r.g] + ' when we expect ' + r.e[r.g] + '? ' + (r.hi ? 'Something pulls Randy there.' : 'Something keeps Randy away.'); },
      tell: function (r, d) { if (KIND.log.trap(r, d)) return null; if (r.g < 0 && lines(r, d)) return null; var bad = r.e.map(function (v, i) { return d.l[r.one ? 0 : i] !== v ? i : -1; }).filter(function (i) { return i >= 0; }); if (bad.length) return WHO[bad[0]] + ' has ' + r.t[bad[0]] + ' of ' + r.n + ' tiles. What is ' + fr(r.t[bad[0]], r.n) + ' of ' + r.N + ' nights?'; var x = d.up.map(function (v, i) { return v && i !== r.g ? i : -1; }).filter(function (i) { return i >= 0; })[0]; return x == null ? null : WHO[x] + ': ' + r.q[x] + ' when we expect ' + r.e[x] + '. ' + (r.g >= 0 && Math.abs(r.q[x] - r.e[x]) > 2.500 * Math.sqrt(r.e[x]) ? 'The others share what ' + WHO[r.g] + ' leaves over.' : 'That can happen by luck.'); },
      how: function (r) { return ['The plates show how often each one washed.', { at: 1, say: 'Pull the chalk line' + (r.one ? '' : 's') + ' to the number we expect.' }, { at: 90, say: 'Then a floor can be pulled up.' }]; },
      lesson: function (r) { var g = r.g, c = r.one ? r.e[0] / r.step : sum(r.e) / r.step; if (g < 0) return [r.one ? 'Same number of tiles for all: ' + r.N + ' ÷ ' + r.t.length + ' = ' + r.e[0] + ' nights each.' : 'Each one gets a share of the nights, just as big as the share of the tiles.', { at: c, say: 'Now look: ' + r.q[r.off] + ' is the farthest from its line. We expect ' + r.e[r.off] + '. That is close.' }, { at: c, say: 'Nobody is far off. So it is just luck, and every floor stays shut.' }]; return [r.one ? 'Same number of tiles for all: ' + r.N + ' ÷ ' + r.t.length + ' = ' + r.e[0] + ' nights each.' : WHO[g] + ' has ' + fr(r.t[g], r.n) + ' of the floor: ' + r.e[g] + ' of ' + r.N + ' nights.', { at: c, say: 'A bit over or under a line is luck. That is normal.' }, { at: c + 1, say: r.q[g] + ' is far from ' + r.e[g] + '. Look under that floor!' }]; },
      steps: function (r, slip) { var out = (r.one ? [r.e[0]] : r.e).map(function (v, i) { return { tap: 'u' + i, times: v / r.step }; }); if (r.g < 0 ? slip : !slip) out.push({ tap: 'pry' + (r.g < 0 ? r.off : r.g) }); return out; },
      check: function (r, d) { return lines(r, d) && d.up.every(function (v, i) { return !!v === (i === r.g); }); }, trap: function (r, d) { return lines(r, d) && (r.g < 0 ? sum(d.up) > 0 : !sum(d.up)); }, ready: function (r, d) { return d.l.every(function (v) { return v > 0; }); },
      scene: function (X, V) { return log(X, V); }
    }
  };
  var lines = function (r, d) { return r.e.every(function (v, i) { return d.l[r.one ? 0 : i] === v; }); };
  var UNDER = { magnet: ['🧲', 'a magnet as big as a shoe', true], raccoon: ['🦝', 'a raccoon who feeds him crumbs', true], cheese: ['🧀', 'a very old cheese', true], cake: ['🎂', 'somebody\'s secret birthday cake', true], ghost: ['👻', 'a ghost. Randy knew it', false], cactus: ['🌵', 'a cactus. Smart Randy', false], sock: ['🧦', 'the sock. THE sock', false] };

  // ==================================================================== the kitchen floor, seen from above
  function floor(X, V, chalk) {
    var r = X.r, d = X.d, st = X.stage, n0 = chalk ? r.n : 18, cols = Math.ceil(n0 / 2), Z = chalk ? Math.min(14, 88 / cols) : 10, x0 = 50 - cols * Z / 2, y0 = 70.500 - Z, ph = 'set', stop = null, at = [0, 0], seen = 0, real = 0, said = 0, last = -1, mode = 1;
    var live = function () { return X.started() && !X.won(); }, pos = function (i) { return [x0 + Math.floor(i / 2) * Z, y0 + (i % 2) * Z]; }, mid = function (i) { var q = pos(i); return [q[0] + Z / 2, q[1] + Z / 2]; }, all = function () { return chalk ? r.n : r.m + d.k; }, home = function () { return chalk ? [x0 + 4, y0 - 7] : [12, 47]; };
    if (chalk) home = function () { return [46, 47]; }; else home = function () { return [46, 47]; };
    at = home(); var back = function () { if (ph !== 'set') { if (stop) stop(); ph = 'set'; at = home(); } };
    if (chalk) {
      r.own.forEach(function (w, i) { var q = mid(i); K.hot(X, 'c' + i, q[0], q[1], Math.max(9.600, Z - 0.500), Math.max(9.600, Z - 0.500), 'Tile ' + (i + 1), function () { mark(i, null); }); });
      K.hot(X, 'top', 50, 96.500, 34, 11.500, 'Chalk circles for the top number', function () { back(); d.tool = 0; sound('tick'); }); K.hot(X, 'bot', 50, 112, 34, 11.500, 'Chalk frames for the bottom number', function () { back(); d.tool = 1; sound('tick'); });
      X.key('wipe', 'Wipe', 86, 20, false, 'Wipe this chalk off', function () { back(); (d.tool ? d.bot : d.top).forEach(function (v, i, l) { l[i] = 0; }); d.moved = sum(d.top) + sum(d.bot) > 0; sound('air'); }, 4.200, 104.500, 11);
      var find = function (x, y) { var i, q; for (i = 0; i < r.n; i++) { q = pos(i); if (x >= q[0] && x < q[0] + Z && y >= q[1] && y < q[1] + Z) return i; } return null; };
      var mark = function (i, v) { back(); var l = d.tool ? d.bot : d.top, b = v == null ? (l[i] ? 0 : 1) : v; if (l[i] === b) return; l[i] = b; d.moved = true; sound(b ? 'pop' : 'tick'); var q = mid(i); if (b) fx.boom(st, 'dust', q[0], q[1], { n: 5, size: 0.600, colors: ['#ffffff'] }); };
      K.touch(st, { x: x0, y: y0, w: cols * Z, h: 2 * Z, z: 12, on: live, start: function (p) { last = -1; var i = find(p[0], p[1]); if (i == null) K.nope(st, p[0], p[1]); else mode = (d.tool ? d.bot : d.top)[i] ? 0 : 1; }, value: function () { return last; }, want: function (x, y) { return find(x, y); }, set: function (i) { last = i; mark(i, mode); X.say(X.askFor()); X.draw(); st.changed(); } });
    } else {
      var set = function (k) { back(); if (k < 0 || k > 18 - r.m) { sound('no'); return; } if (k === d.k) return; d.k = k; d.moved = k > 0; sound('tick'); };
      X.key('less', '−', 16, 22, false, 'One blue tile less', function () { set(d.k - 1); }, 6.500, 108, 12); X.key('more', '+', 84, 22, false, 'One more blue tile', function () { set(d.k + 1); }, 6.500, 108, 12);
      K.touch(st, { x: x0, y: y0 - 2, w: cols * Z, h: 2 * Z + 4, z: 12, dir: 'h', on: live, relative: true, start: function (p) { last = d.k; mode = p[0]; }, value: function () { return d.k; }, want: function (x) { return clamp(last + Math.round((x - mode) / Z * 2), 0, 18 - r.m); }, set: function (k) { set(k); X.say(X.askFor()); X.draw(); st.changed(); }, at: function () { return [clamp(x0 + Math.ceil(all() / 2) * Z + 3.500, 0, 95), y0 + Z]; } });
    }
    // Randy drives for some hundred nights
    var drive = function (then) {
      if (stop) stop(); var n = all(), p = (chalk ? r.m : r.m) / n, a = chalk ? sum(d.top) : r.a, b = chalk ? sum(d.bot) : r.b, w = [3, -4, 5, -3, 4][X.index % 5], k0 = -1, from = at.slice(), to = at.slice(); real = Math.round(r.N * p) + (p > 0 && p < 1 ? w : 0); said = Math.round(r.N * a / b); ph = 'go'; seen = 0; sound('whoosh');
      stop = tween(X, 2300, function (k) { var h = Math.min(13, Math.floor(k * 14)), u = Math.min(1, (k * 14 - h) * 1.500); if (h !== k0) { k0 = h; from = to; to = h === 13 ? home() : mid((h * 5 + X.index * 3 + 2) % n); if (h % 2) sound('tick'); } at = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u]; seen = k; paint(); }, function () { ph = 'done'; at = home(); then(); paint(); });
    };
    var ring = function (i) { var q = mid(i), z = Z * 0.330; return D.path('M' + f2(q[0] - z) + ' ' + f2(q[1] + z * 0.200) + 'q' + f2(z * 0.100) + ' ' + f2(-z * 1.300) + ' ' + f2(z * 1.100) + ' ' + f2(-z * 1.150) + 't' + f2(z * 0.900) + ' ' + f2(z * 1.050) + 'q' + f2(-z * 0.200) + ' ' + f2(z * 0.950) + ' ' + f2(-z * 1.100) + ' ' + f2(z * 0.900) + 't' + f2(-z * 0.850) + ' ' + f2(-z * 1.050), 'none', 'stroke="#ffffff" stroke-width="' + f2(Z * 0.090) + '"'); };
    var frame = function (i) { var q = pos(i), a = Z * 0.085, z = Z - 2 * a; return D.path('M' + f2(q[0] + a) + ' ' + f2(q[1] + a * 1.300) + 'l' + f2(z) + ' -.3 .2 ' + f2(z) + ' ' + f2(-z) + ' .1z', 'none', 'stroke="' + INK + '" stroke-width="' + f2(Z * 0.085) + '"'); };
    var paint = function () {
      if (X.step() < 2) { V.set(''); return; }
      var s = '', i, q, n = all(), run = ph === 'go', done = ph === 'done', won = X.won(), big = said > real, off = done && !won;
      // on the wall: the contract, or what Gus says
      s += paper(3, 26, 33, 26); if (!chalk) s += K.txt(19.500, 32.300, 'Gus washes', 4.200, INK) + frac(19.500, 41.500, r.a, r.b, 7, RED);
      if (chalk) s += K.txt(19.500, 32, 'in ' + r.N + ' nights', 3.700, INK); if (chalk || run || done) { var L = chalk ? [37.500, 46.500] : [0, 50]; if (chalk) s += K.txt(6, 38.700, 'Gus says', 3.500, PETROL, 'start') + K.txt(33.500, 39, done || run ? said : '?', said > 999 ? 4 : 5, PETROL, 'end') + K.txt(6, 47, 'washed', 3.500, RED, 'start') + K.txt(33.500, 47.300, run ? Math.round(real * seen) : done ? real : '?', 5, RED, 'end'); }
      // the sink, the plates and the two who care
      s += D.rect(56, 45, 41, 8, '#e9e4c4', 1, 'stroke="#a9a46c" stroke-width=".5"') + D.rect(56, 44, 41, 2, '#fffdf0', 0.800, 'stroke="#a9a46c" stroke-width=".3"') + D.path('M76.500 44v-6q0 -3 3 -3t3 3', 'none', 'stroke="#9aa7a8" stroke-width="1.600"') + plates(88, 43.200, off ? 11 : 6, 9);
      var gm = won ? 'yay' : off ? (chalk ? (big ? 'wow' : 'tired') : real > r.N * r.a / r.b ? 'tired' : 'yay') : 'calm', am = won ? 'yay' : off && !chalk && real < r.N * r.a / r.b ? 'tired' : 'calm';
      s += mate(65, 52.900, 0.900, 0, { mood: gm, hands: off && chalk ? (big ? 'gloves' : 'prune') : won && chalk ? 'gloves' : '', foam: off && !chalk && gm === 'tired' ? 1 : 0 }) + D.rect(55.700, 49, 18, 4.200, '#e9e4c4', 0.600);
      if (!chalk) s += mate(90, 72, 0, 1, {}) + mate(82, 52.900, 0.900, 1, { mood: am, foam: am === 'tired' ? 1 : 0 }) + D.rect(73, 49, 24, 4.200, '#e9e4c4', 0.600);
      // the floor
      s += D.rect(x0 - 1.500, y0 - 1.500, cols * Z + 3, 2 * Z + 3, '#8c6a3a', 1.200) + D.rect(x0 - 0.600, y0 - 0.600, cols * Z + 1.200, 2 * Z + 1.200, '#d8c892', 0.600);
      for (i = 0; i < n; i++) { q = pos(i); var w = chalk ? r.own[i] : i < r.m ? 0 : 1; s += tile(q[0], q[1], Z, chalk && r.num ? '#fbf6dc' : COL[w]) + (chalk && r.num ? K.txt(q[0] + Z / 2, q[1] + Z * 0.670, i + 1, Z * 0.480, INK) : ''); if (chalk && d.top[i]) s += (r.num ? '<g style="filter:none">' + ring(i).replace('#ffffff', RED) + '</g>' : ring(i)); if (chalk && d.bot[i]) s += frame(i); }
      if (!chalk && !run) { var rx = x0 + Math.ceil(n / 2) * Z; if (rx < 97) s += D.rect(rx + 0.300, y0 - 1, 6.400, 2 * Z + 2, P.dark(COL[1], 0.12), 3, 'stroke="' + P.dark(COL[1], 0.35) + '" stroke-width=".5"') + D.line(rx + 2.100, y0 + 1, rx + 2.100, y0 + 2 * Z - 1, '#ffffff', 0.700, 'opacity=".5"'); }
      s += randy(at[0], at[1] - (run ? 1 : 0), run ? 0.720 : 0.720, { mood: off ? 'wow' : won ? 'yay' : 'calm', look: run ? [Math.sin(seen * 40), Math.cos(seen * 30)] : [0.300, 0.700], rider: X.pick() });
      if (chalk) { // the fraction: tap the top or the bottom, then sweep
        [[d.top, 96.500, 0], [d.bot, 112, 1]].forEach(function (c) { var act = d.tool === c[2] && live(); s += D.rect(33, c[1] - 5.700, 34, 11.400, act ? '#fffdf0' : 'rgba(255,253,240,.55)', 2, 'stroke="' + (act ? RED : '#a9a46c') + '" stroke-width="' + (act ? 1.100 : 0.500) + '"') + (c[2] ? D.rect(37, c[1] - 3, 6, 6, 'none', 0.500, 'stroke="' + INK + '" stroke-width="1"') : D.circ(40, c[1], 3.200, 'none', 'stroke="' + (r.num ? RED : '#b9b38a') + '" stroke-width="1.100"')) + K.txt(54, c[1] + 2.900, sum(c[0]), 8, INK); });
        s += D.line(31, 104.300, 69, 104.300, INK, 0.900) + K.txt(28, 102.500, 'chance that', 3.700, INK, 'end') + K.txt(28, 107.500, 'Gus washes', 3.700, INK, 'end');
      } else s += D.rect(29, 102, 19, 12, COL[0], 1.600) + K.txt(38.500, 110.600, r.m, 7, '#ffffff') + D.rect(52, 102, 19, 12, COL[1], 1.600) + K.txt(61.500, 110.600, d.k, 7, '#ffffff') + K.txt(38.500, 100, 'Gus', 3.700, INK) + K.txt(61.500, 100, 'Ada', 3.700, INK);
      // gloves for nights that never came
      if (off && chalk && big) { var g = Math.min(26, Math.round((said - real) / r.N * 90)); for (i = 0; i < g; i++) s += D.pic('🧤', 41 + (i * 0.618 % 1) * 54, 87 - (i * 0.382 % 1) * 9 - (i % 4) * 5, 8, 'class="k-pop" style="animation-delay:' + (i * 0.040).toFixed(2) + 's"'); }
      if (!chalk && (run || done)) { s += paper(30, 84.500, 66, 11) + K.txt(33, 91.800, 'In ' + r.N + ' nights Gus washed', 3.400, INK, 'start') + K.txt(93, 92.300, run ? Math.round(real * seen) : real, 5.200, RED, 'end'); }
      V.set(s);
    };
    return { draw: paint,
      point: function () { var i; if (!X.help && !X.demo) return X.teach >= 2 && !d.moved ? (chalk ? [mid(1)[0] + 2, mid(1)[1] + 4] : [x0 + Math.ceil(all() / 2) * Z + 4, y0 + Z + 4]) : null; if (!chalk) return d.k < r.ans ? [87, 114] : d.k > r.ans ? [19, 114] : null; for (i = 0; i < r.n; i++) if (!!d.top[i] !== (r.own[i] === 0)) return d.tool ? [60, 101] : [mid(i)[0] + 2, mid(i)[1] + 4]; if (!d.tool) return [60, 116]; for (i = 0; i < r.n; i++) if (!d.bot[i]) return [mid(i)[0] + 2, mid(i)[1] + 4]; return null; },
      miss: function () { drive(function () { sound('no'); fx.shake(st, 0.700); if (chalk) X.say(said > real ? 'Gus bought ' + said + ' pairs of rubber gloves. He needed ' + real + '.' : 'Gus bought ' + said + ' pairs of gloves. He needed ' + real + '. Poor hands.'); else X.say(real < r.N * r.a / r.b ? 'Gus washed only ' + real + ' times. Ada wants to see a lawyer.' : 'Gus washed ' + real + ' times. The contract says about ' + r.N * r.a / r.b + '.'); }); X.say('Randy drives. ' + r.N + ' nights go by ...'); X.later(8500, function () { back(); X.say(X.askFor()); }); },
      win: function () { drive(function () { sound('toot'); fx.boom(st, 'bubble', 77, 44, { n: 22, size: 1.200 }); fx.boom(st, 'confetti', 50, 60, { n: 34 }); X.say(times(real) + ' at the sink. About ' + r.N * r.a / r.b + ' was the plan. Luck wobbles.'); if (X.index === X.total - 1) fx.finale(X); }); } };
  }

  // ==================================================================== who washed how often, and is that luck?
  function log(X, V) {
    var r = X.r, d = X.d, st = X.stage, m = r.t.length, W = 92 / m, BY = 79, H = 42, top = Math.max.apply(null, r.q.concat(r.e)) * 1.060, U = H / top, ph = 'set', stop = null, grow = 0, open = 0, col = 0, cx = function (i) { return 4 + (i + 0.500) * W; }, live = function () { return X.started() && !X.won(); }, max = Math.floor(top / r.step) * r.step;
    var back = function () { if (ph !== 'set') { if (stop) stop(); ph = 'set'; grow = 0; open = 0; } };
    var line = function (i, v) { back(); v = clamp(v, 0, max); if (v === d.l[i]) { sound('no'); return; } d.l[i] = v; d.moved = true; sound('tick'); };
    (r.one ? [0] : r.t).forEach(function (q, i) { var x = r.one ? 50 : cx(i), w = Math.min(10.500, W / 2 - 0.700); X.key('u' + i, '▲', x + w / 2 + 0.300, w, false, 'Line up', function () { line(i, d.l[i] + r.step); }, 4, 114, 11); X.key('d' + i, '▼', x - w / 2 - 0.300, w, false, 'Line down', function () { line(i, d.l[i] - r.step); }, 4, 114, 11); });
    r.t.forEach(function (q, i) { K.hot(X, 'pry' + i, cx(i), 89.500, W - 3, 14, 'Pull up the floor of ' + WHO[i], function () { back(); d.up[i] = d.up[i] ? 0 : 1; d.moved = true; sound(d.up[i] ? 'chop' : 'tick'); if (d.up[i]) { fx.boom(st, 'dust', cx(i), 86, { n: 12 }); fx.shake(st, 0.400); } }); K.touch(st, { x: cx(i) - W / 2 + 0.500, y: 82, w: W - 1, h: 16, z: 12, on: live, up: 'pry' + i, down: 'pry' + i, left: 'pry' + i, right: 'pry' + i, tap: 'pry' + i }); });
    K.touch(st, { x: 3, y: 31, w: 94, h: 50, z: 12, dir: 'v', on: live, start: function (p) { col = r.one ? 0 : clamp(Math.floor((p[0] - 4) / W), 0, m - 1); }, value: function () { return d.l[col]; }, want: function (x, y) { return clamp(Math.round((BY - y) / U / r.step) * r.step, 0, max); }, set: function (v) { line(col, v); X.say(X.askFor()); X.draw(); st.changed(); } });
    var paint = function () {
      if (X.step() < 2) { V.set(''); return; }
      var s = '', i, j, won = X.won(), done = ph === 'done', miss = done && !won;
      s += D.rect(3, 25, 94, 7, '#fffdf0', 1.200, 'stroke="#d4cc9a" stroke-width=".4"') + K.txt(50, 30.200, 'Who washed? ' + r.N + ' nights on ' + r.n + ' tiles', 4, INK) + D.rect(3, BY, 94, 1.600, '#8c6a3a', 0.500);
      for (i = 0; i < m; i++) {
        var x = cx(i), v = r.q[i] + (i === r.g ? grow : 0), h = Math.min(v * U, 46), sx = x - (!r.one && m === 4 ? 3 : 0), k = Math.max(1, Math.round(h / 1.250)), w = Math.min(15, W - 8), cols = Math.ceil(r.t[i] / 2), z = Math.min(6, (W - 4) / cols), rows = r.t[i] > 1 ? 2 : 1, px = x - cols * z / 2, py = 95.500 - rows * z, up = d.up[i], hole = up && done;
        for (j = 0; j < k; j++) s += D.oval(sx + ((j * 7) % 3 - 1) * 0.400 + (grow ? Math.sin(j * 0.300 + grow) * j * 0.050 : 0), BY - 0.700 - j * (h - 0.700) / k, w / 2, 1.150, j % 5 === 4 ? '#cfe0e4' : '#ffffff', 'stroke="#8d9a86" stroke-width=".3"');
        s += D.rect(sx - 5.200, BY - 7.800, 10.400, 6.300, 'rgba(255,253,240,.94)', 1.200, 'stroke="#8d9a86" stroke-width=".3"') + K.txt(sx, BY - 2.900, i === r.g && grow ? v : r.q[i], 5, INK);
        // the floor of this room, and what is under it
        if (up) s += D.rect(px - 0.600, py - 0.600, cols * z + 1.200, rows * z + 1.200, '#1d1a12', 0.800) + (hole ? (i === r.g ? D.pic(UNDER[r.what][0], x, py + rows * z / 2 - 2, 12, 'class="k-pop"') : '<g class="k-pop">' + mate(x, py + rows * z + 6.500, 0.620, 4, { head: true, mood: 'wow' }) + D.line(x + 1, py + rows * z - 1.700, x + 6, py + rows * z - 3, '#62acd8', 0.900) + '</g>') : K.txt(x, py + rows * z / 2 + 2.200, '?', 6, '#f4b93a'));
        s += '<g transform="' + (up ? 'translate(' + f2(px) + ' ' + f2(py) + ') rotate(' + (hole ? -74 : -13) + ') translate(' + f2(-px) + ' ' + f2(-py - (hole ? 1 : 2)) + ')' + (hole ? ' translate(0 0)' : '') : '') + '"' + (hole ? ' opacity=".0"' : '') + '>'; for (j = 0; j < r.t[i]; j++) s += tile(px + Math.floor(j / 2) * z, py + (j % 2) * z, z, COL[i]); s += '</g>';
        s += mate(x - 6.500, 107, 0.360, i, { head: true, mood: miss && i === r.g ? 'tired' : won ? 'yay' : 'calm' }) + K.txt(x - 2.300, 101.300, WHO[i], 3.700, INK, 'start') + K.txt(x - 2.300, 105.600, r.t[i] + (r.t[i] === 1 ? ' tile' : ' tiles'), 3.500, INK, 'start');
      }
      // the chalk lines
      (r.one ? [0] : r.t).forEach(function (q, i) { var a = r.one ? 4 : cx(i) - W / 2 + 0.800, b = r.one ? 96 : cx(i) + W / 2 - 0.800, y = BY - d.l[i] * U, tx = r.one ? 94.300 : cx(i) + W / 2 - 4; s += D.line(a, y, b, y, '#ffffff', 2) + D.line(a, y, b, y, RED, 1, 'stroke-dasharray="2 1.600"') + D.rect(tx - 3.500, y - 7, 7, 5.800, RED, 1.200) + K.txt(tx, y - 2.500, d.l[i] || '?', 4.400, '#ffffff'); });
      if (done) s += randy(r.g < 0 ? 50 : cx(r.g) - W * 0.340, 91, 0.480, { mood: miss ? 'calm' : r.g < 0 ? 'yay' : 'wow', look: [0, 1], rider: X.pick() });
      V.set(s);
    };
    return { draw: paint,
      point: function () { var i, L = r.one ? [r.e[0]] : r.e; if (!X.help && !X.demo) return X.teach >= 2 && !d.moved ? [(r.one ? 50 : cx(0)) + 2, BY + 2] : null; for (i = 0; i < L.length; i++) if (d.l[i] !== L[i]) { var x = r.one ? 50 : cx(i); return [x + (d.l[i] < L[i] ? 5 : -5), 119]; } for (i = 0; i < m; i++) if (!!d.up[i] !== (i === r.g)) return [cx(i) + 2, 92]; return null; },
      miss: function () {
        var good = lines(r, d), x = d.up.map(function (v, i) { return v && i !== r.g ? i : -1; }).filter(function (i) { return i >= 0; }); ph = 'done'; open = 1; sound('no');
        if (x.length) { fx.boom(st, 'splash', cx(x[0]), 86, { n: 24 }); X.say('Under ' + WHO[x[0]] + '\'s floor: the neighbor below, brushing his teeth. Good evening.'); } else if (good && r.hi) { stop = tween(X, 1500, function (k) { grow = Math.round(k * r.q[r.g] * 0.800); paint(); }, function () { fx.boom(st, 'smoke', cx(r.g), 40, { n: 10 }); fx.shake(st, 1.200); sound('chop'); }); X.say('Just luck? The next nights: ' + WHO[r.g] + ', ' + WHO[r.g] + ', ' + WHO[r.g] + ' and ' + WHO[r.g] + '.'); } else if (good) X.say('Just luck? ' + WHO[r.g] + ' has not touched a plate since spring.'); else X.say('Those lines are not where luck would put them.'); X.later(7500, function () { back(); X.say(X.askFor()); });
      },
      win: function () { ph = 'done'; open = 1; if (r.g < 0) { sound('ding'); fx.boom(st, 'confetti', 50, 60, { n: 36 }); X.say('No case! Everybody is near ' + (r.one ? 'the line' : 'their line') + '. Randy is honest.'); if (X.index === X.total - 1) fx.finale(X); return; } sound('toot'); fx.shake(st, 0.800); fx.boom(st, 'dust', cx(r.g), 88, { n: 26, size: 1.300 }); fx.boom(st, 'confetti', cx(r.g), 84, { n: 36 }); X.say('Under ' + WHO[r.g] + '\'s floor: ' + UNDER[r.what][1] + '.'); if (X.index === X.total - 1) fx.finale(X); } };
  }

  S.shell.add('randy', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }, val = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('randy', spec, {
      picks: ['🎩', '🧢', '👑', '🌵', '🦆', '🥐'], pickKey: 'eyes', pickLabel: 'Randy carries this', lines: ['Pick something for Randy to carry.', 'Push Randy 3 times.'], intro: 'Pick something for Randy to carry. Then push him.',
      host: '🤖', hostLabel: 'Gus', emoji: '🤖', done: 'The kitchen is at peace.', last: 'Last one.', askSize: 4, cheerAt: [50, 40],
      read: function (o, nm) { var no = function (t) { fail('randy', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: chalk, lay or log'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return val(of(G).say, G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 98, 3), H = KIND[X.r.kind].scene(X, V), toy = function (k) { return '<svg viewBox="-22 -22 44 34" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g transform="translate(' + [0, -7, 8, 0][k] + ' 0)">' + randy(0, 0, 2, { mood: k === 3 ? 'yay' : k ? 'wow' : 'calm', look: [[0, 0], [1, 0], [-1, 0], [0, -1]][k], rider: X.pick() }) + '</g></svg>'; };
        X.play({ html: toy(0), w: 62, h: 48, x: 50, y: 64, label: 'Randy, the robot vacuum', hand: [56, 68], onTap: function (k, s) { s.set({ html: toy(Math.min(3, k)), w: 62, h: 48 }); sound(k < 3 ? 'toot' : 'ding'); fx.boom(X.stage, 'dust', k % 2 ? 64 : 34, 78, { n: 10 }); } }); return H;
      }
    });
  });
})();
