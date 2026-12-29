/* Sidekick game shell: stage. Story Stage, a puppet theater for word problems. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells".
   The child does not answer with a number: the child acts the story out with floppy puppets on strings, and the stage at the end IS the answer.
     acts: [5, 3, -2]      "5 frogs on stage. 3 come in. Then 2 go away." The stage opens with 5.                      trap: 8 (stops after the first part)
                           Come in: pull at the curtain. Puppets come out holding hands, one more for every bit of pulling.
                           Go away: carry a puppet down to the seats. It sits down with popcorn and watches the show.
                           At the end a hat falls for everybody who is in the last scene. Too many puppets: some get no hat. Too few: a hat lands on the floor.
     more: [6, 4]          "6 frogs, 4 rabbits. How many more frogs?" It is a dance. Lead every rabbit to a frog.        trap: 10 (adds the two)
                           Whoever has nobody left to dance with gets a broom. The brooms are the answer.
   A miss plays out: the hats fall, and then the story is performed properly, puppet by puppet. In a dance everybody pairs up and the brooms that nobody needs fall down.
   Newcomers wear yellow, so 5 and 3 can be seen in the 8. Puppets stand in rows of five.
   Teaching fades. teach 2 (round 1): the sign counts and the hand shows every part of the story. teach 1: the sign counts. After that the sign says "?" until a miss.
   Round keys: acts (at most 20 puppets on stage at any time) or more (a bigger than b, at most 8), trap (acts: how many are on stage in the known slip; more: how many brooms),
               lines (your own story lines, up to three), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), puppets ([['🐸', 'frogs'], ...], six), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, str = K.str, sound = K.sound, INK = '#3a1a2c', MAX = 20;
  var f = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  var whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, one = function (p) { return String(p).replace(/(\w)ies$/, '$1y').replace(/s$/, ''); };
  var COAT = [['#4f86e8', '#2f5cb5'], ['#ffc23d', '#d8901a'], ['#f27aa0', '#c94a75']];

  /* ---- a puppet, feet at (x, y), 14 tall at s 1. o.arms: 0 hangs, 1 hurray, 2 waves, 3 holds hands. o.kick: legs dance (or dangle). o.hat, o.more (attributes) */
  var puppet = function (x, y, s, e, c, o) {
    o = o || {}; var q = COAT[c || 0], arm = [['-4.100 -4.300', '4.100 -4.300'], ['-4.500 -10.400', '4.500 -10.400'], ['-4.100 -4.300', '4.700 -10.200'], ['-5 -6.900', '5 -6.900']][o.arms || 0], move = !fx.calm && o.kick, t = o.kick === 2 ? '.34s' : '.52s';
    var leg = function (k) { return '<g>' + (move ? '<animateTransform attributeName="transform" type="rotate" values="' + (o.kick === 2 ? (k < 0 ? '28 -1.200 -3.400;-20 -1.200 -3.400;28 -1.200 -3.400' : '-20 1.200 -3.400;28 1.200 -3.400;-20 1.200 -3.400') : (k < 0 ? '0 -1.200 -3.400;42 -1.200 -3.400;0 -1.200 -3.400;0 -1.200 -3.400' : '0 1.200 -3.400;0 1.200 -3.400;-42 1.200 -3.400;0 1.200 -3.400')) + '" dur="' + t + '" repeatCount="indefinite"/>' : '') + '<path d="M' + k * 1.2 + ' -3.400L' + k * 1.4 + ' -.7" stroke="#e9c08d" stroke-width="1.100" stroke-linecap="round"/><ellipse cx="' + k * 1.75 + '" cy="-.4" rx="1.250" ry=".75" fill="#7a3b1e"/></g>'; };
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(s) + ')"' + (o.more ? ' ' + o.more : '') + '>' + (o.air ? '' : '<ellipse cx="0" cy=".1" rx="3.800" ry=".7" fill="rgba(40,10,30,.28)"/>') + leg(-1) + leg(1)
      + '<path d="M-1.700 -6.900L' + arm[0] + 'M1.700 -6.900L' + arm[1] + '" stroke="' + q[1] + '" stroke-width="1.250" stroke-linecap="round" fill="none"/>' + arm.map(function (a) { a = a.split(' '); return '<circle cx="' + a[0] + '" cy="' + a[1] + '" r=".8" fill="#e9c08d"/>'; }).join('')
      + '<path d="M-2.900 -2.700q-.1 -4.600 1.300 -5.300h3.200q1.400 .7 1.300 5.300 -2.900 .9 -5.800 0z" fill="' + q[0] + '" stroke="' + q[1] + '" stroke-width=".35"/><path d="M-1.500 -7.900h3l-1.500 1.300z" fill="#fff6e0"/><circle cx="0" cy="-5.400" r=".35" fill="#fff6e0"/><circle cx="0" cy="-4" r=".35" fill="#fff6e0"/>' + (e === '?' ? D.circ(0, -10.7, 3.1, '#e9c08d', 'stroke="#b98a55" stroke-width=".4"') + K.txt(0, -9.300, '?', 4.200, '#9a6a3a') : D.pic(e, 0, -10.7, 7.4)) + (o.hat ? D.pic('🎩', 0.2, -15.4, 5.6) : '') + '</g>';
  };
  // the strings and the wooden cross that a carried puppet hangs from
  var strings = function (c) { return '<path d="M-4.500 -10L-3 -19M4.500 -10L3 -19M0 -13.500V-19" stroke="#fff3dc" stroke-width=".22" opacity=".9"/><path d="M-4 -19h8M0 -20.600v3.200" stroke="#8a5a36" stroke-width="1" stroke-linecap="round"/>'; };
  var solo = function (e, c, s, o) { return '<svg viewBox="-9 -17 18 18" style="width:100%;height:100%;overflow:visible">' + puppet(0, 0, 1, e, c, Object.assign({ air: true, arms: 1, kick: 1 }, o)) + '</svg>'; };

  K.look('stage', { world: 'stage|none|0||pluck|0', host: '🦉', fx: 'bell', art: function (p) {
    // a little theater: gold frame, plum walls, a painted cardboard night behind the stage
    var T = p.T, y = p.top, w = P.grad(['#5c2146', '#7d2f55', '#4a1a3b']), g = P.grad(['#ffe09a', '#e0a63c', '#b9781f']), n = P.grad(['#27306e', '#3f5fa3', '#7fb6c9']), h = P.grad(['#5aa58c', '#357a71']), s = w.def + g.def + n.def + h.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + w.url + '"/>'; for (i = 0; i < 60; i++) s += D.path('M' + f((i % 10) * 10.6 + (Math.floor(i / 10) % 2) * 5.3) + ' ' + f(3 + Math.floor(i / 10) * 8.6) + 'q1.600 1.800 0 3.600q-1.600 -1.800 0 -3.600z', '#ffd98a', 'opacity=".13"');
    [[12, -1], [88, 1]].forEach(function (b) { s += D.path('M' + (b[0] - 13) + ' ' + (y - 8) + 'h26v7q-13 5 -26 0z', g.url) + D.path('M' + (b[0] - 12) + ' ' + (y - 6.4) + 'h24v4.400q-12 4.400 -24 0z', '#a8324f') + D.circ(b[0], y - 3, 1.5, '#ffe09a'); });
    s += P.glow(50, 12, 26, '#ffe7a8', 0.8) + D.line(50, 0, 50, 6, '#e0a63c', 0.8) + D.path('M38 9q12 8 24 0', 'none', 'stroke="#ffd98a" stroke-width="1.200"') + [38, 44, 50, 56, 62].map(function (x, k) { return D.rect(x - 0.7, 5.600 + Math.sin(k / 4 * Math.PI) * 4, 1.4, 3, '#fff6e0', 0.4) + D.oval(x, 4.400 + Math.sin(k / 4 * Math.PI) * 4, 0.8, 1.4, '#ffd23f') + D.circ(x, 4.600 + Math.sin(k / 4 * Math.PI) * 4, 2.6, '#fff0b0', 'opacity=".35"'); }).join('');
    // the frame, and the painted set inside it
    s += D.rect(0.5, y + 24.500, 99, 76, g.url, 3) + D.rect(3, y + 27, 94, 70, n.url, 1.5); for (i = 0; i < 26; i++) s += D.circ(6 + p.rnd() * 88, y + 30 + p.rnd() * 26, 0.2 + p.rnd() * 0.35, '#ffffff', 'opacity="' + f(0.4 + p.rnd() * 0.6) + '"');
    [[74, 41, 5], [30, 38, 0], [60, 34, 0]].forEach(function (m) { s += D.line(m[0], y + 27, m[0], y + m[1] - (m[2] || 2), '#e9eefb', 0.25, 'opacity=".7"') + (m[2] ? D.circ(m[0], y + m[1], m[2], '#ffeeb0', 'stroke="#e0b95a" stroke-width=".5"') + D.circ(m[0] + 2, y + m[1] - 1, m[2] * 0.8, '#3a4f92') : D.poly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { var r = k % 2 ? 1 : 2.4, a = k * 0.6283 - 1.571; return [m[0] + r * Math.cos(a), y + m[1] + r * Math.sin(a)]; }), '#ffe28a', 'stroke="#e0b95a" stroke-width=".3"')); });
    s += D.path('M3 ' + (y + 66) + 'Q18 ' + (y + 52) + ' 36 ' + (y + 61) + 'T70 ' + (y + 57) + 'T97 ' + (y + 60) + 'V' + (y + 92) + 'H3z', h.url, 'stroke="#c9ead8" stroke-width=".5"'); [[14, 60, 0.9], [87, 60, 1], [24, 62, 0.6], [79, 60, 0.65]].forEach(function (t) { s += P.pine(t[0], y + t[1], t[2], '#2c6a63'); });
    return s + D.rect(0, y + 97.5, 100, T, '#3a1430') + D.rect(0, y + 97.5, 100, 1.2, '#e0a63c');
  } });

  S.shell.add('stage', function (spec) {
    var PUPPETS = K.themed(spec.puppets, [['🐸', 'frogs'], ['🐰', 'rabbits'], ['🐥', 'chicks'], ['🐱', 'cats'], ['🐶', 'dogs'], ['🐵', 'monkeys']], function (v) { return Array.isArray(v) && v.length === 2 && v[0] && v[1]; }), LIVE = null;
    var pp = function (G) { return PUPPETS[G.memo.kind % PUPPETS.length]; }, qq = function (G) { return PUPPETS[(G.memo.kind + 1) % PUPPETS.length]; };
    var part = function (d) { var m = Math.abs(d); return m + (d > 0 ? (m === 1 ? ' comes in' : ' come in') : m === 1 ? ' goes away' : ' go away'); };
    var count = function (r, k) { var run = r.start, i, l = []; for (i = 0; i < k; i++) run += r.ch[i]; for (i = 1; i <= Math.abs(r.ch[k]); i++) l.push(run + (r.ch[k] > 0 ? i : -i)); return { from: run, list: l.join(', ') }; };
    var cfg = {
      picks: PUPPETS.map(function (p) { return p[0]; }), pickLabel: 'This puppet', lines: ['Who is the star today? Pick a puppet.', 'Make it dance! Tap it 3 times.'], intro: 'Pick a puppet. Make it dance!', hostLabel: 'The owl who tells the story', host: '🦉', emoji: '🎭', done: 'Bravo! What a show!', last: 'Last show. You can do it!', askSize: 4.4, cheerAt: [50, 33], finale: 5200,
      star: function () { return '🌹'; },
      read: function (o, name) {
        var trap = +o.trap, r;
        if (Array.isArray(o.acts)) {
          var a = o.acts[0], ch = o.acts.slice(1), run = a, ok = whole(a) && a >= 0 && a <= MAX && ch.length >= 1 && ch.length <= 2, top = Math.max(a, trap || 0);
          ch.forEach(function (d) { if (!whole(d) || d === 0) ok = false; run += d; if (run < 0 || run > MAX) ok = false; top = Math.max(top, run); });
          if (!ok) fail('stage', name + ' needs `acts`: [start, change, change?] with 0 to ' + MAX + ' puppets on stage all the way through'); if (run === a) fail('stage', name + ' must end with a different number of puppets than it starts with');
          if (!whole(trap) || trap < 0 || trap > MAX || trap === run || trap === a) fail('stage', name + ' needs a `trap` from 0 to ' + MAX + ' that is not the answer or the start');
          r = { acts: true, start: a, ch: ch, ans: run, top: top };
        } else if (Array.isArray(o.more) && o.more.length === 2) {
          var x = o.more[0], y = o.more[1]; if (!whole(x) || !whole(y) || x > 8 || y < 1 || x <= y) fail('stage', name + ' needs `more`: [a, b] with a bigger than b, and at most 8');
          if (!whole(trap) || trap < 1 || trap > x + y || trap === x - y) fail('stage', name + ' needs a `trap` from 1 to ' + (x + y) + ' that is not the answer'); r = { acts: false, a: x, b: y, ans: x - y };
        } else fail('stage', name + ' needs `acts`: [start, change] or `more`: [a, b]');
        r.trap = trap; r.lines = Array.isArray(o.lines) && o.lines.length ? o.lines.slice(0, 3).map(str) : null; return r;
      },
      like: function (r) { return r.acts ? r.ch.map(function (d) { return d > 0 ? 'in' : 'out'; }).join('-') : 'dance'; },
      data: function (G) { var r = G.r, l = [], i; if (!r.acts) return { n: 0, broom: [], pair: {} }; for (i = 0; i < r.start; i++) l.push(0); return { n: r.start, cast: l, gone: [] }; },
      say: function (G) { return G.r.acts ? 'Act the story out!' : 'Everybody dances! Find the partners.'; },
      ask: function (G) {
        var r = G.r, p = pp(G), q = qq(G); if (r.lines) return r.lines.join(r.lines.length > 2 ? '\n' : ' ');
        if (!r.acts) return r.a + ' ' + p[0] + ', ' + r.b + ' ' + q[0] + '. How many more ' + p[0] + '?\nEach of those gets a broom!';
        var icon = function (d) { return (d > 0 ? ' ➡️' : ' ⬇️'); }; return r.start + ' ' + p[0] + ' on stage. ' + (r.ch.length < 2 ? '\n' : '') + part(r.ch[0]) + '.' + icon(r.ch[0]) + (r.ch[1] ? '\nThen ' + part(r.ch[1]) + '.' + icon(r.ch[1]) : '');
      },
      action: function (G) { return G.r.acts ? 'The end!' : 'Music!'; },
      win: function (G) { var r = G.r, p = pp(G); return r.acts ? 'Yes! ' + r.start + r.ch.map(function (d) { return (d > 0 ? ' + ' : ' − ') + Math.abs(d); }).join('') + ' = ' + r.ans + '. Everybody has a hat!' : 'Yes! ' + r.ans + ' more ' + (r.ans === 1 ? one(p[1]) : p[1]) + '. ' + r.a + ' − ' + r.b + ' = ' + r.ans + '.'; },
      why: function (G) { return G.r.acts ? 'Do what the story says, one part at a time.' : 'A broom is only for the ones who have no partner.'; },
      how: function (G) {
        var r = G.r, p = pp(G)[1], out = [], done = 0; if (!r.acts) return ['Lead each one to a partner.', { at: r.b, say: 'Nobody left? Then it dances with a broom!' }];
        r.ch.forEach(function (d, k) { var t = d > 0 ? 'Pull ' + d + ' out of the curtain.' : 'Carry ' + -d + ' down to the seats.', m = pulls(d, G); out.push(k ? { at: done, say: 'Then ' + t.charAt(0).toLowerCase() + t.slice(1) } : t); done += m; }); return r.ch.length > 1 ? out : out.concat([{ at: done, say: 'The ' + p + ' on stage are the answer.' }]);
      },
      lesson: function (G) {
        var r = G.r, p = pp(G)[1], q = qq(G)[1], out = [], done = 0; if (!r.acts) return ['Make pairs. ' + r.b + (r.b === 1 ? ' pair.' : ' pairs.'), { at: r.b, say: 'Nobody is left for this one. It gets a broom.' }, { at: r.b + r.ans, say: r.ans + (r.ans === 1 ? ' broom. So ' : ' brooms. So ') + r.ans + ' more ' + (r.ans === 1 ? one(p) : p) + ' than ' + q + '.' }];
        r.ch.forEach(function (d, k) { var c = count(r, k); out.push({ at: done, say: (k ? 'Then ' : c.from + ' are here. ') + part(d) + '. Count ' + (d > 0 ? 'on' : 'back') + ': ' + c.list + '.' }); done += pulls(d, G); });
        return out.concat([{ at: done, say: r.start + r.ch.map(function (d) { return (d > 0 ? ' + ' : ' − ') + Math.abs(d); }).join('') + ' = ' + r.ans + (r.ch.length > 1 ? '. Both parts are done!' : r.ch[0] > 0 ? '. That is everybody!' : ' are left on stage.') }]);
      },
      steps: function (G, slip) {
        var r = G.r, out = [], i, L = G.live || {};
        var into = function (n) { while (n > 0) { var c = Math.min(n, 7); out.push({ drag: 'in', toXY: [PULL(c), 66] }); n -= c; } }, off = function (n) { while (n-- > 0) out.push({ drag: 'out', toXY: [50, 103] }); };
        if (r.acts) { if (slip) { i = r.trap - r.start; into(i); off(-i); } else r.ch.forEach(function (d) { into(d); off(-d); }); return out; }
        var pair = L.pair || {}, free = []; for (i = 0; i < r.a; i++) if (!Object.keys(pair).some(function (k) { return pair[k] === i; })) free.push(i); if (slip) { for (i = 0; i < r.trap; i++) out.push({ drag: 'broom', toXY: i < r.a ? [AX(r, i), 58] : [BX(r, i - r.a), 82] }); return out; }
        if (G.demo) for (i = 0; i < r.b; i++) out.push({ drag: 'b' + (i + 1), toXY: [AX(r, i), 62] }); free.slice(-r.ans).forEach(function (k) { out.push({ drag: 'broom', toXY: [AX(r, k), 58] }); }); return out;
      },
      check: function (r, d) { return r.acts ? d.n === r.ans : d.broom.length === r.ans && d.broom.every(function (k) { return k.charAt(0) === 'a'; }); }, trap: function (r, d) { return r.acts ? d.n === r.trap : d.broom.length === r.trap; },
      ready: function (r, d) { return r.acts ? !!d.moved : d.broom.length > 0; },
      scene: function (X) { if (!X.demo) LIVE = X.memo; else if (LIVE) X.memo.kind = LIVE.kind; X.G.live = X.d; X.p = function () { return pp(X.G); }; X.q = function () { return qq(X.G); }; return X.r.acts ? story(X) : dance(X); }
    };
    // a lesson plays a sister round this game never asks, a short one when it opens the game. The variant of the last round is chosen here for that
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [], last = rounds.length - 1, used = rounds.slice(), alt = last >= 0 && rounds[last] && rounds[last].alt; if (Array.isArray(alt) && alt.length) { alt.forEach(function (x, j) { cfg.read(x, 'the last round, variant ' + (j + 1)); }); used[last] = S.pick(alt); }
    var def = K.build('stage', Object.assign({}, spec, { rounds: used }), cfg), asked = rounds.concat(alt || []).map(function (q) { return String(q && (q.acts || q.more)); });
    def.demo = function (i, easy) {
      var o = used[i], r = cfg.read(o, 'a lesson'), sort = cfg.like(r), big = !easy && r.acts && r.top > 10, POOL = { 'in': big ? [[7, 4], [9, 5]] : [[2, 3], [4, 2]], out: big ? [[11, -4], [14, -5]] : [[5, -2], [6, -3]], 'in-out': easy ? [[3, 2, -1], [4, 2, -1]] : [[4, 5, -2], [7, 3, -2]], 'out-in': easy ? [[4, -1, 2], [5, -1, 2]] : [[8, -2, 5], [7, -3, 4]], 'out-out': [[9, -2, -3], [10, -3, -2]], 'in-in': [[3, 2, 4], [4, 3, 2]], dance: easy ? [[4, 3], [3, 2]] : [[5, 3], [6, 3]] };
      var v = r.lines ? null : (POOL[sort] || []).filter(function (l) { return asked.indexOf(String(l)) < 0; })[0], n = v ? (r.acts ? { acts: v, trap: v[0] + v[1] === v.reduce(function (a, b) { return a + b; }) ? Math.max(0, v[0] - v[1]) === v[0] + v[1] ? 0 : Math.max(0, v[0] - v[1]) : v[0] + v[1] } : { more: v, trap: v[0] + v[1] }) : o; if (v) n.hint = 'One part at a time.';
      var D0 = K.build('stage', Object.assign({}, spec, { rounds: used.map(function () { return n; }) }), cfg).demo(Math.min(i, last - 1), easy); D0.same = !v; return D0;
    };
    return def;
  });

  /* ---- where things are. Pulling k puppets out of the curtain takes the finger to PULL(k). How many pulls or carries one part of a story takes, for the lesson */
  var STEP = 8.8, PULL = function (k) { return 19.5 + (k - 1) * STEP + 2.5; }, pulls = function (d) { return d > 0 ? Math.ceil(d / 7) : -d; };
  var AX = function (r, i) { return 50 + (i - (r.a - 1) / 2) * Math.min(12.5, 88 / r.a); }, BX = function (r, i) { return 50 + (i - (r.b - 1) / 2) * Math.min(12.5, 88 / r.a); };
  // the main button in the picture. In a lesson it shows as soon as there is something to check, so the hand has something to press
  var press = function (X, at, t, on) { X.go(at, t); var b = X.demo && X.stage.game && X.stage.game.checkButton; if (b) b.style.display = on ? 'block' : ''; };
  var mover = function (X) { var me = { job: 0 }; me.run = function (ms, step, done) { var mine = me.job; if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected || mine !== me.job) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); }; me.wait = function (ms, fn) { var mine = me.job; X.sk.after(ms, function () { if (mine === me.job && X.stage.el.isConnected) fn(); }); }; return me; };
  // a thing to take hold of: a sprite for the robot, the keyboard and the lesson's hand. on: grab(), move(x, y), drop(x, y), tap(), key()
  var holder = function (X, id, w, h, on, label) {
    var st = X.stage, sp = X.g(st.sprite({ id: id, html: '<div style="width:100%;height:100%;border-radius:30%;cursor:grab"></div>', w: w, h: h, x: 50, y: 50, z: 14, drag: 'free', label: label })), held = false, live = function () { return X.started() && !X.won() && !st.locked; };
    var end = function () { if (st.picked === sp) st._pick(null); if (!held) return; held = false; on.drop(sp.x, sp.y); X.draw(); st.changed(); };
    sp.el.addEventListener('pointermove', function () { if (!live() || !sp.el.classList.contains('sk-held')) return; if (!held) { held = true; on.grab(); } on.move(sp.x, sp.y); });
    sp.el.addEventListener('pointerup', function () { if (!held && live()) { if (st.picked === sp) st._pick(null); if (on.tap) on.tap(); return; } end(); }); sp.el.addEventListener('pointercancel', end);
    sp.el.addEventListener('keydown', function (e) { if ((e.key !== 'Enter' && e.key !== ' ') || !live() || !on.key) return; st._pick(null); on.key(); X.draw(); st.changed(); });
    return { sprite: sp, held: function () { return held; }, to: function (x, y) { sp.setHome(x, y); if (!sp.el.classList.contains('sk-held')) sp.moveTo(x, y, { jump: true }); } };
  };
  // and a stretch of stage where anything near the finger can be picked up. find(x, y) says what is there, or null
  var reach = function (X, box, on) {
    var at = [0, 0], k = 0, has = false, el = K.touch(X.stage, { x: box[0], y: box[1], w: box[2], h: box[3], z: 9, on: function () { return X.started() && !X.won(); }, start: function (p) { at = p; has = !!on.grab(p[0], p[1]); if (!has) K.nope(X.stage, p[0], p[1]); }, value: function () { return -1; }, want: function (x, y) { at = [x, y]; k += 1; return k; }, set: function () { if (has) on.move(at[0], at[1]); } });
    var end = function () { if (!has) return; has = false; on.drop(at[0], at[1]); X.draw(); X.stage.changed(); }; if (el) { el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); } return { held: function () { return has; } };
  };
  // the warm-up: one big puppet on strings that dances when it is tapped
  var warmUp = function (X, M) {
    var W = K.view(X, 0, 26, 100, 98, 6, true); if (!(X.gate && X.step() < 2)) return { off: function () {}, on: function () {} };
    var put = function (e, a, kick) { W.set('<g transform="rotate(' + f(a) + ' 50 24)"><path d="M41 72L45 24M59 72L55 24M50 54V24" stroke="#fff3dc" stroke-width=".45" opacity=".9"/>' + puppet(50, 98, 2.9, e, 0, { arms: kick ? 1 : 0, kick: kick ? 1 : 0, air: true }) + '</g>'); };
    put('?', 0); X.play({ html: '<div style="width:100%;height:100%;cursor:pointer"></div>', w: 34, h: 46, x: 50, y: 76, z: 14, label: 'The puppet. Tap it!', hand: [56, 88], onTap: function (k) { M.job += 1; fx.boom(X.stage, 'star', 50, 66, { n: 8 }); put(X.pick(), 0, true); M.run(900, function (q) { var g = W.sprite.el.querySelector('g'); if (g) g.setAttribute('transform', 'rotate(' + f(Math.sin(q * 9.4) * 13 * (1 - q)) + ' 50 24)'); }, function () { if (!X.started()) put(X.pick(), 0); }); } });
    return { off: function () { W.set(''); }, on: function () { put(X.pick(), 0); fx.boom(X.stage, 'spark', 50, 66, { n: 18 }); } };
  };
  var sign = function (t) { return D.line(45, 27, 45, 33, '#ffe09a', 0.4) + D.line(55, 27, 55, 33, '#ffe09a', 0.4) + D.rect(41, 32.7, 18, 9, '#8a4a1f', 2) + D.rect(41, 32, 18, 8.8, '#fff3cf', 2, 'stroke="#d89a3a" stroke-width=".7"') + K.txt(50, 38.7, t, 6.4, INK); };
  var curtains = function (open) { var g = P.grad(['#d13a4f', '#a81f3a', '#d13a4f', '#8f1730', '#c9334b'], 'flat'), s = g.def; s += D.path('M3 27H' + (open ? 12.6 : 7.6) + 'q-1.500 34 ' + (open ? 1.5 : 0.6) + ' 66H3z', g.url, 'stroke="#6e1026" stroke-width=".5"') + D.path('M97 27H' + (open ? 90.5 : 92.4) + 'q1.200 34 -.6 66H97z', g.url, 'stroke="#6e1026" stroke-width=".5"') + D.path('M3 70q' + (open ? '6 3 11' : '3 2 5') + ' -.5', 'none', 'stroke="#ffd98a" stroke-width="1"'); for (var i = 0; i < 9; i++) s += D.path('M' + f(3 + i * 10.44) + ' 26.500q5.220 8.500 10.440 0z', i % 2 ? '#b3233f' : '#cf3a50', 'stroke="#ffd98a" stroke-width=".5"'); return s; };

  /* ------------------------------------------------------------ a story: come in, go away */
  var story = function (X) {
    var r = X.r, d = X.d, st = X.stage, M = mover(X), R = Math.max(1, Math.ceil(Math.max(r.top, 1) / 5)), pitch = R < 3 ? 19 : R < 4 ? 15 : 12.7, s = R < 3 ? 1.22 : R < 4 ? 1.02 : 0.86, swing = 0, hats = 0, dancing = false, show = null, H = null, born = {}, poses = {}, sat = 0;
    var SX = function (i) { return 23.5 + (i % 5) * 14; }, SY = function (i) { return 89 - Math.floor(i / 5) * pitch; }, seat = function (j) { var n = Math.max(10, d.gone.length); return 7.4 + j * 85.2 / (n - 1); };
    var BACK = K.view(X, 0, 26, 100, 98, 3), CAST = K.view(X, 0, 26, 100, 98, 4), AIR = K.view(X, 0, 26, 100, 98, 5), FRONT = K.view(X, 0, 26, 100, 98, 6), WARM = warmUp(X, M), root, node = [], line = null;
    var help = function () { return X.teach >= 1 || X.help || X.won(); };
    // puppets that are on their way: drawn once, then only moved
    var dress = function () { var i, t = ''; for (i = 0; i < 9; i++) t += '<g data-i="' + i + '" display="none">' + strings() + puppet(0, 0, 1, X.p()[0], 1, { arms: 3, kick: 1, air: true }) + '</g>'; AIR.set('<path data-l="1" fill="none" stroke="#e9c08d" stroke-width="1.200" stroke-linecap="round"/>' + t); root = AIR.sprite.el.querySelector('svg'); node = [].slice.call(root.querySelectorAll('[data-i]')); line = root.querySelector('[data-l]'); }; dress();
    var place = function () { if (!into) return; into.to(9.5, 76); var i = d.n - 1; if (d.n > 0) out.to(SX(i), SY(i) - 7 * s); if (X.started() && d.n > 0) out.sprite.show(); else out.sprite.hide(); };
    var tidy = function () { M.job += 1; X.wave += 1; if (hats || show) { hats = 0; show = null; reset(); } X.say(X.askFor()); };
    var reset = function () { d.cast = []; for (var i = 0; i < r.start; i++) d.cast.push(0); d.n = r.start; d.gone = []; d.moved = false; born = {}; };
    var hide = function () { node.forEach(function (g) { g.setAttribute('display', 'none'); }); line.setAttribute('d', ''); };
    var enter = function (k, from, quiet) { for (var j = 0; j < k && d.n < MAX; j++) { var i = d.n; d.cast.push(1); d.n += 1; born[i] = Date.now() + (from ? 330 : 120) + j * 90; poses[i] = 1; if (from) fx.fly(st, '', from(j), [SX(i), SY(i) - 8 * s], { html: solo(X.p()[0], 1), size: 18 * s, ms: 330 + j * 90, high: 7 }); if (help() && !quiet) (function (i, j) { M.wait(340 + j * 160, function () { fx.note(st, SX(i), SY(i) - 17 * s, i + 1, '#ffe28a'); sound('pop'); }); })(i, j); } d.moved = true; };
    var leave = function (i, from) { var c = d.cast.splice(i, 1)[0]; d.n -= 1; d.gone.push(c); d.moved = true; sat = Date.now() + 400; var j = d.gone.length - 1; fx.fly(st, '', from, [seat(j), 103], { html: solo(X.p()[0], c), size: 14, ms: 400, high: 16, spin: 360 }); sound('pop'); if (help()) M.wait(420, function () { fx.note(st, seat(j), 94, d.gone.length, '#ffffff'); }); };

    // come in: the longer the pull, the more puppets come out of the curtain, hand in hand
    var out2 = 0, many = function (x) { return lim(Math.floor((x - 19.5) / STEP) + 1, 0, Math.min(8, MAX - d.n)); }, conga = function (x, y) {
      var k = many(x), i, t = '', N = Math.min(8, MAX - d.n); y = lim(y, 50, 86); for (i = 0; i < node.length; i++) { var px = x - i * STEP, py = y + 7 + Math.sin(i * 1.1 + x * 0.16) * 1.3 * (i ? 1 : 0.3); if (i < N && px > 2) { node[i].removeAttribute('display'); node[i].setAttribute('transform', 'translate(' + f(px) + ' ' + f(py) + ') rotate(' + f(H.a * (1 - i * 0.08)) + ' 0 -19) scale(' + f(s) + ')'); t += (t ? 'L' : 'M') + f(px) + ' ' + f(py - 6.900 * s); } else node[i].setAttribute('display', 'none'); } line.setAttribute('d', t.indexOf('L') > 0 ? t : '');
      if (k !== out2) { sound(k > out2 ? 'pop' : 'tick'); if (k > out2 && help()) fx.note(st, Math.min(90, x), y - 14, k, '#ffe28a'); out2 = k; }
    };
    var into = holder(X, 'in', 17, 30, {
      grab: function () { tidy(); H = { a: 0, x: 9.5 }; out2 = 0; X.draw(); }, move: function (x, y) { H.a = H.a * 0.7 + lim((H.x - x) * 5, -34, 34) * 0.3; H.x = x; conga(x, y); H.y = lim(y, 50, 86); },
      drop: function (x) { var k = many(x), y = H.y || 66; H = null; hide(); if (d.n >= MAX) { sound('no'); X.say('The stage is full!'); return; } if (k) enter(k, function (j) { return [x - j * STEP, y]; }); else if (x > 12) { sound('tick'); } },
      tap: function () { X.wave += 1; sound('toot'); X.say(['Psst! Pull us out!', 'We are ready! Pull!', 'Is it our turn?'][swing % 3]); fx.boom(st, 'dust', 13, 70, { n: 6 }); X.later(1900, function () { X.say(X.askFor()); }); },
      key: function () { tidy(); enter(1); }
    }, 'The curtain on the left. Pull puppets out of it onto the stage.');
    // go away: carry one down to the seats (or behind the curtain again)
    var pick = -1, v = { y: 0, t: 0, s: 0 }, take = function (i) { tidy(); pick = Math.min(i, d.n - 1); if (pick < 0) return false; H = { a: 0, x: SX(pick) }; v = { y: SY(pick), t: Date.now(), s: 0 }; node[0].innerHTML = strings() + puppet(0, 0, 1, X.p()[0], d.cast[pick], { arms: 1, kick: 1, air: true }); sound('pop'); X.draw(); carry(SX(pick), SY(pick) - 7 * s); return true; };
    var carry = function (x, y) { if (pick < 0) return; var now = Date.now(); if (now > v.t) { v.s = v.s * 0.5 + (y - v.y) / (now - v.t) * 0.5; v.y = y; v.t = now; } H.a = H.a * 0.7 + lim((H.x - x) * 5, -40, 40) * 0.3; H.x = x; H.y = y; node[0].removeAttribute('display'); node[0].setAttribute('transform', 'translate(' + f(x) + ' ' + f(lim(y + 7 * s, 44, 112)) + ') rotate(' + f(H.a) + ' 0 -19) scale(' + f(s) + ')'); };
    var release = function (x, y) {
      var i = pick, quick = v.s > 0.075 && y > SY(Math.max(0, i)) - 3; pick = -1; H = null; hide(); dress(); if (i < 0) return;
      if (y > 91 || quick || x > 92) leave(i, [x, Math.min(104, y)]); else if (x < 12) { d.cast.splice(i, 1); d.n -= 1; d.moved = true; sound('chop'); } else { poses[i] = ((poses[i] || 0) + 1) % 3; sound('tick'); }
    };
    var out = holder(X, 'out', 11, 13, { grab: function () { take(d.n - 1); }, move: carry, drop: release, tap: function () { pose(d.n - 1); }, key: function () { tidy(); if (d.n) leave(d.n - 1, [SX(d.n - 1), SY(d.n - 1)]); } }, 'The last puppet on stage. Carry it down to the seats.');
    var pose = function (i) { if (i < 0) return; X.wave += 1; poses[i] = ((poses[i] || 0) + 1) % 3; sound('pop'); X.draw(); };
    var stage = reach(X, [15, Math.min(60, 89 - R * pitch), 75, Math.max(33, R * pitch + 4)], { grab: function (x, y) { var best = -1, q = 1e9, n = hats || show ? r.start : d.n; for (var i = 0; i < n; i++) { var e = Math.hypot((SX(i) - x), (SY(i) - 7 * s - y) * 0.8); if (e < q) { q = e; best = i; } } return best >= 0 && q < 9.5 ? take(best) : false; }, move: carry, drop: release });
    if (X.teach >= 1 && !X.demo) X.sk.every(1500, function () { swing += 1; if (X.started() && !X.won() && !hats && !show && !H) X.draw(); });

    var after = function (k) { return r.start + r.ch.slice(0, k + 1).reduce(function (a, b) { return a + b; }, 0); }, act = 0;
    return {
      draw: function () {
        if (X.step() === 2) WARM.off(); var t = '', i, x, y, now = Date.now();
        for (i = R - 1; i > 0; i--) { y = 90.5 - i * pitch; t += D.rect(15, y, 75, pitch + 0.5, i % 2 ? '#a86f45' : '#b97e50', 1) + D.rect(15, y, 75, 2, '#dba873', 1) + D.rect(15, y + 2, 75, 0.7, '#7a4a2a', 0, 'opacity=".5"'); } t += D.rect(3, 90, 94, 3.6, '#c98d58') + D.rect(3, 93.400, 94, 3.6, '#7a4426'); for (i = 0; i < 12; i++) t += D.line(8 + i * 7.8, 90.4, 6 + i * 8.1, 93.2, '#a86f45', 0.35) + D.circ(7 + i * 7.8, 95.2, 1, '#fff0a8') + D.circ(7 + i * 7.8, 95.2, 1.9, '#fff0a8', 'opacity=".25"');
        t += sign(help() ? d.n : '?'); BACK.set(t); t = '';
        // the cast, the back rows first; yellow coats are the newcomers
        for (i = d.n - 1; i >= 0; i--) { if (i === pick) continue; var w = (born[i] || 0) - now; t += puppet(SX(i), SY(i), s, X.p()[0], d.cast[i], { arms: dancing ? 1 : hats && i >= r.ans ? 0 : poses[i] || 0, kick: dancing ? 2 : 0, more: '' }).replace('<g ', '<g ' + (w > -330 && !fx.calm ? 'class="k-pop" style="animation-delay:' + (w / 1000).toFixed(2) + 's" ' : hats && i >= r.ans ? 'class="k-shake" style="animation-iteration-count:5" ' : '')); }
        t += D.rect(0, 97.6, 100, 14.6, '#4a1a3b'); var ng = Math.max(10, d.gone.length), sw = Math.min(8.4, 84 / ng); for (i = 0; i < ng; i++) { x = seat(i); t += D.rect(x - sw / 2, 99, sw, 11, '#b3233f', 2, 'stroke="#7c1830" stroke-width=".4"') + D.rect(x - sw / 2 + 1, 100, sw - 2, 5, '#cf3a50', 1.4); if (i < d.gone.length) t += '<g' + (i === d.gone.length - 1 && sat - now > -330 && !fx.calm ? ' class="k-pop" style="animation-delay:' + ((sat - now) / 1000).toFixed(2) + 's"' : '') + '>' + D.rect(x - 2.3, 104, 4.6, 5, COAT[d.gone[i]][0], 1.4) + D.pic(X.p()[0], x, 102, 6.6) + D.pic('🍿', x + 1.8, 107.4, 4.4) + '</g>'; t += D.rect(x - sw / 2 - 0.2, 107.6, sw + 0.4, 3.6, '#8f1c35', 1.4); }
        CAST.set(t); t = '';
        // who waits behind the curtain only peeks out, head first, and hides when the hats fall: a child counts everybody she sees
        if ((!H || pick >= 0) && !hats) t += '<g class="k-bob"><g transform="rotate(27 7.5 78)">' + puppet(7.5, 78, 1.15, X.p()[0], 1, { arms: 0, air: true }) + '</g></g>'; t += curtains(true);
        if (X.teach >= 2 && !d.moved && r.ch[0] > 0 && !X.won()) t += D.path('M17 60h9m-3.500 -3l3.500 3 -3.500 3', 'none', 'stroke="#ffe28a" stroke-width="1.600" class="k-glow"');
        if (hats) for (i = 0; i < Math.max(r.ans, 0); i++) { x = SX(i); y = SY(i); var on = i < d.n; if (!on) t += D.rect(x - 4, y - 13 * s, 8, 13 * s, 'rgba(255,255,255,.08)', 3, 'stroke="#ffe28a" stroke-width=".5" stroke-dasharray="1.300 1.100" class="k-glow"') + K.txt(x, y - 4.600, '?', 6, '#ffe28a'); t += '<g' + (fx.calm ? '' : ' class="k-fall" style="animation-delay:' + ((hats - now) / 1000 + i * 0.05).toFixed(2) + 's"') + '>' + D.pic('🎩', x + 0.2, on ? y - 15.6 * s : y - 2.2, 6 * s) + '</g>'; }
        FRONT.set(t); place(); press(X, [50, 117.600, 56, 11.400], 'The end!', d.moved);
      },
      point: function () {
        if (H || hats || show || X.teach < 2 && d.moved) return null; if (act < r.ch.length && d.n === after(act)) act += 1; if (act >= r.ch.length) return null; var go = swing % 2, k = r.ch[act]; if (d.n > Math.max(after(act), act ? after(act - 1) : r.start) || k < 0) return d.n ? [SX(d.n - 1), go ? 101 : SY(d.n - 1) - 5] : null; return [go ? PULL(Math.min(7, X.teach >= 2 ? after(act) - d.n : 2)) : 11, 70];
      },
      picked: function () { WARM.on(); dress(); }, begin: function () { WARM.off(); dress(); born = {}; X.draw(); },
      miss: function () {
        M.job += 1; var over = d.n - r.ans, who = Math.abs(over); hats = Date.now(); act = 0; sound('toot'); X.say(over > 0 ? 'Hats for the last scene! ' + (who === 1 ? 'One has' : who + ' have') + ' no hat.' : 'Hats for the last scene! ' + (who === 1 ? 'One hat has' : who + ' hats have') + ' no head.'); if (over < 0) fx.boom(st, 'dust', SX(d.n), SY(d.n), { n: 8 });
        M.wait(3300, function () {
          hats = 0; reset(); if (X.solo) { X.say(X.askFor()); X.draw(); return; } show = 1; X.say('Watch the story!'); X.draw(); var t = 500;
          r.ch.forEach(function (k, j) { M.wait(t, function () { X.say(part(k) + '.'); }); for (var i = 0; i < Math.abs(k); i++) { t += 330; M.wait(t, function () { if (k > 0) enter(1, function () { return [14, 78]; }, true); else leave(d.n - 1, [SX(d.n - 1), SY(d.n - 1) - 6]); X.draw(); }); } t += 900; });
          M.wait(t + 300, function () { X.say('Now it is your turn.'); }); M.wait(t + 1700, function () { show = null; reset(); X.say(X.askFor()); X.draw(); });
        });
      },
      win: function () {
        M.job += 1; hats = Date.now(); poses = {}; dancing = true; X.say(r.ans + ' ' + X.p()[0] + '. A hat for everybody!'); for (var i = 0; i < 7; i++) (function (i) { M.wait(500 + i * 170, function () { fx.fly(st, i % 3 ? '🌹' : '👏', [10 + i * 13, 104], [20 + (i * 29) % 62, 86], { size: 6.5, high: 26, spin: 200, ms: 620 }); sound(i % 2 ? 'tick' : 'pop'); }); })(i);
        fx.boom(st, 'confetti', 50, 60, { n: 40 }); fx.punch(st, 50, 74, 1.05); if (X.solo) M.wait(1700, function () { X.say('Bravo! Bravo! Bravo!'); fx.finale(X, ['#ffd23f', '#ff7aa2', '#7fd3ff', '#ffffff']); });
      }
    };
    function part(k) { var m = Math.abs(k); return m + (k > 0 ? (m === 1 ? ' comes in' : ' come in') : m === 1 ? ' goes away' : ' go away'); }
  };

  /* ------------------------------------------------------------ a dance: who has no partner? */
  var dance = function (X) {
    var r = X.r, d = X.d, st = X.stage, M = mover(X), s = 1.02, swing = 0, H = null, look = null, party = false, fresh = '', when = 0, shy = '';
    var BACK = K.view(X, 0, 26, 100, 98, 3), CAST = K.view(X, 0, 26, 100, 98, 4), FRONT = K.view(X, 0, 26, 100, 98, 6), AIR = K.view(X, 0, 26, 100, 98, 7), WARM = warmUp(X, M), help = function () { return X.teach >= 1 || X.help || X.won(); };
    var mate = function (i) { var k, p = look ? look.pair : d.pair; for (k in p) if (p[k] === i) return +k; return -1; }, busy = function (id) { var i = +id.slice(1); return id.charAt(0) === 'a' ? mate(i) >= 0 : d.pair[i] != null; }, at = function (id) { var i = +id.slice(1), p = look ? look.pair : d.pair; return id.charAt(0) === 'a' ? [AX(r, i), 68] : p[i] != null ? [AX(r, p[i]) + 1.4, 81] : [BX(r, i), 90]; };
    var all = []; for (var i = 0; i < r.a; i++) all.push('a' + i); for (i = 0; i < r.b; i++) all.push('b' + i);
    var tidy = function () { M.job += 1; X.wave += 1; if (look) { look = null; d.broom = []; d.n = 0; if (X.solo) d.pair = {}; } shy = ''; X.say(X.askFor()); }, near = function (x, y, ok, far) { var best = null, q = far || 10; all.forEach(function (id) { if (!ok(id)) return; var p = at(id), e = Math.hypot(p[0] - x, (p[1] - 7 - y) * 0.75); if (e < q) { q = e; best = id; } }); return best; };
    var give = function (id) { if (d.broom.indexOf(id) >= 0) return; if (busy(id)) { shy = id; X.say('No thanks, I have a partner!'); sound('no'); X.later(1800, function () { shy = ''; X.say(X.askFor()); }); return; } d.broom.push(id); d.n = d.broom.length; d.moved = true; fresh = id; when = Date.now(); sound('pop'); var p = at(id); fx.boom(st, 'dust', p[0] + 4, p[1], { n: 6 }); if (help()) fx.note(st, p[0], p[1] - 17, d.broom.length, '#ffe28a'); };
    var join = function (b, a) { d.pair[b] = a; ['a' + a, 'b' + b].forEach(function (id) { var k = d.broom.indexOf(id); if (k >= 0) { d.broom.splice(k, 1); sound('chop'); } }); d.n = d.broom.length; d.moved = true; fresh = 'b' + b; when = Date.now(); sound('ding'); fx.boom(st, 'petal', AX(r, a), 70, { n: 8, colors: ['#ff7aa2', '#ffc8dd'] }); };
    var grab = function (h) { H = h; sound('pop'); X.draw(); return true; }, move = function (x, y) { H.a = (H.a || 0) * 0.7 + lim(((H.x == null ? x : H.x) - x) * 5, -36, 36) * 0.3; H.x = x; H.y = y; AIR.set(H.id === 'broom' ? '<g transform="rotate(' + f(H.a) + ' ' + f(x) + ' ' + f(y - 6) + ')">' + D.pic('🧹', x, y, 13) + '</g>' : '<g transform="translate(' + f(x) + ' ' + f(y + 7) + ') rotate(' + f(H.a) + ' 0 -19)">' + strings() + puppet(0, 0, s, H.id.charAt(0) === 'a' ? X.p()[0] : X.q()[0], H.id.charAt(0) === 'a' ? 0 : 2, { arms: 1, kick: 1, air: true }) + '</g>'); };
    var drop = function (x, y) {
      var h = H; H = null; AIR.set(''); if (!h) return; if (h.id === 'broom') { var t = near(x, y, function () { return true; }, 11); if (t) give(t); else sound('tick'); return; }
      var mine = h.id.charAt(0), a = near(x, y, function (id) { return id.charAt(0) !== mine && !busy(id); }, 13); if (!a) { sound('tick'); return; } if (mine === 'b') join(+h.id.slice(1), +a.slice(1)); else join(+a.slice(1), +h.id.slice(1));
    };
    var lift = function (id) { tidy(); if (id.charAt(0) === 'b') delete d.pair[+id.slice(1)]; else { var m = mate(+id.slice(1)); if (m >= 0) delete d.pair[m]; } return grab({ id: id }); };
    var broom = holder(X, 'broom', 18, 22, { grab: function () { tidy(); grab({ id: 'broom' }); }, move: move, drop: drop, key: function () { tidy(); var f1 = all.filter(function (id) { return id.charAt(0) === 'a' && !busy(id) && d.broom.indexOf(id) < 0; })[0]; if (f1) give(f1); } }, 'A broom. Bring it to somebody who has no partner.');
    var hands = []; for (i = 0; i < r.b; i++) (function (i) { hands.push(holder(X, 'b' + (i + 1), 10, 14, { grab: function () { lift('b' + i); }, move: move, drop: drop, tap: function () { hop('b' + i); }, key: function () { tidy(); var a = 0; while (a < r.a && mate(a) >= 0) a += 1; if (d.pair[i] == null && a < r.a) join(i, a); } }, 'A dancer. Lead it to a partner.')); })(i);
    var hop = function (id) { X.wave += 1; fresh = id; when = Date.now(); sound('pop'); X.draw(); };
    var floor = reach(X, [4, 50, 92, 42], { grab: function (x, y) { if (look) tidy(); var id = near(x, y, function () { return true; }, 9.5); if (!id) return false; var k = d.broom.indexOf(id); if (k >= 0) { tidy(); d.broom.splice(d.broom.indexOf(id), 1); d.n = d.broom.length; return grab({ id: 'broom' }); } return lift(id); }, move: move, drop: drop });
    if (X.teach >= 1 && !X.demo) X.sk.every(1500, function () { swing += 1; if (X.started() && !X.won() && !look && !H) X.draw(); });
    return {
      draw: function () {
        if (X.step() === 2) WARM.off(); var t = '', i, now = Date.now(), p = look ? look.pair : d.pair;
        t += D.rect(3, 69.5, 94, 22, '#c98d58') + D.rect(3, 69.5, 94, 1.6, '#e8b884'); for (i = 0; i < 9; i++) t += D.line(50 + (i - 4) * 10.4, 71, 50 + (i - 4) * 13.4, 91.5, '#a86f45', 0.4); t += D.oval(50, 81, 40, 8.6, '#ffe9b8', 'opacity=".28"') + D.rect(3, 91.5, 94, 5.4, '#7a4426'); for (i = 0; i < 12; i++) t += D.circ(7 + i * 7.8, 94.2, 1, '#fff0a8') + D.circ(7 + i * 7.8, 94.2, 1.9, '#fff0a8', 'opacity=".25"');
        t += D.line(50, 27, 50, 34, '#e9eefb', 0.4) + '<g' + (party ? ' class="k-shake" style="animation-iteration-count:30"' : '') + '>' + D.pic('🪩', 50, 39, 12) + '</g>'; if (party) t += P.beam(50, 40, 14, 90, 18, '#ff9fd0') + P.beam(50, 40, 50, 92, 18, '#ffe28a') + P.beam(50, 40, 86, 90, 18, '#8fe3ff');
        BACK.set(t); t = '';
        var draw1 = function (id) { if (H && H.id === id) return; var q = at(id), a = id.charAt(0) === 'a', has = d.broom.indexOf(id) >= 0, i = +id.slice(1), two = a ? mate(i) >= 0 : p[i] != null, spare = has && look && two, lone = look && !has && !two; t += '<g' + (id === fresh && now - when < 340 && !fx.calm ? ' class="k-pop"' : lone || shy === id ? ' class="k-shake" style="animation-iteration-count:8"' : '') + '>' + puppet(q[0] - (a && two ? 1.4 : 0), q[1], s, a ? X.p()[0] : X.q()[0], a ? 0 : 2, { arms: party || two ? 1 : has ? 2 : 0, kick: party ? 2 : 0 }) + (has ? (spare ? '<g transform="rotate(78 ' + f(q[0]) + ' ' + f(q[1] + 1) + ')">' + D.pic('🧹', q[0], q[1] + 1, 7.4) + '</g>' : D.pic('🧹', q[0] + 4.2, q[1] - 6, 9.4)) : '') + (lone ? K.txt(q[0], q[1] - 15.5, '?', 6, '#ffe28a') : '') + '</g>'; };
        all.forEach(draw1); for (i in p) if (!(H && (H.id === 'b' + i || H.id === 'a' + p[i]))) t += D.pic('💖', AX(r, p[i]) + 4, 66, 4.2, party ? 'class="k-glow"' : '');
        CAST.set(t); t = curtains(false) + D.rect(0, 97.600, 100, 14, '#4a1a3b');
        // the barrel with brooms, and who is waiting for one
        t += [-4, 0, 4].map(function (k) { return '<g transform="rotate(' + k * 3 + ' ' + (15 + k) + ' 104)">' + D.pic('🧹', 15 + k * 1.2, 100, 16) + '</g>'; }).join('') + P.barrel(15, 118.500, 1.35, '#a8623a') + P.plank(37, 111, 20, 9, (help() ? d.broom.length : '?') + '', 7) + D.pic('🧹', 43.6, 110.6, 7);
        FRONT.set(t); broom.to(15, 101); hands.forEach(function (h, i) { if (!h.held()) { var q = at('b' + i); h.to(q[0], q[1] - 7); } }); press(X, [75, 113, 44, 13], 'Music!', d.broom.length > 0);
      },
      point: function () {
        if (H || look || X.teach < 2 && d.moved) return null; var go = swing % 2, b = -1, a = -1, i; for (i = r.b - 1; i >= 0; i--) if (d.pair[i] == null) b = i; for (i = r.a - 1; i >= 0; i--) if (mate(i) < 0 && d.broom.indexOf('a' + i) < 0) a = i;
        if (b >= 0 && a >= 0) return go ? [AX(r, a), 64] : [BX(r, b), 85]; if (a >= 0) return go ? [AX(r, a) + 2, 64] : [16, 102]; return null;
      },
      picked: function () { WARM.on(); }, begin: function () { WARM.off(); X.draw(); },
      miss: function () {
        M.job += 1; var pair = Object.assign({}, d.pair), free = [], i; for (i = 0; i < r.a; i++) if (mate(i) < 0) free.push(i); free.sort(function (x, y) { return (d.broom.indexOf('a' + x) >= 0) - (d.broom.indexOf('a' + y) >= 0) || x - y; }); for (i = 0; i < r.b; i++) if (pair[i] == null) pair[i] = free.shift();
        look = { pair: pair }; sound('toot'); fx.shake(st, 0.6); var n = d.broom.length; X.say(X.solo ? (n > r.ans ? 'Some brooms are not needed!' : 'Somebody has nobody to dance with!') : n > r.ans ? 'Too many brooms! These have a partner.' : 'Look! Somebody has nobody to dance with.');
        M.wait(4600, function () { tidy(); X.draw(); });
      },
      win: function () {
        M.job += 1; look = null; var free = [], i; for (i = 0; i < r.a; i++) if (mate(i) < 0 && d.broom.indexOf('a' + i) < 0) free.push(i); for (i = 0; i < r.b; i++) if (d.pair[i] == null) d.pair[i] = free.shift(); party = true; X.say(r.ans + ' more ' + X.p()[0] + '! And everybody dances.');
        [0, 400, 800, 1200].forEach(function (ms, k) { M.wait(ms + 60, function () { fx.boom(st, 'petal', 14 + k * 24, 70, { n: 9, colors: ['#ff7aa2', '#ffe28a', '#8fe3ff'] }); sound(k % 2 ? 'tick' : 'pop'); }); }); fx.boom(st, 'confetti', 50, 60, { n: 40 }); fx.punch(st, 50, 74, 1.05); if (X.solo) M.wait(1700, function () { X.say('Bravo! Bravo! Bravo!'); fx.finale(X, ['#ffd23f', '#ff7aa2', '#7fd3ff', '#ffffff']); });
      }
    };
  };
})();
