/* Sidekick game shell: gumcamel. Bubblegum Camel: a gum stand in the desert. It sits on core.js, look.js, pieces.js.
   One gumball is 1. Ten gumballs go up to Camilla the camel: she chews and blows them into ONE bubble. Ten bubbles make one balloon, a hundred. A cactus does the
   opposite: pop! One balloon is ten bubbles again. Then Izzy the lizard paints the sign, and he paints just what he sees in each place.
     kind: 'add', a: 358, b: 276       358 is on the shelves, 276 comes in sacks. Drag every sack to its shelf, then swipe ten up to the camel. The trap makes itself: all
                                       columns stay as they are, 5, 12 and 14, and the sign says 51214. a and b up to 899, the sum under 1000, one column of 10 or more
     kind: 'sub', a: 403, b: 156       the order has holes for 156. Swipe gum down into the holes; with too few, tap a bigger one to pop it. The trap makes itself: each
                                       shelf gives what it has, and Izzy counts what is over OR the empty holes: 353 (4 − 1, 5 − 0, 6 − 3)
   Round keys: kind, a, b; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji for Camilla), sky ('day' or 'sunset'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a2540', SKY = 'day';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var digits = function (v) { return [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10]; }, comma = function (v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); };
  var ONE = ['balloon', 'bubble', 'gumball'], MANY = ['balloons', 'bubbles', 'gumballs'], PLACE = ['hundreds', 'tens', 'ones'], GUM = ['#ff5f8f', '#ffb52e', '#36b7c9', '#8ac540', '#a272e0'];

  // ---- the gum. A bubble shows the ten gumballs in it, a balloon its ten bubbles
  var ball = function (x, y, r, i) { return D.circ(x, y, r, GUM[i % 5]) + D.oval(x - r * 0.350, y - r * 0.400, r * 0.350, r * 0.250, '#ffffff', 'opacity=".75"'); };
  var ring = function (x, y, r, fn) { var s = '', i; for (i = 0; i < 7; i++) s += fn(x + Math.cos(i * 0.898) * r, y + Math.sin(i * 0.898) * r, i); return s + fn(x - r * 0.380, y - r * 0.180, 7) + fn(x + r * 0.380, y - r * 0.180, 8) + fn(x, y + r * 0.420, 9); };
  var bubble = function (x, y, r, more) { return '<g ' + (more || '') + '>' + D.circ(x, y, r, '#ffb3d1', 'opacity=".8" stroke="#f0609a" stroke-width="' + f2(r * 0.120) + '"') + ring(x, y, r * 0.660, function (a, b, i) { return D.circ(a, b, r * 0.185, GUM[i % 5]); }) + D.oval(x - r * 0.400, y - r * 0.550, r * 0.300, r * 0.160, '#ffffff', 'opacity=".9" transform="rotate(-30 ' + f2(x - r * 0.400) + ' ' + f2(y - r * 0.550) + ')"') + '</g>'; };
  var balloon = function (x, y, r, more) { return '<g ' + (more || '') + '>' + D.poly([[x - r * 0.180, y + r * 1.180], [x + r * 0.180, y + r * 1.180], [x, y + r * 0.900]], '#e0457f') + D.circ(x, y, r, '#ff8fbc', 'opacity=".85" stroke="#e0457f" stroke-width="' + f2(r * 0.090) + '"') + ring(x, y, r * 0.660, function (a, b) { return D.circ(a, b, r * 0.200, '#ffd6e6', 'stroke="#f0609a" stroke-width="' + f2(r * 0.050) + '"') + D.circ(a, b, r * 0.070, '#ffb52e'); }) + D.oval(x - r * 0.450, y - r * 0.600, r * 0.280, r * 0.140, '#ffffff', 'opacity=".95" transform="rotate(-35 ' + f2(x - r * 0.450) + ' ' + f2(y - r * 0.600) + ')"') + '</g>'; };
  var piece = function (c, x, y, r, i, more) { return c === 0 ? balloon(x, y, r, more) : c === 1 ? bubble(x, y, r, more) : '<g ' + (more || '') + '>' + ball(x, y, r, i) + '</g>'; };

  // ---- Camilla. (x, y) is the middle of her head, about 34 wide. o: gum (how big the bubble in front of her mouth is), chew, splat, hat
  var camel = function (x, y, s, mood, o) {
    o = o || {}; var g = P.grad(['#f3cf95', '#dda55c', '#c08542'], 'ball'), n = P.grad(['#e8b872', '#c98d48']), t = g.def + n.def, wow = mood === 'wow', yay = mood === 'yay';
    t += D.path('M-9 0q-2 9 -9 14l1 6h17q3 -9 5 -14z', n.url) + D.oval(-7.500, -7.500, 2.100, 3.600, '#c98d48', 'transform="rotate(-28 -7.500 -7.500)"') + D.oval(-7.300, -7.200, 1.100, 2.400, '#ffcfae', 'transform="rotate(-28 -7.300 -7.200)"') + D.oval(-1, -1.500, 9.500, 7.300, g.url);
    t += D.path('M-5 -8.300q1 -4.500 3 -1.500 1 -4.500 3.200 -.8 2 -3 2.600 1.500z', '#8a5a2a') + D.oval(9.500, 2.200, 7.300, 5.400, '#f7dcae') + D.oval(13.700, -0.600, 0.900, 0.600, '#8a5a2a') + D.oval(10.900, -1.100, 0.800, 0.500, '#8a5a2a') + (o.chew ? D.circ(5.500, 4.500, 4.600, '#f3b98a') + D.circ(5, 3.500, 1.500, '#ffd9bd') : D.oval(3, 3.200, 2, 1.300, '#ff9f9f', 'opacity=".6"'));
    t += o.gum ? D.circ(14.500, 4.400, 0.800, '#6a2340') : wow ? D.oval(11.500, 5, 1.900, 1.700, '#6a2340') : D.path(yay ? 'M5.500 4.200q5 5 10 -.7z' : 'M6 5q4.500 1.900 9.500 -.8', yay ? '#8a2b4a' : 'none', 'stroke="#8a5a2a" stroke-width=".7"');
    [-1, 4.700].forEach(function (e) { t += D.circ(e, -4.500, 2.700, '#ffffff') + D.circ(e + 0.700, -4.200, wow ? 0.700 : 1.400, '#2a1a2e') + D.circ(e + 0.300, -4.800, 0.450, '#ffffff') + (wow || yay ? '' : D.path('M' + (e - 2.900) + ' -4.700a2.900 2.900 0 0 1 5.800 0z', '#cf9850')) + D.path('M' + (e - 2.800) + ' ' + (wow || yay ? -5.900 : -4.700) + 'l-1.200 -1M' + (e - 1.400) + ' ' + (wow || yay ? -7 : -5) + 'l-.7 -1.300M' + (e + 2.700) + ' ' + (wow || yay ? -5.900 : -4.700) + 'l1.200 -1', 'none', 'stroke="#4a2a1a" stroke-width=".6"'); });
    if (o.gum) t += D.circ(15 + o.gum, 4.200, o.gum, '#ff8fbc', 'opacity=".88" stroke="#f0609a" stroke-width=".6"') + D.oval(15 + o.gum * 0.650, 4.200 - o.gum * 0.500, o.gum * 0.280, o.gum * 0.160, '#ffffff', 'opacity=".9"');
    if (o.splat) t += D.path('M5 -3q3 -4 7 -2t7 3 0 7 -7 4 -6 -2 -4 -4 3 -6z', '#ff8fbc', 'opacity=".95"') + D.circ(20, 6, 1.200, '#ff8fbc') + D.circ(4, 7.500, 1, '#ff8fbc');
    if (o.hat) t += D.pic(o.hat, -1.500, -11.500, 10); return P.at(x, y, s, t);
  };
  var SKIES = { day: ['#4fb8e8', '#bfe9f7', '#fff3d6'], sunset: ['#6a4fb5', '#f0719a', '#ffd08a'] };
  K.look('gumcamel', { world: 'none|none|0||bubble|1', host: '🐪', fx: 'chomp', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="' + (SKY === 'day' ? '#bfe9f7' : '#ffc0a8') + '"/>' + camel(43, 56, 2.300, mood === 'oh' ? 'wow' : mood === 'yay' ? 'yay' : 'calm', { gum: mood === 'yay' ? 5 : 0 }) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, c = SKIES[SKY] || SKIES.day, g = P.grad(c), a = P.grad(SKY === 'day' ? ['#f9d58c', '#eebb66'] : ['#f2a878', '#d97f62']), b = P.grad(SKY === 'day' ? ['#ffe3a3', '#f1c06d', '#dba04e'] : ['#f7bd84', '#dd8a62', '#b9644f']), s = g.def + a.def + b.def + D.rect(0, 0, 100, T, g.url), i;
    s += (SKY === 'day' ? P.sun(83, 9, 5) : D.circ(70, t + 12, 11, '#fff0b8', 'opacity=".9"')) + P.cloud(26, 9, 1) + D.poly([[52, t + 26], [66, t + 6], [80, t + 26]], a.url) + D.poly([[66, t + 6], [80, t + 26], [71, t + 26]], 'rgba(120,60,20,.18)') + D.poly([[74, t + 26], [84, t + 12], [95, t + 26]], a.url);
    s += D.path('M0 ' + (t + 24) + 'Q26 ' + (t + 12) + ' 52 ' + (t + 22) + 'T100 ' + (t + 19) + 'V' + T + 'H0z', a.url) + D.path('M0 ' + (t + 38) + 'Q34 ' + (t + 28) + ' 64 ' + (t + 37) + 'T100 ' + (t + 34) + 'V' + T + 'H0z', b.url);
    for (i = 0; i < 16; i++) s += D.path('M' + f2(p.rnd() * 90) + ' ' + f2(t + 42 + p.rnd() * (T - t - 44)) + 'q4 -1.600 8 0t8 0', 'none', 'stroke="#c98a3f" stroke-width=".5" opacity=".45"'); return s + D.pic('🌵', 41, t + 24, 8) + D.pic('🌵', 3, T - 5, 9);
  } });

  // ---- three shelves. COL: middle and half of the width of each
  var COL = [[18.500, 15.500], [51, 15.500], [83, 14.500]], TOPY = 53, BOTY = 87.500;
  var spot = function (c, i) { return c === 0 ? [COL[0][0] + (i % 3 - 1) * 9.900, 80.500 - Math.floor(i / 3) * 10.700] : c === 1 ? [COL[1][0] + (i % 5 - 2) * 6.050, 83.500 - Math.floor(i / 5) * 6.900] : [COL[2][0] + (i % 5 - 2) * 5.500, 84.300 - Math.floor(i / 5) * 6.100]; }, SIZE = [4.500, 2.850, 2.300];
  var hole = function (c, i, n) { var per = c === 0 ? 4 : 5, dx = [7.300, 6, 5.400][c], row = Math.floor(i / per), k = Math.min(per, n - row * per); return [COL[c][0] + (i % per - (k - 1) / 2) * dx, 95 + row * 7 + (n <= per ? 3 : 0)]; }, HOLE = [3.200, 2.650, 2.250];
  var raw = function (r) { return r.A.map(function (v, i) { return r.kind === 'add' ? v + r.B[i] : Math.max(0, v - r.B[i]); }); };

  var KIND = {
    add: {
      read: function (o, no) { var A = digits(o.a), B = digits(o.b), t = A.map(function (v, i) { return v + B[i]; }); if (!int(o.a, 10, 899) || !int(o.b, 10, 899) || o.a + o.b > 999) no('needs `a` and `b`, with a sum under 1000'); if (t[1] < 10 && t[2] < 10) no('needs a column that makes 10 or more'); return { ans: o.a + o.b, slip: +t.join(''), sort: t[1] === 9 && t[2] > 9 ? 'chain' : t[1] > 9 && t[2] > 9 ? 'both' : t[2] > 9 ? 'ones' : 'tens' }; },
      say: 'Put each sack on its shelf. Then swipe ten up to the camel.', ask: function (r) { return r.a + ' pieces of gum, and ' + r.b + ' more. How many now?'; },
      why: function (r) { var o = r.A[2] + r.B[2] > 9; return 'Only one digit fits in a place, 9 at most. Ten ' + (o ? 'gumballs make one bubble.' : 'bubbles make one balloon.'); },
      tell: function (r, d) { var c = d.n[2] > 9 ? 2 : d.n[1] > 9 ? 1 : -1; return c < 0 ? null : d.n[c] + ' ' + MANY[c] + ' are too many for one place. Send ten up!'; },
      how: function () { return ['Each sack has its own shelf.', { at: 3, say: 'Ten or more? Swipe them up to Camilla!' }]; },
      lesson: function (r) { var n = r.A.map(function (v, i) { return v + r.B[i]; }), k = r.B.filter(Boolean).length, l = ['Same kinds go together: ones to ones, tens to tens.'], m = k; if (n[2] > 9) { l.push({ at: k, say: n[2] + ' gumballs: ten make one bubble, ' + (n[2] - 10) + ' stay.' }); n[1] += 1; m += 1; } if (n[1] > 9) l.push({ at: m, say: n[1] + ' bubbles: ten make one balloon, ' + (n[1] - 10) + ' stay.' }); return l.slice(0, 3); },
      steps: function (r, slip) { var out = [], n = r.A.map(function (v, i) { return v + r.B[i]; }), i; for (i = 2; i >= 0; i--) if (r.B[i]) out.push({ drag: 's' + i, to: 'shelf' + i }); if (!slip) { if (n[2] > 9) { out.push({ tap: 'chew2' }); n[1] += 1; } if (n[1] > 9) out.push({ tap: 'chew1' }); } return out; },
      check: function (r, d) { return KIND.add.ready(r, d) && d.n.every(function (v) { return v < 10; }); }, trap: function (r, d) { return KIND.add.ready(r, d) && d.n.join() === raw(r).join(); }, ready: function (r, d) { return r.B.every(function (v, i) { return !v || d.did[i]; }); }
    },
    sub: {
      read: function (o, no) { var A = digits(o.a), B = digits(o.b); if (!int(o.a, 100, 999) || !int(o.b, 10, 899) || o.b >= o.a) no('needs `a` (100 to 999) and a smaller `b`'); if (A[1] >= B[1] && A[2] >= B[2]) no('needs a place with too few'); return { ans: o.a - o.b, slip: +A.map(function (v, i) { return Math.abs(v - B[i]); }).join(''), sort: A[2] < B[2] ? A[1] === 0 ? 'zero' : A[1] - 1 < B[1] ? 'both' : 'ones' : 'tens' }; },
      say: 'Swipe gum down to fill the order. Too few? Tap a bigger one: pop!', ask: function (r) { return r.a + ' pieces of gum. The order takes ' + r.b + '. How many are left?'; },
      why: function (r) { var c = r.A[2] < r.B[2] ? 2 : 1; return r.A[c] + ' ' + (r.A[c] === 1 ? ONE : MANY)[c] + ' cannot fill ' + r.B[c] + ' holes. Empty holes are not gum! Pop a bigger one.'; },
      tell: function (r, d) { var i, c = -1; for (i = 0; i < 3; i++) if (d.g[i] < r.B[i]) c = i; if (c >= 0) return 'There are still empty holes for ' + MANY[c] + '. Pop a bigger one!'; for (i = 1; i < 3; i++) if (d.n[i] > 9) c = i; return c < 0 ? null : d.n[c] + ' ' + MANY[c] + ' are left. One pop too many! Tap ↩.'; },
      how: function () { return ['Not enough on a shelf? Pop a bigger one: ten smaller ones!', { at: 2, say: 'Then swipe every shelf down into the holes.' }]; },
      lesson: function (r) { var c = r.A[2] < r.B[2] ? 2 : 1, zero = r.sort === 'zero', l = [r.B[c] + ' ' + MANY[c] + ' are ordered, but only ' + r.A[c] + ' ' + (r.A[c] === 1 ? 'is' : 'are') + ' here.']; l.push({ at: 1, say: zero ? 'No bubbles to pop! So pop a balloon first: ten bubbles.' : 'Pop one ' + ONE[c - 1] + ': ten more ' + MANY[c] + '.' }); l.push({ at: KIND.sub.pops(r).length + 1, say: 'Now every hole gets its gum. ' + r.ans + ' are left.' }); return l; },
      pops: function (r) { var n = r.A.slice(), out = [], lend = r.A[2] < r.B[2] ? 1 : 0; if (n[1] - lend < r.B[1]) out.push({ tap: 'pop0' }); if (lend) out.push({ tap: 'pop1' }); return out; },
      steps: function (r, slip) { return (slip ? [] : KIND.sub.pops(r)).concat([2, 1, 0].filter(function (i) { return r.B[i]; }).map(function (i) { return { tap: 'give' + i }; })); },
      check: function (r, d) { return d.g.join() === r.B.join() && d.n.every(function (v) { return v < 10; }); }, trap: function (r, d) { return KIND.sub.ready(r, d) && d.n.join() === raw(r).join() && d.g.join() === r.A.map(function (v, i) { return Math.min(v, r.B[i]); }).join(); }, ready: function (r, d) { return r.B.every(function (v, i) { return !v || d.did[i]; }); }
    }
  };

  S.shell.add('gumcamel', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'day'; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('gumcamel', spec, {
      picks: ['🎩', '🎀', '👑', '🌸', '🧢', '🍄'], pickKey: 'hats', pickLabel: 'Camilla wears this', lines: ['Pick a hat for Camilla!', 'Give her gum! Tap 3 times.'], intro: 'Pick a hat for Camilla. Then give her gum!', pickY: 102,
      host: '🐪', hostLabel: 'Camilla', emoji: '🐪', done: 'All the gum is sold! Pop!', last: 'Last one. You can do it!', askSize: 4.050, cheerAt: [50, 48],
      read: function (o, nm) { var no = function (t) { fail('gumcamel', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: add or sub'); r = k.read(o, no); r.kind = o.kind; r.a = o.a; r.b = o.b; r.A = digits(o.a); r.B = digits(o.b); return r; },
      like: function (r) { return r.kind + ' ' + r.sort; }, height: function () { return 114; },
      data: function (G) { return { n: G.r.A.slice(), g: [0, 0, 0], did: [0, 0, 0], hist: [] }; }, say: function (G) { return of(G).say; }, ask: function (G) { return of(G).ask(G.r); }, action: function () { return 'Paint the sign!'; },
      win: function (G) { var r = G.r; return r.a + (r.kind === 'add' ? ' + ' : ' − ') + r.b + ' = ' + r.ans + '.'; }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).trap(G.r, d) ? null : of(G).tell(G.r, d); }, how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, add = r.kind === 'add', V = K.view(X, 0, 24, 100, 92, 3), out = false, mood = 'calm', chew = 0, gum = 0, splat = false, fresh = [99, 99, 99], sacks = [], i, turn = 0;
        var MOUTH = [31, 42], back = function () { if (!out) return; out = false; mood = 'calm'; }, live = function () { return X.started() && !X.won(); };
        var keep = function () { d.hist.push({ n: d.n.slice(), g: d.g.slice(), did: d.did.slice() }); d.moved = true; fresh = d.n.slice(); }, near = function (c, x, y) { for (var k = 0; k < d.n[c]; k++) { var q = spot(c, k); if (Math.max(Math.abs(q[0] - x), Math.abs(q[1] - y)) < Math.max(5.700, SIZE[c] + 1.600)) return true; } return false; };
        // ten go up to her mouth, one comes back, blown full of air
        var chewUp = function (c) { return function () {
          back(); if (d.n[c] < 10) { sound('no'); X.say(d.n[c] ? 'Only ' + d.n[c] + '. I need ten to blow one up!' : 'Nothing there to chew!'); var no = turn += 1; chew = 0; gum = 1.200 + (no % 3) * 0.400; mood = 'wow'; fx.boom(st, 'dust', MOUTH[0], MOUTH[1], { n: 5, colors: ['#ff8fbc', '#ffffff'] }); X.sk.after(700, function () { if (no !== turn) return; gum = 0; if (!out && !X.won()) mood = 'calm'; paint(); }); return; } keep(); var from = [], k, me = turn += 1; for (k = 0; k < 10; k++) from.push(spot(c, d.n[c] - 1 - k)); d.n[c] -= 10; d.n[c - 1] += 1; sound('chop');
          if (!fx.calm) { from.forEach(function (q, k) { fx.fly(st, '', q, MOUTH, { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + piece(c, 0, 0, 5, k) + '</svg>', size: 6, ms: 300 + k * 28, high: 6 }); }); chew = 1; X.sk.after(420, function () { if (me !== turn) return; chew = 0; blow(0, me); }); }
          var to = spot(c - 1, d.n[c - 1] - 1); X.sk.after(fx.calm ? 0 : 900, function () { sound('pop'); fx.boom(st, 'ring', to[0], to[1], { colors: ['#ff8fbc'], size: 0.9 }); if (X.teach >= 1 || X.help) fx.note(st, Math.max(12, to[0]), to[1] - 6, '+1', '#e0457f'); });
        }; };
        var blow = function (k, me) { if (me !== turn || !st.el.isConnected) return; gum = k < 5 ? 2 + k * 1.300 : 0; paint(); if (k < 5) X.sk.after(75, function () { blow(k + 1, me); }); };
        // the cactus: one big one is ten smaller ones
        var pop = function (c) { return function () {
          back(); if (!d.n[c]) { sound('no'); X.say(c ? 'No bubble here to pop. Look at the balloons!' : 'No balloon here to pop!'); return; } if (d.n[c + 1] > 9) { sound('no'); X.say('That shelf is full of ' + MANY[c + 1] + '!'); return; } keep(); var q = spot(c, d.n[c] - 1); d.n[c] -= 1; d.n[c + 1] += 10; turn += 1; splat = true; mood = 'wow'; var me = turn; X.sk.after(1100, function () { if (me !== turn) return; splat = false; if (!out && !X.won()) mood = 'calm'; paint(); });
          sound('thud'); sound('pop'); fx.shake(st, c ? 0.5 : 0.9); fx.boom(st, 'splash', q[0], q[1], { n: c ? 14 : 26, colors: ['#ff8fbc', '#ffd6e6', '#f0609a'] }); fx.fly(st, '🌵', [q[0] + 14, q[1] - 16], q, { size: 9, ms: 200, high: 2 }); if (!fx.calm) for (var k = 0; k < 10; k += 2) (function (to) { fx.fly(st, '', q, to, { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + piece(c + 1, 0, 0, 5, k) + '</svg>', size: 6, ms: 420 + k * 20, high: 12 }); })(spot(c + 1, d.n[c + 1] - 1 - k)); if (X.teach >= 1 || X.help) fx.note(st, COL[c + 1][0], 60, '+10', '#e0457f');
        }; };
        var give = function (c) { return function () {
          back(); var need = r.B[c] - d.g[c], k = Math.min(need, d.n[c]); if (!r.B[c]) { sound('no'); X.say('Nobody ordered ' + MANY[c] + '.'); return; } if (!need) { sound('no'); X.say('All these holes are full!'); return; } if (!k && d.did[c]) { sound('no'); X.say('No ' + MANY[c] + ' here. Pop a bigger one!'); return; } keep();
          for (var j = 0; j < k; j++) if (!fx.calm) fx.fly(st, '', spot(c, d.n[c] - 1 - j), hole(c, d.g[c] + j, r.B[c]), { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + piece(c, 0, 0, 5, j) + '</svg>', size: 7, ms: 260 + j * 40, high: 5 }); d.n[c] -= k; d.g[c] += k; d.did[c] = 1; sound(k === need ? 'ding' : 'tick'); if (k < need && (X.help || X.demo)) X.say((need - k) + ' more ' + MANY[c] + ' are missing!');
        }; };
        // headers can be pressed too: they do what the hand on the shelf does
        if (add) { [1, 2].forEach(function (c) { K.hot(X, 'chew' + c, COL[c][0], 48.500, COL[c][1] * 2, 9.600, 'Give ten ' + MANY[c] + ' to the camel', chewUp(c), 12); }); } else { [0, 1].forEach(function (c) { K.hot(X, 'pop' + c, COL[c][0], 48.500, COL[c][1] * 2, 9.600, 'Pop one ' + ONE[c], pop(c), 12); }); [0, 1, 2].forEach(function (c) { K.hot(X, 'give' + c, COL[c][0], 101, COL[c][1] * 2, 19, 'Fill the holes for ' + MANY[c], give(c), 12); }); }
        [0, 1, 2].forEach(function (c) {
          if (add) { st.zone({ id: 'shelf' + c, x: COL[c][0] - COL[c][1], y: TOPY, w: COL[c][1] * 2, h: 35, look: 'ghost', layout: 'free', label: 'The ' + PLACE[c] + ' shelf', showLabel: false, accepts: 'sack' + c, onReject: function () { sound('no'); X.say('Look at the shelf. Same kind of gum there?'); }, onDrop: function (sp) { sp.home(); X.act(function () { if (d.did[c]) return; back(); keep(); d.n[c] += r.B[c]; d.did[c] = 1; sound('pop'); fx.boom(st, 'dust', COL[c][0], 84, { n: 10, colors: ['#ffe3a3', '#ff8fbc'] }); })(); } }).el.style.opacity = 0; }
          K.touch(st, { x: COL[c][0] - COL[c][1], y: TOPY + 0.500, w: COL[c][1] * 2, h: 37, z: 11, on: function () { return live() && !st.picked && (!add || c > 0); }, up: add ? 'chew' + c : null, left: add ? 'chew' + c : 'give' + c, right: add ? 'chew' + c : null, down: add ? null : 'give' + c, tap: function (x, y) { return near(c, x, y) ? add ? 'chew' + c : c < 2 ? 'pop' + c : 'give' + c : null; } });
        });
        if (add) [1, 2, 0].forEach(function (c, k) { if (!r.B[c]) return; var s = D.oval(0, 10, 11, 1.300, 'rgba(90,40,10,.25)') + D.path('M-10 9.500q-4 -9 1 -13.500h18q5 4.500 1 13.500 -10 2 -20 0z', '#f6ead2', 'stroke="#b98a4e" stroke-width=".7"') + D.path('M-9 -4q2 -2.500 0 -4.500h18q-2 2 0 4.500z', '#f6ead2', 'stroke="#b98a4e" stroke-width=".7"') + D.line(-9.500, -4, 9.500, -4, '#e4572e', 1.100), n = r.B[c], j, per = c === 0 ? 4 : 5; for (j = 0; j < n; j++) { var row = Math.floor(j / per), m = Math.min(per, n - row * per), z = [2.350, 1.850, 1.500][c]; s += piece(c, (j % per - (m - 1) / 2) * z * 2.150, (n > per ? 0.300 : 2.800) + row * z * 2.350, z, j); }
          sacks[c] = X.g(st.sprite({ id: 's' + c, html: '<svg viewBox="-13.500 -9.500 27 21" style="width:100%;height:100%;overflow:visible">' + s + '</svg>', w: 27, h: 21, x: 18 + k * 32, y: 101.500, z: 15, drag: true, kind: 'sack' + c, value: n, label: 'Sack with ' + n + ' ' + (n === 1 ? ONE : MANY)[c] })); });
        X.key('undo', '↩', 41, 10, false, 'Undo', function () { if (!d.hist.length) { sound('no'); return; } back(); var h = d.hist.pop(); d.n = h.n; d.g = h.g; d.did = h.did; d.moved = d.hist.length > 0; fresh = [99, 99, 99]; turn += 1; chew = gum = 0; splat = false; mood = 'calm'; sound('tick'); }, 4.600, 38, 10);
        // what Izzy sees in each place
        var reads = function () { return +d.n.map(function (v, c) { return !add && d.g[c] < r.B[c] ? r.B[c] - d.g[c] : v; }).join(''); };
        var paint = function () {
          var s = '', c, k, q, show = out || X.won(), help = X.teach >= 1 || X.help || X.won(), tip = X.help || X.demo, wild = out && !X.won();
          s += camel(15.500, 36.300, 0.960, mood, { hat: X.pick(), chew: chew, gum: gum || (X.won() ? 4.500 : 0), splat: splat });
          // the sign on its two posts, and Izzy with the paint
          var text = show ? comma(reads()) : r.a + (add ? ' + ' : ' − ') + r.b; s += '<g ' + (wild ? 'transform="rotate(7 72 36)"' : '') + '>' + D.rect(53, 38, 2, 9, '#8a5230') + D.rect(90, 38, 2, 9, '#8a5230') + D.rect(48, 27, 49, 13.500, '#8a5230', 1.500) + D.rect(49, 27.800, 47, 11.500, show ? '#fffdf2' : '#ffe9c2', 1) + K.txt(72.500, 37.300, text, text.length > 8 ? 8 : 9.500, wild ? '#d9364a' : show ? '#1f8a4c' : INK) + '</g>' + D.pic('🦎', wild ? 90 : 93, wild ? 43 : 26.500, 9.500, wild ? 'class="k-shake"' : '');
          for (c = 0; c < 3; c++) {
            var cx = COL[c][0], w = COL[c][1], many = d.n[c] > 9 && (add || out); s += D.rect(cx - w, TOPY - 1, w * 2, BOTY - TOPY + 1.500, 'rgba(255,250,235,.72)', 2, 'stroke="' + (many && tip ? '#e0457f' : '#c98d48') + '" stroke-width="' + (many && tip ? 1.200 : 0.600) + '"') + D.rect(cx - w - 0.500, BOTY, w * 2 + 1, 2, '#a5642a', 0.800);
            s += D.rect(cx - w, 44.500, w * 2, 7.600, '#a5642a', 1.600) + D.rect(cx - w, 44.200, w * 2, 6.900, '#d29a5c', 1.600) + K.txt(help ? cx - 4 : cx, 49.300, PLACE[c], 4, '#4a2510') + (help ? D.circ(cx + w - 5, 47.700, 3.900, many && tip ? '#e0457f' : '#fffdf2') + K.txt(cx + w - 5, 49.300, d.n[c], 4.400, many && tip ? '#ffffff' : INK) : '');
            if (add && many && tip) { q = spot(c, 0); var hh = c === 1 ? 14.200 : 12.600; s += D.rect(cx - w + 0.800, q[1] - hh + 3.500, w * 2 - 1.600, hh, 'rgba(255,143,188,.25)', 2, 'stroke="#e0457f" stroke-width=".8" stroke-dasharray="1.800 1.400" class="k-glow"'); }
            for (k = 0; k < d.n[c]; k++) { q = spot(c, k); s += piece(c, q[0], q[1], SIZE[c], k, k >= fresh[c] && !fx.calm ? 'class="k-pop" style="animation-delay:' + (add && d.did[c] && d.n[c] - fresh[c] === 1 && c < 2 ? 0.850 : 0.030 * (k - fresh[c]) + (add ? 0 : 0.300)) + 's"' : ''); }
            if (!add) { s += D.path('M' + (cx - w) + ' 91h' + w * 2 + 'v20l-2.500 -1.600 -2.500 1.600 -2.500 -1.600 -2.500 1.600H' + (cx - w) + 'z', '#fffdf2', 'stroke="#c9b48a" stroke-width=".6"'); if (!r.B[c]) s += K.txt(cx, 103, '0', 8, '#c9b48a'); for (k = 0; k < r.B[c]; k++) { q = hole(c, k, r.B[c]); s += k < d.g[c] ? piece(c, q[0], q[1], HOLE[c], k) : D.circ(q[0], q[1], HOLE[c], d.did[c] && tip ? '#ffe1e1' : '#f3ead4', 'stroke="' + (d.did[c] && tip ? '#e4572e' : '#b9a06f') + '" stroke-width=".7" stroke-dasharray="1.200 .9"' + (wild ? ' class="k-shake"' : '')); } if (tip && d.did[c] && d.g[c] < r.B[c]) s += D.text(cx, 109.500, (r.B[c] - d.g[c]) + ' empty', 4.200, '#d9364a', 'middle', '#fffdf2'); }
          }
          sacks.forEach(function (sp, c) { if (!sp || X.step() < 2) return; if (d.did[c]) sp.hide(); else sp.show(); });
          if (add && KIND.add.ready(r, d)) s += (X.memo.sold || []).slice(-6).map(function (v, k) { return D.circ(12 + k * 15.500, 102, 6.800, '#ff8fbc', 'opacity=".9" stroke="#e0457f" stroke-width=".6" class="k-bob" style="animation-delay:-' + k * 0.400 + 's"') + K.txt(12 + k * 15.500, 103.800, v, 5, '#ffffff'); }).join('');
          V.set(s);
        };
        var toy = function (k) { return '<svg viewBox="-22 -20 52 40" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + camel(0, 0, 1, k === 3 ? 'wow' : 'calm', { hat: X.pick(), gum: [0, 3.500, 7, 0][k], chew: k === 1, splat: k === 3 }) + '</svg>'; }, V0 = K.view(X, 0, 24, 100, 92, 3, true);
        X.play({ html: toy(0), w: 78, h: 60, x: 50, y: 66, label: 'Camilla', hand: [64, 72], onTap: function (k, sp) { sp.set({ html: toy(k), w: 78, h: 60 }); sound(k < 3 ? 'chop' : 'thud'); if (k === 3) { fx.boom(st, 'splash', 70, 70, { n: 40, colors: ['#ff8fbc', '#ffd6e6'] }); fx.shake(st, 1); } } });
        return {
          draw: function () { V0.set(X.step() === 0 ? camel(40, 62, 1.700, 'calm', { gum: 5 }) : ''); paint(); },
          picked: function () { var s = st.sprites.play; if (s) s.set({ html: toy(0), w: 78, h: 60 }); },
          point: function () { var c; if (out) return null; if (!X.help && !X.demo) { if (!X.teach || d.moved) return null; if (!add) return [COL[0][0] + 3, 88]; for (c = 2; c >= 0; c--) if (r.B[c]) return [18 + [2, 0, 1][c] * 32 + 3, 107]; return null; } if (add) { for (c = 2; c >= 0; c--) if (r.B[c] && !d.did[c]) return [18 + [2, 0, 1][c] * 32 + 3, 107]; for (c = 2; c > 0; c--) if (d.n[c] > 9) return [COL[c][0] + 3, 84]; return null; } var lend = d.n[2] < r.B[2] - d.g[2]; if (d.n[1] - (lend ? 1 : 0) < r.B[1] - d.g[1]) return [COL[0][0], 84]; if (lend) return [COL[1][0], 87]; for (c = 2; c >= 0; c--) if (d.g[c] < r.B[c]) return [COL[c][0] + 3, 88]; return null; },
          miss: function () { out = true; mood = 'wow'; var v = reads(), i; if (add) { X.say(comma(v) + '? That is not a gum stand, that is a gum mountain!'); for (i = 0; i < 16; i++) (function (i) { X.sk.after(i * 70, function () { fx.fly(st, '', [10 + (i * 37) % 80, 22], [10 + (i * 53) % 80, 112], { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + ball(0, 0, 5, i) + '</svg>', size: 6, ms: 700, high: 2 }); }); })(i); } else X.say(d.g.join() === r.B.join() ? 'The lizard paints ' + comma(v) + '. Too many on one shelf!' : 'Hey! The lizard counted the empty holes, too!'); sound('thud'); fx.shake(st, 1.2); X.later(6000, function () { back(); X.say(X.askFor()); }); },
          win: function () { turn += 1; chew = gum = 0; splat = false; mood = 'yay'; sound('ding'); fx.boom(st, 'bubble', 40, 42, { n: 26, colors: ['#ff8fbc', '#ffd6e6', '#ffffff'] }); fx.boom(st, 'confetti', 72, 34, { n: 26 }); X.say(['Chew, chew, pop! ' + r.ans + ' it is.', 'The lizard paints ' + r.ans + '. Perfect!', r.ans + '! The whole desert wants gum.'][X.index % 3]); if (!X.demo) X.memo.sold = (X.memo.sold || []).concat([r.ans]); if (X.solo) fx.finale(X, ['#ff8fbc', '#ffd23f', '#36b7c9', '#8ac540']); }
        };
      }
    });
  });
})();
