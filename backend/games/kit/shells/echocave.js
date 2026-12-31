/* Sidekick game shell: echocave. Echo Cave, a "which math is this?" world. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Bats live in a cave. The child reads the story and picks a TOOL. The tool is the math, and then it is played out for real.
   One: the singing door. It opens only for the right number of voices. Luna's bats hang at the top, Bruno's have to be called.
     bats: 6, times: 4        4 times as many. The horn calls a whole group of 6 with every blow.            answer 24, trap 10
     bats: 6, more: 4         4 more. The rope lets the same 6 in, and then one bat for every pull.          answer 10, trap 24
     bats: 9, less: 3         3 fewer (or: "That is 3 more than Bruno has"). The lamp sends one off a flash.  answer 6, trap 12
   Two: bedtime. Two groups are there already. What tells about them?
     kind: 'beds', small: 7, big: 28                how many times as many? Hang hammocks, each holds Luna's whole group.      answer 4, trap 21
     kind: 'hooks', small: 7, big: 28               how many more? 7 of them cuddle up with Luna's bats, the rest need a hook.  answer 21, trap 4
   The trap is always the other math with the same numbers: it makes itself. Write your own `trap` only for another one (a number of bats, beds or hooks).
   Limits: bats 3 to 12, times 2 to 9 (at most 72 bats), more and less 1 to 9; small 3 to 12, big up to 72 and a multiple of small, up to 9 beds and up to 64 hooks.
   Round keys: see above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), cave ('violet' or 'blue'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, cave = 'violet';
  var LOOKS = { violet: { sky: ['#1a1140', '#3a2272', '#6b3a94'], rock: ['#54408c', '#2b1c58'], deep: '#22164a', gem: ['#5ff0ff', '#ff8ad8', '#b9ff7a'], wall: '#46327e' }, blue: { sky: ['#06223f', '#0f4a6b', '#1f8a92'], rock: ['#2f6b8a', '#123653'], deep: '#0b2a45', gem: ['#ffe27a', '#8affd2', '#ffa3c4'], wall: '#1c5070' } };
  var COL = ['#a98bff', '#ff8fc7', '#5fd6ff', '#8fe36b', '#ffb45c', '#ff7f7f', '#5fe0c0'], NEW = '#ffb02e';
  var BAND = ['🐸', '🦔', '🐢', '🦎', '🐻', '🐭'];

  // a gem that grows out of the rock, standing on x, y
  var shard = function (x, y, s, c, turn) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (turn || 0) + ') scale(' + s + ')">' + D.circ(0, -6, 8, c, 'opacity=".16"') + D.poly([[-2.4, 0], [-3, -7], [0, -11.500], [2.8, -7.500], [2.200, 0]], c) + D.poly([[0, -11.500], [2.800, -7.500], [2.200, 0], [0.200, 0]], P.dark(c, 0.3)) + D.poly([[-3, -7], [0, -11.500], [0.200, -6.500]], '#ffffff', 'opacity=".55"') + '</g>'; };
  K.look('echocave', { world: 'none|none|0||bell|-2', host: '🦇', fx: 'whoosh', face: function (mood) { return cave === 'blue' ? P.at(50, 6, 9.200, bat(0, 0, 1, COL[0], mood === 'yay' ? 'sing' : mood === 'oh' ? 'cold' : '')) : P.at(50, 98, 2.020, door(0, 0, mood === 'yay' ? 'yay' : mood === 'oh' ? 'ear' : 'shut')); }, art: function (p) {
    var L = LOOKS[cave] || LOOKS.violet, g = P.grad(L.sky), r = P.grad(L.rock), T = p.T, y = p.top, s = g.def + r.def, i, x;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + D.oval(50, y + 62, 60, 44, L.gem[0], 'opacity=".07"');
    for (i = 0; i < 34; i++) s += D.circ(p.rnd() * 100, p.rnd() * T, 0.200 + p.rnd() * 0.500, '#ffffff', 'opacity="' + (0.150 + p.rnd() * 0.4).toFixed(2) + '"');
    // teeth of stone from the top, a rim of rock at both sides, the floor
    var d = 'M0 0H100V' + (y - 12); for (i = 0; i < 11; i++) { x = 100 - i * 9.500; d += 'L' + (x - 3).toFixed(1) + ' ' + (y - 14 + (i * 7) % 5) + 'L' + (x - 4.750).toFixed(1) + ' ' + (y - 3 + (i * 11) % 9) + 'L' + (x - 6.500).toFixed(1) + ' ' + (y - 14 + (i * 5) % 6); } s += D.path(d + 'L0 ' + (y - 13) + 'Z', r.url);
    s += D.path('M0 ' + (y - 14) + 'Q5 ' + (y + 20) + ' 1.500 ' + (y + 50) + 'T3 ' + T + 'H0Z', r.url) + D.path('M100 ' + (y - 14) + 'Q95 ' + (y + 24) + ' 98.500 ' + (y + 54) + 'T97 ' + T + 'H100Z', r.url);
    s += D.path('M0 ' + (y + 101) + 'Q22 ' + (y + 97) + ' 50 ' + (y + 100) + 'T100 ' + (y + 99) + 'V' + T + 'H0Z', r.url) + D.path('M0 ' + (y + 101) + 'Q22 ' + (y + 97) + ' 50 ' + (y + 100) + 'T100 ' + (y + 99), 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".25"');
    return s + shard(3, y + 101, 0.900, L.gem[0], 8) + shard(7.500, y + 102, 0.600, L.gem[1], 24) + shard(97, y + 101, 0.850, L.gem[1], -10) + shard(1, y + 44, 0.600, L.gem[2], 60) + shard(99, y + 38, 0.600, L.gem[0], -64);
  } });

  /* ---- a bat that hangs by its feet at x, y. 6.4 wide and 9 tall at s 1. mood: '' awake, 'sing', 'sleep', 'cold' */
  var bat = function (x, y, s, c, mood, more) {
    var dk = P.dark(c, 0.340), eye = function (ex) { return mood === 'sleep' ? D.path('M' + (ex - 0.600) + ' 6.300q.6 -.7 1.200 0', 'none', 'stroke="#24123e" stroke-width=".35"') : D.circ(ex, 6.200, 0.720, '#ffffff') + D.circ(ex, 6.350, 0.420, '#24123e'); };
    return P.at(x, y, s, '<g ' + (more || '') + '><path d="M-.8 0v1.200M.8 0v1.200" stroke="' + dk + '" stroke-width=".5" stroke-linecap="round"/><path d="M-1.900 6.800l-.5 2.200 1.800 -1zM1.900 6.800l.5 2.200 -1.800 -1z" fill="' + dk + '"/><circle cx="0" cy="5.800" r="2.300" fill="' + c + '"/><path d="M0 .8C-3.800 .9 -3.700 3.600 -2.700 5.500 -1.900 4.600 -1 4.500 0 5.100 1 4.500 1.900 4.600 2.700 5.500 3.700 3.600 3.800 .9 0 .8z" fill="' + dk + '"/><path d="M0 1v3.900" stroke="' + c + '" stroke-width=".3"/>'
      + eye(-0.950) + eye(0.950) + (mood === 'sing' ? D.oval(0, 7.500, 0.750, 0.600, '#5a1030') : mood === 'cold' ? D.path('M-.7 7.500l.35 -.3 .35 .3 .35 -.3 .35 .3', 'none', 'stroke="#24123e" stroke-width=".3"') : '') + '</g>');
  };
  // a sleepy head that looks out of a bed, right side up, 5 wide
  var head = function (x, y, s, c) { var dk = P.dark(c, 0.340); return P.at(x, y, s, '<path d="M-2.200 -.8l-.3 -3.200 2.400 1.600zM2.200 -.8l.3 -3.200 -2.400 1.600z" fill="' + dk + '"/><circle r="2.500" fill="' + c + '"/><path d="M-1.600 0q.6 .7 1.200 0M.4 0q.6 .7 1.200 0" fill="none" stroke="#24123e" stroke-width=".4" stroke-linecap="round"/>'); };
  // the same bat on the wing, for a flight
  var flyer = function (c) { var dk = P.dark(c, 0.340); return '<svg viewBox="-10 -7 20 14" style="width:100%;height:100%"><path d="M0 -1q-4 -5 -9.500 -3 1 2.500 .4 5.500 2.600 -1.600 4.400 .8 2 -1.500 4.700 1 2.700 -2.500 4.700 -1 1.800 -2.400 4.400 -.8 -.6 -3 .4 -5.500 -5.500 -2 -9.500 3z" fill="' + dk + '"/><path d="M-2.200 -2l-.4 -2.800 1.900 1.300zM2.200 -2l.4 -2.800 -1.900 1.300z" fill="' + c + '"/><circle r="2.700" fill="' + c + '"/><circle cx="-1" cy="-.4" r=".8" fill="#fff"/><circle cx="1" cy="-.4" r=".8" fill="#fff"/><circle cx="-.9" cy="-.3" r=".45" fill="#24123e"/><circle cx="1.100" cy="-.3" r=".45" fill="#24123e"/></svg>'; };
  var empty = function (x, y, s) { return P.at(x, y, s, '<path d="M0 .8C-3.800 .9 -3.700 3.600 -2.500 5.800q.2 2 2.500 2.200 2.300 -.2 2.500 -2.200C3.700 3.600 3.800 .9 0 .8z" fill="rgba(255,255,255,.07)" stroke="#ffffff" stroke-width=".4" stroke-dasharray="1 .8" opacity=".75"/>'); };
  var perch = function (x1, x2, y) { return D.line(x1, y + 0.500, x2, y + 0.500, 'rgba(10,4,30,.35)', 1.300) + D.line(x1, y, x2, y, '#b98a5e', 1.100) + D.line(x1 + 0.500, y - 0.250, x2 - 0.500, y - 0.250, '#e6c39a', 0.300); };
  var tag = function (x, y, t, w, c) { return D.rect(x - w / 2, y - 3.300, w, 6.600, '#fff6df', 2.200, 'stroke="' + (c || '#b98a5e') + '" stroke-width=".7"') + K.txt(x, y + 1.650, t, 4.500, '#3b2560'); };
  var note = function (x, y, s, c, k) { return '<g class="k-bob" style="animation-delay:-' + (k * 0.310).toFixed(2) + 's">' + D.oval(x, y, 1.100 * s, 0.850 * s, c) + D.path('M' + (x + s) + ' ' + y + 'v' + -4 * s + 'q1.600 .6 1.800 2.200', 'none', 'stroke="' + c + '" stroke-width="' + 0.500 * s + '"') + '</g>'; };
  // Grumble, the door with a face. x is his middle, he stands on y, 30 wide and 47 tall. mood: 'shut' 'ear' 'ouch' 'open'
  var door = function (x, y, mood, who) {
    var g = P.grad(['#a9a3c9', '#7d76a8', '#564f82']), lid = '#6b6496', open = mood === 'open', yay = mood === 'yay', s = g.def, eye = function (ex) { return mood === 'ouch' ? D.path('M' + (ex - 2.500) + ' -33.500l4 2 -4 2', 'none', 'stroke="#2a1f4a" stroke-width="1.100"' + (ex > 0 ? ' transform="translate(' + 2 * ex + ' 0) scale(-1 1)"' : '')) : D.oval(ex, -31.500, 3.200, open || yay ? 3.600 : 2.900, '#ffffff') + D.circ(ex + (mood === 'ear' ? -1 : 0), -31.200, 1.500, '#2a1f4a') + D.circ(ex + 0.500, -31.900, 0.500, '#ffffff') + (open || yay ? '' : D.path('M' + (ex - 3.400) + ' -32.300q3.400 -3.400 6.800 0v-3h-6.800z', lid)); };
    s += D.oval(0, 0.500, 17, 1.800, 'rgba(10,4,30,.4)') + D.path('M-15 0V-30Q-15 -47 0 -47T15 -30V0Z', g.url) + D.path('M-15 0V-30Q-15 -47 0 -47', 'none', 'stroke="#d5d0ee" stroke-width=".9" opacity=".7"') + '<g stroke="#4a4374" stroke-width=".5" fill="none" opacity=".7"><path d="M-15 -20h5l1.500 2M15 -25h-4l-1.500 -2M-11 -42l3 2M15 -8h-3M-15 -7h3l1 1.500"/></g>';
    s += D.path('M-14 -37q2 -3 5 -2 1 -4 5 -4 4 -4 8 -1 5 -1 6 3 4 0 4.500 4 -2 -2 -4 -1 -2 -3 -5 -2 -4 -3 -8 0 -4 -1 -6 2 -3 -1 -5.500 1z', '#7fc46a');
    s += eye(-5.800) + eye(5.800); var up = open || mood === 'ouch' ? -2.500 : 0; s += D.path('M-10 ' + (-36.500 + up) + 'l7 ' + (open ? 0 : 2), 'none', 'stroke="#3b3464" stroke-width="1.900"') + D.path('M10 ' + (-36.500 + up) + 'l-7 ' + (open ? 0 : 2), 'none', 'stroke="#3b3464" stroke-width="1.900"') + D.path('M-1.800 -29q-1.800 5 0 5.500t3.600 0q1.800 -.5 0 -5.500z', '#8f88ba', 'stroke="#564f82" stroke-width=".5"');
    if (open) { var o = P.grad(['#fff6c4', '#ffd04a', '#f09a2a']); s += o.def + D.path('M-10.500 0V-12Q-10.500 -21 0 -21T10.500 -12V0Z', o.url, 'stroke="#3b3464" stroke-width="1.200" class="k-pop"') + D.rect(-7, -20, 3, 3, '#ffffff', 0.500) + D.rect(4, -20, 3, 3, '#ffffff', 0.500) + D.pic(who, 0, -6.500, 13, 'class="k-pop"'); }
    else s += yay ? D.path('M-8 -16q8 2.500 16 0 -1.500 9 -8 9t-8 -9z', '#3b3464') + D.rect(-4, -15.200, 2.400, 2.600, '#ffffff', 0.400) : mood === 'ear' ? D.oval(0, -14, 2.600, 2, '#3b3464') : mood === 'ouch' ? D.path('M-7 -13q1.750 -2.500 3.500 0t3.500 0 3.500 0 3.500 0', 'none', 'stroke="#3b3464" stroke-width="1.600"') : D.path('M-7 -12.500q7 -3.500 14 0', 'none', 'stroke="#3b3464" stroke-width="1.700"') + D.rect(-4, -14, 2.200, 2.400, '#ffffff', 0.400);
    if (mood === 'ear') s += D.path('M-15 -31q-6 -5 -7 0 -.5 5 6 7', '#8f88ba', 'stroke="#564f82" stroke-width=".8"') + D.path('M-16 -29.500q-3 -2 -3.600 .5', 'none', 'stroke="#564f82" stroke-width=".7"');
    return P.at(x, y, 1, '<g ' + (mood === 'ouch' ? 'class="k-shake"' : '') + '>' + s + '</g>');
  };
  /* ---- the tools, drawn around 0, 0, about 18 wide */
  var TOOL = {
    horn: function () { var g = P.grad(['#ffe9a0', '#ffc02e', '#d98a12']); return g.def + D.path('M-8.500 -1.200L3 -5.500Q6 0 3 5.500L-8.500 1.200Z', g.url, 'stroke="#8a5410" stroke-width=".6"') + D.oval(4, 0, 2.400, 6.300, '#ffe9a0', 'stroke="#8a5410" stroke-width=".6"') + D.oval(4.300, 0, 1.400, 4.300, '#7a4310') + D.rect(-10, -1.700, 2, 3.400, '#ffffff', 0.800, 'stroke="#8a5410" stroke-width=".4"') + D.path('M-6 -.6L1.500 -3.200', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".8"'); },
    rope: function () { return D.rect(-9, -7, 18, 2.600, '#8a5a34', 1.200) + D.path('M-1 -5v7M1 -5v7', 'none', 'stroke="#e6c39a" stroke-width="1.100"') + D.path('M-3 2h6l1 4.500q-4 1.600 -8 0z', '#ff6f91', 'stroke="#9c2b4e" stroke-width=".5"') + D.path('M-7 -4.400v6M7 -4.400v6M-4.500 -4.400v5M4.500 -4.400v5', 'none', 'stroke="#c4cbe6" stroke-width=".9"') + D.circ(0, 7.200, 1, '#ffd23f'); },
    lamp: function () { var g = P.grad(['#8fd0ff', '#3f8fe0']); return D.poly([[2, -2.200], [10, -6.500], [10, 6.500], [2, 2.200]], '#fff3a8', 'opacity=".75"') + g.def + D.rect(-9.500, -1.900, 9, 3.800, g.url, 1.400, 'stroke="#1f4f8a" stroke-width=".5"') + D.poly([[-1, -2.300], [2.500, -3.600], [2.500, 3.600], [-1, 2.300]], '#5fb0f5', 'stroke="#1f4f8a" stroke-width=".5"') + D.rect(-6, -2.700, 2.400, 1.200, '#ff6f91', 0.500); },
    bed: function () { return D.line(-9.500, -6, -9.500, 6, '#b98a5e', 1) + D.line(9.500, -6, 9.500, 6, '#b98a5e', 1) + D.path('M-9.500 -4.500Q0 9 9.500 -4.500Q0 3.500 -9.500 -4.500Z', '#ff8fc7', 'stroke="#b04a86" stroke-width=".6"') + D.path('M-6.500 -1.300q6.500 5.500 13 0', 'none', 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.600 1.200"'); },
    hook: function () { return D.line(-10, -5.500, 10, -5.500, '#e6c39a', 1) + [-6.500, 0, 6.500].map(function (x) { return D.path('M' + x + ' -5.500v5q0 3 2 3t2 -2.300', 'none', 'stroke="#c4cbe6" stroke-width="1.200"'); }).join(''); }
  };
  var card = function (id, on) { return '<svg viewBox="-13 -9.500 26 19" style="width:100%;height:100%;overflow:visible">' + D.rect(-12.500, -9.200, 25, 18.400, on ? '#fff0b8' : '#fff6df', 3.200, 'stroke="#b98a5e" stroke-width=".8"') + TOOL[id]() + '</svg>'; };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, some = function (n, t) { return n + ' ' + t; };
  // the shelf with tools. A tool is dragged into the picture; then it is big, and it can be put back. keep(tool) runs when one is taken
  var shelf = function (X, tools, zone, take) {
    var st = X.stage, d = X.d, gap = tools.length > 2 ? 29 : 40, sps = tools.map(function (t, i) { return X.g(st.sprite({ id: t[0], html: card(t[0]), w: 26, h: 18.500, x: 50 + (i - (tools.length - 1) / 2) * gap, y: 111.500, z: 14, drag: true, kind: 'tool', value: t[0], label: t[1], tap: function () { if (st.picked) st._pick(null); choose(t[0]); } })); });
    var choose = function (v) { if (X.won() || !X.started() || d.tool) return; X.wave += 1; d.tool = v; d.n = 0; d.moved = false; sound('ding'); X.say(X.askFor()); take(v); X.draw(); st.changed && st.changed(); };   // a tap takes a tool too
    st.zone({ id: 'spot', x: zone[0], y: zone[1], w: zone[2], h: zone[3], look: 'ghost', layout: 'free', accepts: 'tool', label: 'The cave', showLabel: false, onDrop: function (sp) { sp.home(); choose(sp.value); } });
    return { sync: function () { sps.forEach(function (sp) { if (X.started() && !d.tool) sp.show(); else sp.hide(); }); } };
  };

  /* ================================================================ one: the singing door */
  var words = function (r) { return r.kind === 'times' ? 'times' : r.kind; };
  var VOICE = {
    read: function (o, no) {
      var kind = o.times != null ? 'times' : o.more != null ? 'more' : 'less', k = o[kind]; if (!int(o.bats, 3, 12) || !int(k, kind === 'times' ? 2 : 1, 9) || (kind === 'times' && o.bats * k > 72) || (kind === 'less' && k >= o.bats)) no('needs `bats` (3 to 12) and one of `times` (2 to 9, at most 72 bats), `more` or `less` (1 to 9)');
      var a = o.bats, ans = kind === 'times' ? a * k : kind === 'more' ? a + k : a - k, trap = o.trap == null ? (kind === 'more' ? a * k : a + k) : o.trap; if (trap === ans) no('has a trap that is the answer'); return { kind: kind, a: a, k: k, ans: ans, trap: trap, tool: kind === 'times' ? 'horn' : kind === 'more' ? 'rope' : 'lamp' };
    },
    now: function (r, d) { return !d.tool ? 0 : d.tool === 'horn' ? r.a * d.n : d.tool === 'rope' ? r.a + d.n : r.a - d.n; },
    data: function () { return { tool: '', n: 0 }; }, action: 'Sing!',
    say: 'Drag one tool into the cave. Then use it!',
    ask: function (r) { return 'Luna has ' + some(r.a, 'bats') + '. ' + (r.kind === 'times' ? 'Bruno has ' + r.k + ' times as many.' : r.kind === 'more' ? 'Bruno has ' + r.k + ' more.' : 'That is ' + r.k + ' more than Bruno has.') + ' Call his bats!'; },
    win: function (r) { return r.kind === 'times' ? r.k + ' groups of ' + r.a + ' make ' + r.ans + '. ' + r.k + ' × ' + r.a + ' = ' + r.ans + '.' : r.kind === 'more' ? r.a + ' and ' + r.k + ' more make ' + r.ans + '. ' + r.a + ' + ' + r.k + ' = ' + r.ans + '.' : 'Bruno has fewer: ' + r.a + ' − ' + r.k + ' = ' + r.ans + '.'; },
    why: function (r) { return r.kind === 'times' ? r.k + ' times as many is ' + r.k + ' whole groups of ' + r.a + '. Not just ' + r.k + ' more bats.' : r.kind === 'more' ? 'Only ' + r.k + ' more bats came. Not ' + r.k + ' whole groups.' : 'Luna has more. So Bruno has fewer than ' + r.a + '.'; },
    tell: function (r, d) {
      var n = VOICE.now(r, d), t = d.tool; if (n === r.ans || !t) return null;
      if (r.kind === 'times') return t === 'horn' ? 'That is ' + d.n + ' groups of ' + r.a + '. You need ' + r.k + ' groups.' : t === 'lamp' ? r.k + ' times as many is a lot more bats. The lamp sends them off.' : r.k + ' times as many is ' + r.k + ' whole groups of ' + r.a + '.';
      if (r.kind === 'more') return t === 'horn' ? 'The horn calls whole groups. Only ' + r.k + ' more bats came.' : t === 'lamp' ? 'Bruno has more bats than Luna, not fewer.' : 'You let in ' + d.n + ' more. The story says ' + r.k + ' more.';
      return t === 'lamp' ? 'You sent off ' + d.n + '. The story says ' + r.k + '.' : 'Luna has more bats. So Bruno has fewer.';
    },
    how: function (r) { return ['Three tools! One calls a whole group. One lets in 1 bat. One sends 1 off.', { at: 1, say: 'Pick the one that fits the story. Then use it.' }]; },
    lesson: function (r) { return r.kind === 'times' ? [r.k + ' times as many means ' + r.k + ' whole groups of ' + r.a + '.', { at: 1, say: 'The horn calls a whole group each time.' }, { at: 1 + r.k, say: 'Count the rows: ' + r.k + ' rows of ' + r.a + ' make ' + r.ans + '.' }] : r.kind === 'more' ? ['Bruno has as many as Luna, and ' + r.k + ' more.', { at: 1, say: 'So start with ' + r.a + '. Now one bat for each pull.' }, { at: 1 + r.k, say: r.a + ' and ' + r.k + ' more make ' + r.ans + '.' }] : ['Luna has ' + r.k + ' more. So Bruno has ' + r.k + ' fewer.', { at: 1, say: 'Start with ' + r.a + '. Send one off at a time.' }, { at: 1 + r.k, say: r.a + ' take away ' + r.k + ' is ' + r.ans + '.' }]; },
    steps: function (r, slip) { var tool = !slip ? r.tool : r.kind === 'more' ? 'horn' : 'rope'; return [{ drag: tool, to: 'spot' }, { tap: 'use', times: r.k }]; },
    check: function (r, d) { return d.n > 0 && VOICE.now(r, d) === r.ans; }, trap: function (r, d) { return d.n > 0 && VOICE.now(r, d) === r.trap; }, ready: function (r, d) { return !!d.tool && d.n > 0; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100), L = LOOKS[cave], mood = 'shut', singing = false, fresh = -1, press = 0;
      var rows = Math.max(4, Math.min(10, (r.kind === 'less' ? 3 : r.k) + 1)), rh = Math.min(13, 49 / rows), sx = Math.min(9.500, 52 / r.a), s = Math.min(rh / 9.700, sx / 6.300), x0 = 6 + sx / 2, y0 = 50.500, dot = Math.min(1, rh / 7);
      var at = function (i) { return [x0 + (i % r.a) * sx, y0 + Math.floor(i / r.a) * rh]; }, color = function (i) { return d.tool === 'horn' ? COL[Math.floor(i / r.a) % COL.length] : i < r.a ? COL[0] : NEW; }, now = function () { return VOICE.now(r, d); };
      var top = Math.min(1, s * 1.080), lunaAt = function (i) { return [x0 + i * sx, 31]; };
      var S0 = shelf(X, [['horn', 'The horn calls a whole group'], ['rope', 'The rope lets one bat in'], ['lamp', 'The lamp sends one bat off']], [4, 26, 94, 72], function (v) { fresh = -1; mood = 'shut'; if (v !== 'horn') for (var i = 0; i < r.a; i += 2) fx.fly(st, '', lunaAt(i), at(i), { html: flyer(COL[0]), size: 8, ms: 420 + i * 30, high: 4 }); });
      var use = K.hot(X, 'use', 50, 111, 42, 18, 'Use it', function () {
        var i, n = now(), max = d.tool === 'horn' ? rows : d.tool === 'rope' ? Math.min(12, rows * r.a - r.a) : r.a - 1; press += 1; mood = 'shut'; if (d.n >= max) { sound('no'); X.say(d.tool === 'lamp' ? 'One bat wants to stay!' : 'The cave is full!'); return; } d.n += 1; d.moved = true; fresh = d.tool === 'lamp' ? -1 : n;
        if (d.tool === 'horn') { sound('toot'); fx.boom(st, 'ring', 60, 106, { size: 1.500, colors: [COL[(d.n - 1) % COL.length]] }); fx.boom(st, 'ring', 30, 40, { size: 1.800, colors: ['#ffffff'] }); for (i = 0; i < r.a; i++) fx.fly(st, '', lunaAt(i), at(n + i), { html: flyer(COL[(d.n - 1) % COL.length]), size: 8.500, ms: 340 + i * 26, high: 5 }); if (X.teach || X.help) fx.note(st, 60, 92, '+' + r.a, '#ffffff'); }
        else if (d.tool === 'rope') { sound('pop'); fx.fly(st, '', [92, 30], at(n), { html: flyer(NEW), size: 9, ms: 420, high: 8 }); if (X.teach || X.help) fx.note(st, 60, 92, '+1', '#ffffff'); }
        else { sound('tick'); fx.flash(st, 'rgba(255,243,168,.6)'); fx.fly(st, '', at(n - 1), [104, 22], { html: flyer(COL[0]), size: 9, ms: 620, high: 10 }); if (X.teach || X.help) fx.note(st, 60, 92, '−1', '#ffffff'); }
      });
      var less = X.key('less', 'undo', 14, 18, false, 'Undo one', function () { if (!d.n) { sound('no'); return; } d.n -= 1; d.moved = d.n > 0; fresh = -1; mood = 'shut'; sound('tick'); }, 4.400, 111.500), swap = X.key('swap', '↩', 87, 17, false, 'Put this tool back', function () { d.tool = ''; d.n = 0; d.moved = false; fresh = -1; mood = 'shut'; sound('chop'); }, 6, 111.500);
      X.play({ html: '<svg viewBox="-13 -9.500 26 19" style="width:100%;height:100%;overflow:visible">' + TOOL.horn() + '</svg>', w: 46, h: 34, x: 28, y: 70, label: 'Blow the horn', onTap: function (k) { heard = k > 1 ? 'ouch' : 'ear'; sound('toot'); [0, 1, 2].forEach(function (j) { X.sk.after(j * 170 + 10, function () { fx.boom(st, 'ring', 44 + j * 5, 64 - j * 4, { size: 1.200 + j * 0.700, colors: [COL[(k + j) % 7]] }); fx.note(st, 44 + j * 16, 54 - j * 8, ['EEK!', 'Eek!', 'eek'][j], COL[(k + j) % 7]); }); }); } });
      var V0 = X.gate ? K.view(X, 0, 24, 100, 100, 2, true) : null, front = function () { if (!V0) return; var o = '', i, k = X.step(); if (k < 2) { o += perch(6, 94, 27) + [12, 24, 76, 88].map(function (x, i) { return bat(x, 27, 1.500, COL[i], k ? 'sing' : ''); }).join(''); o += D.oval(50, 97, 32, 4, 'rgba(8,3,30,.45)') + P.at(k ? 73 : 50, 97, k ? 1.150 : 1.380, door(0, 0, k ? heard : 'shut')); } V0.set(o); }, heard = 'shut';
      return {
        draw: function () {
          front(); S0.sync(); [use, less, swap].forEach(function (q) { if (X.started() && d.tool) q.show(); else q.hide(); });
          var o = '', i, n = now(), q, show = X.teach >= 1 || X.help || X.won(), won = X.won(), ghost = (X.help || X.demo) && d.tool === r.tool && r.kind !== 'less' ? r.ans : X.help ? r.ans : 0, big = Math.max(n, ghost), used = Math.max(1, Math.ceil(big / r.a));
          // Luna's bats, always there to compare with
          o += perch(4, Math.max(40, x0 + r.a * sx), 31); for (i = 0; i < r.a; i++) { q = lunaAt(i); o += bat(q[0], q[1], s, COL[0], singing ? 'sing' : ''); } o += tag(76, 34.500, 'Luna: ' + r.a, 22);
          // Bruno's place: one rung is one of Luna's groups
          o += D.rect(3.500, 42, 63, 57, 'rgba(12,5,38,.36)', 4) + tag(19, 45.300, 'Bruno: ' + (show && d.tool ? n : '?'), 27, '#ff8fc7');
          for (i = 0; i < used; i++) o += perch(5, 59.500, y0 + i * rh);
          for (i = n; i < ghost; i++) { q = at(i); o += empty(q[0], q[1], s); }
          for (i = 0; i < n; i++) { q = at(i); o += bat(q[0], q[1], s, i >= ghost && ghost && X.help && !won ? '#ff7f7f' : color(i), singing ? 'sing' : '', i >= fresh && fresh >= 0 && !fx.calm ? 'class="k-pop" style="animation-delay:' + (0.300 + (i - fresh) * 0.030).toFixed(2) + 's"' : won || singing ? 'class="k-bob" style="animation-delay:-' + (i * 0.170).toFixed(2) + 's"' : ''); }
          if (d.tool === 'horn' && show) for (i = 0; i < d.n; i++) o += D.circ(62.500, y0 + i * rh + rh * 0.450, 2.900 * dot, COL[i % 7]) + K.txt(62.500, y0 + i * rh + rh * 0.450 + 1.400 * dot, i + 1, 3.900 * dot, '#24123e');
          o += D.rect(66, 91.500, 32, 7, 'rgba(12,5,38,.3)', 3) + door(83, 91.500, won ? 'open' : mood, BAND[X.index % 6]); if (singing || won) for (i = 0; i < 6; i++) o += note(62 + (i * 13) % 30, 40 + (i * 7) % 18, 1, COL[i], i);
          (X.memo.band || []).forEach(function (b, k) { o += D.pic(b, 69.500 + k * 6.500, 95.300, 6.200, won ? 'class="k-bob" style="animation-delay:-' + k * 0.200 + 's"' : ''); });
          if (d.tool) { o += D.rect(29, 101.500, 42, 19.500, '#fff0b8', 5, 'stroke="#d99a2b" stroke-width="1"') + P.at(50, d.tool === 'rope' ? 108.400 : 109.300, d.tool === 'rope' ? 0.800 : 0.930, '<g ' + (press ? 'class="k-pop" data-n="' + press + '"' : '') + '>' + TOOL[d.tool]() + '</g>') + K.txt(50, 119.300, { horn: 'Blow!', rope: 'Pull!', lamp: 'Flash!' }[d.tool], 4.300, '#6b3f0a'); }
          V.set(o);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (!X.help) return !d.tool ? [44, 92] : d.n ? null : [58, 117]; if (!d.tool) return [{ horn: 21, rope: 50, lamp: 79 }[r.tool] + 3, 116]; if (d.tool !== r.tool) return [90, 117]; return d.n < r.k ? [58, 117] : d.n > r.k ? [17, 117] : null; },
        miss: function () { var n = now(); singing = true; if (n < r.ans) { mood = 'ear'; X.say('Huh? Speak up! I only hear ' + n + '.'); fx.boom(st, 'smoke', 66, 60, { n: 6 }); } else { mood = 'ouch'; X.say('OUCH, my ears! That is ' + n + ' bats!'); fx.shake(st, 1.400); fx.boom(st, 'dust', 82, 48, { n: 22, size: 1.400 }); fx.boom(st, 'star', 82, 52, { n: 12 }); } X.later(4200, function () { singing = false; mood = 'shut'; X.say(X.askFor()); }); },
        win: function () { singing = true; mood = 'open'; X.memo.band = (X.memo.band || []).concat([BAND[X.index % 6]]); fx.boom(st, 'spark', 83, 78, { n: 40, size: 1.300 }); fx.punch(st, 83, 70, 1.060); fx.shake(st, 0.700); X.say(['Yaaawn! Fine. You may come in.', 'Lovely. My left ear is crying.', 'Again! I mean... hmph. Come in.', 'I am NOT dancing. My moss is.', 'Best choir in 900 years!'][X.index % 5]); if (X.index === X.total - 1) fx.finale(X, COL); else for (var i = 0; i < 4; i++) fx.fly(st, X.pick(), [50, 112], [14 + i * 14, 54], { size: 9, ms: 600 + i * 120, high: 24, spin: 300 }); }
      };
    }
  };

  /* ================================================================ two: bedtime */
  var BED = {
    read: function (o, no) {
      if (!int(o.small, 3, 12) || !int(o.big, 6, 72) || o.big % o.small || o.big / o.small > 9 || o.big === o.small || o.big - o.small > 64) no('needs `small` (3 to 12) and `big` (up to 72), a multiple of small with at most 9 beds and 64 hooks');
      var t = o.big / o.small, m = o.big - o.small, bed = o.kind === 'beds', trap = o.trap == null ? (bed ? m : t) : o.trap; if (t === m) no('has the same number of beds and hooks'); return { kind: o.kind, a: o.small, b: o.big, t: t, m: m, ans: bed ? t : m, trap: trap, tool: bed ? 'bed' : 'hook' };
    },
    data: function () { return { tool: '', n: 0 }; }, action: 'Good night!', say: 'Drag beds or hooks into the cave. Then say good night!',
    ask: function (r) { return 'Luna has ' + some(r.a, 'bats') + '. Bruno has ' + r.b + '. ' + (r.kind === 'beds' ? 'How many times as many?' : 'How many more?'); },
    win: function (r) { return r.kind === 'beds' ? r.b + ' is ' + r.t + ' groups of ' + r.a + '. ' + r.b + ' ÷ ' + r.a + ' = ' + r.t + '.' : r.m + ' more. ' + r.b + ' − ' + r.a + ' = ' + r.m + '.'; },
    why: function (r) { return r.kind === 'beds' ? r.m + ' is how many MORE. "How many times" counts whole groups of ' + r.a + '.' : r.t + ' is how many groups. "How many more" counts single bats.'; },
    tell: function (r, d) { if (d.tool === r.tool && d.n === r.ans) return null; if (r.kind === 'beds') return d.tool === 'bed' ? 'One bed holds ' + r.a + '. ' + d.n + ' beds hold ' + d.n * r.a + ' bats, not ' + r.b + '.' : 'Hooks count single bats. "How many times" counts groups of ' + r.a + '.'; return d.tool === 'hook' ? r.a + ' of the ' + r.b + ' cuddle with Luna\u2019s bats. Count the others.' : 'Beds count groups. "How many more" counts single bats.'; },
    how: function (r) { return ['A bed holds a whole group like Luna\u2019s. A hook holds one bat.', { at: 1, say: 'Pick what the story asks for. Then hang enough.' }]; },
    lesson: function (r) { return r.kind === 'beds' ? ['How many times as many? See how often ' + r.a + ' fits into ' + r.b + '.', { at: 1, say: 'One bed is one group of ' + r.a + '.' }, { at: r.t, say: r.t + ' groups of ' + r.a + ' are ' + r.b + '. So ' + r.t + ' times as many.' }] : ['First, ' + r.a + ' bats cuddle up with Luna\u2019s ' + r.a + '.', { at: 1, say: 'Every other bat needs one hook.' }, { at: 1 + Math.floor((r.m - 1) / 5) + (r.m - 1) % 5, say: r.b + ' take away ' + r.a + ' is ' + r.m + '. So ' + r.m + ' more.' }]; },
    steps: function (r, slip) { var tool = slip ? (r.tool === 'bed' ? 'hook' : 'bed') : r.tool, v = (slip ? r.trap : r.ans) - 1, out = [{ drag: tool, to: 'spot' }]; if (tool === 'hook' && v >= 5) { out.push({ tap: 'five', times: Math.floor(v / 5) }); v %= 5; } if (v) out.push({ tap: 'use', times: v }); return out; },
    check: function (r, d) { return d.tool === r.tool && d.n === r.ans; }, trap: function (r, d) { return d.tool !== r.tool && d.n === r.trap; }, ready: function (r, d) { return !!d.tool && d.n > 0; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100), down = 0, fresh = -1, many = r.m > 36, HL = many ? 16 : 12, HW = 90 / HL, HR = many ? 8.600 : 11.200, HN = many ? 64 : 36;
      // Bruno's crowd: a loose cloud of bats, or (with help) in rows of Luna's size
      var cols = r.b <= 21 ? 7 : r.b <= 32 ? 10 : 12, cw = 60 / cols, s = Math.min(1.050, cw / 6.200, 27.500 / Math.ceil(r.b / cols) / 9), loose = function (i) { var row = Math.floor(i / cols), h = Math.min(9.500, 27 / Math.ceil(r.b / cols)); return [37 + cw / 2 + (i % cols) * cw + (row % 2 ? 0.900 : -0.900) * Math.min(1, cw - 5), 32 + row * h + ((i * 37) % 5) * 0.200]; };
      var perRow = Math.max(1, Math.ceil(r.t / 3)), gw = 61 / perRow, two = perRow > 2 && r.a > 4, ga = two ? Math.ceil(r.a / 2) : r.a, gsx = Math.min(5.800, (gw - (two ? 2.500 : 5)) / ga), gs = Math.min(two ? 0.450 : 0.860, gsx / 6), neat = function (i) { var g = Math.floor(i / r.a), k = i % r.a; return [36.500 + (g % perRow) * gw + (two ? 1.300 : 3.500) + gsx * (k % ga + 0.500), (two ? 32 : 32.500) + Math.floor(g / perRow) * 9 + (k >= ga ? 4.100 : 0)]; };
      var lsx = Math.min(5.600, 27 / Math.ceil(r.a / 2)), luna = function (i) { var h = Math.ceil(r.a / 2); return [4.500 + lsx * ((i % h) + 0.500) + (i >= h ? 0 : 0), 34.500 + Math.floor(i / h) * 10.500]; }, ls = Math.min(0.950, lsx / 6);
      // beds in three columns, hooks on lines of twelve
      var bedAt = function (i) { return [5 + (i % 3) * 30.500, 66 + Math.floor(i / 3) * 10.800]; }, inBed = function (i) { var b = bedAt(Math.floor(i / r.a)), k = i % r.a, u = (k + 0.500) / r.a; return [b[0] + 2 + u * 25, b[1] + Math.sin(u * Math.PI) * 4 - 0.300]; }, hookAt = function (i) { return [8 + (i % HL) * HW, 66 + Math.floor(i / HL) * HR]; };
      var max = function () { return d.tool === 'bed' ? 9 : HN; }, hang = function (dv) { return function () { var v = d.n + dv; if (v < 1 || v > max()) { sound('no'); X.say(v < 1 ? 'Keep at least one!' : 'No more room!'); return; } fresh = dv > 0 ? d.n : -1; d.n = v; d.moved = true; down = 0; sound(dv > 0 ? 'pop' : 'tick'); if (dv > 0) { var q = d.tool === 'bed' ? bedAt(v - 1) : hookAt(v - 1); fx.boom(st, 'dust', q[0] + (d.tool === 'bed' ? 14 : 0), q[1] + 2, { n: 6, size: 0.700 }); } }; };
      var S0 = shelf(X, [['bed', 'A bed for a whole group'], ['hook', 'A hook for one bat']], [3, 60, 94, 39], function () { d.n = 1; d.moved = true; down = 0; fresh = 0; });
      var use = K.hot(X, 'use', 46, 111, 26, 18, 'Hang one more', hang(1)), five = X.key('five', '+ 5', 70, 17, false, 'Five more hooks', hang(5), 5, 111.500), less = X.key('less', '− 1', 13, 18, false, 'Take one down', hang(-1), 5, 111.500), swap = X.key('swap', '↩', 89, 16, false, 'Put it back on the shelf', function () { d.tool = ''; d.n = 0; d.moved = false; down = 0; sound('chop'); }, 6, 111.500);
      // the string of hooks can be pulled out with a finger
      K.touch(st, { x: 3, y: 62, w: 94, h: 37, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && d.tool === 'hook'; }, value: function () { return d.n; }, want: function (px, py) { var row = Math.max(0, Math.min(many ? 3 : 2, Math.floor((py - 63.500) / HR))); return Math.max(1, Math.min(HN, row * HL + Math.max(1, Math.min(HL, Math.round((px - 8) / HW) + 1)))); }, set: function (v) { fresh = -1; d.n = v; d.moved = true; down = 0; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      X.play({ html: '<svg viewBox="-9 -1 18 13" style="width:100%;height:100%;overflow:visible">' + bat(0, 0, 1.300, COL[2], '') + '</svg>', w: 60, h: 43.300, x: 50, y: 66, label: 'Tickle the bat', onTap: function (k, sp) { fx.boom(st, 'star', 50, 66, { n: 10 }); fx.note(st, 66, 52, ['Hee!', 'Hee hee!', 'Yawn...'][Math.min(2, k - 1)], '#ffe27a'); if (k === 2) sp.set({ html: '<svg viewBox="-9 -1 18 13" style="width:100%;height:100%;overflow:visible">' + bat(0, 0, 1.300, COL[2], 'sleep') + '</svg>', w: 60, h: 43.300 }); } });
      var V0 = X.gate ? K.view(X, 0, 24, 100, 100, 2, true) : null, front = function () { if (!V0) return; var o = ''; if (X.step() < 2) o = perch(4, 96, 32) + [10, 26, 74, 90].map(function (x, i) { return bat(x, 32, 1.900, COL[[0, 1, 3, 4][i]], X.step() ? 'sleep' : ''); }).join('') + (X.step() ? '' : bat(50, 32, 4.600, COL[2], '')); V0.set(o); };
      return {
        draw: function () {
          front(); S0.sync(); [use, less, swap].forEach(function (q) { if (X.started() && d.tool) q.show(); else q.hide(); }); if (X.started() && d.tool === 'hook') five.show(); else five.hide();
          var o = '', i, q, won = X.won(), help = X.help || X.demo, show = X.teach >= 1 || X.help || won, bed = d.tool === 'bed', go = down || won, pairs = go && !bed ? Math.min(r.a, r.b) : 0, room = !go ? 0 : bed ? Math.min(r.b, d.n * r.a) : Math.min(r.m, d.n), out = 0;
          o += D.rect(2.500, 28, 31, 31.500, 'rgba(8,6,36,.4)', 4) + D.rect(35, 28, 62.500, 31.500, 'rgba(8,6,36,.4)', 4) + tag(18, 28, 'Luna: ' + r.a, 24);
          for (i = 0; i < Math.ceil(r.a / Math.ceil(r.a / 2)); i++) o += perch(4.500, 31.500, 34.500 + i * 10.500);
          for (i = 0; i < r.a; i++) { q = luna(i); o += bat(q[0], q[1], ls, COL[0], go ? 'sleep' : ''); if (pairs) o += bat(q[0] + lsx * 0.420, q[1] + 1.500, ls * 0.900, COL[4], 'sleep') + D.pic('💛', q[0] + lsx * 0.200, q[1] + 9.800, 2.600); }
          // the crowd. With help it hangs in Luna's groups (for beds), or the ones with a partner are set apart (for hooks)
          var tidy = help && r.kind === 'beds', gone = function (i) { return bed ? i < room : i < pairs || i < pairs + room; };
          if (tidy && !go) for (i = 0; i < r.t; i++) o += D.rect(36.500 + (i % perRow) * gw + 0.500, 31.600 + Math.floor(i / perRow) * 9, gw - 1, 8.600, 'rgba(255,255,255,.1)', 2.500, 'stroke="' + COL[(i + 1) % 7] + '" stroke-width=".6"');
          for (i = 0; i < r.b; i++) { if (go && gone(i)) continue; q = tidy ? neat(i) : loose(i); out += 1; o += bat(q[0], q[1], tidy ? gs : s, tidy ? COL[(Math.floor(i / r.a) + 1) % 7] : help && r.kind === 'hooks' && i < r.a ? COL[0] : COL[4], go ? 'cold' : '', go ? 'class="k-shake" style="animation-iteration-count:5"' : 'class="k-bob" style="animation-delay:-' + (i * 0.230).toFixed(2) + 's"'); }
          if (help && r.kind === 'hooks' && !go) for (i = 0; i < r.a; i++) { q = loose(i); o += D.pic('💛', q[0], q[1] + 8.500 * s, 2.800); }
          o += tag(66, 28, 'Bruno: ' + r.b, 26, '#ffb45c');
          // the hall
          o += D.rect(2.500, 61, 95, 38.500, 'rgba(8,6,36,.46)', 4); if (!d.tool) o += D.rect(6, 65, 88, 30, 'none', 4, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="2.400 1.800" opacity=".6"') + K.txt(50, 82, 'Hang something here', 5, '#ffffff', 'middle', ' opacity=".8"');
          if (bed) for (i = 0; i < d.n; i++) { q = bedAt(i); var full = go && (i + 1) * r.a <= r.b, k, c = COL[(i + 1) % 7], pop = i === fresh && !fx.calm ? 'class="k-pop"' : ''; o += '<g ' + pop + '>' + D.circ(q[0], q[1] - 0.500, 1, '#e6c39a') + D.circ(q[0] + 29, q[1] - 0.500, 1, '#e6c39a'); if (full) for (k = 0; k < r.a; k++) { var z = inBed(i * r.a + k); o += head(z[0], z[1], Math.min(1.100, 27 / r.a / 4.600), COL[(i + 1) % 7]); } o += D.path('M' + q[0] + ' ' + (q[1] - 0.500) + 'Q' + (q[0] + 14.500) + ' ' + (q[1] + 17) + ' ' + (q[0] + 29) + ' ' + (q[1] - 0.500) + 'Q' + (q[0] + 14.500) + ' ' + (q[1] + 9) + ' ' + q[0] + ' ' + (q[1] - 0.500) + 'Z', P.dark(c, 0.150), 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"') + (show ? D.rect(q[0] + (go && full ? 11 : 7), q[1] + 5.200, go && full ? 7 : 15, 4.600, '#fff6df', 1.600) + K.txt(q[0] + 14.500, q[1] + 8.700, go ? (full ? i + 1 : 'empty') : 'for ' + r.a, 3.700, '#3b2560') : '') + '</g>'; }
          if (d.tool === 'hook') { for (i = 0; i < Math.ceil(d.n / HL); i++) o += D.line(4, hookAt(i * HL)[1] - 0.500, 96, hookAt(i * HL)[1] - 0.500, '#e6c39a', 0.800); for (i = 0; i < d.n; i++) { q = hookAt(i); o += '<g ' + (fresh >= 0 && i >= fresh && !fx.calm ? 'class="k-pop"' : '') + '>' + D.path('M' + q[0] + ' ' + (q[1] - 0.500) + 'v2.200q0 1.700 1.300 1.700t1.300 -1.400', 'none', 'stroke="#c4cbe6" stroke-width=".8"') + (show && (i % 5 === 4 || i === d.n - 1) && !go ? K.txt(q[0], q[1] + (many ? 6.600 : 8), i + 1, 3.600, '#ffe27a') : '') + '</g>'; if (go && i < room) o += bat(q[0] + 0.600, q[1] + 1, many ? 0.780 : 0.980, COL[4], r.kind === 'hooks' ? 'sleep' : 'cold', r.kind === 'hooks' ? '' : 'class="k-shake" style="animation-iteration-count:6"'); } }
          if (d.tool) { o += D.rect(33, 101.500, 26, 19.500, '#fff0b8', 5, 'stroke="#d99a2b" stroke-width="1"') + P.at(46, 109, 0.860, TOOL[d.tool]()) + K.txt(46, 119.300, '+ 1', 4.600, '#6b3f0a'); if (show || go) o += P.plank(50, 97.800, 46, 6, d.n + (bed ? (d.n === 1 ? ' group of ' : ' groups of ') + r.a : ' more'), 4.200); }
          V.set(o);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (!X.help) return d.tool ? null : [48, 88]; if (!d.tool) return [r.tool === 'bed' ? 33 : 73, 116]; if (d.tool !== r.tool) return [92, 117]; return d.n > r.ans ? [16, 117] : d.n === r.ans ? null : d.tool === 'hook' && r.ans - d.n >= 5 ? [73, 117] : [50, 117]; },
        miss: function () {
          down = 1; var bed = d.tool === 'bed', i, left = bed ? r.b - d.n * r.a : r.m - d.n; for (i = 0; i < 6; i++) fx.fly(st, '', loose(i * 2), bed ? [20 + i * 10, 74] : hookAt(i), { html: flyer(COL[4]), size: 8, ms: 380 + i * 60, high: 6 }); fx.shake(st, 0.700);
          X.say(d.tool !== r.tool ? (bed ? 'Snug! But who is without a friend? Count bats, not beds.' : 'Brrr! So lonely. They want to sleep in groups like Luna\u2019s.') : left > 0 ? 'Hey! ' + left + (left === 1 ? ' bat has' : ' bats have') + ' no place to sleep!' : 'Creak... ' + (bed ? -left / r.a : -left) + ' empty. Who is missing?'); X.later(5200, function () { down = 0; X.say(X.askFor()); });
        },
        win: function () { down = 1; sound('ding'); for (var i = 0; i < 8; i++) fx.fly(st, '', loose(i * 2 % r.b), d.tool === 'bed' ? [18 + (i % 3) * 30, 72 + Math.floor(i / 3) * 10] : hookAt(i), { html: flyer(COL[4]), size: 8, ms: 380 + i * 60, high: 6 }); fx.boom(st, 'star', 50, 78, { n: 26 }); fx.punch(st, 50, 78, 1.050); [0, 1, 2].forEach(function (k) { X.sk.after(500 + k * 380, function () { fx.note(st, 26 + k * 24, 68 - k * 3, 'z z', '#cfe8ff'); }); }); X.say(['Everybody is snug. Shhh!', 'Good night! Mind the drool.', 'One of them snores in echo.', 'Sleep tight. Upside down!', 'All of them asleep. A record!'][X.index % 5]); if (X.index === X.total - 1) fx.finale(X, COL); }
      };
    }
  };

  var MODE = function (r) { return r.kind === 'beds' || r.kind === 'hooks' ? BED : VOICE; };
  S.shell.add('echocave', function (spec) {
    cave = LOOKS[spec.cave] ? spec.cave : 'violet'; var bed = (spec.rounds || []).some(function (o) { return o && o.small; });
    var of = function (k) { return function (G) { var m = MODE(G.r)[k]; return typeof m === 'function' ? m(G.r) : m; }; };
    return K.build('echocave', spec, {
      picks: ['🥭', '🍌', '🍇', '🍓', '🍑', '🍒'], pickKey: 'snacks', pickLabel: 'A snack for the bats', lines: ['Pick a snack for the bats!', bed ? 'Tickle the bat 3 times!' : 'Blow the horn 3 times!'], intro: 'Pick a snack for the bats.',
      host: '🦇', hostLabel: bed ? 'Mama bat' : 'Grumble the door', emoji: '🦇', done: bed ? 'Everybody sleeps!' : 'The cave band is complete!', last: 'Last one. You can do it!', askSize: 4.100, cheerAt: [50, 62],
      read: function (o, name) { var no = function (t) { fail('echocave', name + ' ' + t); }; return (o.kind === 'beds' || o.kind === 'hooks' ? BED : VOICE).read(o, no); },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'),
      tell: function (G, d) { return MODE(G.r).tell(G.r, d); }, steps: function (G, slip) { return MODE(G.r).steps(G.r, slip); }, check: function (r, d) { return MODE(r).check(r, d); }, trap: function (r, d) { return MODE(r).trap(r, d); }, ready: function (r, d) { return MODE(r).ready(r, d); },
      scene: function (X) { return MODE(X.r).scene(X); }
    });
  });
})();
