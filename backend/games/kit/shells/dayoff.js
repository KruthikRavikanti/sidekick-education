/* Sidekick game shell: dayoff. Skyscraper's Day Off: a tired skyscraper takes a day at the beach. It sits on core.js, look.js, pieces.js.
   Two jobs, two pictures:
     kind: 'flop', from: [6, 4]        a tower of 6 floors with 4 windows each: 6 × 4 = 24 is painted on a sign. Pull it over by its hat. It flops down on the sand, everybody
                                inside tumbles to the other wall, and now it is 4 rows of 6. How many ice creams? Slide out trays of 10 and single ones. The trap makes itself:
                                the digits turned around too, 42, and the tower is buried in ice cream
     kind: 'up', from: [3, 9]          it lies there already, 3 rows of 9. Pull it up again: 9 floors of 3
       towel: true              a beach towel covers the windows, so nobody can count them. For big towers, up to 14 floors
     kind: 'signs', from: [6, 4], old: [[6, 5], [5, 4]]     it lies there, 4 rows of 6: 4 × 6 = ? Three old signs stand in the sand, 6 × 4 = 24 and the two in old. Drag the one that helps to the tower:
                                it stands up under that sign, and then the ice creams come. Another sign (6 × 5 = 30) is allowed, and then there are 6 cones too many
     kind: 'swim', nums: [3, 5, 2]     3 floors, 5 windows on each, 2 friends in every window. Sweep along a floor, up the windows, or slantwise (one friend in every window): that
                                ties a rope of swim rings just as long. Then throw in whole ropes and loose rings until there is one for everybody. Every pair may go first.
                                The trap makes itself: 3 × 5 and then only 2 more, 17
       done: true               somebody else tied a rope for 3 × 5 and then threw in only 2 rings more. The child mends it (say who in the ask)
     kind: 'twins', nums: [2, 3, 4]    2 towers, 3 floors each, 4 windows on a floor, 1 friend in a window
   Round keys: kind; old (signs: two other facts); from (two numbers from 2 to 14, a product from 10 to 98 that is another number of two digits when it is read from the other end, so not 20), towel; nums (swim: up to 4 floors, 9 windows,
               5 friends; twins: up to 3 towers, 5 floors, 5 windows; at most 80 in all); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), time ('noon' or 'sunset'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2c2350', time = 'noon', serial = 0;
  var SKIES = { noon: { sky: ['#38b6f1', '#9be3fb', '#eafcff'], sea: ['#35c3cf', '#128fb4'], sand: ['#ffe9b3', '#f6cd82'], sun: '#ffd93b' }, sunset: { sky: ['#6a4fc0', '#ff7fa0', '#ffd08a'], sea: ['#f28aa0', '#7c62c9'], sand: ['#ffdcae', '#e9a878'], sun: '#ff9a4d' } };
  var CREW = ['🐮', '🐷', '🦊', '🐰', '👵', '🐻', '🐸', '🐨', '🐵', '🐼', '🐱', '🐔', '🐶', '🦁', '🐯', '🐧'], FLAV = ['#ff8fb8', '#8fe0c0', '#ffd45c', '#b79bf2', '#ff9d6e'];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, turned = function (n) { return +String(n).split('').reverse().join(''); }, mixd = function (a, b, k) { return a + (b - a) * k; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };
  var f2 = function (v) { return Math.round(v * 100) / 100; };

  // ---- the head of a skyscraper: sunglasses, a big mouth and a hat. It stands on (0, 0), w wide and 12 tall
  var head = function (w, mood, hat, c) {
    var h = Math.max(15, Math.min(24, w)), g = P.grad([P.light(c, 0.35), c]), s = g.def + D.rect(-h / 2, -12, h, 12.600, g.url, 2.600, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"'), wow = mood === 'wow', yay = mood === 'yay';
    s += D.oval(-h * 0.360, -4.200, 1.500, 1, '#ff7f8f', 'opacity=".6"') + D.oval(h * 0.360, -4.200, 1.500, 1, '#ff7f8f', 'opacity=".6"');
    if (wow) s += [-3.200, 3.200].map(function (x) { return D.circ(x, -7.800, 2.500, '#ffffff') + D.circ(x, -7.800, 1.050, INK); }).join('') + D.rect(-6.800, -13.300, 5.600, 2.800, INK, 1.200) + D.rect(1.200, -13.300, 5.600, 2.800, INK, 1.200) + D.line(-1.500, -12.300, 1.500, -12.300, INK, 0.700);
    else s += D.path('M-7 -10h14v2.200q-.6 2.600 -3.300 2.600t-3.200 -2.600h-1q-.6 2.600 -3.300 2.600t-3.200 -2.600z', INK) + D.line(-5.500, -9.200, -3.800, -7, '#ffffff', 0.500, 'opacity=".7"') + D.line(2, -9.200, 3.700, -7, '#ffffff', 0.500, 'opacity=".7"');
    s += wow ? D.oval(0, -2.600, 1.700, 1.900, '#8a2342') : yay ? D.path('M-3.600 -4q3.600 1 7.200 0 -.7 3.500 -3.600 3.500t-3.600 -3.500z', '#8a2342') + D.path('M-1.600 -1.300q1.600 -1.300 3.200 0 -1.600 1.100 -3.200 0z', '#ff8aa0') : D.path('M-2.600 -3q2.600 2 5.200 0', 'none', 'stroke="' + INK + '" stroke-width=".8"');
    return s + (hat ? D.pic(hat, 0, -15.600, 9.500) : '');
  };
  // ---- a skyscraper. Its left foot stands on (0, 0). rows floors, cols windows, cell cw wide and ch tall. o: mood, hat, color, lean (degrees), inside(i, j) -> svg around 0, 0, shut
  var tower = function (rows, cols, cw, ch, o) {
    var W = cols * cw, H = rows * ch, c = o.color || '#ff9e6d', g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.12)], 'flat'), s = g.def, i, j, m = Math.min(cw, ch) * 0.090;
    s += D.oval(W * 0.250, 0.900, Math.max(3, W * 0.170), 1.700, '#e8456b') + D.oval(W * 0.750, 0.900, Math.max(3, W * 0.170), 1.700, '#e8456b');
    s += D.rect(0, -H - 0.600, W, H + 0.600, g.url, 1.200, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"') + P.at(W / 2, -H, 1, head(W, o.mood, o.hat, c));
    for (i = 0; i < rows; i++) for (j = 0; j < cols; j++) { var x = (j + 0.5) * cw, y = -(i + 0.5) * ch; s += D.rect(x - cw / 2 + m, y - ch / 2 + m, cw - 2 * m, ch - 2 * m, o.shut ? '#fff3d6' : '#c9f0ff', Math.min(1.400, cw * 0.140), 'stroke="#ffffff" stroke-width="' + f2(m * 0.900) + '"') + '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(o.lean || 0) + ')">' + (o.inside ? o.inside(i, j) : '') + '</g>'; }
    return s;
  };
  var cone = function (x, y, k, c, flip) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(k) + (flip ? ' ' + f2(-k) : '') + ')"><path d="M-1.500 -.2h3l-1.500 4z" fill="#d9964a"/><path d="M-1.900 0a1.900 2 0 0 1 3.800 0q-.9 .8 -1.900 0 -1 .8 -1.900 0z" fill="' + c + '"/><circle cx="-.6" cy="-1" r=".45" fill="#fff" opacity=".8"/></g>'; };
  var ring = function (x, y, r, c) { return D.circ(x, y, r * 0.760, 'none', 'stroke="' + c + '" stroke-width="' + f2(r * 0.480) + '"') + D.circ(x, y, r * 0.760, 'none', 'stroke="#ffffff" stroke-width="' + f2(r * 0.480) + '" stroke-dasharray="' + f2(r * 0.600) + ' ' + f2(r * 0.594) + '"'); };
  var sign = function (x, y, w, t, c) { return D.rect(x + 0.600, y + 0.900, w, 10.500, 'rgba(60,30,20,.22)', 2) + D.rect(x, y, w, 10.500, c || '#ffffff', 2, 'stroke="#c98f57" stroke-width=".9"') + K.txt(x + w / 2, y + 7.500, t, Math.min(6.600, w / (t.length * 0.560)), INK); };
  // the other buildings of the town hear about it, and one more comes along after every round
  var pals = function (X) { var s = '', n = Math.min(6, X.memo.pals || 0), i, C = ['#8fd6a8', '#ffc56b', '#b9a2f0', '#ff9fb0', '#8cc6f2', '#f7e08a']; for (i = 0; i < n; i++) { var x = [9, 27, 91, 62, 45, 76][i]; s += P.at(x, 57.500, 1, '<g class="k-bob" style="animation-delay:-' + i * 0.400 + 's">' + D.oval(0, 0.400, 8, 1, 'rgba(60,30,20,.2)') + D.rect(-5, -4.600, 11, 4.700, C[i], 0.800) + [0, 1, 2].map(function (k) { return D.rect(-2.600 + k * 2.900, -3.900, 1.700, 1.300, '#fff', 0.300) + D.rect(-2.600 + k * 2.900, -1.900, 1.700, 1.300, '#fff', 0.300); }).join('') + D.path('M-5 -5l-4 2.700 4 2.500z', '#e4572e') + D.rect(-5, -4, 1.400, 1.300, INK, 0.400) + D.rect(-5, -2, 1.400, 1.300, INK, 0.400) + '</g>'); } return s; };

  K.look('dayoff', { world: 'none|none|0||wood|2', host: '😎', fx: 'splash',
    face: function (mood) { serial += 1; return '<clipPath id="df' + serial + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#9be3fb"/><g clip-path="url(#df' + serial + ')">' + P.at(50, 84, 3.900, head(20, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm', '', '#ff9e6d')) + D.rect(11, 84, 78, 30, '#ff9e6d') + D.rect(20, 88, 16, 20, '#c9f0ff', 2) + D.rect(42, 88, 16, 20, '#c9f0ff', 2) + D.rect(64, 88, 16, 20, '#c9f0ff', 2) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var c = SKIES[time] || SKIES.noon, T = p.T, t = p.top, a = P.grad(c.sky), b = P.grad(c.sea), d = P.grad(c.sand), s = a.def + b.def + d.def + D.rect(0, 0, 100, T, a.url), i;
      s += P.sun(86, t - 12, 5.500, c.sun) + P.cloud(20, t - 14, 1.100) + P.cloud(54, t - 4, 0.800, '#ffffff', 'opacity=".8"') + P.cloud(8, t + 26, 0.900, '#ffffff', 'opacity=".7"') + P.cloud(93, t + 30, 0.800, '#ffffff', 'opacity=".7"');
      s += D.rect(0, t + 41, 100, 20, b.url); for (i = 0; i < 16; i++) s += D.path('M' + (i * 29 + 5) % 96 + ' ' + (t + 43 + (i * 5) % 11) + 'q1.500 -1 3 0t3 0', 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".6"'); s += P.boat(33, t + 43.500, 0.550, '#e4572e');
      s += D.path('M0 ' + (t + 56) + 'q12 -2.500 25 0t25 0 25 0 25 0V' + T + 'H0z', d.url) + D.path('M0 ' + (t + 56) + 'q12 -2.500 25 0t25 0 25 0 25 0', 'none', 'stroke="#ffffff" stroke-width="1.300" opacity=".85"');
      for (i = 0; i < 60; i++) s += D.circ((i * 37 + 11) % 100, t + 60 + (i * 23) % Math.max(8, T - t - 62), 0.350, i % 2 ? '#d9a45a' : '#ffffff', 'opacity=".55"');
      return s + D.pic('🐚', 4, t + 90, 4) + D.pic('🌴', 4, t + 47, 17);
    } });

  var KIND = {
    // ------------------------------------------------------------------ the same tower the other way round
    flop: {
      read: function (o, no, up) {
        var q = o.from || [], n = q[0] * q[1]; if (!int(q[0], 2, 14) || !int(q[1], 2, 14) || n < 10 || n > 98) no('needs `from`, two whole numbers from 2 to 14 with a product from 10 to 98'); if (turned(n) === n || n % 10 === 0) no('needs a product that is another number of two digits when it is read from the other end, not ' + n);
        return { a: q[0], b: q[1], F: up ? q[1] : q[0], W: up ? q[0] : q[1], up: up, ans: n, trap: turned(n), towel: !!o.towel, sort: o.towel ? 'towel' : 'open' };
      },
      data: function () { return { over: false, n: 0 }; }, height: 122, action: 'Ice cream!',
      say: function (r) { return r.up ? 'Pull the tower up by its hat. Then slide out the ice cream.' : 'Pull the tower over by its hat. Then slide out the ice cream.'; },
      ask: function (r) { return r.up ? 'It wants to stand up again. One ice cream for every window, please!' : 'It wants to lie down. One ice cream for every window, please!'; },
      win: function (r) { return 'Same windows, same number! ' + r.a + ' × ' + r.b + ' = ' + r.ans + ', so ' + r.b + ' × ' + r.a + ' = ' + r.ans + '.'; },
      why: function (r) { return 'Turning the tower does not turn ' + r.ans + ' into ' + r.trap + '. Nobody moved in or out!'; },
      tell: function (r, d) { return d.n === r.trap ? null : 'The sign says ' + r.a + ' × ' + r.b + ' = ' + r.ans + '. It is still the same tower!'; },
      how: function (r) { return ['Pull the hat. ' + (r.up ? 'Up it goes!' : 'Down it goes!'), { at: 1, say: 'Slide out trays of ten.' }, { at: 1 + Math.floor(r.ans / 10), say: 'And single ones. Stop at ' + r.ans + '.' }]; },
      lesson: function (r) { return [r.a + ' rows of ' + r.b + ' are ' + r.ans + ' windows.', { at: 1, say: 'Now it is ' + r.b + ' rows of ' + r.a + '. No window came or went.' }, { at: 1 + Math.floor(r.ans / 10), say: 'So it is ' + r.ans + ' again: ' + Math.floor(r.ans / 10) + ' tens and ' + r.ans % 10 + '.' }]; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, out = [{ tap: 'push' }]; if (v >= 10) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); return out; },
      check: function (r, d) { return d.over && d.n === r.ans; }, trap: function (r, d) { return d.over && d.n === r.trap; }, ready: function (r, d) { return d.over && d.n > 0; },
      scene: function (X, V) { return flop(X, V); }
    },
    // ------------------------------------------------------------------ three numbers: a rope for the first two, then as many ropes as the third says
    swim: {
      read: function (o, no, twins) {
        var q = o.nums || [], n = q[0] * q[1] * q[2]; if (!(twins ? int(q[0], 2, 3) && int(q[1], 2, 5) && int(q[2], 2, 5) : int(q[0], 2, 4) && int(q[1], 2, 9) && int(q[2], 2, 5)) || n > 80) no('needs `nums`: ' + (twins ? 'towers 2 to 3, floors 2 to 5, windows 2 to 5' : 'floors 2 to 4, windows 2 to 9, friends 2 to 5') + ', at most 80 in all');
        // the three ways to make a rope: which number stays for later (0, 1 or 2)
        var pack = q.map(function (v) { return n / v; }), easy = [0, 1, 2].sort(function (a, b) { return (pack[b] % 10 === 0) - (pack[a] % 10 === 0) || (pack[b] % 5 === 0) - (pack[a] % 5 === 0) || q[a] - q[b]; })[0];
        return { q: q, ans: n, pack: pack, easy: easy, twins: !!twins, T: twins ? q[0] : 1, F: twins ? q[1] : q[0], W: twins ? q[2] : q[1], N: twins ? 1 : q[2], trap: q[0] * q[1] + q[2], done: !!o.done, sort: o.done ? 'done' : 'any' };
      },
      data: function (r) { return r.done ? { m: 2, k: 1, o: r.q[2], n: r.trap } : { m: -1, k: 0, o: 0, n: 0 }; }, height: 122, action: 'Swim!',
      say: function (r) { return r.done ? 'Tap a ring in the water to take it out. Then throw in what is missing.' : 'Sweep over some windows to tie a rope of rings. Then throw in enough ropes.'; },
      ask: function (r) { return r.twins ? r.q[0] + ' towers, ' + r.q[1] + ' floors each, ' + r.q[2] + ' windows on a floor. A ring for all!' : r.q[0] + ' floors, ' + r.q[1] + ' windows on each, ' + r.q[2] + ' friends in every window. A ring for all!'; },
      win: function (r) { var e = r.easy; return r.q.join(' × ') + ' = ' + r.ans + '. ' + r.q[e] + ' ropes of ' + r.pack[e] + ' is one way to see it.'; },
      why: function (r) { return 'The last number means more whole ropes, not just a few more rings.'; },
      tell: function (r, d) { if (KIND.swim.trap(r, d)) return '× ' + r.q[d.m] + ' means ' + r.q[d.m] + ' whole ropes of ' + r.pack[d.m] + ', not ' + r.q[d.m] + ' more rings.'; if (d.m < 0) return null; return d.n < r.ans ? 'Too few rings. How many groups like your rope live there?' : 'Too many rings. How many groups like your rope live there?'; },
      how: function (r) { return ['Sweep over windows. That ties a rope of rings.', { at: 1, say: 'One rope is for that many friends.' }, { at: 2, say: 'Throw in ropes until everybody has a ring.' }]; },
      lesson: function (r) { var e = r.easy, w = r.q.filter(function (v, i) { return i !== e; }), l = [], i; for (i = 1; i <= r.q[e]; i++) l.push(i * r.pack[e]); return ['Take two numbers first: ' + w[0] + ' × ' + w[1] + ' = ' + r.pack[e] + '. That is one rope.', { at: 1, say: 'The other number is ' + r.q[e] + '. So we need ' + r.q[e] + ' whole ropes.' }, { at: 1 + r.q[e], say: l.join(', ') + '. Everybody has a ring!' }]; },
      steps: function (r, slip) { return r.done ? (slip ? [{ tap: 'lessring' }, { tap: 'ring' }] : [{ tap: 'lessring', times: r.q[2] }, { tap: 'rope', times: r.q[2] - 1 }]) : slip ? [{ tap: 'way2' }, { tap: 'rope' }, { tap: 'ring', times: r.q[2] }] : [{ tap: 'way' + r.easy }, { tap: 'rope', times: r.q[r.easy] }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.m >= 0 && d.n === r.pack[d.m] + r.q[d.m]; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) { return swim(X, V); }
    }
  };
  KIND.signs = Object.assign({}, KIND.flop, {
    read: function (o, no) {
      var r = KIND.flop.read({ from: (o.from || []).slice().reverse(), towel: o.towel }, no, true), old = o.old || []; if (old.length !== 2 || !old.every(function (q) { return int(q[0], 2, 14) && int(q[1], 2, 14) && q[0] * q[1] < 100 && q[0] * q[1] !== r.ans && q[0] * q[1] !== r.trap; })) no('needs `old`: two other facts such as [[6, 5], [5, 4]]');
      var at = (r.a + r.b) % 3; r.signs = old.slice(); r.signs.splice(at, 0, [r.b, r.a]); r.right = at; r.sort = 'signs'; return r;
    },
    data: function () { return { over: false, n: 0, sign: -1 }; },
    say: function () { return 'Drag the old sign that helps to the tower. Then slide out the ice cream.'; },
    ask: function (r) { return r.a + ' rows of ' + r.b + '. Which old sign tells you how many ice creams?'; },
    win: function (r) { return r.b + ' × ' + r.a + ' = ' + r.ans + ' helps with ' + r.a + ' × ' + r.b + '. Same tower, so ' + r.ans + '.'; },
    tell: function (r, d) { var q = r.signs[d.sign]; return d.n === r.trap ? null : d.sign !== r.right && q ? q[0] + ' × ' + q[1] + ' is another tower. Look for the same two numbers.' : 'The sign says ' + r.b + ' × ' + r.a + ' = ' + r.ans + '. It is still the same tower!'; },
    how: function () { return ['You know old facts. Which one is this tower?', { at: 1, say: 'Now slide out just as many.' }]; },
    lesson: function (r) { return ['It lies there: ' + r.a + ' rows of ' + r.b + '.', { at: 1, say: 'Stand it up, and it is ' + r.b + ' floors of ' + r.a + '. That sign helps!' }, { at: 1 + Math.floor(r.ans / 10), say: 'No window came or went. So it is ' + r.ans + ' again.' }]; },
    steps: function (r, slip) { var v = slip ? r.trap : r.ans, out = [{ drag: 'sg' + r.right, to: 'tower' }]; if (v >= 10) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); return out; }
  });
  KIND.up = Object.assign({}, KIND.flop, { read: function (o, no) { return KIND.flop.read(o, no, true); } });
  KIND.twins = Object.assign({}, KIND.swim, { read: function (o, no) { return KIND.swim.read(o, no, true); } });

  // ==================================================================== pull it over, then one ice cream for every window
  function flop(X, V) {
    var r = X.r, d = X.d, st = X.stage, F = r.F, W = r.W, s = Math.min(8, 46 / F, 40 / W), BY = 86, from = r.up ? 90 : 0, goal = 90 - from, A = from, spin = 0, busy = false, stop = null, ph = 'set', served = 0, mood = 'calm', lean = 0, p0 = [0, 0], far = 0, wob = 0;
    var sx = 71 - W * s / 2, lx = 50 + (F * s + 12) / 2, pivot = function () { return mixd(sx, lx, A / 90); };
    var spot = function (x, y, a) { a = (a == null ? A : a) * Math.PI / 180; var px = a === A * Math.PI / 180 ? pivot() : mixd(sx, lx, a * 180 / Math.PI / 90); return [px + x * Math.cos(a) + y * Math.sin(a), BY - x * Math.sin(a) + y * Math.cos(a)]; };
    var hatAt = function () { return spot(W * s / 2, -F * s - 9); }, live = function () { return X.started() && !X.won(); };
    var back = function () { if (ph !== 'set') { if (stop) stop(); ph = 'set'; served = 0; mood = 'calm'; } };
    var fall = function () {
      if (busy || d.over) return; if (r.signs && d.sign < 0) { sound('no'); X.say('It wants a sign. Which old one helps?'); return; } busy = true; d.over = true; var a0 = A; sound('whoosh'); mood = 'wow'; if (stop) stop();
      stop = tween(X, 760, function (k) { var e = r.up ? 1 - Math.pow(1 - k, 2) : k * k; A = mixd(a0, goal, e); spin = 360 * e * (r.up ? 1 : -1); paint(); }, function () {
        A = goal; spin = 0; sound('chop'); fx.shake(st, 1.300); var q = spot(W * s / 2, -F * s / 2); fx.boom(st, 'dust', q[0] - 16, BY, { n: 20, size: 1.500 }); fx.boom(st, 'dust', q[0] + 16, BY, { n: 20, size: 1.500 }); var t = spot((W - 0.5) * s, -(F - 0.5) * s); fx.boom(st, 'splash', t[0], t[1], { n: 22 });
        stop = tween(X, 420, function (k) { wob = Math.sin(k * 9) * (1 - k) * 3; paint(); }, function () { busy = false; wob = 0; mood = 'calm'; X.draw(); });
      });
    };
    var add = function (v) { return function () { if (!d.over) { sound('no'); X.say('First pull its hat!'); return; } back(); if (d.n + v > 99) { sound('no'); X.say('The van is empty!'); return; } d.n += v; d.moved = true; sound(v === 10 ? 'ding' : 'pop'); fx.boom(st, 'spark', v === 10 ? 66 : 70, v === 10 ? 101 : 112, { n: v === 10 ? 12 : 5, colors: FLAV }); }; };
    var less = function (v) { return function () { back(); if (d.n < v) { sound('no'); return; } d.n -= v; d.moved = d.n > 0; sound('tick'); }; };
    // three old signs in the sand. The child takes one to the tower, by hand or with a tap
    var olds = []; if (r.signs) {
      var choose = function (i) { if (d.over || busy) return; d.sign = i; d.moved = true; fall(); };
      st.zone({ id: 'tower', x: 6, y: 34, w: 88, h: 56, look: 'ghost', layout: 'free', label: 'The tower', showLabel: false, accepts: 'sign', onDrop: function (q) { q.home(); X.act(function () { choose(q.value); })(q); } }).el.style.opacity = 0;
      r.signs.forEach(function (q, i) { olds.push(X.g(st.sprite({ id: 'sg' + i, html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:1.600cqw;background:linear-gradient(#f3cf9a,#d29a5c);border:.5cqw solid #8a5a2e;box-shadow:0 .8cqw 0 #8a5a2e;font:700 5.200cqw/1 Fredoka,sans-serif;color:#3d2a1a;white-space:nowrap">' + q[0] + ' × ' + q[1] + ' = ' + q[0] * q[1] + '</div>', w: 42, h: 9.700, x: 25, y: 94.600 + i * 10.500, z: 14, drag: true, kind: 'sign', value: i, label: 'The old sign ' + q[0] + ' × ' + q[1] + ' = ' + q[0] * q[1], tap: X.act(function () { choose(i); }) }))); });
    }
    var h0 = hatAt(); K.hot(X, 'push', Math.max(12, Math.min(88, h0[0])), Math.max(31, h0[1]), 22, 15, r.up ? 'Pull the tower up by its hat' : 'Pull the tower over by its hat', fall);
    K.hot(X, 'ten', 81, 100.500, 36, 11, 'Slide out a tray of 10', add(10)); K.hot(X, 'one', 81, 113, 36, 11, 'Slide out one ice cream', add(1)); K.hot(X, 'back10', 26, 105.500, 48, 27, 'Put a tray back', less(10), 6); K.hot(X, 'back1', 56, 105.500, 10, 27, 'Put one ice cream back', less(1), 6);
    // the finger takes the tower by the hat, or anywhere on its body
    var on = function (x, y) { var q = pivot(), a = [W * s, F * s + 16], b = A > 45 ? [q - a[1], BY - a[0] - 5, q + 3, BY + 3] : [q - 4, BY - a[1] - 6, q + a[0] + 4, BY + 3]; return x > b[0] - 3 && x < b[2] + 3 && y > b[1] - 3 && y < b[3]; };
    var AR = r.up ? [lx - F * s - 17, Math.min(BY - W * s - 3, BY - W * s / 2 - 11), F * s + 21, Math.max(W * s + 6, W * s / 2 + 14)] : [Math.min(sx - 4, sx + W * s / 2 - 13), 24.500, Math.max(W * s + 8, 26), 65];
    var held = false, el = K.touch(st, { x: AR[0], y: AR[1], w: AR[2], h: AR[3], z: 12, on: function () { return live() && !d.over && !r.signs; }, relative: true, start: function (p) { p0 = p; far = 0; held = on(p[0], p[1]); if (!held) K.nope(st, p[0], p[1]); }, value: function () { return -99; }, want: function (x, y) { return r.up ? Math.max(x - p0[0], p0[1] - y) : p0[0] - x; },
      set: function (v) { if (!held || d.over || busy) return; far = Math.max(far, Math.abs(v)); lean = Math.max(0, Math.min(40, v * 1.500)); mood = lean > 8 ? 'wow' : 'calm'; A = r.up ? 90 - lean : lean; paint(); if (lean >= 36) { held = false; press('push'); } } });
    var press = function (id) { var sp = st.sprites[id]; if (sp) sp.el.click(); };
    if (el) el.addEventListener('pointerup', function () { if (!held || d.over) return; held = false; if (far < 2.500) { press('push'); return; } var l = lean; sound('no'); stop = tween(X, 420, function (k) { var e = l * Math.cos(k * 8) * (1 - k); A = r.up ? 90 - Math.abs(e) : Math.abs(e); paint(); }, function () { A = from; mood = 'calm'; paint(); }); X.say('Pull a bit farther!'); });
    K.touch(st, { x: 62, y: 94.500, w: 37, h: 12, z: 12, on: function () { return live() && d.over; }, left: 'ten', right: 'back10', up: 'ten', down: 'ten', tap: 'ten' }); K.touch(st, { x: 62, y: 107, w: 37, h: 12, z: 12, on: function () { return live() && d.over; }, left: 'one', right: 'back1', up: 'one', down: 'one', tap: 'one' });
    var TX = function (i) { return [2 + (i % 3) * 16.200, 93.500 + Math.floor(i / 3) * 8.600]; }, OX = function (i) { return [54 + (i % 2) * 4.600, 100.500 + Math.floor(i / 2) * 4.600]; };
    K.touch(st, { x: 1, y: 92, w: 61, h: 28, z: 11, on: function () { return live() && d.over && d.n > 0; }, tap: function (x, y) { var i, q; for (i = 0; i < Math.floor(d.n / 10); i++) { q = TX(i); if (x > q[0] - 1 && x < q[0] + 16 && y > q[1] - 1 && y < q[1] + 9) return 'back10'; } for (i = 0; i < d.n % 10; i++) { q = OX(i); if (Math.abs(x - q[0]) < 3.500 && Math.abs(y - q[1]) < 4) return 'back1'; } return null; } });
    // who gets the next one: along the new rows, from the bottom
    var turn = function (i, j) { return r.up ? i * W + j : j * F + i; };
    var paint = function () {
      if (X.step() < 2) { V.set(pals(X)); return; }
      var out = ph !== 'set', won = X.won(), S1 = '', i, lying = A > 45, cover = r.towel && d.over && !out && !busy, big = s > 4.500, t10 = out ? 0 : Math.floor(d.n / 10), t1 = out ? 0 : d.n % 10, over = out ? Math.max(0, d.n - r.ans) : 0;
      S1 += pals(X) + D.oval(lying ? pivot() - F * s / 2 - 3 : pivot() + W * s / 2, BY + 1.500, lying ? F * s / 2 + 9 : W * s / 2 + 6, 2.300, 'rgba(90,50,20,.24)');
      if (d.over && !r.up && !busy) S1 += D.path('M' + (lx - F * s - 17) + ' ' + (BY + 0.500) + 'h' + (F * s + 23) + 'l3 3.200h' + -(F * s + 29) + 'z', '#ff6f91') + D.path('M' + (lx - F * s - 10) + ' ' + (BY + 0.500) + 'h5l-1.500 3.200h-5zM' + (lx - F * s / 2) + ' ' + (BY + 0.500) + 'h5l.5 3.200h-5z', '#ffffff', 'opacity=".8"');
      S1 += '<g transform="translate(' + f2(pivot()) + ' ' + BY + ') rotate(' + f2(-A + wob) + ')">' + tower(F, W, s, s, { mood: mood, hat: X.pick(), lean: A + spin, shut: cover, inside: function (i, j) {
        var k = turn(i, j), e = i === F - 1 && j === W - 1 ? '🛁' : CREW[(i * 5 + j * 3 + X.index) % CREW.length], got = out && k < served, sad = out && ph === 'done' && k >= d.n; if (cover) return '';
        return D.pic(e, 0, 0, s * 0.740, sad ? 'class="k-shake"' : won && got ? 'class="k-bob"' : '') + (got ? cone(s * 0.200, s * 0.100, s * 0.130, FLAV[k % 5]) : '') + (sad ? D.circ(s * 0.240, -s * 0.240, s * 0.200, '#e4572e') + K.txt(s * 0.240, -s * 0.120, '?', s * 0.340, '#ffffff') : '') + (won && ph === 'done' && !big ? '' : ''); } });
      if (cover) { S1 += D.rect(-1.500, -F * s - 0.300, W * s + 3, F * s + 0.600, '#4cc3e8', 1.500, 'stroke="#2a93b8" stroke-width=".5"'); for (i = 0; i < 5; i++) S1 += D.rect(-1.500, -F * s + 1.500 + i * F * s / 5, W * s + 3, F * s / 11, i % 2 ? '#ffe27a' : '#ffffff'); }
      S1 += '</g>';
      // too much ice cream has to go somewhere
      for (i = 0; i < Math.min(over, 54); i++) if (ph === 'done') { var hx = lying ? pivot() - F * s - 10 + (i * 0.618 % 1) * (F * s + 12) : pivot() - 4 + (i * 0.618 % 1) * (W * s + 8), hy = lying ? BY - W * s - 1 - (i * 0.382 % 1) * 8 : BY - F * s - 14 - (i * 0.382 % 1) * 5 + (i % 3) * 9; S1 += cone(hx, hy, 1.350, FLAV[i % 5], i % 2); } if (over && ph === 'done') S1 += D.pic('🕊️', 14, 50, 9, 'class="k-bob"') + D.pic('🕊️', 90, 46, 9, 'class="k-bob"');
      olds.forEach(function (q) { if (d.over || won) q.hide(); else if (X.step() === 2) q.show(); }); if (r.signs) S1 += sign(2, 25.500, 41, r.a + ' × ' + r.b + ' = ' + (out ? d.n : '?'), '#fff3a8') + (d.sign >= 0 && !busy ? sign(2, 38, 41, r.signs[d.sign][0] + ' × ' + r.signs[d.sign][1] + ' = ' + r.signs[d.sign][0] * r.signs[d.sign][1]) : ''); else S1 += sign(2, 25.500, 41, r.a + ' × ' + r.b + ' = ' + r.ans); if (d.over && !busy && !r.signs) S1 += sign(r.up ? 2 : 57, r.up ? 38 : 25.500, 41, r.b + ' × ' + r.a + ' = ' + (out ? d.n : '?'), '#fff3a8'); if (d.n && !out) S1 += D.text(56.500, 96.500, d.n, 6.200, '#c22a55', 'middle', '#ffffff');
      // the van: a tray of ten in the hatch, one big cone in the drawer
      var vg = P.grad(['#ffffff', '#ffe3ee']); S1 += vg.def + D.oval(81, 120.300, 19, 1.300, 'rgba(90,50,20,.25)') + D.rect(62, 91.500, 37, 28, vg.url, 3, 'stroke="#e07a9f" stroke-width=".6"'); for (i = 0; i < 7; i++) S1 += D.path('M' + (62 + i * 5.286) + ' 90.500h5.286v3.200q-2.643 2.600 -5.286 0z', i % 2 ? '#ffffff' : '#ff6f91');
      S1 += D.rect(64, 96, 33, 10, '#7a4a8c', 1.200) + D.rect(63, 103.600, 26, 2.600, '#c98f57', 0.800); for (i = 0; i < 10; i++) S1 += cone(66 + (i % 5) * 4.600 + (i > 4 ? 1.300 : 0), i > 4 ? 101.700 : 99.200, 0.950, FLAV[i % 5]); S1 += K.txt(92.500, 103.500, '10', 5.800, '#ffffff');
      S1 += D.rect(64, 107.700, 33, 10.500, '#7a4a8c', 1.200) + cone(73, 112.300, 1.900, FLAV[0]) + K.txt(92.500, 115.300, '1', 5.800, '#ffffff') + (d.over && !out && !d.n ? D.path('M67.500 101h-5.500m2 -2l-2 2 2 2', 'none', 'stroke="#ffffff" stroke-width=".9" class="k-glow"') : '');
      for (i = 0; i < t10; i++) { var q = TX(i), k2; S1 += D.rect(q[0], q[1] + 4.500, 15, 3.300, '#c98f57', 0.900, 'stroke="#9a6536" stroke-width=".4"'); for (k2 = 0; k2 < 10; k2++) S1 += cone(q[0] + 1.700 + (k2 % 5) * 2.900 + (k2 > 4 ? 0.500 : 0), q[1] + (k2 > 4 ? 3.200 : 1.500), 0.720, FLAV[(k2 + i) % 5]); }
      for (i = 0; i < t1; i++) { var o1 = OX(i); S1 += cone(o1[0], o1[1], 0.950, FLAV[i % 5]); }
      V.set(S1);
    };
    var serve = function (then) { if (stop) stop(); busy = false; A = goal; spin = 0; wob = 0; ph = 'go'; served = 0; mood = 'yay'; var m = Math.min(d.n, r.ans), was = -1; stop = tween(X, 300 + 26 * m, function (k) { served = Math.round(m * k); if (served !== was) { if (served % 4 === 0) sound('pop'); was = served; paint(); } }, function () { ph = 'done'; then(); paint(); }); };
    return { draw: paint,
      point: function () { if (r.signs && !d.over) return X.help || X.demo ? [38, 98.600 + r.right * 10.500] : null; if (!d.over) return X.teach >= 1 || X.help ? [hatAt()[0] + 3, hatAt()[1] + 5] : null; if (busy) return null; if (X.help) return d.n > r.ans ? (d.n - r.ans >= 10 ? [TX(0)[0] + 8, TX(0)[1] + 8] : [OX(0)[0] + 2, OX(0)[1] + 5]) : d.n === r.ans ? null : r.ans - d.n >= 10 ? [74, 106] : [78, 118]; return X.teach >= 2 && !d.moved ? [74, 106] : null; },
      miss: function () { var n = d.n; serve(function () { if (n > r.ans) { mood = 'wow'; fx.shake(st, 1.200); sound('no'); fx.boom(st, 'splash', 50, 50, { n: 40, size: 1.300, colors: FLAV }); } else { mood = 'wow'; sound('no'); } }); X.say(n > r.ans ? (n - r.ans) + ' too many! They land on its head. Brrr!' : (r.ans - n) + (r.ans - n === 1 ? ' window gets' : ' windows get') + ' no ice cream!'); X.later(6200, function () { back(); if (r.signs && d.sign !== r.right) { d.over = false; d.sign = -1; d.n = 0; A = from; } X.say(X.askFor()); }); },
      win: function () { X.memo.pals = (X.memo.pals || 0) + 1; serve(function () { mood = 'yay'; sound('toot'); fx.boom(st, 'confetti', 50, 60, { n: 50, colors: FLAV }); fx.punch(st, 50, 66, 1.050); if (X.index === X.total - 1) fx.finale(X, FLAV); }); } };
  }

  // ==================================================================== a rope of rings for some, then for everybody
  function swim(X, V) {
    var r = X.r, d = X.d, st = X.stage, F = r.F, W = r.W, N = r.N, T = r.T, GX = 4, cw = r.twins ? Math.min(9.500, (76 - GX * (T - 1)) / (T * W)) : Math.min(14, 74 / W), ch = Math.min(13, 42 / F), BY = 87, full = T * W * cw + (T - 1) * GX, X0 = 56 - full / 2, C = ['#ff9e6d', '#7cc8a4', '#a78be0'], RC = '#ff5d73';
    var ph = 'set', served = 0, mood = 'calm', stop = null, tilt = 0, sink = 0, hover = -1, at = [0, 0], fly = 0;
    var tx = function (t) { return X0 + t * (W * cw + GX); }, live = function () { return X.started() && !X.won(); }, z = Math.min(cw * 0.900, ch * 0.900) * [0, 0.800, 0.520, 0.500, 0.480, 0.420][N];
    var off = function (k) { var l = [[], [[0, 0]], [[-0.230, 0], [0.230, 0]], [[-0.230, -0.180], [0.230, -0.180], [0, 0.200]], [[-0.220, -0.200], [0.220, -0.200], [-0.220, 0.200], [0.220, 0.200]], [[-0.280, -0.200], [0, -0.200], [0.280, -0.200], [-0.150, 0.200], [0.150, 0.200]]][N][k]; return [l[0] * cw, l[1] * ch]; };
    // every friend has three numbers, in the order of the question. A rope is for all who share one of them
    var all = [], a, b, c; for (a = 0; a < r.q[0]; a++) for (b = 0; b < r.q[1]; b++) for (c = 0; c < r.q[2]; c++) all.push([a, b, c]);
    var home = function (v) { return r.twins ? { t: v[0], i: v[1], j: v[2], k: 0 } : { t: 0, i: v[0], j: v[1], k: v[2] }; }, place = function (v) { var h = home(v), o = off(h.k); return [tx(h.t) + (h.j + 0.5) * cw + o[0], BY - (h.i + 0.5) * ch + o[1]]; };
    var line = function (m) { return all.slice().sort(function (p, q) { return p[m] - q[m] || p[m ? 0 : 1] - q[m ? 0 : 1] || p[m === 2 ? 1 : 2] - q[m === 2 ? 1 : 2]; }); };
    // which number is left out by a sweep along a floor, up the windows, or slantwise
    var ALONG = r.twins ? 1 : 0, UP = r.twins ? 2 : 1, SLANT = r.twins ? 0 : 2, count = function () { d.n = (d.m < 0 ? 0 : d.k * r.pack[d.m]) + d.o; d.moved = d.n > 0; };
    var back = function () { if (ph !== 'set') { if (stop) stop(); ph = 'set'; served = 0; mood = 'calm'; tilt = 0; sink = 0; } };
    var way = function (m) { return function () { back(); if (d.m !== m) { if (d.k) { sound('no'); fx.boom(st, 'splash', 32, 106, { n: 14 }); } d.k = 0; d.o = 0; } d.m = m; count(); sound('ding'); hover = -1; all.filter(function (v) { return v[m] === 0; }).forEach(function (v, i) { if (i % 2 === 0) { var p = place(v); fx.boom(st, 'spark', p[0], p[1], { n: 3 }); } }); }; };
    var bx = function () { return [X0, BY - F * ch, full, F * ch]; }, B = bx();
    [[ALONG, X0 - 7.500, BY - ch * 0.500 + 1, '▶', 'Sweep along a floor'], [UP, X0 + cw * 0.500, BY + 5.600, '▲', 'Sweep up the windows'], [SLANT, X0 - 7.500, BY - F * ch - 5, '◢', r.twins ? 'Sweep over one whole tower' : 'Sweep slantwise: one friend in every window']].forEach(function (q) {
      var g = q[3] === '▶' ? 'M-3 0h5.500m-2.200 -2.400l2.400 2.400 -2.400 2.400' : q[3] === '▲' ? 'M0 3v-5.500m-2.400 2.200l2.400 -2.400 2.400 2.400' : 'M-2.400 -2.400l4.600 4.600m.2 -3.400v3.600h-3.600'; X.g(st.sprite({ id: 'way' + q[0], html: '<svg viewBox="-5 -5 10 10" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + D.circ(0, 0.400, 4.700, 'rgba(60,30,20,.25)') + D.circ(0, 0, 4.600, '#ffffff', 'stroke="#ff6f91" stroke-width=".8"') + D.path(g, 'none', 'stroke="#e8456b" stroke-width="1.300"') + '</svg>', w: 9.800, h: 9.800, x: Math.max(5.500, q[1]), y: q[2], z: 14, label: q[4], tap: X.act(way(q[0])) }));
    });
    var ways = function (x, y) { var dx = Math.abs(x - at[0]), dy = Math.abs(y - at[1]); if (Math.max(dx, dy) < 5) return -1; return dx > 2.200 * dy ? ALONG : dy > 2.200 * dx ? UP : SLANT; };
    var el = K.touch(st, { x: B[0], y: B[1], w: B[2], h: B[3], z: 12, on: function () { return live(); }, relative: true, start: function (p) { at = p; hover = -1; }, value: function () { return hover; }, want: ways, set: function (v) { if (ph !== 'set') { back(); } hover = v; sound('tick'); paint(); } });
    var press = function (id) { var sp = st.sprites[id]; if (sp) sp.el.click(); }; if (el) { el.addEventListener('pointerup', function () { if (!live()) return; if (hover < 0) { sound('no'); X.say('Do not tap. Sweep over the windows!'); return; } var h = hover; hover = -1; press('way' + h); }); el.addEventListener('pointercancel', function () { hover = -1; paint(); }); }
    var toss = function (one) { return function () { back(); if (!one && d.m < 0) { sound('no'); X.say('No rope yet. Sweep over some windows first!'); return; } if (one ? d.o >= 9 : d.k >= 8) { sound('no'); X.say('That is all we have!'); return; } if (one) d.o += 1; else d.k += 1; count(); sound(one ? 'pop' : 'whoosh'); fx.boom(st, 'splash', 34, 100 + (one ? 12 : 4), { n: one ? 8 : 18, size: 0.700 }); }; };
    var take = function (one) { return function () { back(); if (one ? !d.o : !d.k) { sound('no'); return; } if (one) d.o -= 1; else d.k -= 1; count(); sound('tick'); }; };
    K.hot(X, 'rope', 82, 101, 34, 11, 'Throw in a whole rope of rings', toss(false)); K.hot(X, 'ring', 82, 114, 34, 11, 'Throw in one loose ring', toss(true)); K.hot(X, 'lessrope', 33, 104, 58, 14, 'Take a rope out again', take(false), 6); K.hot(X, 'lessring', 33, 117, 58, 9.600, 'Take a loose ring out again', take(true), 6);
    K.touch(st, { x: 65, y: 95.300, w: 34, h: 12, z: 12, on: live, left: 'rope', right: 'rope', up: 'rope', down: 'rope', tap: 'rope' }); K.touch(st, { x: 65, y: 108, w: 34, h: 12, z: 12, on: live, left: 'ring', right: 'ring', up: 'ring', down: 'ring', tap: 'ring' });
    var rowH = function () { return Math.min(6, 22.500 / Math.max(1, d.k + (d.o ? 1 : 0))); }, rowY = function (i) { return 98.500 + (i + 0.500) * rowH() - 2; };
    K.touch(st, { x: 1, y: 94, w: 63, h: 27, z: 11, on: function () { return live() && d.n > 0; }, tap: function (x, y) { var i = Math.floor((y - 96.500) / rowH()); return i >= 0 && i < d.k ? 'lessrope' : i === d.k && d.o ? 'lessring' : null; } });
    var glow = function (m) { // the group that a sweep takes
      var s = ' stroke="#fff27a" stroke-width="1.300"', t, o = ''; if (m === ALONG) return D.rect(X0 - 0.800, BY - ch - 0.300, full + 1.600, ch + 0.300, 'rgba(255,242,122,.38)', 2, s); if (m === UP) { for (t = 0; t < T; t++) o += D.rect(tx(t), BY - F * ch - 0.500, cw, F * ch + 0.500, 'rgba(255,242,122,.38)', 2, s); return o; }
      if (r.twins) return D.rect(tx(0) - 0.800, BY - F * ch - 0.600, W * cw + 1.600, F * ch + 0.600, 'rgba(255,242,122,.38)', 2, s); return all.filter(function (v) { return v[2] === 0; }).map(function (v) { var p = place(v); return D.circ(p[0], p[1], z * 0.620, 'rgba(255,242,122,.6)', s); }).join('');
    };
    var arrows = function (show) { [0, 1, 2].forEach(function (m) { var sp = st.sprites['way' + m]; if (sp && X.step() === 2) { if (show) sp.show(); else sp.hide(); } }); };
    // the two hot places for keyboards follow the ropes and the loose rings
    var follow = function () { [['lessrope', 0], ['lessring', d.k]].forEach(function (q) { var sp = st.sprites[q[0]], y = Math.min(rowY(q[1]), 117); if (sp && Math.abs(sp.y - y) > 0.1) sp.moveTo(33, y, { jump: true }); }); };
    var paint = function () {
      follow(); if (X.step() < 2) { V.set(pals(X) + P.water(0, 92, 100, 40, SKIES[time].sea[0])); return; }
      var s = pals(X), t, i, k, out = ph !== 'set', won = X.won(), order = d.m >= 0 ? line(d.m) : line(0), has = {}, m = hover >= 0 ? hover : d.m, over = out ? Math.max(0, d.n - r.ans) : 0; arrows(!won); if (out) order.slice(0, served).forEach(function (v) { has[v.join()] = true; });
      s += '<g transform="rotate(' + f2(tilt) + ' 50 ' + BY + ') translate(0 ' + f2(sink) + ')">';
      for (t = 0; t < T; t++) s += P.at(tx(t), BY, 1, tower(F, W, cw, ch, { mood: mood, hat: t < T - 1 ? '' : X.pick(), color: C[t % 3] }));
      if (m >= 0 && !out) s += glow(m);
      all.forEach(function (v, q) { var p = place(v), h = home(v), on = has[v.join()], sad = ph === 'done' && !on; s += D.pic(CREW[(h.t * 7 + h.i * 5 + h.j * 3 + h.k * 9 + X.index) % CREW.length], p[0], p[1], z, sad ? 'class="k-shake"' : won && on ? 'class="k-bob"' : '') + (on ? '<g transform="translate(' + f2(p[0]) + ' ' + f2(p[1] + z * 0.260) + ') scale(1 .6)">' + ring(0, 0, z * 0.540, RC) + '</g>' : sad ? D.circ(p[0] + z * 0.360, p[1] - z * 0.360, z * 0.240, '#ffffff') + K.txt(p[0] + z * 0.360, p[1] - z * 0.220, '!', z * 0.420, '#e4572e') : ''); });
      if (over && ph === 'done') for (i = 0; i < Math.min(over, 14); i++) s += '<g transform="translate(' + f2(tx(T - 1) + W * cw / 2 + (i % 2 ? 0.800 : -0.800)) + ' ' + f2(BY - F * ch - 9 - i * 1.900) + ') scale(1.500 .55)">' + ring(0, 0, 4.600, i % 2 ? '#3f93d2' : RC) + '</g>';
      s += '</g>' + sign(2, 25, 41, r.q.join(' × ') + ' = ' + (out ? d.n : '?'), '#fff3a8') + P.water(0, 91.500, 100, 34, SKIES[time].sea[0]) + (d.n && !out ? D.text(59.500, 120.300, d.n, 5.800, '#ffffff', 'middle', INK) : '');
      // what floats in the water: whole ropes, then loose rings
      if (!out) { var rh = rowH(), pk = d.m >= 0 ? r.pack[d.m] : 1, dx = Math.min(5.200, 51 / pk), R = Math.min(dx * 0.460, rh * 0.400); for (i = 0; i < d.k; i++) { s += D.line(3, rowY(i), 5 + pk * dx, rowY(i), '#fff6d8', 0.700); for (k = 0; k < pk; k++) s += ring(5.500 + k * dx, rowY(i), R, RC); s += K.txt(4.200 + pk * dx + 3.400, rowY(i) + Math.min(1.700, rh * 0.330), pk, Math.min(4.800, rh * 0.900), INK); } for (k = 0; k < d.o; k++) s += ring(5.500 + k * 5.200, rowY(d.k) + (k % 2) * 0.500, Math.min(2.400, rh * 0.460), '#3f93d2'); }
      // the raft with the rope and the loose rings
      s += D.rect(65, 95.300, 34, 11.700, '#b9773f', 1.800, 'stroke="#8a5428" stroke-width=".6"') + D.rect(65, 108.200, 34, 11.700, '#b9773f', 1.800, 'stroke="#8a5428" stroke-width=".6"') + [98.500, 102.500, 111.500, 115.500].map(function (y) { return D.line(66, y, 98, y, '#8a5428', 0.300); }).join('');
      if (d.m < 0) s += D.path('M69 101q3 -5 6 0t6 0', 'none', 'stroke="#fff6d8" stroke-width="1.100"') + K.txt(91, 104, '?', 7, '#ffffff'); else { var e2 = r.pack[d.m], u = Math.min(4.200, 19 / Math.min(10, e2)), show = Math.min(e2, 30), rows = Math.ceil(show / 10), uu = Math.min(u, 9.500 / rows); for (k = 0; k < show; k++) s += ring(68.500 + (k % 10) * 1.900, 101.200 + (Math.floor(k / 10) - (rows - 1) / 2) * 3.100, 1.450, RC); s += K.txt(92.500, 103.600, e2, 6.400, '#ffffff'); }
      s += ring(74, 114, 3.600, '#3f93d2') + K.txt(92.500, 116.500, '1', 6.400, '#ffffff'); V.set(s);
    };
    var serve = function (then) { if (stop) stop(); ph = 'go'; served = 0; mood = 'yay'; var g = Math.min(d.n, r.ans), was = -1; stop = tween(X, 400 + 24 * g, function (k) { served = Math.round(g * k); if (served !== was) { was = served; if (served % 4 === 0) sound('pop'); paint(); } }, function () { ph = 'done'; then(); paint(); }); };
    return { draw: paint,
      point: function () { if (X.help || X.demo) { if (d.m < 0) return [Math.max(5.500, X0 - 7.500) + 2, BY - ch * 0.500 + 6]; var w = r.q[d.m]; return d.o ? [10, rowY(d.k) + 4] : d.k < w ? [80, 106] : d.k > w ? [30, rowY(0) + 4] : null; } if (X.teach < 1) return null; return d.m < 0 ? (X.teach >= 2 ? [X0 + cw, BY - ch * 0.400] : null) : X.teach >= 2 && !d.moved ? [80, 106] : null; },
      miss: function () { var n = d.n, few = n < r.ans; serve(function () { mood = 'wow'; sound('no'); if (few) { stop = tween(X, 700, function (k) { tilt = -7 * k * k; paint(); }, function () { fx.boom(st, 'splash', 20, 92, { n: 40, size: 1.300 }); fx.shake(st, 1); }); } else fx.shake(st, 0.800); }); X.say(few ? (r.ans - n) + (r.ans - n === 1 ? ' friend has' : ' friends have') + ' no ring! Everybody runs to one side.' : (n - r.ans) + ' rings too many. Now it cannot see!'); X.later(6800, function () { back(); X.say(X.askFor()); }); },
      win: function () { X.memo.pals = (X.memo.pals || 0) + 1; serve(function () { mood = 'yay'; sound('toot'); stop = tween(X, 900, function (k) { sink = 5 * k + Math.sin(k * 9) * (1 - k); paint(); }); fx.boom(st, 'splash', 26, 90, { n: 40, size: 1.400 }); fx.boom(st, 'splash', 78, 90, { n: 40, size: 1.400 }); if (X.index === X.total - 1) fx.finale(X, FLAV); }); } };
  }

  S.shell.add('dayoff', function (spec) {
    time = SKIES[spec.time] ? spec.time : 'noon'; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('dayoff', spec, {
      picks: ['🧢', '🎩', '👑', '🌸', '🦀', '🍉'], pickKey: 'hats', pickLabel: 'The skyscraper wears this', lines: ['Pick a hat for the skyscraper!', 'Tickle it 3 times. It needs a break!'], intro: 'Pick a hat for the skyscraper. Then tickle it!',
      host: '😎', hostLabel: 'The skyscraper', emoji: '🏖️', done: 'Best day off ever!', last: 'Last one. You can do it!', askSize: 4.050, cheerAt: [50, 44],
      read: function (o, nm) { var no = function (t) { fail('dayoff', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: flop, up, swim or twins'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 98, 3), H = KIND[X.r.kind].scene(X, V), toy = function (k) { return '<svg viewBox="-20 -56 40 60" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g transform="rotate(' + [0, -7, 7, 0][k] + ')">' + P.at(-12, 0, 1, tower(4, 3, 8, 8, { mood: k === 3 ? 'yay' : k ? 'wow' : 'calm', hat: X.pick(), inside: function (i, j) { return D.pic(CREW[(i * 5 + j * 3) % CREW.length], 0, 0, 6); } })) + '</g></svg>'; };
        X.play({ html: toy(0), w: 48, h: 72, x: 50, y: 62, label: 'The tired skyscraper', hand: [56, 62], onTap: function (k, s) { s.set({ html: toy(Math.min(3, k)), w: 48, h: 72 }); sound(k < 3 ? 'toot' : 'ding'); fx.boom(X.stage, 'dust', 50, 96, { n: 8 + k * 4 }); fx.shake(X.stage, 0.300 * k); } }); return H;
      }
    });
  });
})();
