/* Sidekick game shell: ballpark. The Ballpark, for rounding and estimating. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Fog covers the field, so nobody can see the exact answer, least of all Blue, the umpire, who is a mole. A good estimate is the only way to
   know where the ball came down. Loud Lou, a parrot with a megaphone, yells an answer from the stands. Sometimes he is right.
     kind 'base'    n: 8249, unit: 100, trap: 8300          slide the runner to the closest base (the halfway mark sends him up)
     kind 'double'  a: 4872, b: 3109, op: '+', unit: 1000, trap: [4900, 3100, 8000]     two runners slide, then the ball flies as far as both bases together
     kind 'bats'    ask: '198 + 305', terms: ['198', '+ 305'], want: [200, 300], rack: [100, 200, 300, 400], exact: 503, claim: 800, max: 1000
     kind 'catch'   ask: '6 × 24 − 4 × 30', hops: [150, -120], ok: [10, 50], exact: 24, claim: 264, max: 300, step: 10, tip: '...'
     kind 'power'   x: 347, y: 26, claim: 90220 (or none)   round both, then pull the bat: every notch is one more zero, ten times as far
     kind 'thirds'  a: [1, 2], b: [1, 3], claim: [2, 5]     two fraction bats, end to end, on a line from 0 to 2 with bases at the halves
   In bats, catch, power and thirds the child also calls Lou's answer: "Could be!" or "No way!". `near: true` when Lou is right. trap: the other call.
   Round keys: kind and its keys above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), team (six emoji), time ('day', 'sunset', 'night', 'dawn'). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#1d2b4a', TIME = 'day';
  var SKY = { day: [['#4bb3f2', '#9fdcfb', '#e2f6ff'], '#57b34d', '#6cc55c', '#2f7d4a'], sunset: [['#ff7e5f', '#ffb07a', '#ffe0a8'], '#5aa04a', '#70b357', '#2f6b48'], night: [['#141a4a', '#2c3a86', '#5661b8'], '#2f8f5a', '#3aa368', '#1b5a46'], dawn: [['#b9a5f0', '#f3c3dd', '#ffe9d2'], '#5fb58a', '#74c69b', '#357a63'] };
  var wrap = function (more, body) { return more ? '<g ' + more + '>' + body + '</g>' : body; };

  // Blue, the umpire: a mole with very thick glasses
  var mole = function (m) {
    var yay = m === 'yay', oh = m === 'oh', s = '<path d="M16 102q2-24 34-24t34 24z" fill="#2b3a5e"/><path d="M42 80l8 9 8-9z" fill="#fff"/><path d="M20 56q0-34 30-34t30 34-30 32-30-32z" fill="#75636f"/><path d="M27 62q3 20 23 20t23-20q-10-6-23-6t-23 6z" fill="#a08c98"/>';
    s += '<g stroke="#4c3d48" stroke-width="1.600" stroke-linecap="round"><path d="M30 68l-13-2M30 72l-12 4M70 68l13-2M70 72l12 4"/></g><ellipse cx="50" cy="63" rx="8" ry="6.500" fill="#ff8fa8"/><ellipse cx="47.500" cy="60.600" rx="2.400" ry="1.500" fill="#ffd3dd"/>';
    s += oh ? '<ellipse cx="50" cy="76" rx="4" ry="4.600" fill="#5a1f2a"/>' : yay ? '<path d="M39 71q11 4 22 0-1 10-11 10t-11-10z" fill="#5a1f2a"/><rect x="46" y="71.600" width="8" height="4" rx="1" fill="#fff"/>' : '<path d="M42 73q8 5 16 0" fill="none" stroke="#5a1f2a" stroke-width="2.400" stroke-linecap="round"/>';
    s += '<g' + (oh ? ' transform="rotate(-9 50 48)"' : '') + '><circle cx="36.500" cy="48" r="11.500" fill="#dff3ff" stroke="#1d2b4a" stroke-width="3"/><circle cx="63.500" cy="48" r="11.500" fill="#dff3ff" stroke="#1d2b4a" stroke-width="3"/><path d="M48 47h4" stroke="#1d2b4a" stroke-width="3"/>' + (yay ? '<path d="M31 49q5.500-7 11 0M58 49q5.500-7 11 0" fill="none" stroke="#1d2b4a" stroke-width="2.800" stroke-linecap="round"/>' : '<circle cx="' + (oh ? 37 : 39) + '" cy="49" r="' + (oh ? 2.600 : 2.200) + '" fill="#1d2b4a"/><circle cx="' + (oh ? 63 : 61) + '" cy="49" r="' + (oh ? 2.600 : 2.200) + '" fill="#1d2b4a"/>') + '<path d="M30 43l5-4M57 43l5-4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>';
    return s + '<path d="M22 36q2-26 28-26t28 26z" fill="#1d2b4a"/><path d="M22 36q28-8 56 0l5 5q-33-8-66 0z" fill="#ff5d4a"/><circle cx="50" cy="11" r="3" fill="#ff5d4a"/>';
  };
  K.look('ballpark', { world: 'none|none|0||wood|2', host: '⚾', fx: 'whoosh', face: mole, art: function (p) {
    var q = SKY[TIME], g = P.grad(q[0]), T = p.T, t = p.top, s = g.def, i, dark = TIME === 'night', y = t + 32;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; if (dark) for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * t, 0.2 + p.rnd() * 0.35, '#fff', 'opacity=".8"');
    s += dark ? P.moon(50, t - 6, 4.4) : P.sun(50, t - 6, 3.8, TIME === 'sunset' ? '#ff9a3c' : '#ffd23f') + P.cloud(24, t - 8, 0.8) + P.cloud(74, t - 11, 0.62);
    // the stands, the lights and the green wall
    s += D.poly([[0, t + 6], [26, t + 15], [26, y], [0, y]], P.mix(q[0][0], '#1d2b4a', 0.55)) + D.poly([[100, t + 6], [74, t + 15], [74, y], [100, y]], P.mix(q[0][0], '#1d2b4a', 0.55));
    for (i = 0; i < 4; i++) s += D.line(0, t + 11 + i * 5, 26, t + 18.5 + i * 3.6, 'rgba(255,255,255,.28)', 0.6) + D.line(100, t + 11 + i * 5, 74, t + 18.5 + i * 3.6, 'rgba(255,255,255,.28)', 0.6);
    [8, 92].forEach(function (x) { s += D.rect(x - 0.6, t - 12, 1.2, 28, '#5f6b8f') + D.rect(x - 5, t - 17, 10, 6, '#e8edf8', 0.8); for (i = 0; i < 6; i++) s += D.circ(x - 3.2 + (i % 3) * 3.2, t - 15.4 + Math.floor(i / 3) * 2.8, 1, dark ? '#fffbe0' : '#ffffff'); if (dark) s += P.glow(x, t - 14, 16, '#fff7c9', 0.8); });
    var w = P.grad([P.light(q[3], 0.1), q[3]]), gr = P.grad([q[2], q[1]]); s += w.def + gr.def + D.rect(0, t + 24, 100, 9, w.url) + D.rect(0, t + 23.4, 100, 1.2, '#ffd23f') + D.rect(0, t + 32.4, 100, T, gr.url);
    for (i = 0; i < 7; i++) s += D.poly([[50 + (i * 2 - 7) * 4.6, t + 32.6], [50 + (i * 2 - 6) * 4.6, t + 32.6], [50 + (i * 2 - 6) * 15, T], [50 + (i * 2 - 7) * 15, T]], 'rgba(255,255,255,.09)');
    return s;
  } });

  // ---- pictures
  var comma = function (n) { var a = String(n).split('.'); return a[0].replace(/\B(?=(\d{3})+$)/g, ',') + (a[1] ? '.' + a[1] : ''); };
  // one ball player: a picture for a head on a drawn body. x, y: where the feet are. pose: stand, run, slide, catch
  var player = function (x, y, s, head, shirt, pose) {
    var o = D.oval(0, 0.3, 6, 1.1, 'rgba(10,20,20,.25)'), legs = pose === 'run' ? 'M-1.500 -6l-4.500 3.600M1.500 -6l3.500 5.400' : 'M-1.800 -6v5M1.800 -6v5';
    o += '<path d="' + legs + '" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/><path d="' + (pose === 'run' ? 'M-6 -2.600l-1.400 -1M5 -.7h1.700' : 'M-1.800 -.8h-1M1.800 -.8h1') + '" stroke="#1d2b4a" stroke-width="1.800" stroke-linecap="round"/>';
    o += '<path d="' + (pose === 'catch' ? 'M-3.600 -12l-4.400 3.600M3.600 -12l4 -6' : 'M-3.600 -12l-3.200 4M3.600 -12l3.400 3.600') + '" stroke="' + shirt + '" stroke-width="2.800" stroke-linecap="round"/><rect x="-4.200" y="-13.800" width="8.400" height="8.600" rx="2.600" fill="' + shirt + '"/><path d="M-4.200 -6.800h8.400v1.200h-8.400z" fill="#1d2b4a"/>';
    if (pose === 'catch') o += '<path d="M4.200 -19q-1.800 -7 3.600 -7.600 6.400 -.4 5.800 5.600 -.4 5.400 -5.400 5.200 -3 -.2 -4 -3.200z" fill="#a9622e" stroke="#5e3214" stroke-width=".7"/><path d="M6.400 -25.600q.8 3 .4 5M9.400 -26q0 3.400 -.8 5.400" stroke="#5e3214" stroke-width=".6" fill="none"/>';
    o += D.pic(head, 0, -18.600, 11.4); return P.at(x, y, s, pose === 'slide' ? '<g transform="rotate(-58 0 -3)">' + o + '</g>' : o);
  };
  var bag = function (x, y, on) { return P.at(x, y, 1, '<path d="M-4.600 0l1.200 -2.600h6.800l1.200 2.600z" fill="' + (on ? '#fff3b0' : '#ffffff') + '" stroke="#b9c3d6" stroke-width=".4"/><path d="M-4.600 0h9.200v1.500h-9.200z" fill="#cfd8e8"/>'); };
  var ball = function (x, y, r) { return D.circ(x, y + r * 0.16, r, 'rgba(10,20,40,.28)') + D.circ(x, y, r, '#ffffff', 'stroke="#c9d0e4" stroke-width=".3"') + D.path('M' + (x - r * 0.72) + ' ' + (y - r * 0.6) + 'q' + r * 0.62 + ' ' + r * 0.6 + ' 0 ' + r * 1.2 + 'M' + (x + r * 0.72) + ' ' + (y - r * 0.6) + 'q' + -r * 0.62 + ' ' + r * 0.6 + ' 0 ' + r * 1.2, 'none', 'stroke="#e0483c" stroke-width="' + r * 0.16 + '"'); };
  var fog = function (x, y, w, h, k) { var s = '', i, n = Math.max(4, Math.round(w / 9)); for (i = 0; i < n; i++) s += P.glow(x + w * (i + 0.5) / n, y + h * (0.5 + 0.22 * Math.sin(i * 2.3)), h * (0.62 + 0.16 * Math.cos(i * 1.7)), '#ffffff', k || 0.95); return '<g class="k-bob" style="animation-duration:6s">' + s + s + '</g>'; };
  // a bat lying down, from x to x + w. cut: equal parts to show on it
  var bat = function (x, y, w, h, c, t, cut) { var g = P.grad([P.light(c, 0.45), c, P.dark(c, 0.25)]), s = g.def + '<path d="M' + x + ' ' + (y + h * 0.3) + 'q' + w * 0.5 + ' ' + -h * 0.3 + ' ' + (w - h * 0.4) + ' ' + -h * 0.3 + 'q' + h * 0.4 + ' 0 ' + h * 0.4 + ' ' + h * 0.5 + 't' + -h * 0.4 + ' ' + h * 0.5 + 'q' + -w * 0.4 + ' 0 ' + -(w - h * 0.4) + ' ' + -h * 0.3 + 'z" fill="' + g.url + '" stroke="' + P.dark(c, 0.45) + '" stroke-width=".5"/>', i; if (cut) for (i = 1; i < cut; i++) s += D.line(x + w * i / cut, y + 0.4, x + w * i / cut, y + h - 0.4, '#ffffff', 0.5); return s + (t == null ? '' : D.text(x + w / 2 + 0.4, y + h * 0.5 + 1.9, t, Math.min(5.2, h * 0.7), INK, 'middle', '#ffffff')); };
  var fracBar = function (x, y, u, a, b, c, bare) { var g = P.grad([P.light(c, 0.4), c, P.dark(c, 0.2)]), s = g.def + (bare ? '' : D.rect(x, y, u, 9, 'rgba(255,255,255,.5)', 1.4, 'stroke="' + INK + '" stroke-width=".35" stroke-dasharray="1 1"')) + D.rect(x, y, u * a / b, 9, g.url, 1.4, 'stroke="' + P.dark(c, 0.4) + '" stroke-width=".5"'), i; for (i = 1; i < (bare ? a : b); i++) s += D.line(x + u * i / b, y + 0.4, x + u * i / b, y + 8.6, i < a ? '#ffffff' : 'rgba(29,43,74,.35)', 0.5); return s; };
  var mitt = function (x, y, s, more) { return wrap(more, P.at(x, y, s, '<path d="M-4.400 2q-2.200 -8 2 -9.400 1 -2.200 3.400 -1.200 2.600 -1.200 3.800 1.200 2.800 1.600 1.400 7.400 -.8 4.600 -5 4.800 -4.400 0 -5.600 -2.800z" fill="#b5692f" stroke="#5e3214" stroke-width=".8" stroke-linejoin="round"/><path d="M-1.600 -7q.8 3.200 .2 5.600M1.600 -7.800q.4 3.400 -.2 6M4.200 -6q-.4 3 -1.400 4.600" stroke="#5e3214" stroke-width=".7" fill="none" stroke-linecap="round"/><path d="M-3.400 1.400q3 -3 6.800 0" stroke="#7d431c" stroke-width=".7" fill="none"/>')); };
  var ticks = function (m) { return [5, 4, 6, 7, 8, 3].filter(function (n) { var q = m / n; while (q >= 10 && q % 10 === 0) q /= 10; return [1, 2, 3, 5, 10].indexOf(q) >= 0; })[0] || 5; };
  var SHIRTS = ['#e4572e', '#3f8fd6'], TINT = ['#f2a65a', '#6cc3d5', '#e58fb5', '#b7ce63', '#c79bff'];
  var nearest = function (v, lo, u) { return v - lo >= u / 2 ? lo + u : lo; };
  var lead = function (n) { var u = Math.pow(10, String(n).length - 1), lo = Math.floor(n / u) * u; return { u: u, lo: lo, hi: lo + u, best: nearest(n, lo, u) }; };
  var zeros = function (n) { var z = 0; while (n % 10 === 0 && n > 0) { n /= 10; z += 1; } return z; }, front = function (n) { while (n % 10 === 0 && n > 0) n /= 10; return n; };

  S.shell.add('ballpark', function (spec) {
    TIME = SKY[spec.time] ? spec.time : 'day';
    var calls = function (r) { return r.claim != null; }, want = function (r) { return r.near ? 'yes' : 'no'; };
    var lane = function (n, u) { var lo = Math.floor(n / u) * u; return { n: n, u: u, lo: lo, p0: (n - lo) / u * 10, best: nearest(n, lo, u) }; };
    var spotOf = function (l, v) { return Math.round((v - l.lo) / l.u * 10); }, valOf = function (l, p) { return p % 1 ? null : l.lo + p * l.u / 10; };
    var walk = function (l, v, id) { var p = l.p0, t = spotOf(l, v), n = 0; while (p < t && n < 12) { p = Math.floor(p) + 1; n += 1; } if (n) return [{ tap: id + 'R', times: n }]; while (p > t && n < 12) { p = Math.ceil(p) - 1; n += 1; } return n ? [{ tap: id + 'L', times: n }] : []; };
    var placed = function (r, d) {
      if (r.kind === 'base') return valOf(r.L[0], d.p[0]) === r.L[0].best;
      if (r.kind === 'double') return valOf(r.L[0], d.p[0]) === r.L[0].best && valOf(r.L[1], d.p[1]) === r.L[1].best && d.t * r.unit === r.total;
      if (r.kind === 'bats') return r.want.every(function (v, i) { return d.s[i] === v; });
      if (r.kind === 'catch') return d.moved && d.g >= r.ok[0] && d.g <= r.ok[1];
      if (r.kind === 'power') return d.f[0] === r.F[0].best && d.f[1] === r.F[1].best && d.z === r.z;
      return d.on[0] && d.on[1] && d.g === r.zone;
    };
    return K.build('ballpark', spec, {
      picks: ['🐸', '🐰', '🐼', '🦊', '🐯', '🐨'], pickKey: 'team', pickLabel: 'Pick this star player', lines: ['Pick your star player!', 'Tap the ball 3 times!'], intro: 'Pick your star player. Then tap the ball!',
      host: '⚾', hostLabel: 'Blue, the umpire who cannot see', emoji: '⚾', done: 'What a game!', last: 'Last inning. No help this time!', askSize: 4.4, cheerAt: [50, 27],
      read: function (o, name) {
        var bad = function (t) { fail('ballpark', name + ' ' + t); }, num = function (v) { return typeof v === 'number' && isFinite(v); }, r = { kind: o.kind, near: !!o.near, claim: o.claim, trap: o.trap };
        if (o.kind === 'base') { if (!num(o.n) || !num(o.unit)) bad('needs `n` and `unit`'); r.L = [lane(o.n, o.unit)]; r.claim = null; }
        else if (o.kind === 'double') { if (!num(o.a) || !num(o.b) || !num(o.unit) || !Array.isArray(o.trap)) bad('needs `a`, `b`, `op`, `unit` and a `trap` of three numbers'); r.op = o.op === '-' ? '−' : '+'; r.unit = o.unit; r.L = [lane(o.a, o.unit), lane(o.b, o.unit)]; r.total = r.op === '+' ? r.L[0].best + r.L[1].best : r.L[0].best - r.L[1].best; r.claim = null; if (r.total <= 0 || r.total > 10 * o.unit) bad(': the rounded answer must be 1 to 10 units'); }
        else if (o.kind === 'bats') { ['terms', 'want', 'rack', 'sign'].forEach(function (k) { r[k] = o[k]; }); r.sign = o.sign || [1, 1]; r.exact = o.exact; r.max = o.max; r.text = o.sum; if (!Array.isArray(o.terms) || !Array.isArray(o.want) || !Array.isArray(o.rack) || o.want.some(function (v) { return o.rack.indexOf(v) < 0; }) || !num(o.claim) || !num(o.exact) || !num(o.max)) bad('needs terms, want, rack (with every want in it), exact, claim and max'); }
        else if (o.kind === 'catch') { ['hops', 'ok', 'exact', 'max', 'step', 'tip', 'expr'].forEach(function (k) { r[k] = o[k]; }); r.text = o.sum; if (!Array.isArray(o.hops) || !Array.isArray(o.ok) || !num(o.exact) || !num(o.claim) || !num(o.max) || !num(o.step)) bad('needs hops, ok, exact, claim, max and step'); r.est = o.hops.reduce(function (a, b) { return a + b; }, 0); if (r.est < o.ok[0] || r.est > o.ok[1] || o.exact < o.ok[0] || o.exact > o.ok[1] || r.est % o.step) bad(': the estimate and the exact answer must be inside `ok`'); }
        else if (o.kind === 'power') { if (!num(o.x) || !num(o.y)) bad('needs `x` and `y`'); r.x = o.x; r.y = o.y; r.F = [lead(o.x), lead(o.y)]; var a = r.F[0].best, b = r.F[1].best; r.front = front(a) * front(b); r.z = zeros(a) + zeros(b); r.exact = o.x * o.y; if (r.z < 1 || r.z > 5) bad(': the estimate needs 1 to 5 zeros'); r.text = o.sum; if (o.claim != null) r.cz = Math.max(0, Math.min(5, Math.round(Math.log(o.claim / r.front) / Math.LN10))); else r.claim = null; }
        else if (o.kind === 'thirds') { if (!Array.isArray(o.a) || !Array.isArray(o.b) || !Array.isArray(o.claim)) bad('needs `a`, `b` and `claim`, each [top, bottom]'); r.a = o.a; r.b = o.b; r.exact = o.a[0] / o.a[1] + o.b[0] / o.b[1]; r.cv = o.claim[0] / o.claim[1]; r.zone = Math.floor(r.exact * 2); if (r.exact >= 2 || (r.exact * 2) % 1 === 0) bad(': the sum must land between two bases, below 2'); }
        else bad('needs `kind`: base, double, bats, catch, power or thirds');
        return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'base' ? { p: [G.teach || !G.solo ? r.L[0].p0 : r.L[0].p0] } : r.kind === 'double' ? { p: [r.L[0].p0, r.L[1].p0], t: 0 } : r.kind === 'bats' ? { s: r.want.map(function () { return null; }), call: '' } : r.kind === 'catch' ? { g: 0, call: '' } : r.kind === 'power' ? { f: [r.x, r.y], z: 0, call: '' } : { on: [0, 0], g: -1, call: '' }; },
      say: function (G) { return { base: 'Slide the runner to the closest base!', double: 'Slide both runners. Then hit the ball that far!', bats: 'Drag the closest bats onto the hooks!', catch: 'Move the catcher to where it should land!', power: 'Round both numbers. Then pull the bat!', thirds: 'Drag both bats onto the line!' }[G.r.kind]; },
      ask: function (G) {
        var r = G.r, un = function (u) { return { 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand' }[u]; };
        var i = G.index % 5, n0 = r.L && comma(r.L[0].n), n1 = r.L && r.L[1] && comma(r.L[1].n);
        if (r.kind === 'base') return n0 + [' hot dogs sold!', ' fans are here!', ' peanuts on the floor!', ' bees in left field!', ' steps to the beach!'][i] + ' Round to the nearest ' + un(r.L[0].u) + '.';
        if (r.kind === 'double') return r.op === '+' ? n0 + [' fans in the sun, ', ' fans wear red, ', ' frogs and ', ' fans clap, ', ' big hats and '][i] + n1 + [' in the shade.', ' wear blue.', ' toads came.', ' whistle.', ' small hats.'][i] + ' About how many?' : n0 + ' peanuts! Squirrels ate ' + n1 + '. About how many are left?';
        if (r.kind === 'power') return (r.text || comma(r.x) + ' rows of ' + r.y + ' seats.') + (calls(r) ? ' Lou yells ' + comma(r.claim) + '!' : ' About how many?');
        if (r.kind === 'thirds') return 'Blue ran {' + r.a.join('/') + '} + {' + r.b.join('/') + '} mile. Lou yells {' + r.claim.join('/') + '}!';
        return r.text + ' Lou yells ' + comma(r.claim) + '!';
      },
      action: 'Play ball!',
      win: function (G) {
        var r = G.r, l = r.L; if (r.kind === 'base') return comma(l[0].n) + ' rounds to ' + comma(l[0].best) + '.';
        if (r.kind === 'double') return comma(l[0].best) + ' ' + r.op + ' ' + comma(l[1].best) + ' = ' + comma(r.total) + '. Nice and quick!';
        if (r.kind === 'power') return 'About ' + comma(r.F[0].best) + ' × ' + comma(r.F[1].best) + ' = ' + comma(r.front * Math.pow(10, r.z)) + '. Exact: ' + comma(r.exact) + '.';
        if (r.kind === 'thirds') return 'It lands ' + ['between 0 and ½', 'between ½ and 1', 'between 1 and 1½', 'between 1½ and 2'][r.zone] + '. Lou is ' + (r.near ? 'right!' : 'way off!');
        return 'About ' + comma(r.kind === 'bats' ? r.want.reduce(function (a, v, i) { return a + v * r.sign[i]; }, 0) : r.est) + '. Exact: ' + comma(r.exact) + '.';
      },
      why: function (G) { var r = G.r; return r.kind === 'base' ? 'Look at the real spot, not at a rounded one. Round only once.' : r.kind === 'double' ? 'Go all the way to a base. Every runner uses the same bases.' : r.kind === 'power' ? (calls(r) ? 'Lou has the digits. Count the zeros and check the distance!' : 'Every zero sends it ten times as far. Count them.') : r.kind === 'thirds' ? 'Start with the longer bat. Does the end pass its base?' : 'Estimate first. Then see if Lou is close.'; },
      steps: function (G, slip) {
        var r = G.r, o = [], c = function (w) { if (calls(r)) o.push({ tap: w }); return o; }, i, u = {};
        if (r.kind === 'base') return walk(r.L[0], slip ? r.trap : r.L[0].best, 'a');
        if (r.kind === 'double') { o = walk(r.L[0], slip ? r.trap[0] : r.L[0].best, 'a').concat(walk(r.L[1], slip ? r.trap[1] : r.L[1].best, 'b')); return o.concat([{ tap: 'tR', times: (slip ? r.trap[2] : r.total) / r.unit }]); }
        if (slip && calls(r)) return c(want(r) === 'yes' ? 'no' : 'yes');
        if (r.kind === 'bats') { r.want.forEach(function (v, k) { for (i = 0; i < r.rack.length; i++) if (r.rack[i] === v && !u[i]) { u[i] = 1; o.push({ drag: 'bat' + i, to: 'hook' + k }); break; } }); return c(want(r)); }
        if (r.kind === 'catch') { o.push({ tap: 'gR', times: r.est / r.step }); return c(want(r)); }
        if (r.kind === 'power') { r.F.forEach(function (f, k) { o.push({ tap: 'f' + k, times: f.best === f.lo ? 1 : 2 }); }); o.push({ tap: 'zU', times: r.z + (slip ? 1 : 0) }); return c(want(r)); }
        o.push({ drag: 'bar0', to: 'line' }, { drag: 'bar1', to: 'line' }, { tap: 'zone' + r.zone }); return c(want(r));
      },
      how: function (G) {
        if (G.r.kind === 'power') { var k = G.r.F.reduce(function (n, f) { return n + (f.best === f.lo ? 1 : 2); }, 0); return ['Tap both numbers until they are round.', { at: k, say: 'Every zero sends the ball ten times as far.' }].concat(calls(G.r) ? [{ at: k + G.r.z, say: 'Is Lou near the ball? Could be! Is he far away? No way!' }] : []); }
        return { base: ['The runner stands on the number. Two bases are near him.', 'Slide him all the way to the closer base.'], double: ['Slide both runners to their closest base.', G.r.op === '−' ? 'Take the second base away from the first. Send the ball there.' : 'Then send the ball as far as both bases together.'], bats: ['Hang the closest bat on each hook.', 'The bats show about how far it goes.', 'Is Lou near? Then tap Could be! Or tap No way!'], catch: ['Slide the catcher to where the ball should land.', 'Is Lou near him? Could be! Is he far away? No way!'], thirds: ['Drag both bats onto the line, end to end.', 'Tap the box where they end.', 'Is Lou near? Then make the call.'] }[G.r.kind];
      },
      lesson: function (G) {
        var r = G.r, l = r.L, lou = function () { return !calls(r) ? '' : r.near ? ' Lou is close. Could be!' : ' Lou is far off. No way!'; }, w = 'no one two three four five six seven eight nine ten'.split(' '), dn = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 8: 'eighth', 10: 'tenth' }, fw = function (f) { return w[f[0]] + ' ' + dn[f[1]] + (f[0] > 1 ? 's' : ''); };
        if (r.kind === 'base') { var a = l[0], h = a.lo + a.u / 2; return [comma(a.n) + ' stands between ' + comma(a.lo) + ' and ' + comma(a.lo + a.u) + '.', 'Halfway is ' + comma(h) + '. He is ' + (a.n < h ? 'before it.' : a.n === h ? 'right on it. A tie runs up.' : 'past it.'), 'So slide to ' + comma(a.best) + '.']; }
        if (r.kind === 'double') return [comma(l[0].n) + ' is closer to ' + comma(l[0].best) + '. Slide!', comma(l[1].n) + ' is closer to ' + comma(l[1].best) + '.', comma(l[0].best) + ' ' + r.op + ' ' + comma(l[1].best) + ' is ' + comma(r.total) + '. Hit it that far!'];
        if (r.kind === 'bats') { var b = r.terms.map(function (t) { return t.replace(/^[+−] /, ''); }), sum = r.want.reduce(function (x, v, i) { return x + v * r.sign[i]; }, 0); return [b[0] + ' is about ' + comma(r.want[0]) + '. Hang up that bat.', b[1] + ' is about ' + comma(r.want[1]) + (r.sign[1] < 0 ? '. It goes back.' : '. It goes next.'), 'That makes about ' + comma(sum) + '.' + lou()]; }
        if (r.kind === 'catch') return String(r.tip || '').split('|').map(function (t) { return t + '.'; }).slice(0, 2).concat(['So it lands near ' + comma(r.est) + '.' + lou()]);
        if (r.kind === 'power') return [comma(r.x) + ' is about ' + comma(r.F[0].best) + '. ' + r.y + ' is about ' + r.F[1].best + '.', front(r.F[0].best) + ' × ' + front(r.F[1].best) + ' = ' + r.front + '. Now add the ' + r.z + ' zeros.', 'That is ' + comma(r.front * Math.pow(10, r.z)) + '.' + lou()];
        var e = ['0', 'one half', '1', 'one and a half', '2']; return ['Lay down ' + fw(r.a) + '. Then ' + fw(r.b) + ' goes on.', 'Together they end between ' + e[r.zone] + ' and ' + e[r.zone + 1] + '.', 'Put the glove there.' + lou()];
      },
      ready: function (r, d) { return calls(r) ? !!d.call : r.kind === 'double' ? d.t > 0 : d.moved; },
      check: function (r, d) { return placed(r, d) && (!calls(r) || d.call === want(r)); },
      trap: function (r, d) { return r.kind === 'base' ? valOf(r.L[0], d.p[0]) === r.trap : r.kind === 'double' ? valOf(r.L[0], d.p[0]) === r.trap[0] && valOf(r.L[1], d.p[1]) === r.trap[1] && d.t * r.unit === r.trap[2] : calls(r) ? !!d.call && d.call !== want(r) : d.f[0] === r.F[0].best && d.f[1] === r.F[1].best && d.z === r.z + 1; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), T2 = K.view(X, 0, 24, 100, 100, 7, true), clear = false, hits = 0, kit, fans = X.memo.fans = X.memo.fans || {}, me = function () { return X.pick(); };
        var help = function () { return X.teach >= 2 || X.help; }, go = function () { d.moved = true; clear = false; }, open = function () { return clear || X.won(); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 40, x: 50, y: 66, label: 'The baseball', hand: [60, 80], onTap: function (n) { hits = n; fx.boom(st, 'dust', 50, 84, { n: 14 }); fx.boom(st, 'star', 50, 62, { n: 6 * n }); if (n === 3) fx.fly(st, '⚾', [50, 62], [88, 8], { size: 16, high: 30, spin: 720, ms: 700 }); } });
        // the stands fill up, and Loud Lou sits in the middle
        var stands = function () { var k = 0, i; for (i in fans) k += 1; return calls(r) ? P.crowd(20, 29.4, 79, 4 + k * 3, X.won(), 5) : P.crowd(1, 30.4, 98, 6 + k * 3, X.won(), 5); };
        var lou = function (x, y, t, w) { if (typeof t === 'number') t = K.txt(x + 13.4 + w / 2, y + 3.4, comma(t), Math.min(8, w * 1.45 / comma(t).length), '#e0483c'); var on = X.won(), mad = open() && !r.near; return D.rect(x - 9, y + 4, 13, 9, '#8a5530', 1.4) + D.rect(x - 9, y + 4, 13, 1.6, '#b9763f', 0.8) + wrap(mad ? 'class="k-shake"' : 'class="k-bob"', D.pic('🦜', x - 3, y - 0.6, 11) + D.pic('📣', x + 5.4, y + 1.4, 7)) + D.poly([[x + 10, y + 1], [x + 14.4, y - 1.6], [x + 14.4, y + 3.4]], '#ffffff') + D.rect(x + 13.4, y - 5.4, w, 12, '#ffffff', 3, 'stroke="#c9d0e4" stroke-width=".4"') + t + (on && !r.near ? '<g class="k-pop">' + D.line(x + 15, y + 5, x + 11.6 + w, y - 4, '#e0483c', 1.2) + '</g>' : '') + K.txt(x - 2.6, y + 11, 'LOU', 3.2, '#fff3b0'); };
        var callKeys = function (y) {
          var ask = function (w) { return function () { d.call = w; go(); sound('pop'); }; };
          X.key('yes', '👍 Could be!', 27, 44, false, 'Lou could be right', ask('yes'), 4.8, y, 12); X.key('no', '👎 No way!', 73, 44, false, 'No way, Lou', ask('no'), 4.8, y, 12);
          return function () { ['yes', 'no'].forEach(function (w) { st.sprites[w].set({ html: K.tile(w === 'yes' ? '👍 Could be!' : '👎 No way!', d.call === w, 4.8), w: 44, h: 12 }); }); };
        };
        // poke Lou and he has something to say
        if (calls(r) && r.kind !== 'power') { var gab = 0; K.hot(X, 'lou', 10, 37, 16, 18, 'Loud Lou', function () { sound('toot'); fx.boom(st, 'petal', 10, 34, { colors: ['#e5533d', '#ffd04a', '#4fb9e0'], n: 12 }); X.say(['Squawk! I have a megaphone, so I am right!', 'Squawk! I ate the calculator. Crunchy!', 'Louder is better! That is math!', 'I counted on my feathers. Twice!'][gab++ % 4]); X.later(3200, function () { X.say(X.askFor()); }); }); }
        // a base path: two bags, ten steps between them, and a runner. i: which runner
        var path = function (i, id, x0, x1, y, keyY) {
          var l = r.L[i], step = (x1 - x0) / 10, at = function (p) { return x0 + p * step; }, slid = 0;
          var mv = function (up) { return function () { var p = up ? Math.floor(d.p[i]) + 1 : Math.ceil(d.p[i]) - 1; if (p < 0 || p > 10) { sound('no'); return; } d.p[i] = p; go(); slid = p === 0 || p === 10; sound(slid ? 'chop' : 'tick'); fx.boom(st, 'dust', at(p), y, { n: slid ? 18 : 5 }); if (slid && help()) sound('ding'); }; };
          X.key(id + 'L', '◀', keyY ? 26 : 7.4, keyY ? 30 : 12, false, 'Runner ' + (i + 1) + ', one step down', mv(false), 5, keyY || y - 5, keyY ? 12 : 11); X.key(id + 'R', '▶', keyY ? 74 : 92.6, keyY ? 30 : 12, false, 'Runner ' + (i + 1) + ', one step up', mv(true), 5, keyY || y - 5, keyY ? 12 : 11);
          K.touch(st, { x: x0 - 4, y: y - 21, w: x1 - x0 + 8, h: 24, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return keyY ? [at(d.p[i]), y + 7.6] : null; }, value: function () { return d.p[i]; }, want: function (px) { return Math.max(0, Math.min(10, Math.round((px - x0) / step))); }, set: function (p) { X.wave += 1; d.p[i] = p; go(); slid = p === 0 || p === 10; sound(slid ? 'chop' : 'tick'); if (slid) fx.boom(st, 'dust', at(p), y, { n: 16 }); X.say(X.askFor()); X.draw(); st.changed(); } });
          return {
            now: function () { var v = valOf(l, d.p[i]); return v == null ? comma(l.n) : comma(v); },
            draw: function (big) {
              var s = D.rect(x0 - 5, y - 2.4, x1 - x0 + 10, 6, '#c98a52', 3) + D.rect(x0 - 5, y - 2.4, x1 - x0 + 10, 1.8, '#dba46c', 1), k, p = d.p[i], pose = p === 0 || p === 10 ? 'slide' : p % 1 ? 'stand' : 'run', show = X.teach >= 1 || X.help || open();
              for (k = 1; k < 10; k++) s += D.line(at(k), y - 1, at(k), y + 1.8, k === 5 && show ? '#ff5d4a' : 'rgba(255,255,255,.8)', k === 5 && show ? 1 : 0.5);
              if (show) s += D.line(at(5), y - 1, at(5), y - (big ? 24 : 12), '#ffffff', 0.8) + D.poly([[at(5), y - (big ? 24 : 12)], [at(5) + (big ? 11 : 9), y - (big ? 21.6 : 9.8)], [at(5), y - (big ? 19 : 7.4)]], '#ff5d4a') + (big ? K.txt(at(5) + 4.5, y - 20.4, 'half', 3.5, '#ffffff') : '');
              s += bag(x0, y, p === 0) + bag(x1, y, p === 10) + D.text(x0, y + (big ? 16.4 : 8), comma(l.lo), big ? 5.4 : 3.8, INK, 'middle', '#ffffff') + D.text(x1, y + (big ? 16.4 : 8), comma(l.lo + l.u), big ? 5.4 : 3.8, INK, 'middle', '#ffffff');
              // where he really stood, and how far it is to both bags
              if (big && open()) { var q = at(l.p0); s += D.rect(x0, y + 4.6, q - x0, 1.8, '#3f8fd6') + D.rect(q, y + 4.6, x1 - q, 1.8, '#e4572e') + D.poly([[q - 1.8, y + 9.6], [q + 1.8, y + 9.6], [q, y + 6]], INK) + D.text((x0 + q) / 2 + 3, y + 10.6, comma(l.n - l.lo) + ' away', 3.6, '#1f5f9c', 'middle', '#ffffff') + D.text((q + x1) / 2 - 3, y + 10.6, comma(l.lo + l.u - l.n) + ' away', 3.6, '#b5371a', 'middle', '#ffffff'); }
              s += player(at(p) + (pose === 'slide' ? (p ? -5 : 5) : 0), y, big ? 1 : 0.62, me(), SHIRTS[i], pose); return s;
            }, at: at
          };
        };

        if (r.kind === 'base') {
          var one = path(0, 'a', 12, 88, 76, 110), u0 = String(r.L[0].n).length - String(r.L[0].u).length;
          kit = {
            draw: function () {
              var s = '', n = comma(r.L[0].n), show = X.teach >= 1 || X.help, i, k = 0, w = 7.4, x = 50 - n.length * w / 2;
              s += D.rect(20, 33.4, 60, 17, '#1d2b4a', 2, 'stroke="#ffd23f" stroke-width=".8"'); if (d.p[0] === r.L[0].p0) { for (i = 0; i < n.length; i++) { var c = n.charAt(i), hot = c !== ',' && k++ === u0; s += (hot && show ? D.rect(x + i * w + 0.2, 36, w - 0.4, 11, '#ff5d4a', 1.4) : '') + K.txt(x + (i + 0.5) * w, 45.4, c, 9.6, hot && show ? '#ffffff' : '#ffe27a'); } } else s += K.txt(50, 45.4, one.now(), 9.6, '#7dffcf');
              return s + one.draw(true);
            },
            over: function () { return !X.teach && !open() && !X.help ? fog(22, 62, 56, 15, 0.9) : ''; },
            point: function () { return r.L[0].best > r.L[0].n ? [78, 116] : [30, 116]; },
            miss: function () { var v = valOf(r.L[0], d.p[0]), l = r.L[0]; clear = true; return v == null || (v !== l.lo && v !== l.lo + l.u) ? 'He stopped halfway! Slide all the way to a base.' : l.n - l.lo === l.u / 2 ? 'Right in the middle? A tie runs up!' : 'Too far! The other base is closer.'; },
            win: function () { fx.boom(st, 'dust', r.L[0].best > r.L[0].lo ? 88 : 12, 76, { n: 34, size: 1.4 }); }
          };
        }
        if (r.kind === 'double') {
          var A = path(0, 'a', 22, 78, 53.4), B2 = path(1, 'b', 22, 78, 78.4), tx = function (k) { return 12 + k * 7.6; }, hit = function (dv) { return function () { var v = d.t + dv; if (v < 0 || v > 10) { sound('no'); return; } d.t = v; go(); sound('pop'); }; };
          X.key('tL', '◀', 14, 20, false, 'Ball one base shorter', hit(-1), 5, 115, 11); X.key('tR', '▶', 86, 20, false, 'Ball one base further', hit(1), 5, 115, 11);
          K.touch(st, { x: 8, y: 90, w: 84, h: 17, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return null; }, value: function () { return d.t; }, want: function (px) { return Math.max(0, Math.min(10, Math.round((px - 12) / 7.6))); }, set: function (v) { X.wave += 1; d.t = v; go(); sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
          kit = {
            draw: function () {
              var s = '', k, show = help() || X.teach >= 1, ys = [53.4, 78.4], sum = 0;
              [A, B2].forEach(function (o, i) { var y = ys[i]; s += D.rect(1.4, y - 20.4, 97.2, 24 + 6, 'rgba(10,50,40,.22)', 2.4) + D.rect(36, y - 20.6, 28, 6.8, '#1d2b4a', 1.6) + K.txt(50, y - 15.4, (i ? r.op + ' ' : '') + o.now(), 4.9, d.p[i] === r.L[i].p0 ? '#ffe27a' : '#7dffcf') + o.draw(false); var v = valOf(r.L[i], d.p[i]); sum += (v == null ? 0 : v) * (i && r.op !== '+' ? -1 : 1); });
              // the long ball: as far as both together
              s += D.rect(6, 101, 88, 2.4, '#ffffff', 1.2); for (k = 0; k <= 10; k++) s += D.line(tx(k), 99.4, tx(k), 104.6, INK, 0.5) + (k !== d.t && (k % 2 || Math.abs(k - d.t) === 1) ? '' : D.text(tx(k), 108.4, comma(k * r.unit), 3.1, INK, 'middle', '#ffffff'));
              if (d.t) s += D.path('M' + tx(0) + ' 100Q' + tx(d.t / 2) + ' ' + (92 - d.t) + ' ' + tx(d.t) + ' 99', 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.600 1.400"');
              s += ball(tx(d.t), 98.4, 3); s += D.rect(27, 109.8, 46, 10.6, '#1d2b4a', 2, 'stroke="#ffd23f" stroke-width=".6"') + K.txt(50, 117, d.t ? 'about ' + comma(d.t * r.unit) : 'about ?', 5.4, '#7dffcf'); return s;
            },
            over: function () { return ''; },
            point: function () { var i, k; for (i = 0; i < 2; i++) if (valOf(r.L[i], d.p[i]) !== r.L[i].best) return [r.L[i].best > r.L[i].n ? 95 : 10, [53, 78][i]]; k = d.t * r.unit; return k === r.total ? null : [k < r.total ? 89 : 17, 121]; },
            miss: function () { var i, v; for (i = 0; i < 2; i++) { v = valOf(r.L[i], d.p[i]); if (v == null || (v !== r.L[i].lo && v !== r.L[i].lo + r.unit)) return 'A runner stopped between the bases! Slide to a bag.'; if (v !== r.L[i].best) return comma(r.L[i].n) + ' is closer to the other base.'; } return comma(r.L[0].best) + ' ' + r.op + ' ' + comma(r.L[1].best) + '. Count the bases again.'; },
            win: function () { fx.fly(st, '⚾', [tx(0), 98], [tx(d.t), 98], { size: 9, high: 26, ms: 700, spin: 540 }); }
          };
        }
        if (r.kind === 'bats') {
          var light = callKeys(115), ux = 80 / r.max, hooks = r.terms.map(function (t, i) { return st.zone({ id: 'hook' + i, x: 4 + i * 47, y: 47, w: 45, h: 15, look: 'ghost', layout: 'grid', cols: 1, rows: 1, capacity: 1, swap: true, showLabel: false, label: 'The hook for ' + t }); });
          var bw = Math.min(21, 90 / r.rack.length - 1.4), hx = function (i) { return 50 + (i - (r.rack.length - 1) / 2) * (bw + 1.6); }, stock = r.rack.map(function (v, i) { return X.g(st.sprite({ id: 'bat' + i, html: '<svg viewBox="0 0 ' + bw + ' 10.6" style="width:100%;height:100%;overflow:visible">' + bat(0.4, 0.8, bw - 1, 9, TINT[i % 5], v) + '</svg>', w: bw, h: 10.6, x: hx(i), y: 101, z: 11, drag: true, kind: 'bat', label: 'The bat ' + v })); });
          var was = JSON.stringify(d.s); st.on('change', function () { if (!X.started() || X.won()) return; var now = hooks.map(function (z) { return z.sprites.length ? r.rack[+z.sprites[0].id.slice(3)] : null; }), t = JSON.stringify(now); if (t === was) return; was = t; d.s = now; go(); X.wave += 1; X.say(X.askFor()); sound('pop'); X.draw(); });
          kit = {
            draw: function () {
              var s = '', x = 10, i, tot = 0, all = d.s.every(function (v) { return v != null; }), g = P.grad(['#a86a3c', '#7a4722']); light();
              s += lou(12, 35, r.claim, 26);
              s += D.rect(64, 30, 33, 11.6, '#1d2b4a', 1.6, 'stroke="#ffd23f" stroke-width=".6"') + K.txt(80.5, 37.8, r.terms.join(' '), Math.min(5.4, 52 / r.terms.join(' ').length), '#ffe27a') + g.def;
              r.terms.forEach(function (t, i) { var z = 4 + i * 47; s += D.rect(z, 47, 45, 15, '#5b3420', 2) + D.rect(z + 0.9, 47.9, 43.2, 13.2, d.s[i] == null ? '#8f5a34' : '#a86a3c', 1.6) + (d.s[i] == null ? K.txt(z + 22.5, 56, 'is about ?', 4.4, '#ffe9c4') : '') + D.rect(z + 14, 44.4, 17, 4.6, '#ffffff', 1.4) + K.txt(z + 22.5, 48, t, 3.8, INK); });
              // the bats lie end to end from home plate
              s += D.rect(6, 65, 88, 22, 'rgba(255,255,255,.34)', 2) + D.line(10, 80, 90, 80, '#ffffff', 1.2); var nt = ticks(r.max); for (i = 0; i <= nt; i++) s += D.line(10 + i * 80 / nt, 78.6, 10 + i * 80 / nt, 81.4, INK, 0.5) + D.text(10 + i * 80 / nt, 85.4, comma(K.nice(r.max * i / nt)), 3.3, INK, 'middle', '#ffffff');
              d.s.forEach(function (v, i) { if (v == null) return; var w = v * ux * r.sign[i]; if (w > 0) s += '<g class="k-pop">' + bat(x, 72.6, w, 6.6, TINT[r.rack.indexOf(v) % 5]) + '</g>'; else s += '<g class="k-pop">' + bat(x + w, 66, -w, 5.4, TINT[r.rack.indexOf(v) % 5]) + D.arrow(x, 72, x + w, 72, '#e0483c', 0.7) + '</g>'; x += w; tot += v * r.sign[i]; });
              if (all) s += D.poly([[x - 1.7, 91], [x + 1.7, 91], [x, 87.4]], INK) + D.text(Math.max(20, Math.min(80, x)), 92.4 + 1.2, 'about ' + comma(tot), 4, INK, 'middle', '#ffffff');
              var c = Math.min(92, 10 + r.claim * ux); s += D.line(c, 80, c, 66.4, INK, 0.8) + D.poly([[c, 66.4], [c - 9, 69], [c, 71.6]], '#e0483c') + K.txt(c - 3.4, 70.2, 'LOU', 2.4, '#ffffff');
              if (open()) s += '<g class="k-pop">' + ball(10 + r.exact * ux, 76, 2.6) + '</g>';
              s += D.rect(3, 94.6, 94, 12.8, 'rgba(29,43,74,.32)', 2.4); return s;
            },
            over: function () { return open() ? '' : fog(26, 66, 62, 9, 0.55); },
            point: function () { for (var i = 0; i < r.want.length; i++) if (d.s[i] !== r.want[i]) { var sp = stock.filter(function (q, k) { return r.rack[k] === r.want[i] && !(q.zoneRef && r.want[+q.zoneRef.id.slice(4)] === r.want[i]); })[0]; return sp ? [sp.x + 3, sp.y + 5] : null; } return d.call === want(r) ? null : [want(r) === 'yes' ? 32 : 78, 121]; },
            miss: function () { var i; for (i = 0; i < r.want.length; i++) { if (d.s[i] == null) return 'Hang up two bats first. Then you can tell!'; if (d.s[i] !== r.want[i]) return 'There is a closer bat for ' + r.terms[i].replace(/^[+−] /, '') + '.'; } clear = true; return r.near ? 'Look, Lou stands right by your bats!' : 'Look how far Lou is from your bats!'; },
            win: function () { fx.boom(st, 'ring', 10 + r.exact * ux, 76, { colors: ['#ffffff'] }); }
          };
        }
        if (r.kind === 'catch') {
          var light2 = callKeys(115), gx = function (v) { return 10 + 80 * v / r.max; }, set = function (v) { d.g = Math.max(0, Math.min(r.max, v)); go(); sound('tick'); };
          X.key('gL', '◀', 14, 20, false, 'Catcher to the left', function () { set(d.g - r.step); }, 5, 101, 11); X.key('gR', '▶', 86, 20, false, 'Catcher to the right', function () { set(d.g + r.step); }, 5, 101, 11);
          K.touch(st, { x: 5, y: 58, w: 90, h: 36, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [gx(d.g), 91.4]; }, value: function () { return d.g; }, want: function (px) { return Math.max(0, Math.min(r.max, Math.round((px - 10) / 80 * r.max / r.step) * r.step)); }, set: function (v) { X.wave += 1; set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
          kit = {
            draw: function () {
              var s = '', i, x = 0, n = ticks(r.max); light2();
              s += lou(12, 34, r.claim, 21) + D.rect(6, 78, 88, 3, '#c98a52', 1.5);
              for (i = 0; i <= n; i++) s += D.line(gx(r.max * i / n), 77.4, gx(r.max * i / n), 81.6, INK, 0.5) + D.text(gx(r.max * i / n), 85.4, comma(K.nice(r.max * i / n)), 3.4, INK, 'middle', '#ffffff');
              // help: the two big easy hops
              if (help() || X.teach >= 1 || X.won()) { r.hops.forEach(function (h, i) { var a = x, b = x + h; x = b; s += D.path('M' + gx(a) + ' ' + (i ? 62 : 77) + 'Q' + gx((a + b) / 2) + ' ' + (i ? (h < 0 ? 60 : 48) : 40) + ' ' + gx(b) + ' ' + (i || r.hops.length === 1 ? 77 : 62), 'none', 'stroke="' + (h < 0 ? '#ff5d4a' : '#ffffff') + '" stroke-width="1.100" stroke-dasharray="2.200 1.600"') + D.text(gx((a + b) / 2) + (i && h < 0 ? 6 : 0), i ? (h < 0 ? 71.6 : 59) : 53, (h < 0 ? '− ' : '+ ') + comma(Math.abs(h)), 4.2, h < 0 ? '#c2281a' : INK, 'middle', '#ffffff'); }); }
              var tp = r.tip && (help() || X.teach >= 1) ? r.tip.split('|') : []; s += D.rect(50, 29.6, 47, tp.length ? 15 : 9, '#1d2b4a', 1.6, 'stroke="#ffd23f" stroke-width=".6"') + K.txt(73.5, tp.length ? 34.2 : 35.8, r.expr || r.text, tp.length ? 4 : 5, '#ffffff') + tp.map(function (t, i) { return K.txt(73.5, 38.4 + i * 4, t, 3.3, '#ffe27a'); }).join('');
              var c = gx(r.claim); s += D.line(c, 78.6, c, 62.6, INK, 0.8) + D.poly([[c, 62.6], [c - 9, 65.4], [c, 68.2]], '#e0483c') + K.txt(c - 3.4, 66.4, 'LOU', 2.4, '#ffffff');
              s += player(gx(d.g), 78.6, 0.98, me(), SHIRTS[1], 'catch'); if (open()) s += '<g class="k-pop">' + ball(gx(r.exact) + (Math.abs(r.exact - d.g) < r.max * 0.09 ? 8 : 0), Math.abs(r.exact - d.g) < r.max * 0.09 ? 57.4 : 76.4, 2.8) + '</g>';
              s += D.rect(30, 96, 40, 9.6, '#1d2b4a', 2, 'stroke="#ffd23f" stroke-width=".6"') + K.txt(50, 102.6, d.moved && d.g ? 'about ' + comma(d.g) : 'about ?', 5, '#7dffcf'); return s;
            },
            over: function () { return open() || help() || X.teach >= 1 ? '' : fog(20, 48, 76, 14, 0.75); },
            point: function () { return d.g < r.ok[0] ? [89, 107] : d.g > r.ok[1] ? [17, 107] : d.call === want(r) ? null : [want(r) === 'yes' ? 32 : 78, 121]; },
            miss: function () { if (!d.g || d.g < r.ok[0] || d.g > r.ok[1]) { clear = !!d.g; return d.g ? 'Bonk! It came down over there.' : 'Move the catcher first. Then you can tell!'; } clear = true; return r.near ? 'Lou stands right by your catcher!' : 'Lou is miles away from your catcher!'; },
            win: function () { fx.boom(st, 'star', gx(d.g) + 8, 57, { n: 18 }); }
          };
        }
        if (r.kind === 'power') {
          var light3 = calls(r) ? callKeys(115) : function () {}, by = function (z) { return 101 - z * 12.6; }, zones = ['home', 'dirt', 'grass', 'fence', 'parking lot', 'the moon'], turnF = function (k) { return function () { var f = r.F[k], v = d.f[k]; d.f[k] = v === r[k ? 'y' : 'x'] ? f.lo : v === f.lo ? f.hi : f.lo; go(); sound('pop'); }; }, fr = function () { return front(d.f[0]) * front(d.f[1]); }, round2 = function () { return d.f[0] !== r.x && d.f[1] !== r.y; };
          var pull = function (z) { if (!round2()) { sound('no'); X.say('Round both numbers first!'); return; } if (z < 0 || z > 5) { sound('no'); return; } d.z = z; go(); sound(z > 3 ? 'toot' : 'pop'); if (z === 5) { fx.boom(st, 'star', 31, by(5) - 5, { n: 22 }); X.say('The moon caught it! Is that right?'); } };
          X.key('f0', '', 80, 33, false, 'Round ' + r.x, turnF(0), 5, 43, 12); X.key('f1', '', 80, 33, false, 'Round ' + r.y, turnF(1), 5, 60, 12);
          X.key('zD', '− 0', 73, 14.4, false, 'One zero less', function () { pull(d.z - 1); }, 4.8, calls(r) ? 100.6 : 113, 11); X.key('zU', '+ 0', 89, 14.4, true, 'One more zero, ten times as far', function () { pull(d.z + 1); }, 4.8, calls(r) ? 100.6 : 113, 11);
          K.touch(st, { x: 3, y: 27, w: 58, h: 78, z: 8, dir: 'v', on: function () { return X.started() && !X.won() && round2(); }, at: function () { return [22, by(d.z) - 5]; }, value: function () { return d.z; }, want: function (px, py) { return Math.max(0, Math.min(5, Math.round((97 - py) / 12.6))); }, set: function (z) { X.wave += 1; pull(z); X.say(X.askFor()); X.draw(); st.changed(); } });
          kit = {
            draw: function () {
              var s = '', z, col = ['#c98a52', '#d9a066', SKY[TIME][2], SKY[TIME][3], '#6b7590', '#1a2050'], ok = round2(), f = fr(); light3();
              for (z = 5; z >= 0; z--) { var y = by(z), g = P.grad([P.light(col[z], 0.14), col[z]]); s += g.def + D.rect(3, y - 11.6, 60, 12.6, g.url, z === 5 || z === 0 ? 2 : 0); if (z === d.z && ok) s += D.rect(3.6, y - 11, 58.8, 11.4, 'none', 2, 'stroke="#fff3b0" stroke-width="1.100"'); s += D.text(60.4, y - 3.4, ok ? (X.teach >= 1 || X.help || open() || z === d.z ? comma(f * Math.pow(10, z)) : '') : '?', 4.6, INK, 'end', '#ffffff') + (calls(r) && z === r.cz ? '' : D.text(4.6, y - 3.8, zones[z], 3.6, INK, 'start', '#ffffff')); }
              s += D.pic('🌕', 30.8, by(5) - 5.6, 8.4) + D.pic('🛸', 25.4, by(5) - 7.8, 5.4) + D.pic('🚗', 37.4, by(4) - 5, 7) + D.pic('🚗', 30, by(4) - 5.8, 6.6) + D.line(3, by(3) - 11.4, 63, by(3) - 11.4, '#ffd23f', 1.2) + bag(32, by(1) - 5) + D.poly([[29, by(0) - 6], [35, by(0) - 6], [35, by(0) - 4], [32, by(0) - 2], [29, by(0) - 4]], '#ffffff');
              if (ok) s += (d.z ? D.path('M32 ' + (by(0) - 4) + 'Q' + (52) + ' ' + (by(d.z / 2) - 6) + ' 34 ' + (by(d.z) - 6), 'none', 'stroke="#ffffff" stroke-width=".9" stroke-dasharray="1.800 1.400"') : '') + ball(d.z ? 34 : 32, by(d.z) - 6, 2.2 + d.z * 0.24);
              if (calls(r)) { var yy = by(r.cz); s += wrap(open() ? 'class="k-pop"' : '', D.rect(3.6, yy - 9.6, 20, 8.4, '#ffffff', 2, 'stroke="#e0483c" stroke-width=".8"') + D.pic('🦜', 6.6, yy - 6.4, 6) + K.txt(16, yy - 3.8, comma(r.claim), Math.min(4.2, 18 / comma(r.claim).length), '#e0483c')); }
              // the right side: the two numbers and the bat
              s += D.rect(64.4, 27.4, 33.2, calls(r) ? 80 : 93, '#1d2b4a', 2.4, 'stroke="#ffd23f" stroke-width=".6"') + K.txt(81, 33.6, 'tap to round', 3.2, '#ffe27a') + K.txt(81, 53.4, '×', 5, '#ffe27a');
              [0, 1].forEach(function (k) { var raw = d.f[k] === r[k ? 'y' : 'x']; st.sprites['f' + k].set({ html: K.tile(comma(d.f[k]), !raw, 6), w: 28, h: 11.6 }); });
              s += K.txt(81, 73.4, ok ? front(d.f[0]) + ' × ' + front(d.f[1]) + ' = ' + f : '', 4.8, '#ffffff') + (ok && help() ? K.txt(81, 79, 'zeros: ' + zeros(d.f[0]) + ' + ' + zeros(d.f[1]), 3.6, '#7dffcf') : '') + (ok ? K.txt(81, 87.4, f, 6, '#ffffff', 'middle') : '') + (ok ? (function () { var o = '', i; for (i = 0; i < d.z; i++) o += ball(81 - (d.z - 1) * 2.7 + i * 5.4, 91.4, 2.2) + K.txt(81 - (d.z - 1) * 2.7 + i * 5.4, 92.8, '0', 3.6, INK); return o; })() : '');
              return s;
            },
            over: function () { return open() || X.teach >= 1 || X.help || d.z ? '' : fog(20, by(3) - 11, 40, 14, 0.7) + fog(18, by(2) - 9, 40, 12, 0.5); },
            point: function () { var k; for (k = 0; k < 2; k++) if (d.f[k] !== r.F[k].best) return [84, k ? 66 : 49]; if (d.z !== r.z) return d.z < r.z ? [91, calls(r) ? 107 : 119] : [74, calls(r) ? 107 : 119]; return !calls(r) || d.call === want(r) ? null : [want(r) === 'yes' ? 32 : 78, 121]; },
            miss: function () { var k; for (k = 0; k < 2; k++) { if (d.f[k] === r[k ? 'y' : 'x']) return 'Round both numbers first. Then swing!'; if (d.f[k] !== r.F[k].best) return comma(r[k ? 'y' : 'x']) + ' is closer to ' + comma(r.F[k].best) + '.'; } clear = true; if (d.z > 3) { var moon = d.z === 5, bx = moon ? 24 : 36; sound('toot'); fx.note(st, bx, by(d.z) - 9, moon ? 'moo?' : 'honk!', '#ffd23f'); X.sk.after(420, function () { fx.note(st, bx + 12, by(d.z) - 7, moon ? 'beep boop' : 'HONK!', '#ffffff'); }); } return d.z > r.z ? (d.z === 5 ? 'It hit a flying cow! Take a zero off.' : 'Out of the park! One of those zeros is extra.') : d.z < r.z ? 'Too short! Count the zeros in both numbers.' : r.near ? 'Lou landed in your zone!' : 'Lou is ten times off! Look where he landed.'; },
            win: function () { fx.fly(st, '⚾', [32, by(0) - 6], [34, by(d.z) - 6], { size: 9, high: 8, ms: 700, spin: 720 }); }
          };
        }
        if (r.kind === 'thirds') {
          var light4 = callKeys(115), U = 42, zx = function (v) { return 8 + v * U; }, fr2 = [r.a, r.b], zl = st.zone({ id: 'line', x: 6, y: 63, w: 88, h: 14, look: 'ghost', layout: 'free', showLabel: false, label: 'The base line' }), i4;
          var skinB = function (k, bare) { var sp = bars[k]; if (sp.bare_ === bare) return; sp.bare_ = bare; sp.set({ html: '<svg viewBox="0 0 ' + (U + 1) + ' 10" style="width:100%;height:100%;overflow:visible">' + fracBar(0.5, 0.5, U, fr2[k][0], fr2[k][1], TINT[k ? 1 : 0], bare) + '</svg>', w: U + 1, h: 10 }); };
          var bars = fr2.map(function (f, i) { return X.g(st.sprite({ id: 'bar' + i, html: '<svg viewBox="0 0 ' + (U + 1) + ' 10" style="width:100%;height:100%;overflow:visible">' + fracBar(0.5, 0.5, U, f[0], f[1], TINT[i ? 1 : 0]) + '</svg>', w: U + 1, h: 10, x: 27 + i * 46, y: 53, z: 11, drag: true, kind: 'bar', label: f.join(' over ') + ' of a bat' })); });
          for (i4 = 0; i4 < 4; i4++) (function (k) { K.hot(X, 'zone' + k, zx(k / 2 + 0.25), 94, U / 2 - 0.6, 15, 'Catch it between ' + k / 2 + ' and ' + (k + 1) / 2, function () { d.g = k; go(); sound('pop'); fx.boom(st, 'dust', zx(k / 2 + 0.25), 100, { n: 8 }); }); })(i4);
          K.touch(st, { x: 8, y: 86, w: 84, h: 16, z: 12, on: function () { return X.started() && !X.won(); }, tap: function (px) { return 'zone' + Math.max(0, Math.min(3, Math.floor((px - 8) / 21))); }, dir: 'h', scrub: { x: ['none', 'none'] }, per: 300 });
          var was4 = ''; st.on('change', function () { if (!X.started() || X.won()) return; var on = zl.sprites.map(function (s) { return +s.id.slice(3); }), t = on.join(); if (t === was4) return; was4 = t; d.on = [on.indexOf(0) >= 0 ? 1 : 0, on.indexOf(1) >= 0 ? 1 : 0]; d.order = on; if (t) go(); X.wave += 1; X.say(X.askFor()); sound('chop'); X.draw(); });
          kit = {
            draw: function () {
              var s = '', x = 0, i, o = d.order || []; light4();
              s += lou(12, 34.6, D.frac(34, 34.8, r.claim[0], r.claim[1], 5.4, '#e0483c'), 14) + D.rect(52, 28.6, 45, 13, '#1d2b4a', 1.6, 'stroke="#ffd23f" stroke-width=".6"') + D.frac(66, 34.8, r.a[0], r.a[1], 5, '#ffb566') + K.txt(74.6, 37, '+', 6, '#ffe27a') + D.frac(83, 34.8, r.b[0], r.b[1], 5, '#7fd8ea');
              s += D.rect(4.6, 46.4, 44.6, 12.6, 'rgba(29,43,74,.28)', 2) + D.rect(50.6, 46.4, 44.6, 12.6, 'rgba(29,43,74,.28)', 2);
              s += D.rect(5, 77, 90, 3.4, '#c98a52', 1.7); if (!o.length) s += D.rect(8, 65.6, 42, 9.6, 'rgba(255,255,255,.28)', 1.6, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.800 1.400"') + K.txt(29, 72, X.solo ? '' : 'start here', 4, '#ffffff');
              for (i = 0; i <= 4; i++) { s += bag(zx(i / 2), 80) + (i % 2 ? (i > 1 ? D.text(zx(i / 2) - 3, 88.6, '1', 4.6, INK, 'middle', '#ffffff') : '') + D.frac(zx(i / 2) + (i > 1 ? 1.4 : 0), 86.4, 1, 2, 3.6, INK) : D.text(zx(i / 2), 88, i / 2, 5, INK, 'middle', '#ffffff')); }
              o.forEach(function (k) { skinB(k, true); bars[k].moveTo(zx(x) + U / 2, 71); x += fr2[k][0] / fr2[k][1]; }); bars.forEach(function (b, k) { if (!b.zoneRef) { skinB(k, false); b.moveTo(27 + k * 46, 53); } });
              var c = zx(r.cv); s += D.line(c, 79, c, 60.6, INK, 0.8) + D.poly([[c, 60.6], [c + 9, 63], [c, 65.4]], '#e0483c') + K.txt(c + 3.4, 64, 'LOU', 2.4, '#ffffff');
              for (i = 0; i < 4; i++) s += D.rect(zx(i / 2) + 1, 91, U / 2 - 2, 14, d.g === i ? '#fff3b0' : 'rgba(255,255,255,.4)', 2, 'stroke="' + (d.g === i ? '#ff9f43' : '#ffffff') + '" stroke-width=".7"') + (d.g < 0 && i !== 9 ? mitt(zx(i / 2 + 0.25), 99.4, 0.72, 'opacity=".5"') : '');
              if (d.g >= 0) s += D.pic(me(), zx(d.g / 2 + 0.25) - 3.6, 98, 10) + mitt(zx(d.g / 2 + 0.25) + 5, 98.4, 0.86);
              return s;
            },
            over: function () { var x = 0; (d.order || []).forEach(function (k) { x += fr2[k][0] / fr2[k][1]; }); return (d.on[0] && d.on[1] && (open() || X.teach >= 1 || X.help) ? '<g class="k-pop">' + ball(zx(x), 71, 2.6) + '</g>' : '') + (open() || X.teach >= 1 || X.help || !(d.on[0] || d.on[1]) ? '' : fog(24, 64, 66, 14, 0.8)); },
            point: function () { if (!d.on[0]) return [30, 58]; if (!d.on[1]) return [76, 58]; if (d.g !== r.zone) return [zx(r.zone / 2 + 0.25) + 3, 104]; return d.call === want(r) ? null : [want(r) === 'yes' ? 32 : 78, 121]; },
            miss: function () { if (!d.on[0] || !d.on[1]) return 'Lay both bats down first. Then you can tell!'; clear = true; if (d.g !== r.zone) return d.g < 0 ? 'Put the glove where it lands!' : 'The ball came down in another spot. Look!'; return r.near ? 'Lou is right there with your ball!' : 'Lou is far from the end of the bats!'; },
            win: function () { fx.boom(st, 'ring', zx(r.exact), 71, { colors: ['#ffffff'] }); }
          };
        }
        return {
          draw: function () {
            var s = '';
            if (!X.started()) { s += P.glow(50, 62, 34, '#ffffff', 0.6) + player(24, 100, 1.5, X.step() ? me() : '🐸', SHIRTS[1], hits ? 'catch' : 'stand') + (hits < 3 ? wrap('class="k-bob"', ball(50 + hits * 2, 64 - hits * 3, 11 - hits)) : '') + D.line(66, 98, 80, 62, '#c98a52', 4) + D.line(79, 64, 83, 54, '#e8b67c', 6); if (hits) s += D.path('M38 58l-6 -4M38 66h-8M40 74l-6 4', 'none', 'stroke="#ffffff" stroke-width="1.400"'); V.set(s); T2.set(''); return; }
            V.set((r.kind === 'power' ? '' : stands()) + kit.draw()); T2.set(kit.over());
          },
          point: function () { return X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved) ? kit.point() : null; },
          miss: function () { X.say(kit.miss()); fx.shake(st, 1.2); fx.boom(st, 'dust', 50, 88, { n: 20 }); if (calls(r) && clear) { fx.boom(st, 'petal', 12, 34, { colors: ['#e5533d', '#ffd04a', '#4fb9e0'], n: 14 }); } X.later(5200, function () { clear = false; X.say(X.askFor()); }); },
          win: function () {
            fans[X.index] = 1; fx.punch(st, 50, 70, 1.05); kit.win(); if (calls(r) && !r.near) fx.boom(st, 'petal', 12, 34, { colors: ['#e5533d', '#ffd04a', '#4fb9e0'], n: 26 });
            [14, 86].forEach(function (x, i) { X.sk.after(200 + i * 200, function () { fx.boom(st, 'firework', x, 30, { size: 0.8, colors: ['#ffd23f', '#ffffff', '#ff5d4a'] }); }); });
            X.say(X.index === X.total - 1 ? 'Home run! The crowd goes wild!' : calls(r) ? (r.near ? ['Lou was right! He will never stop talking.', 'Good call. Even Lou gets one!'][X.index % 2] : ['Good call! Sit down, Lou.', 'You saw right through the fog!'][X.index % 2]) : ['Safe! I think. Was that a base?', 'Safe! What an estimate!', 'Smooth! The crowd loves it.', 'Safe by a whisker!'][X.index % 4]);
            if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#ff5d4a', '#ffffff', '#4bb3f2']);
          }
        };
      }
    });
  });
})();
