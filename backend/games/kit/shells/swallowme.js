/* Sidekick game shell: swallowme. Ground, Swallow Me: a night crew digs holes for people who had a very embarrassing moment. It sits on core.js, look.js, pieces.js.
   A sleek world for signed fractions and decimals. The street is 0, up is plus, down is minus.
     dig: ['-2 1/2', '+3/4'], who: 'He waved back. She meant someone else.'
                              two or three days of work. Every day the ground starts where it was the day before, and the finger pulls it to its new level.
                              Terms: '-2 1/2', '+0.75', '-(-1 1/4)', '1/2' (first one only). All of them in halves, thirds or fourths. Levels from -4 to 2, -4 to 4 or -6 to 2 (the picture picks its own ruler). The end is at least 1.25 under the street.
                              The trap makes itself: the minus counts only for the whole number, so -2 1/2 goes 2 down and 1/2 back up
     whisper: [-7, -2]        two people in their holes (or up on lamp posts) want to tell a secret. Pull out a pipe that is as long as the way from one to the other.
                              Halves are fine from -8 to 8. Whole numbers go from -32 to 32, then the picture is smaller. The trap makes itself: on the same side of 0 both numbers are added, on two sides they are taken away
   Round keys: dig (with who) or whisper; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, WHITE = '#f6f3ff', CORAL = '#ff7a59', MINT = '#5ad1c8', SUN = '#ffd166', NIGHT = '#0d1130', f2 = function (v) { return Math.round(v * 100) / 100; };
  K.look('swallowme', { sound: 'pluck|-2', fx: 'thud', sleek: { bg: ['#171c48', '#3a2f6e'], acc: CORAL, acc2: MINT, light: false, pattern: 'none', crew: { style: 'beanie', gear: 'none', skin: '#c68a5e', hair: '#2b1a14', top: '#ff9f43' } }, art: function (p) {
    var s = '', i, t = p.top; for (i = 0; i < 36; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t + 28), 0.2 + p.rnd() * 0.35, '#ffffff', 'opacity="' + f2(0.3 + p.rnd() * 0.6) + '"'); return s + P.moon(84, t - 14, 4.5);
  } });

  // ---------------------------------------------------------------- numbers. A term is { v: its value, bad: what the slip makes of it, t: how it is written }
  var num = function (q) { var m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(q); return m ? [+(m[1] || 0), m[2] / m[3]] : /^\d+(\.\d+)?$/.test(q) ? [Math.floor(+q), +q - Math.floor(+q)] : null; };
  var term = function (s, first) { var m = /^([+-]?) ?(?:\((-)([^()]+)\)|([^()]+))$/.exec(String(s).trim()), a, o, i, n; if (!m || (!m[1] && !first)) return null; n = num(m[3] || m[4]); if (!n) return null; o = m[1] === '-' ? -1 : 1; i = m[2] ? -1 : 1; a = i < 0 || o < 0 ? (n[0] ? -n[0] + n[1] : -n[1]) : n[0] + n[1]; return { v: o * i * (n[0] + n[1]), bad: o < 0 && i < 0 ? (n[0] ? n[0] - n[1] : n[1]) : a, o: m[1], neg: !!m[2], q: m[3] || m[4], w: n[0], f: n[1], mixed: n[0] > 0 && n[1] > 0 }; };
  var cut = function (v, den) { var a = Math.abs(v), w = Math.floor(a + 1e-6), n = Math.round((a - w) * den), g = function (x, y) { return y ? g(y, x % y) : x; }, k = g(n, den) || 1; return { neg: v < -1e-6, w: w, n: n / k, d: den / k }; };
  var words = function (v, r) { if (r.dec) return (v < -1e-6 ? '−' : '') + f2(Math.abs(v)); var c = cut(v, r.den); return (c.neg ? '−' : '') + (c.w || !c.n ? c.w : '') + (c.n ? '{' + c.n + '/' + c.d + '}' : ''); }, plain = function (q) { return q.replace(/(\d+)\/(\d+)/, '{$1/$2}').replace(/^(\d+) \{/, '$1{'); };
  var termWords = function (t, first) { return (first ? (t.o === '-' ? '−' : '') : t.o === '-' ? ' − ' : ' + ') + (t.neg ? '(−' + plain(t.q) + ')' : plain(t.q)); };
  // a term on a picture, centered on (x, y)
  var paintTerm = function (x, y, t, first, size, c) {
    var bits = [], w = 0, m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t.q), put = function (s, k) { bits.push([s, w + k * size / 2]); w += k * size; }, out = ''; if (!first || t.o) put(t.o === '-' ? '−' : '+', 0.720); if (t.neg) { put('(', 0.360); put('−', 0.640); } if (m) { if (m[1]) put(m[1], 0.600); bits.push([[m[2], m[3]], w + size * 0.300]); w += size * 0.560; } else put(t.q, t.q.length * 0.520); if (t.neg) put(')', 0.360);
    bits.forEach(function (b) { var bx = x - w / 2 + b[1]; out += Array.isArray(b[0]) ? D.frac(bx, y, b[0][0], b[0][1], size * 0.660, c) : K.txt(bx, y + size * 0.360, b[0], size, c); }); return out;
  };

  // ---------------------------------------------------------------- the people. Feet on (x, y), h tall. mood: shy, calm, oh
  var SKIN = ['#f0c3a0', '#8d5a3b', '#e2ab82', '#5e3a26', '#c68a5e'], HAIR = ['#3b2419', '#1d1a22', '#c2562c', '#26202e', '#5a2e1b'], TOP = ['#5ad1c8', '#ffd166', '#ff8fab', '#8ec5ff', '#b8e986'];
  var person = function (x, y, h, k, mood, more) {
    var sk = SKIN[k % 5], s = D.rect(-2.300, -7, 2, 7, '#28305e', 0.6) + D.rect(0.300, -7, 2, 7, '#28305e', 0.6) + D.oval(-1.600, -0.300, 1.700, 0.800, '#f6f3ff') + D.oval(1.600, -0.300, 1.700, 0.800, '#f6f3ff') + D.rect(-3.200, -13.500, 6.400, 7.500, TOP[k % 5], 2);
    s += k % 2 ? D.path('M-3.600 -15.500q-.6 -5 3.600 -5t3.600 5v3h-7.200z', HAIR[k % 5]) : ''; s += D.rect(-2.900, -19.500, 5.800, 6.300, sk, 2.700) + D.path('M-3.100 -16.900q-.3 -3.600 3.100 -3.600t3.100 3.600q-1.200 -1.500 -3 -1.500t-3.200 1.500z', HAIR[k % 5]);
    s += D.circ(-1.900, -15.200, 0.900, '#ff4d4d', 'opacity="' + (mood === 'calm' ? 0.35 : 0.8) + '"') + D.circ(1.900, -15.200, 0.900, '#ff4d4d', 'opacity="' + (mood === 'calm' ? 0.35 : 0.8) + '"');
    if (mood === 'calm') s += D.path('M-1.900 -16.200q.6 .6 1.200 0M.7 -16.200q.6 .6 1.200 0', 'none', 'stroke="#1c1430" stroke-width=".4"') + D.path('M-1 -14.600q1 .8 2 0', 'none', 'stroke="#1c1430" stroke-width=".4"'); else s += D.circ(-1.200, -16.300, 0.750, '#ffffff') + D.circ(1.200, -16.300, 0.750, '#ffffff') + D.circ(-1.200, -16.200, 0.350, '#1c1430') + D.circ(1.200, -16.200, 0.350, '#1c1430') + (mood === 'oh' ? D.oval(0, -14.300, 0.600, 0.750, '#7a2436') : D.path('M-1 -14.200q.5 -.6 1 0t1 0', 'none', 'stroke="#7a2436" stroke-width=".4"'));
    s += mood === 'oh' ? D.path('M-3 -12.500l-2.400 -3.500M3 -12.500l2.400 -3.500', 'none', 'stroke="' + sk + '" stroke-width="1.300"') : D.path('M-3 -12.500q-1.800 2.500 -.8 5M3 -12.500q1.800 2.500 .8 5', 'none', 'stroke="' + sk + '" stroke-width="1.300"'); return '<g ' + (more || '') + '>' + P.at(x, y, h / 20.500, s) + '</g>';
  };
  var bubble = function (x, y, t, tail, size, c) { size = size || 3.700; var w = t.length * size * (t === t.toUpperCase() ? 0.680 : 0.520) + 4.500; x = Math.max(w / 2 + 1.500, Math.min(98.500 - w / 2, x)); return (tail ? D.poly([[Math.max(x - w / 2 + 2, Math.min(x + w / 2 - 5, tail[0] - 1.500)), y], [Math.max(x - w / 2 + 5, Math.min(x + w / 2 - 2, tail[0] + 1.500)), y], tail], c || '#ffffff') : '') + D.rect(x - w / 2, y - size * 1.050, w, size * 2.100, c || '#ffffff', 2.600) + K.txt(x, y + size * 0.360, t, size, '#1c1430'); };
  var bin = function (x, y, look) { return D.oval(x, y + 0.300, 5.400, 0.900, 'rgba(0,0,0,.35)') + D.path('M' + (x - 4.500) + ' ' + (y - 9) + 'h9l-1 9h-7z', '#7f8bb0', 'stroke="#525d85" stroke-width=".5"') + [-2.200, 0, 2.200].map(function (q) { return D.line(x + q, y - 7.500, x + q * 0.850, y - 1.200, '#525d85', 0.6); }).join('') + (look ? D.rect(x - 3.800, y - 12.200, 7.600, 3.500, '#141733') + D.circ(x - 1.600, y - 10.500, 1.200, '#ffffff') + D.circ(x + 1.600, y - 10.500, 1.200, '#ffffff') + D.circ(x - 1.900, y - 10.400, 0.550, '#1c1430') + D.circ(x + 1.300, y - 10.400, 0.550, '#1c1430') + D.path('M' + (x - 5) + ' ' + (y - 12) + 'q5 -4 10 0z', '#a5b0d2', 'stroke="#525d85" stroke-width=".5"') : D.path('M' + (x - 5) + ' ' + (y - 9) + 'q5 -4 10 0z', '#a5b0d2', 'stroke="#525d85" stroke-width=".5"')); };
  // the earth under the street, from y0 to y1
  var earth = function (x0, x1, y0, y1) { var c = ['#6b4a5e', '#5a3f5c', '#4a3658', '#3b2c50', '#302548'], s = '', i, n = c.length, h = (y1 - y0) / n; for (i = 0; i < n; i++) s += D.rect(x0, y0 + i * h, x1 - x0, h + 0.3, c[i]); for (i = 0; i < 26; i++) s += D.oval(x0 + 3 + (i * 37.700) % (x1 - x0 - 6), y0 + 4 + (i * 17.300) % (y1 - y0 - 7), 0.700 + i % 3 * 0.350, 0.500 + i % 2 * 0.200, i % 4 ? '#8a6a80' : '#c9a0a0', 'opacity=".45"'); return s; };
  var town = function (y, lit) { var s = '', i, h, w = [9, 12, 8, 11, 10, 13, 9, 12], x = 8; for (i = 0; i < 8; i++) { h = 8 + (i * 5) % 9; s += D.rect(x, y - h, w[i], h, i % 2 ? '#262c62' : '#2f3571') + D.rect(x + 2, y - h + 2.500, 2, 2.500, i < lit ? SUN : '#1b2050') + D.rect(x + w[i] - 4, y - h + 2.500, 2, 2.500, i + 3 < lit * 2 ? SUN : '#1b2050'); x += w[i]; } return s; };

  // ================================================================== day by day
  var DAY = ['Monday', 'Tuesday', 'Wednesday'], DIG = {
    read: function (o, no) {
      if (o.dig.length < 2 || o.dig.length > 3) no('needs `dig` with 2 or 3 terms'); var t = o.dig.map(function (s, i) { return term(s, !i); }), den = 0, a = 0, b = 0, lev = [], bad = [], ks = [4, 3]; if (t.some(function (q) { return !q; })) no('has a term that cannot be read: ' + o.dig.join(' | '));
      ks.forEach(function (k) { if (!den && t.every(function (q) { return Math.abs(q.f * k - Math.round(q.f * k)) < 1e-6; })) den = k; }); if (!den) no('needs halves, fourths or thirds'); t.forEach(function (q) { a += q.v; b += q.bad; lev.push(Math.round(a * den)); bad.push(Math.round(b * den)); });
      var lo = Math.min.apply(null, lev.concat(bad)) / den, hi = Math.max.apply(null, lev.concat(bad)) / den, R = lo >= -4 && hi <= 2 ? [-4, 2, 11] : lo >= -4 && hi <= 4 ? [-4, 4, 8.250] : lo >= -6 && hi <= 2 ? [-6, 2, 8.250] : null; if (!R) no('leaves the picture: levels go from -4 to 2, from -4 to 4 or from -6 to 2'); a = lev[lev.length - 1]; if (-a / den * R[2] < 13 || a / den < R[0] + 0.240) no('must end deep enough under the street and above the last line, it ends at ' + a / den); if (bad[bad.length - 1] === a) no('has no trap: use a mixed number after a minus'); return { t: t, den: den, lev: lev, bad: bad, ans: a, slip: bad[bad.length - 1], dec: /\./.test(o.dig.join(' ')), n: t.length, bot: R[0], up: R[1], U: R[2] };
    },
    data: function (r) { return { m: r.t.map(function () { return 0; }), did: r.t.map(function () { return 0; }) }; },
    level: function (d, i) { var s = 0, k; for (k = 0; k <= i; k++) s += d.m[k]; return s; },
    eq: function (r) { return r.t.map(function (q, i) { return termWords(q, !i); }).join(''); }, move: function (q, r) { return Math.round(q.v * r.den); },
    say: function () { return 'Pull the ground to its new level, one day after the other.'; }, ask: function (G) { return (G.o.who || 'Oh no.') + ' Dig!'; }, action: function () { return 'Drop in'; },
    win: function (r) { return DIG.eq(r) + ' = ' + words(r.ans / r.den, r) + '. Gone without a trace.'; },
    why: function (r) { var q = r.t.filter(function (x) { return x.v !== x.bad; })[0], f = words(q.f, r); return q.v < 0 ? 'The minus counts for all of ' + words(q.w + q.f, r) + ': ' + q.w + ' down, then ' + f + ' more down.' : 'Taking away −' + words(q.w + q.f, r) + ' goes ' + q.w + ' up and ' + f + ' more up.'; },
    tell: function (r, d) { var i, q; if (DIG.trap(r, d)) return null; for (i = 0; i < r.n; i++) if (d.m[i] !== DIG.move(r.t[i], r)) { q = r.t[i]; return DAY[i] + (i ? ': from there, ' : ': from the street, ') + words(Math.abs(q.v), r) + (q.v < 0 ? ' down.' : ' up.'); } return null; },
    how: function () { return ['Monday starts at the street, at 0.', { at: 1, say: 'The next day goes on from the new level.' }]; },
    lesson: function (r) { var q = r.t[0], i = r.t.findIndex(function (x) { return x.v !== x.bad; }), m = r.t[i], out = []; if (i) out.push('Monday: ' + words(Math.abs(q.v), r) + (q.v < 0 ? ' down.' : ' up.')); out.push({ at: i, say: DAY[i] + ': ' + m.w + (m.v < 0 ? ' down, then ' : ' up, then ') + words(m.f, r) + ' more. Same way!' }); if (r.n > 2 || !i) out.push({ at: r.n - 1, say: 'Then go on from there, to ' + words(r.ans / r.den, r) + '.' }); return out; },
    steps: function (r, slip) { return (slip ? r.bad : r.lev).map(function (v, i) { return { tap: 'c' + i + '_' + v }; }); },
    check: function (r, d) { return DIG.level(d, r.n - 1) === r.ans; }, trap: function (r, d) { return DIG.level(d, r.n - 1) === r.slip; }, ready: function (r, d) { return d.did.every(Boolean); }, height: 115
  };

  // ================================================================== a pipe for a secret
  var SECRET = ['I like your socks.', 'I ate your yogurt.', 'I never saw that movie.', 'I practice my hellos.', 'I waved at a mannequin.'], NAME = [['Kim', 'Sam'], ['Ada', 'Ben'], ['Lou', 'Mia'], ['Raj', 'Eve'], ['Zoe', 'Max']], PIPE = {
    read: function (o, no) {
      var a = o.whisper[0], b = o.whisper[1], bad; if (o.whisper.length !== 2 || o.whisper.some(function (v) { return typeof v !== 'number' || v * 2 % 1 || !v || Math.abs(v) > 32; }) || a === b) no('needs `whisper`: two numbers from -8 to 8, halves are fine, or whole ones from -32 to 32, not 0'); bad = a * b > 0 ? Math.abs(a) + Math.abs(b) : Math.abs(Math.abs(a) - Math.abs(b));
      var far = Math.max(bad, Math.abs(a - b)), k = Math.ceil(Math.max(Math.abs(a) / 8, Math.abs(b) / 8, far / 11) - 1e-6), s = k > 1 ? 1 : 0.5; if (!bad || k > 4) no('needs a distance and a trap from 0.5 to 44'); if (k > 1 && (a % 1 || b % 1)) no('needs whole numbers when they go past 8'); return { k: k, s: s, a: a, b: b, lo: Math.min(a, b), hi: Math.max(a, b), ans: Math.abs(a - b) / s, slip: bad / s, same: a * b > 0, den: 2, dec: true, side: a * b < 0 ? 'both' : a < 0 ? 'under' : 'over' };
    },
    data: function (r) { return { l: [2, 1, 3].filter(function (v) { return v !== r.ans && v !== r.slip; })[0] }; }, say: function () { return 'Pull out the pipe until it reaches from one to the other.'; },
    ask: function (G) { var n = NAME[G.index % 5], r = G.r; return n[0] + ' is at ' + words(r.a, r) + ', ' + n[1] + ' at ' + words(r.b, r) + '. How long is the pipe?'; }, action: function () { return 'Whisper'; },
    sum: function (r) { var p = Math.max(Math.abs(r.a), Math.abs(r.b)), q = Math.min(Math.abs(r.a), Math.abs(r.b)); return r.same ? words(p, r) + ' − ' + words(q, r) : words(Math.abs(r.a), r) + ' + ' + words(Math.abs(r.b), r); },
    win: function (r) { return PIPE.sum(r) + ' = ' + words(r.ans * r.s, r) + '. With bars: |' + words(r.a, r) + ' − ' + (r.b < 0 ? '(' + words(r.b, r) + ')' : words(r.b, r)) + '| = ' + words(r.ans * r.s, r) + '.'; },
    why: function (r) { return r.same ? (r.a < 0 ? 'Both are under the street.' : 'Both are above the street.') + ' The way from one to the other never passes 0, so do not add.' : 'They are on two sides of the street. First to 0, then on: add both ways.'; },
    tell: function (r, d) { return PIPE.trap(r, d) ? null : d.l > r.ans ? 'Too long by ' + words((d.l - r.ans) * r.s, r) + '. Where is 0, and do you pass it?' : 'Too short by ' + words((r.ans - d.l) * r.s, r) + '. Where is 0, and do you pass it?'; },
    how: function () { return ['The street is 0. Look who is where.', { at: 1, say: 'Pull the pipe out. It starts at the lower one.' }]; },
    lesson: function (r) { return r.same ? ['Both are on the same side of 0.', 'So part of the way is not needed: ' + PIPE.sum(r) + '.', { at: 1, say: words(r.ans * r.s, r) + ' from one to the other. No minus: it is a length.' }] : ['One is under the street, one is above it.', 'So the pipe passes 0: ' + PIPE.sum(r) + '.', { at: 1, say: words(r.ans * r.s, r) + ' from one to the other.' }]; },
    steps: function (r, slip) { return [{ tap: 'h' + (slip ? r.slip : r.ans) }]; }, check: function (r, d) { return d.l === r.ans; }, trap: function (r, d) { return d.l === r.slip; }, ready: function (r, d) { return d.moved; }, height: 117
  };
  var kd = function (r) { return r.kind === 'dig' ? DIG : PIPE; };

  S.shell.add('swallowme', function (spec) {
    return K.build('swallowme', spec, {
      picks: ['🍕', '🧃', '🍿', '🧦', '🎧', '🍪'], pickKey: 'snacks', pickLabel: 'Something for down there', lines: ['What do you take down with you?', 'Wave back! Tap 3 times.'], intro: 'Pick something for down there. Then wave back.', host: '🚧', hostLabel: 'Doug, night shift', emoji: '🚧', done: 'Nobody saw anything.', last: 'Last call tonight. On your own now.', askSize: 4.1, cheerAt: [50, 40],
      read: function (o, nm) { var no = function (t) { fail('swallowme', nm + ' ' + t); }, r = Array.isArray(o.dig) ? DIG.read(o, no) : Array.isArray(o.whisper) ? PIPE.read(o, no) : no('needs `dig` or `whisper`'); r.kind = o.dig ? 'dig' : 'whisper'; return r; },
      like: function (r) { return r.kind === 'dig' ? 'dig' + r.n : r.side; }, height: function (G) { return kd(G.r).height; }, data: function (G) { return kd(G.r).data(G.r); }, say: function (G) { return kd(G.r).say(); }, ask: function (G) { return kd(G.r).ask(G); }, action: function (G) { return kd(G.r).action(); },
      win: function (G) { return kd(G.r).win(G.r); }, why: function (G) { return kd(G.r).why(G.r); }, tell: function (G, d) { return kd(G.r).tell(G.r, d); }, how: function (G) { return kd(G.r).how(G.r); }, lesson: function (G) { return kd(G.r).lesson(G.r); }, steps: function (G, slip) { return kd(G.r).steps(G.r, slip); },
      check: function (r, d) { return kd(r).check(r, d); }, trap: function (r, d) { return kd(r).trap(r, d); }, ready: function (r, d) { return kd(r).ready(r, d); },
      scene: function (X) {
        var toy = function (k) { return '<svg viewBox="-46 -34 92 60" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + person(-22, 6, 25, 1, 'calm') + person(22, 6 + [0, 0, 5, 16][k], 25, 0, k < 1 ? 'calm' : k < 2 ? 'oh' : 'shy') + D.rect(-46, 6, 92, 20, '#5a3f5c') + D.rect(-46, 6, 92, 1.400, MINT) + bubble(k ? 12 : -14, -27, ['Hi there!', 'Hi! ... Oh.', 'She meant him.', 'Ground, swallow me.'][k], k ? [21, -19] : [-20, -20], 5) + '</svg>'; };
        X.play({ html: toy(0), w: 92, h: 60, x: 50, y: 66, label: 'Wave back', hand: [74, 76], onTap: function (k, sp) { sp.set({ html: toy(Math.min(3, k)), w: 92, h: 60 }); sound(k < 3 ? 'pop' : 'chop'); if (k > 1) fx.boom(X.stage, 'dust', 72, 72, { n: 14 }); } });
        var V9 = K.view(X, 0, 24, 100, 90, 3, true), H = X.r.kind === 'dig' ? digScene(X) : pipeScene(X), inner = H.draw; H.draw = function () { V9.set(X.step() === 0 ? town(66, 6) + earth(0, 100, 66, 115) + D.rect(0, 65.600, 100, 1.400, MINT) + D.rect(62, 66, 18, 22, NIGHT, 0.500) + person(28, 66, 24, 1, 'calm') + person(71, 88, 24, 0, 'shy') + bubble(40, 36, 'Hi! ... Where did he go?', [30, 42], 4.200) + D.pic(X.pick(), 79, 86, 6) : ''); inner(); }; return H;
      }
    });
  });

  function digScene(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 92, 3), V0 = K.view(X, 0, 24, 100, 92, 2, true), out = false, U = r.U, G = 38 + r.up * r.U, N = r.n, X0 = 13, W = 72 / N, k0 = X.index, y = function (v) { return G - v / r.den * U; }, cx = function (i) { return X0 + W * (i + 0.5); }, lv = function (i) { return i < 0 ? 0 : DIG.level(d, i); };
    var tidy = function () { if (out) { out = false; X.say(X.askFor()); } }, put = function (i, v) { tidy(); if (v === lv(i) && d.did[i]) return; sound(v < lv(i) ? 'chop' : 'pop'); if (!fx.calm && v < lv(i)) fx.boom(st, 'dust', cx(i), y(v), { n: 4, size: 0.6 }); d.m[i] = v - lv(i - 1); d.did[i] = 1; d.moved = true; };
    r.t.forEach(function (q, i) {
      var all = {}, v; r.lev.concat(r.bad).forEach(function (v) { all[v] = 1; }); for (v = r.bot; v <= r.up; v++) all[v * r.den] = 1; Object.keys(all).forEach(function (v) { v = +v; K.hot(X, 'c' + i + '_' + v, cx(i), y(v), W - 2, 9.6, DAY[i] + ', level ' + words(v / r.den, r).replace(/[{}]/g, ' '), function () { put(i, v); }, 6); });
      K.touch(st, { x: X0 + W * i + 0.500, y: 35, w: W - 1, h: 73, z: 11, dir: 'v', on: function () { return X.started() && !X.won(); }, value: function () { return out ? -999 : d.did[i] ? lv(i) : -998; }, want: function (px, py) { return Math.max(r.bot * r.den, Math.min(r.up * r.den, Math.round((G - py) / U * r.den))); }, set: function (v) { X.wave += 1; put(i, v); X.draw(); st.changed(); } });
    });
    return {
      draw: function () {
        V0.set(X.step() < 2 ? '' : town(G, 2 + X.index * 2)); if (X.step() < 2) { V.set(''); return; }
        var s = earth(0, 100, G, 116), show = out || X.won(), i, k, v, ps, x, w, b, h = Math.abs(r.ans) / r.den * U - 0.500, end = lv(N - 1), last = cx(N - 1), help = (X.help || X.demo) && !X.solo && !show, off = r.t.findIndex(function (q, j) { return !d.did[j] || d.m[j] !== DIG.move(q, r); });
        // the ruler at the left
        s += D.rect(0, 35, 12, 81, '#171c48'); for (k = r.bot * r.den; k <= r.up * r.den; k++) { b = k % r.den === 0; s += D.line(b ? 8.800 : 10.400, y(k), 12, y(k), b ? WHITE : '#9aa3d8', b ? 0.7 : 0.4); if (b) s += K.txt(4.600, y(k) + 1.700, (k < 0 ? '−' : '') + Math.abs(k / r.den), 4.700, k ? WHITE : SUN); }
        for (i = 0; i < N; i++) {
          v = lv(i); x = X0 + W * i; w = W; ps = lv(i - 1);
          if (v < 0) s += D.rect(x, G, w, y(v) - G, NIGHT) + D.rect(x, G, w, 2.500, '#000000', 0, 'opacity=".25"'); else if (v > 0) s += D.rect(x, y(v), w, G - y(v) + 0.200, '#6b4a5e');
          for (k = r.bot; k <= r.up; k++) s += D.line(x, y(k * r.den), x + w, y(k * r.den), '#ffffff', 0.200, 'opacity=".22"');
          // yesterday's level goes on as a dotted line
          s += D.line(x + 0.500, y(ps), x + w - 0.500, y(ps), SUN, 0.700, 'stroke-dasharray="1.200 1.600"');
          if (d.did[i] && v !== ps) s += D.arrow(x + 5, y(ps), x + 5, y(v), v < ps ? CORAL : MINT, 0.900);
          s += D.rect(x, y(v) - 0.200, w, 1.600, d.did[i] ? CORAL : '#8e96c8') + (show ? '' : D.rect(x + w / 2 - 5, y(v) - 2.400, 10, 5, d.did[i] ? CORAL : WHITE, 2.400, d.did[i] ? '' : 'class="k-glow"') + D.path('M' + f2(x + w / 2 - 1.700) + ' ' + f2(y(v) - 0.500) + 'l1.700 -1.200 1.700 1.200M' + f2(x + w / 2 - 1.700) + ' ' + f2(y(v) + 0.700) + 'l1.700 1.200 1.700 -1.200', 'none', 'stroke="#171c48" stroke-width=".7"'));
          if (help && r.t[i].mixed && i === off) { var q = r.t[i], g = q.v < 0 ? -1 : 1, a = y(ps), m = y(ps + g * q.w * r.den), z = y(ps + g * Math.round((q.w + q.f) * r.den)), hx = x + w - 5; s += D.arrow(hx, a, hx, m, SUN, 0.800) + D.arrow(hx, m, hx, z, WHITE, 0.800); }
          // the work of the day
          s += D.rect(x + 0.800, 25.200, w - 1.600, 9.600, '#fffaf0', 1.800, 'stroke="' + CORAL + '" stroke-width=".7"') + paintTerm(cx(i), r.dec ? 30 : 29.500, r.t[i], !i, 6.100, '#1c1430');
          if (i) s += D.line(x, 36, x, 108, '#ffffff', 0.300, 'opacity=".3" stroke-dasharray=".8 1.200"');
        }
        s += D.rect(X0 + 72, G - 0.200, 15, 1.600, MINT) + bin(93, G, !show);
        if (show) {
          var ok = end === r.ans, fy = y(end), up = end > r.ans;
          if (!ok && !up) { s += D.rect(X0 + W * (N - 1) + 1, fy - 15, W - 2, 14, '#2f6f8f', 1.500, 'stroke="#c9d6f0" stroke-width=".8"') + D.circ(last - W * 0.300, fy - 8, 2.600, '#e2ab82') + D.circ(last + W * 0.300, fy - 8, 2.600, '#8d5a3b') + D.path('M' + f2(last - W * 0.300 - 1) + ' ' + (fy - 7) + 'q1 1 2 0M' + f2(last + W * 0.300 - 1) + ' ' + (fy - 7) + 'q1 1 2 0', 'none', 'stroke="#1c1430" stroke-width=".4"'); }
          if (!ok && up) s += D.poly([[last - 3, 25], [last + 3, 25], [last + 11, fy], [last - 11, fy]], '#fff3b0', 'opacity=".35"');
          s += person(last, fy - 0.200, h, k0, ok ? 'calm' : 'oh', 'class="k-fall"');
          if (ok) s += D.pic(X.pick(), last + Math.min(9, W / 2 - 4), fy - 3.500, 6) + D.rect(X0 + W * (N - 1), G - 1.400, W, 2.200, '#4a8f62', 0.8) + P.grass(X0 + W * (N - 1), G - 1.200, W, '#6cc05a', 9) + bubble(66, G - 10, 'Odd. Nobody here.', [88, G - 6]);
          else if (up) s += bubble(last - 27, Math.max(39.500, fy - h + 2), end / r.den > 0 ? 'He is on a stage!' : 'Hi! We can see you!', [last - 4, fy - h + 5]); else s += bubble(last - 12, fy + 7, 'Hi! This is the subway.', [last - W * 0.300, fy - 4]);
        }
        V.set(s);
      },
      point: function () { if (out) return null; var i; if (!X.help && !X.demo) { i = d.did.indexOf(0); return X.teach >= 1 && i === 0 ? [cx(0) + 3, y(0) + 3] : null; } for (i = 0; i < N; i++) if (d.m[i] !== DIG.move(r.t[i], r) || !d.did[i]) return [cx(i) + 3, y(lv(i - 1) + DIG.move(r.t[i], r)) + 3]; return null; },
      miss: function () { out = true; var up = lv(N - 1) > r.ans; X.say(up ? 'Not deep enough. The whole street says hi.' : 'Too deep. The whole subway says hi.'); sound('thud'); fx.shake(st, 0.900); fx.boom(st, 'dust', cx(N - 1), y(lv(N - 1)), { n: 20 }); X.later(6500, tidy); },
      win: function () { X.say(['Gone. You were never here.', 'Clean work. Not a hair sticks out.', 'The street has already forgotten.'][X.index % 3]); fx.boom(st, 'dust', cx(N - 1), G, { n: 18 }); if (X.solo) fx.finale(X, [CORAL, MINT, SUN, '#ffffff']); }
    };
  }

  function pipeScene(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 94, 3), out = false, U = 5 / r.k, TOP = Math.round(11 * r.k / r.s), G = 41 + U * Math.max(0, r.hi), y = function (v) { return G - v * U; }, low = r.lo, high = r.hi, HX = 8, HY = 104, PX = 49, who = X.index % 5, first = r.a < r.b;
    var tidy = function () { if (out) { out = false; X.say(X.askFor()); } }, put = function (l) { tidy(); if (l === d.l) return; sound(l > d.l ? 'tick' : 'pop'); d.l = l; d.moved = true; };
    for (var j = 1; j <= TOP; j++) (function (j) { K.hot(X, 'h' + j, HX + j * U * r.s, HY, 9.6, 9.6, 'Pipe of ' + j * r.s, function () { put(j); }, 6); })(j);
    if (r.k > 1) [['less', '−', 80, -1], ['more', '+', 92, 1]].forEach(function (q) { X.key(q[0], q[1], q[2], 11, false, q[3] < 0 ? 'Pipe 1 shorter' : 'Pipe 1 longer', function () { put(Math.max(1, Math.min(TOP, d.l + q[3]))); }, 6, 111.500, 9.600); });   // a small picture needs a finer hand
    K.touch(st, { x: 1, y: HY - 9, w: r.k > 1 ? 72 : 98, h: 20, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return out ? -1 : d.l; }, want: function (x) { return Math.max(1, Math.min(TOP, Math.round((x - HX) / U / r.s))); }, set: function (v) { X.wave += 1; put(v); X.draw(); st.changed(); } });
    // one of the two: a hole under the street or a lamp post above it. Their mouth is at the level
    var spot = function (x, v, k, mood, t) {
      var yy = y(v), s = v < 0 ? D.rect(x - 7, G, 14, yy + 9 - G, NIGHT, 0.5) + D.rect(x - 7, yy + 8.400, 14, 1, '#8e96c8') + person(x, yy + 8.600, 12, k, mood) : D.rect(x - 0.800, yy + 8.500, 1.600, G - yy - 8.500, '#8e96c8') + D.rect(x - 6, yy + 7.800, 12, 1.400, '#8e96c8', 0.5) + person(x, yy + 8, 12, k, mood), left = x < 49, tx = left ? x - 16 : x + 16;
      return s + D.line(left ? x - 9 : x + 9, yy, left ? x - 3 : x + 3, yy, SUN, 0.6, 'stroke-dasharray="1 1"') + D.rect(tx - 6.500, yy - 3.700, 13, 7.400, SUN, 1.800) + K.txt(tx, yy + 1.900, t, 5.300, '#1c1430');
    };
    return {
      draw: function () {
        if (X.step() < 2) { V.set(''); return; } var s = town(G, 2 + X.index * 2) + earth(0, 100, G, 95) + D.rect(0, G - 0.400, 100, 1.400, MINT), show = out || X.won(), ok = d.l === r.ans, top = low + d.l * r.s, i, k, L = d.l * r.s, help = X.help || X.demo; s += D.text(94, G - 1.600, '0', 5, SUN, 'middle', '#171c48');
        if (help) for (k = Math.ceil(Math.min(low, 0) / r.k) * r.k; k <= Math.max(high, 0); k += r.k) s += D.line(PX - 1.500, y(k), PX + 1.500, y(k), k ? WHITE : SUN, 0.6) + (k / r.k % 2 && k ? '' : K.txt(PX + 5, y(k) + 1.200, (k < 0 ? '−' : '') + Math.abs(k), 3.300, k ? WHITE : SUN));
        s += spot(31, low, who, show ? (ok ? 'calm' : 'oh') : 'shy', words(low, r)) + spot(67, high, who + 2, show ? (ok ? 'calm' : 'oh') : 'shy', words(high, r));
        if (show) {
          var a = y(low), b = y(top), c = '#ffb27a', px = function (p, w2) { return D.path(p, 'none', 'stroke="#8a4a2c" stroke-width="' + (w2 + 0.9) + '"') + D.path(p, 'none', 'stroke="' + c + '" stroke-width="' + w2 + '"'); }, pp = 'M35 ' + f2(a) + 'H' + (PX - 2) + 'Q' + PX + ' ' + f2(a) + ' ' + PX + ' ' + f2(a - Math.min(2, L * U / 2)) + 'V' + f2(b + Math.min(2, L * U / 2)) + 'Q' + PX + ' ' + f2(b) + ' ' + (PX + 2) + ' ' + f2(b) + 'H' + (ok ? 62.500 : 55), say = SECRET[who];
          s += px(pp, 2.400) + D.poly([[ok ? 62 : 55, b - 1.200], [ok ? 64.500 : 59, b - 3], [ok ? 64.500 : 59, b + 3], [ok ? 62 : 55, b + 1.200]], c, 'stroke="#8a4a2c" stroke-width=".6"');
          if (ok) s += bubble(30, y(low) - 13, say, [32, y(low) - 6], 3.500) + bubble(74, y(high) - 12, 'Me too.', [69, y(high) - 5], 3.700);
          else if (top > high && top >= 0) s += bubble(62, Math.max(29.500, b - 8), say.toUpperCase(), [58, b - 1], 3.800, SUN) + (r.a < 0 && r.b < 0 ? bubble(13, G - 6, 'Aww!', [10, G - 1]) : bubble(84, G - 6, 'Aww!', [81, G - 1]));
          else s += D.path('M60 ' + f2(b + 1) + 'q1.500 -2 3 0t3 0', 'none', 'stroke="#ff9fb0" stroke-width="1.700"') + D.circ(66.300, b + 0.700, 0.300, '#1c1430') + bubble(80, b + (top > high ? -7 : 7), top > 0 ? 'Only a moth heard.' : 'Me too, says a worm.', [67, b + 1], 3.500);
        }
        // the pipe in the yard, one step for every meter
        s += D.rect(0, 95.500, 100, 22, '#1d2356') + D.line(0, 95.500, 100, 95.500, '#8e96c8', 0.6); if (!show) { for (i = 0; i < L; i++) { k = Math.min(1, L - i); s += D.rect(HX + i * U, HY - 2.600 + (i % 2) * 0.400, k * U, 5.200 - (i % 2) * 0.800, i % 2 ? '#ff9a63' : '#ffb27a', 0.5, 'stroke="#8a4a2c" stroke-width=".4"'); } s += D.poly([[HX, HY - 2.600], [HX - 3, HY - 4.400], [HX - 3, HY + 4.400], [HX, HY + 2.600]], '#ffb27a', 'stroke="#8a4a2c" stroke-width=".5"') + D.rect(HX + L * U - 1, HY - 4, 4.200, 8, CORAL, 2, 'stroke="#ffffff" stroke-width=".7"') + (d.moved ? '' : D.path('M' + (HX + L * U + 6) + ' ' + (HY - 3) + 'l3 3 -3 3', 'none', 'stroke="#ffffff" stroke-width="1.300" class="k-glow"')); }
        s += show ? K.txt(50, HY + 2, 'Pipe: ' + words(L, r), 5.500, WHITE) : D.rect(r.k > 1 ? 76.500 : 78, HY - (r.k > 1 ? 7.600 : 5), r.k > 1 ? 19.500 : 19, 10, '#fffaf0', 2, 'stroke="' + CORAL + '" stroke-width=".7"') + K.txt(r.k > 1 ? 86.200 : 87.500, HY + (r.k > 1 ? -0.300 : 2.300), words(L, r), 6.400, '#1c1430'); V.set(s);
      },
      point: function () { if (out) return null; if (!X.help && !X.demo) return X.teach >= 1 && !d.moved ? [HX + d.l * U * r.s + 3, HY + 4] : null; return d.l === r.ans ? null : [HX + r.ans * U * r.s + 2, HY + 4]; },
      miss: function () { out = true; var top = low + d.l * r.s, loud = top > high && top >= 0; X.say(loud ? (r.a < 0 ? 'The pipe sticks out. Now everybody knows.' : 'Way too high up. Now everybody knows.') : 'The secret got lost on the way.'); sound(loud ? 'toot' : 'thud'); fx.shake(st, loud ? 1.200 : 0.500); if (loud) fx.boom(st, 'ring', 58, Math.max(30, y(top)), { colors: [SUN], size: 2 }); X.later(6500, tidy); },
      win: function () { X.say(['Psst. It worked.', 'Nobody else heard a thing.', 'Best talk they had all year.'][X.index % 3]); fx.boom(st, 'spark', 49, y((low + high) / 2), { n: 24, colors: [SUN, CORAL, '#ffffff'] }); if (X.solo) fx.finale(X, [CORAL, MINT, SUN, '#ffffff']); }
    };
  }
})();
