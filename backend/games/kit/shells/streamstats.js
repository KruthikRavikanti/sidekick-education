/* Sidekick game shell: streamstats. Stream Stats, a small live channel that grows (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   One channel, four shows. The game key `show` picks the show, and the show decides what the hands do:
     show: "wire"    Plug two of three name plates into the rig: the DIAL (what you set, independent) and the SCREEN (what follows, dependent).
                     { scene: "lawn", ind: "hours", dep: "pay", con: "$9 per hour", m: 9, unit: ["h", "$"], slip: "..." }   trap: the two plates swapped
                     scenes: fans lawn road tacos battery pool trays.   b: value at 0 (default 0), m may be negative
     show: "drones"  A drone hovers over every hour. Its height is the number in the table under it, and the equation says where it belongs.
                     { rule: ["p", "h", 9], give: "rule", trap: [0, 9, 10, 11] }      fly each drone to its height
                     { rule: ["p", "h", 5], give: "table", trap: [...] }              the table is given, the rule is not
                     { rule: ["p", "h", 6], give: "graph", trap: 12 }                 the drones are parked: tilt the laser until it hits them all. trap is a rate
                     xs: [0, 1, 2, 3] the table's inputs, step: one key press, top: the top of the sky, add: a start value
     show: "race"    Two or three channels, each told in its own way. Drag the cards: fastest growing on top. Then the race runs.
                     { chans: [{ e, n, m, b, as: "rule" | "table" | "graph" | "words", at: [0, 1, 2] }, ...], trap: [1, 0, 2] }   trap is an order, top first
     show: "rewind"  Two channels. Slide each one to where it was at hour 0, then rewind the tape.
                     { chans: [{...}, {...}], trap: [3, 4] }                          trap is the two rates read as starts
   Round keys: the ones above, and trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  show, title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), mascots (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice;
  var LIME = '#c8ff2e', PINK = '#ff4f9a', CYAN = '#39d5ff', GOLD = '#ffc53d', INKS = [CYAN, PINK, GOLD];

  var T = K.look('streamstats', { sound: 'chip|0', fx: 'zing', host: '🎧', sleek: { bg: ['#04141f', '#0a3a4a'], acc: LIME, acc2: PINK, pattern: 'none', crew: { style: 'curls', gear: 'phones', skin: '#c68a5e', top: '#ff4f9a' } }, art: function (p) {
    // a small studio: foam panels, a shelf of odd things, two light tubes, a big monitor on a desk
    var s = '', H = p.T, y = p.top, r, c, x, i, wall = P.grad(['#0b3547', '#06202d']), desk = P.grad(['#16323d', '#0a1a22']), bez = P.grad(['#20323c', '#0c161c']);
    s += wall.def + desk.def + bez.def + '<rect width="100" height="' + H + '" fill="' + wall.url + '"/>';
    for (r = 0; r < 9; r++) for (c = 0; c < 9; c++) { x = c * 13 + (r % 2 ? 6.5 : 0); i = r * 11.3; s += D.poly([[x, i - 7], [x + 6, i - 3.5], [x + 6, i + 3.5], [x, i + 7], [x - 6, i + 3.5], [x - 6, i - 3.5]], ['#0d3d51', '#0a3345', '#0f475d', '#0a2f40'][(r * 3 + c * 5) % 4]) + D.poly([[x, i - 7], [x + 6, i - 3.5], [x, i], [x - 6, i - 3.5]], '#ffffff', 'opacity=".035"'); }
    s += P.glow(4, y + 60, 30, LIME, 0.35) + P.glow(97, y + 60, 32, PINK, 0.42) + P.glow(50, y + 10, 50, CYAN, 0.12);
    s += D.rect(3, y - 1.2, 66, 1.6, '#1b4c5e', 0.6) + D.rect(3, y + 0.2, 66, 0.7, '#041019', 0.4);
    [['🌵', 9, 9], ['🎧', 21, 9], ['🧦', 33, 8.4], ['🪴', 45, 10], ['🍞', 57, 8]].forEach(function (q) { s += p.pic(q[0], q[1], y - 1.4 - q[2] / 2, q[2]); });
    s += D.rect(76, y - 13, 19, 8.4, '#06141c', 1.8, 'stroke="' + PINK + '" stroke-width=".7"') + '<g opacity=".95">' + K.txt(85.5, y - 7.2, 'ON AIR', 4.4, '#ffd3e6') + '</g>';
    s += D.rect(0.8, y + 24, 98.4, 74.6, bez.url, 3.4, 'stroke="#2f4a57" stroke-width=".5"') + D.rect(2.4, y + 25.6, 95.2, 71.4, '#061722', 2.2);
    return s + D.rect(0, y + 98.2, 100, H, desk.url) + D.rect(0, y + 98.2, 100, 0.9, LIME, 0, 'opacity=".85"') + P.glow(50, y + 99, 46, LIME, 0.2);
  } });

  var comma = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var WATCH = [3, 41, 820, 6400, 51000, 250000, 900000];
  // the chat. grandma_lou found the channel by accident and stayed
  var OPEN = [['grandma_lou', 'Hello dear. Is this the weather?'], ['grandma_lou', 'I brought my friend Pat.'], ['pat_from_choir', 'Which one of you is the weather?'], ['grandma_lou', 'The whole choir is watching now.'], ['choir_official', 'We wrote you a song about this.']];
  var YAY = [['pat_from_choir', 'I understood that one!'], ['grandma_lou', 'So clever. Still no weather.'], ['toast_fan_22', 'clip it clip it clip it'], ['pat_from_choir', 'I told my dentist about you.'], ['choir_official', '(singing) GRAPHS GRAPHS GRAPHS']];
  var OOPS = [['grandma_lou', 'Take your time, dear.'], ['toast_fan_22', 'plot twist!!'], ['pat_from_choir', 'My soup did that once.'], ['grandma_lou', 'Is that the cold front?']];
  // tap the chat and it goes on without you
  var SAGA = [['grandma_lou', 'Can everyone see my typing?'], ['pat_from_choir', 'Yes, Lou. Everyone in the world.'], ['grandma_lou', 'Then hello to my cat, Kevin.'], ['kevin', 'ggggggggggggggggg'], ['toast_fan_22', 'the cat has an account??'], ['kevin', 'hhhj;;'], ['choir_official', 'Practice is at six. Bring soup.'], ['grandma_lou', 'Kevin likes the graphs.'], ['pat_from_choir', 'I think WE are the weather.']];
  // runs step(0..1) over ms. It stops as soon as the child does something else
  function tween(X, ms, step, end) { if (fx.calm) { step(1); if (end) end(); return; } var w = X.wave, t0 = Date.now(); (function go() { if (X.wave !== w) return; var k = Math.min(1, (Date.now() - t0) / ms); step(k); if (k < 1) X.sk.after(30, go); else if (end) end(); })(); }
  // the frame every show is drawn in: LIVE, the mascot, how many watch, and one line of chat
  function bar(X, M) {
    var n = Math.round(M.watch), s = D.rect(5, 27.4, 11.4, 4.6, '#ff3b4e', 1.4) + '<g class="k-glow">' + D.circ(7.3, 29.7, 0.75, '#ffffff') + '</g>' + K.txt(12.2, 30.9, 'LIVE', 3, '#ffffff') + D.pic(X.pick(), 20.4, 29.7, 5) + K.txt(95, 31, comma(n) + ' watching', 3.4, '#cfeaf5', 'end');
    if (M.chat) s += D.rect(4, 91.2, 92, 5.2, '#0c2a39', 1.6) + '<text x="6" y="94.900" font-size="3.150" font-weight="600" font-family="Lexend,Fredoka,sans-serif" fill="#e6f5fb"><tspan fill="' + (/lou|kevin/.test(M.chat[0]) ? GOLD : /pat/.test(M.chat[0]) ? CYAN : '#ff8fc0') + '" font-weight="700">' + M.chat[0] + '</tspan><tspan dx="1.400">' + M.chat[1] + '</tspan></text>';
    return s;
  }

  /* ---------------------------------------------------------------- the little places on the wire show. k: how far the dial is turned, 0 to 5. All 92 wide, 26 tall, from (4, 34) */
  var seg = function (i) { return 8 + i * 17.4; };
  // thing number i pops up as hour i ends
  var up = function (k, i, x, y, body) { var q = Math.max(0, Math.min(1, (k - i - 0.7) / 0.3)); return q > 0.02 ? '<g transform="translate(' + nice(x) + ' ' + nice(y) + ') scale(' + nice(q) + ') translate(' + nice(-x) + ' ' + nice(-y) + ')">' + body + '</g>' : ''; };
  var PLACE = {
    fans: function (k) { var g = P.grad(['#1b1147', '#4a1f6e']), s = g.def + D.rect(4, 34, 92, 26, g.url) + D.rect(4, 55.6, 92, 4.4, '#140c30'), i; for (i = 0; i < 5; i++) s += P.beam(seg(i) + 8, 33, seg(i) + 8, 58, 15, i < k ? ['#ff8fc0', '#8fe6ff', '#fff0a8', '#c8ff2e', '#ffb199'][i] : '#3a2a66') + D.oval(seg(i) + 8, 57.6, 6.6, 0.9, 'rgba(255,255,255,.08)') + up(k, i, seg(i) + 8, 58, P.crowd(seg(i) - 0.4, 55.4, 17, 4, true, 7 + i * 13)); return s; },
    lawn: function (k) { var g = P.grad(['#8fdcff', '#d8f5ff']), s = g.def + D.rect(4, 34, 92, 14, g.url) + P.house(13, 47.6, 0.72, '#fff1d6', '#e4572e') + P.tree(88, 47.6, 0.62), i, x = 5 + k * 18; for (i = 0; i < 5; i++) { s += D.rect(4 + i * 18.4, 47.4, 18.5, 12.6, i % 2 ? '#2f8f45' : '#287f3d') + P.grass(4.4 + i * 18.4, 51.4, 17.6, '#1d6b31', 9) + P.grass(4.4 + i * 18.4, 57.4, 17.6, '#1d6b31', 9); } s += D.rect(4, 47.4, Math.max(0, x - 4), 12.6, '#8fd65f'); for (i = 0; i < 5; i++) s += up(k, i, 13 + i * 18.4, 53.6, P.coin(13 + i * 18.4, 53.6, 3.4, '$')); return s + '<g transform="translate(' + nice(Math.min(90, x)) + ' 56.500)">' + D.line(-3, -2.4, -8, -9, '#39424e', 0.9) + D.rect(-4.4, -4.6, 9, 4.6, '#e63946', 1.4) + D.rect(-1.6, -6.6, 4, 2.4, '#39424e', 0.8) + D.circ(-3, 0.4, 1.6, '#20262e') + D.circ(3.4, 0.4, 1.6, '#20262e') + '</g>'; },
    road: function (k) { var g = P.grad(['#ffb27a', '#ffe1b8']), s = g.def + D.rect(4, 34, 92, 26, g.url) + P.sun(76, 41, 3.6, '#ffd966') + P.mountain(26, 52, 40, 12, '#c06a5a', false) + P.mountain(62, 52, 48, 10, '#a95a55', false) + D.rect(4, 51.4, 92, 8.6, '#3b3f4a'), i; for (i = 0; i < 9; i++) s += D.rect(6 + i * 10.4, 55.3, 5, 0.8, '#ffe9a8', 0.3); for (i = 1; i <= 5; i++) s += D.line(6 + i * 16, 51.4, 6 + i * 16, 46.8, '#5a4636', 0.7) + D.rect(2.6 + i * 16, 43.6, 6.8, 4, i <= k + 0.02 ? '#1fa866' : '#2f6b52', 0.7) + K.txt(6 + i * 16, 46.8, i, 3.2, '#ffffff'); return s + P.car(Math.min(90, 11 + k * 15.4), 58.6, 0.72, '#ff4f9a'); },
    tacos: function (k) { var g = P.grad(['#5b2333', '#3a1524']), s = g.def + D.rect(4, 34, 92, 26, g.url) + D.rect(4, 53.6, 92, 6.4, '#a5633c') + D.rect(4, 53.6, 92, 1, '#c98050'), i; for (i = 0; i < 5; i++) s += D.poly([[4 + i * 18.4, 34], [22.4 + i * 18.4, 34], [22.4 + i * 18.4, 38], [4 + i * 18.4, 38]], i % 2 ? '#ffe9c9' : '#e4572e') + D.oval(13 + i * 18.4, 54, 7, 1.5, '#f3e7d8') + up(k, i, 13 + i * 18.4, 53, D.pic('🌮', 13 + i * 18.4, 48.6, 11.5)); return s; },
    battery: function (k) { var c = k > 3.6 ? '#ff5a4f' : k > 2 ? '#ffc53d' : '#5ee06a', w = 60 * (1 - k * 0.2), g = P.grad(['#23304d', '#121a30']), s = g.def + D.rect(4, 34, 92, 26, g.url) + D.rect(16, 39, 64, 16, '#0a0f1f', 3, 'stroke="#8fa3c8" stroke-width="1.1"') + D.rect(81, 44, 3.4, 6, '#8fa3c8', 1) + D.rect(18, 41, w, 12, c, 1.8), i; for (i = 1; i < 5; i++) s += D.line(18 + i * 12, 41, 18 + i * 12, 53, '#0a0f1f', 0.7); return s + P.face(18 + Math.max(6, w / 2), 45.4, 1, k > 4.6 ? 'sleep' : k > 3 ? 'sad' : 'happy', '#0a1a10'); },
    pool: function (k) { var g = P.grad(['#bfeaff', '#eafaff']), s = g.def + D.rect(4, 34, 92, 26, g.url) + D.rect(12, 38.6, 76, 21.4, '#dfe9ef', 1) + D.rect(14, 38.6, 72, 19.6, '#7fb2c6'), h = k * 3.5; s += (h > 0.2 ? P.water(14, 58.2 - h, 72, h, '#1f9fe0') : '') + D.path('M94 36h-10v4', 'none', 'stroke="#39424e" stroke-width="2.200"') + (k > 0 && k < 5 ? D.rect(83.2, 40, 1.7, Math.max(0, 17.6 - h), '#7fd4ff', 0.6) : ''); for (var i = 1; i <= 5; i++) s += D.line(14, 58.2 - i * 3.5, 17, 58.2 - i * 3.5, '#ffffff', 0.5); return s + D.pic('🦆', 46, Math.min(55.6, 55 - h), 7.4, 'class="k-bob"'); },
    trays: function (k) { var g = P.grad(['#ffe0b8', '#ffc98a']), s = g.def + D.rect(4, 34, 92, 26, g.url), i, j; for (i = 0; i < 5; i++) { s += D.rect(5.6 + i * 18, 41, 16.4, 16.4, '#8892a6', 1.6) + D.rect(6.8 + i * 18, 42.2, 14, 14, '#aeb8cb', 1); var q = ''; for (j = 0; j < 4; j++) q += D.pic('🍪', 10.5 + i * 18 + (j % 2) * 6.8, 45.8 + Math.floor(j / 2) * 6.8, 6); s += up(k, i, 14 + i * 18, 49, q); } return s; }
  };

  /* ---------------------------------------------------------------- the channel cards: one rule, four ways to tell it. Drawn in a box w by h from (0, 0). hint: mark the rate; start: mark hour 0 */
  function ruleText(c) { return c.m === 0 ? 'y = ' + c.b : 'y = ' + (c.flip && c.b ? c.b + (c.m < 0 ? ' − ' : ' + ') + (Math.abs(c.m) === 1 ? '' : Math.abs(c.m)) + 'x' : (c.m === 1 ? '' : c.m === -1 ? '−' : c.m < 0 ? '−' + -c.m : c.m) + 'x' + (c.b ? ' + ' + c.b : '')); }
  function face(c, w, h, o) {
    var s = '', ink = T.ink, i, x0, cw, at = c.at || [0, 1, 2], y = function (x) { return c.m * x + c.b; }, m = Math.abs(c.m), sg = c.m < 0 ? '−' : '+';
    if (c.as === 'rule') { s += K.txt(w / 2, h / 2 + (o.hint || o.start ? 0.6 : 2.4), ruleText(c), Math.min(7, (w - 3) / ruleText(c).length / 0.56), ink); if (o.hint) s += K.txt(w / 2, h - 1.4, sg + m + ' for every hour', 3.5, LIME); if (o.start) s += K.txt(w / 2, h - 1.4, 'x = 0 leaves ' + c.b, 3.5, LIME); }
    if (c.as === 'words') { var t = c.text || (c.b ? ['Began with ' + c.b + (c.b === 1 ? ' fan.' : ' fans.'), (c.m < 0 ? 'Loses ' : 'Gains ') + m + ' an hour.'] : ['Began with no fans.', 'Gains ' + m + ' an hour.']); t.forEach(function (q, j) { s += K.txt(w / 2, h / 2 - 1 + j * 5 - (o.hint || o.start ? 1 : 0), q, Math.min(4, w / q.length / 0.56), o.hint && j === 1 || o.start && j === 0 ? LIME : ink); }); }
    if (c.as === 'table') {
      cw = Math.min(11, (w - 8) / at.length); x0 = (w - 7 - cw * at.length) / 2 + 7; var y1 = h / 2 - 6.2 + (o.hint ? 2 : 0);
      s += D.rect(x0 - 7, y1, 7 + cw * at.length, 11.6, 'rgba(255,255,255,.07)', 1.4, 'stroke="rgba(255,255,255,.28)" stroke-width=".3"') + D.line(x0 - 7, y1 + 5.8, x0 + cw * at.length, y1 + 5.8, 'rgba(255,255,255,.28)', 0.3) + K.txt(x0 - 3.6, y1 + 4.3, 'x', 3.8, T.soft) + K.txt(x0 - 3.6, y1 + 10.2, 'y', 3.8, T.soft);
      at.forEach(function (x, j) { s += D.line(x0 + cw * j, y1, x0 + cw * j, y1 + 11.6, 'rgba(255,255,255,.2)', 0.3) + K.txt(x0 + cw * (j + 0.5), y1 + 4.3, x, 3.8, T.soft) + K.txt(x0 + cw * (j + 0.5), y1 + 10.2, String(y(x)).replace('-', '−'), 4.4, ink); if (o.hint && j) s += D.path('M' + (x0 + cw * (j - 0.5)) + ' ' + (y1 - 0.5) + 'q' + cw / 2 + ' -3.400 ' + cw + ' 0', 'none', 'stroke="' + LIME + '" stroke-width=".6"') + K.txt(x0 + cw * j, y1 - 2.6, sg + Math.abs(y(x) - y(at[j - 1])), 3.2, LIME); });
    }
    if (c.as === 'graph') {
      cw = Math.min(9, (w - 5) / 4); x0 = w / 2 - 2 * cw + 0.6; var top = Math.max(y(0), y(at[at.length - 1]), 1), yb = h - 3.6, u = (h - 8) / top, xe = Math.min(3.8, c.m > 0 ? (top * 1.14 - c.b) / c.m : 3.8); for (i = 0; i <= 4; i++) s += D.line(x0 + i * cw, yb, x0 + i * cw, 2, 'rgba(255,255,255,.12)', 0.3) + K.txt(x0 + i * cw, h - 0.4, i, 2.9, T.soft);
      s += D.line(x0, yb, x0 + 4 * cw, yb, T.soft, 0.5) + D.line(x0, yb, x0, 1.6, T.soft, 0.5) + D.line(x0 + at[0] * cw, yb - y(at[0]) * u, x0 + xe * cw, yb - y(xe) * u, c.c, 0.9);
      at.forEach(function (x) { s += D.circ(x0 + x * cw, yb - y(x) * u, 1.15, '#ffffff'); s += '<g style="paint-order:stroke" stroke="#0c2a39" stroke-width="1">' + K.txt(x0 + x * cw + (x ? -1.6 : 1.8), yb - y(x) * u + (x ? -1 : y(0) * u > 3.6 && c.m > 0 ? 3.6 : 0.4), '(' + x + ', ' + y(x) + ')', 3.1, ink, x ? 'end' : 'start') + '</g>'; });
      if (o.hint) s += K.txt(w - 1, h / 2 + 1, '', 3, LIME) + D.path('M' + (x0 + at[0] * cw) + ' ' + (yb - y(at[0]) * u) + 'h' + cw * (at[1] - at[0]) + 'V' + (yb - y(at[1]) * u), 'none', 'stroke="' + LIME + '" stroke-width=".6" stroke-dasharray="1.200 .8"');
    }
    return s;
  }
  function chan(c, i, nm) { var ok = c && typeof c.m === 'number' && typeof c.b === 'number' && /^(rule|table|graph|words)$/.test(c.as) && c.n && c.e; if (!ok) fail('streamstats', nm + ': every channel needs e (emoji), n (name), m (rate), b (start) and as (rule, table, graph or words)'); return { e: c.e, n: c.n, m: c.m, b: c.b, as: c.as, at: c.at, flip: !!c.flip, text: c.text, c: INKS[i] }; }
  var DRONE = function (x, y, c, on) { return D.path('M' + nice(x - 1.6) + ' ' + nice(y) + 'L' + nice(x - 3.4) + ' ' + nice(y - 1.4) + 'M' + nice(x + 1.6) + ' ' + nice(y) + 'L' + nice(x + 3.4) + ' ' + nice(y - 1.4), 'none', 'stroke="#dfe8f0" stroke-width=".7"') + D.oval(x - 3.4, y - 1.8, 2.5, 0.5, 'rgba(255,255,255,.75)') + D.oval(x + 3.4, y - 1.8, 2.5, 0.5, 'rgba(255,255,255,.75)') + (on ? D.circ(x, y, 3.2, c, 'opacity=".4"') : '') + D.circ(x, y, 1.9, c) + D.circ(x, y, 0.9, '#ffffff'); };

  var SHOWS = {};
  /* ================================================================ show 1: wire */
  var bareName = function (t) { return t.replace(/^\w, /, ''); }, many = function (t) { return /s$/.test(bareName(t)); }, big1 = function (t) { t = bareName(t); return t.charAt(0).toUpperCase() + t.slice(1); };
  SHOWS.wire = {
    read: function (o, nm) { if (!PLACE[o.scene] || !o.ind || !o.dep || !o.con || typeof o.m !== 'number') fail('streamstats', nm + ' needs scene, ind, dep, con and m'); return { scene: o.scene, ind: o.ind, dep: o.dep, con: o.con, m: o.m, b: o.b || 0, k: o.each || 1, unit: o.unit || ['', ''], eq: o.eq || '', slip: o.slip || '', words: { ind: o.ind, dep: o.dep, con: o.con } }; },
    data: function () { return { set: '', fol: '' }; },
    say: function () { return 'Drag one plate to the dial and one to the screen. One plate stays out.'; },
    ask: function () { return 'What do you set, and what follows?'; },
    action: 'Go live',
    how: function (r) { return ['You choose the ' + bareName(r.ind) + '. Put it on the dial.', { at: 1, say: 'The ' + bareName(r.dep) + ' will follow. Put it on the screen.' }]; },
    lesson: function (r) { return ['One of them you choose. The other happens because of it.', 'You choose the ' + bareName(r.ind) + '. Then the ' + bareName(r.dep) + (many(r.dep) ? ' follow.' : ' follows.'), 'Put the ' + bareName(r.ind) + ' on the dial. The number that never changes stays out.']; },
    win: function (r) { return big1(r.dep) + (many(r.dep) ? ' depend on ' : ' depends on ') + bareName(r.ind) + '.'; },
    why: function (r) { return 'Ask which one makes the other change. Here that is ' + bareName(r.ind) + '. Put it on the dial.'; },
    steps: function (r, slip) { return [{ drag: 'ind', to: slip ? 'fol' : 'set' }, { drag: 'dep', to: slip ? 'set' : 'fol' }]; },
    check: function (r, d) { return d.set === 'ind' && d.fol === 'dep'; }, trap: function (r, d) { return d.set === 'dep' && d.fol === 'ind'; }, ready: function (r, d) { return !!(d.set && d.fol); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, k = 0, turn = 0, plates = {}, formal = X.teach < 1 && !X.help;
      var box = function (o) { var z = st.zone(o); if (X.step() < 2) z.el.style.visibility = 'hidden'; return z; };
      var tray = box({ id: 'tray', x: 2, y: 100, w: 96, h: 14, look: 'ghost', layout: 'row', gap: 1.4, pad: 0.6, label: 'Name plates', showLabel: false }), set = box({ id: 'set', x: 5, y: 65.6, w: 38, h: 12.4, look: 'ghost', capacity: 1, swap: true, label: 'The dial: you set this', showLabel: false }), fol = box({ id: 'fol', x: 57, y: 65.6, w: 38, h: 12.4, look: 'ghost', capacity: 1, swap: true, label: 'The screen: this follows', showLabel: false });
      K.mix(['ind', 'dep', 'con'], 'w' + X.index + r.ind).forEach(function (id) { var t = r.words[id]; plates[id] = X.g(st.sprite({ id: id, html: '<div class="lk-key" style="font-size:' + Math.min(4, 30 / t.length / 0.58).toFixed(2) + 'cqw;line-height:1.05;text-align:center"><span>' + t + '</span></div>', w: 31, h: 10.6, x: 50, y: 107, z: 12, drag: true, zone: 'tray', label: t })); });
      st.on('change', function () { var a = set.sprites[0], b = fol.sprites[0], na = a ? a.id : '', nb = b ? b.id : ''; if (na === d.set && nb === d.fol) return; d.set = na; d.fol = nb; d.moved = !!(na || nb); X.wave += 1; k = turn = 0; M.chat = null; sound('pop'); if (na && nb) { sound('ding'); fx.boom(st, 'spark', 50, 71, { n: 14, colors: [LIME, '#ffffff'] }); } X.say(X.askFor()); X.draw(); });
      var right = function () { return d.set === 'ind' && d.fol === 'dep'; }, both = function () { return !!(d.set && d.fol); };
      K.touch(st, { x: 4, y: 78.6, w: 42, h: 12, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && both() && (X.teach > 0 || X.help); }, at: function () { return [8 + turn * 6.4, 86]; }, value: function () { return turn; }, want: function (px) { return Math.max(0, Math.min(5, Math.round((px - 8) / 6.4))); }, set: function (v) { turn = v; if (right()) k = v; sound(right() ? 'tick' : 'no'); if (!right()) X.say(d.set === 'con' || d.fol === 'con' ? 'That number never changes. Leave it out.' : r.slip); X.draw(); } });
      var run = function (ok, end) { turn = 0; k = 0; tween(X, 1500, function (q) { turn = q * 5; k = ok ? q * 5 : 0; X.draw(); }, end); };
      return {
        begin: function () { [tray, set, fol].forEach(function (z) { z.el.style.visibility = ''; }); },
        draw: function () {
          var s = '', i, on = both(), ok = right(), ang = -130 + turn * 52, v = r.b + r.m * Math.floor(k + 1e-6), show = function (n, q) { var a = comma(Math.round(n * 10) / 10); return r.unit[q] === '$' ? '$' + a : a + (r.unit[q] === '%' ? '%' : r.unit[q] ? ' ' + r.unit[q] : ''); };
          s += '<clipPath id="ssc"><rect x="4" y="34" width="92" height="26" rx="2.400"/></clipPath><g clip-path="url(#ssc)">' + PLACE[r.scene](k) + '</g>' + D.rect(4, 34, 92, 26, 'none', 2.4, 'stroke="rgba(255,255,255,.3)" stroke-width=".4"');
          if (r.eq) s += D.rect(50 - r.eq.length * 1.55 - 3, 35.4, r.eq.length * 3.1 + 6, 8.4, 'rgba(4,20,31,.9)', 2) + K.txt(50, 41.8, r.eq, 5.6, LIME);
          [[5, 'set', LIME, formal ? 'independent' : 'You set this'], [57, 'fol', PINK, formal ? 'dependent' : 'This follows']].forEach(function (q) { s += K.txt(q[0] + 19, 64.2, q[3], 3.5, q[2]) + D.rect(q[0], 65.6, 38, 12.4, d[q[1]] ? P.mix(q[2], '#061722', 0.72) : 'rgba(255,255,255,.05)', 2.2, 'stroke="' + q[2] + '" stroke-width=".6"' + (d[q[1]] ? '' : ' stroke-dasharray="2 1.500"')); });
          s += D.arrow(44.6, 71.8, 55.6, 71.8, on ? '#ffffff' : 'rgba(255,255,255,.35)', 0.9); if (on && ok && turn > 0) s += '<g class="k-glow">' + D.circ(47 + (turn * 2.2) % 7, 71.8, 1.3, LIME) + '</g>';
          // the dial and the screen
          s += D.line(8, 86, 40, 86, on ? LIME : 'rgba(255,255,255,.18)', 1.2); for (i = 0; i <= 5; i++) s += D.circ(8 + i * 6.4, 86, 0.8, on ? '#eaffb0' : 'rgba(255,255,255,.3)');
          if (on) { s += D.circ(8 + turn * 6.4, 86, 2.6, LIME) + D.circ(8 + turn * 6.4, 86, 1, '#0c2a39'); s += K.txt(24, 82.4, d.set === 'con' ? 'stuck' : show(ok ? k * r.k : turn, ok ? 0 : 1).replace(/^(\d+)\.\d+/, '$1'), 4, '#ffffff'); }
          s += D.rect(57, 79.4, 38, 10.4, '#02090e', 1.8, 'stroke="' + (on ? PINK : 'rgba(255,255,255,.18)') + '" stroke-width=".5"'); if (!on) s += K.txt(24, 83.4, 'the dial', 3.5, T.soft) + K.txt(76, 86, 'the screen', 3.5, T.soft); if (on) s += ok ? K.txt(76, 87, show(Math.round(v), 1), 6, '#ffd3e6') : K.txt(76, 86.3, turn > 0 ? 'nothing happens' : '...', 3.6, '#ffd3e6');
          V.set(bar(X, M) + s);
        },
        point: function () { if (X.teach < 1 && !X.help) return null; if (!d.set && !d.fol || d.set === 'dep' || d.set === 'con') { if (d.set && d.set !== 'ind') return [24, 72]; return [plates.ind.x, 107]; } if (d.set === 'ind' && d.fol !== 'dep') return X.teach >= 2 || X.help ? [plates.dep.x, plates.dep.y] : null; return null; },
        miss: function () { var rev = d.set === 'dep' && d.fol === 'ind'; X.say(d.set === 'con' || d.fol === 'con' ? 'That number never changes. Leave it out.' : r.slip); fx.shake(st, 0.8); run(false); X.later(4200, function () { turn = 0; X.say(X.askFor()); }); if (rev) sound('no'); },
        win: function () { run(true, function () { fx.boom(st, 'confetti', 76, 84, { n: 30, colors: [LIME, PINK, '#ffffff'] }); }); X.say(X.index === X.total - 1 ? 'The whole rig runs itself. Beautiful.' : 'It runs! Turn one, the other follows.'); }
      };
    }
  };

  /* ================================================================ show 2: drones */
  SHOWS.drones = {
    read: function (o, nm) {
      var R = o.rule; if (!Array.isArray(R) || typeof R[2] !== 'number') fail('streamstats', nm + ' needs rule: ["p", "h", 9]'); var xs = o.xs || [0, 1, 2, 3], b = o.add || 0, ans = xs.map(function (x) { return nice(R[2] * x + b); }), tilt = o.give === 'graph', step = o.step || 1, top = o.top || Math.max.apply(null, ans.concat(tilt ? [] : o.trap || [])) + step;
      if (!/^(rule|table|graph)$/.test(o.give)) fail('streamstats', nm + ' needs give: rule, table or graph'); if (tilt ? !(o.trap > 0) || o.trap === R[2] : !Array.isArray(o.trap) || o.trap.length !== xs.length || o.trap.join() === ans.join() || ans.concat(o.trap).some(function (v) { return v < 0 || v > top || Math.abs(v / step - Math.round(v / step)) > 1e-6; })) fail('streamstats', nm + ': trap must be ' + (tilt ? 'another rate' : 'one height for every input, in steps of ' + step + ' up to ' + top));
      return { y: R[0], x: R[1], m: R[2], b: b, xs: xs, ans: ans, give: o.give, tilt: tilt, trap: o.trap, step: step, top: top, tick: o.tick || (top > 32 ? 10 : top > 18 ? 5 : top > 9 ? 2 : 1), of: o.of || ['hours', 'pay'], cap: tilt ? Math.max(o.trap, R[2]) + 1 : 0 };
    },
    data: function (r) { return r.tilt ? { m: 0 } : { v: r.xs.map(function () { return 0; }), col: r.xs[0] === 0 && !r.b ? 1 : 0 }; },
    say: function (r) { return r.tilt ? 'Drag the laser up until it hits every drone.' : 'Drag each drone up. The number under it is its height.'; },
    ask: function (r) { return r.tilt ? 'Find the rule for these drones: ' + r.y + ' = ? × ' + r.x : r.give === 'table' ? 'Fly the drones to the numbers in the table.' : 'Fly the drones so they follow ' + r.y + ' = ' + r.m + r.x + (r.b ? ' + ' + r.b : '') + '.'; },
    action: function (r) { return r.tilt ? 'Fire the laser' : 'Start the show'; },
    how: function (r) { return r.tilt ? ['The drones are parked. The pink line is your laser.', 'Tilt it up until it hits every drone.'] : ['The table hangs under the drones: ' + r.x + ' on top, ' + r.y + ' below.', 'Pull each drone up to the number that belongs there.']; },
    lesson: function (r) { var i = 1, x = r.xs[i], v = r.ans[i], b = r.b ? ' + ' + r.b : ''; return r.tilt ? ['Look at two drones next to each other. It goes up ' + r.m + '.', 'One step to the right, ' + r.m + ' more. Every time.', 'So the rule is ' + r.m + ' × ' + r.x + '. Tilt the laser to ' + r.m + '.'] : r.give === 'table' ? ['Every drone hangs right above its number in the table.', 'Under ' + x + ' the table says ' + v + '. So that drone flies at ' + v + '.'] : ['Every drone obeys the rule ' + r.y + ' = ' + (r.m === 1 ? '' : r.m) + r.x + b + '.', 'Where ' + r.x + ' is ' + x + ': ' + r.m + ' × ' + x + b + ' = ' + v + '. Fly it to ' + v + '.', 'All the drones that obey one rule make one straight line.']; },
    win: function (r) { return r.y + ' = ' + r.m + r.x + (r.b ? ' + ' + r.b : '') + ': the rule, the table and the line all say the same thing.'; },
    why: function (r) { return r.tilt ? 'One step to the right goes up ' + r.m + '. That is the number in the rule.' : r.give === 'table' ? 'Each drone hangs right above its number. Fly it exactly that high.' : 'Put each ' + r.x + ' into the rule. ' + r.m + ' × ' + r.xs[r.xs.length - 1] + (r.b ? ' + ' + r.b : '') + ' = ' + r.ans[r.ans.length - 1] + '.'; },
    steps: function (r, slip) { if (r.tilt) return [{ tap: 'more', times: slip ? r.trap : r.m }]; var want = slip ? r.trap : r.ans, out = [], i, from = r.xs[0] === 0 && !r.b ? 1 : 0; for (i = from; i < want.length; i++) { if (i > from) out.push({ tap: 'next' }); var n = Math.round(want[i] / r.step); while (n > 0) { out.push({ tap: 'more', times: Math.min(20, n) }); n -= 20; } } return out; },
    check: function (r, d) { return r.tilt ? d.m === r.m : d.v.join() === r.ans.join(); }, trap: function (r, d) { return r.tilt ? d.m === r.trap : d.v.join() === r.trap.join(); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, n = r.xs.length, x0 = 19, gap = 70 / (n - 1), yb = 74, yt = 43, u = (yb - yt) / r.top, px = function (i) { return x0 + i * gap; }, beam = -1, bad = -1, span = r.xs[n - 1] - r.xs[0];
      var val = function (i) { return r.tilt ? nice(d.m * r.xs[i] + r.b) : d.v[i]; }, hy = function (v) { return yb - v * u; };
      var put = function (i, v) { d.col = i; d.v[i] = v; d.moved = true; bad = -1; beam = -1; };
      if (r.tilt) {
        X.key('less', '− 1', 28, 34, false, 'Lower the laser', function () { if (d.m <= 0) { sound('no'); return; } d.m -= 1; d.moved = true; beam = -1; sound('tick'); }, 4.6, 107); X.key('more', '+ 1', 72, 34, false, 'Raise the laser', function () { if (d.m >= r.cap) { sound('no'); return; } d.m += 1; d.moved = true; beam = -1; sound('pop'); }, 4.6, 107);
        K.touch(st, { x: 12, y: 40, w: 86, h: 38, z: 8, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy; }, at: function () { return [94, Math.max(43, hy(val(n - 1)))]; }, value: function () { return d.m; }, want: function (x, y) { return Math.max(0, Math.min(r.cap, Math.round((yb - y) / u / r.xs[n - 1]))); }, set: function (v) { d.m = v; d.moved = true; beam = -1; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      } else {
        X.key('prev', '◀', 11, 16, false, 'The drone to the left', function () { d.col = Math.max(0, d.col - 1); sound('tick'); }, 4.6, 107); X.key('less', '− ' + r.step, 36, 26, false, 'Down ' + r.step, function () { if (d.v[d.col] <= 0) { sound('no'); return; } put(d.col, nice(d.v[d.col] - r.step)); sound('tick'); }, 4.6, 107); X.key('more', '+ ' + r.step, 64, 26, false, 'Up ' + r.step, function () { if (d.v[d.col] >= r.top) { sound('no'); return; } put(d.col, nice(d.v[d.col] + r.step)); sound('pop'); }, 4.6, 107); X.key('next', '▶', 89, 16, false, 'The drone to the right', function () { d.col = Math.min(n - 1, d.col + 1); sound('tick'); }, 4.6, 107);
        K.touch(st, { x: 12, y: 40, w: 86, h: 40, z: 8, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy; }, at: function () { return [px(d.col), Math.min(yb + 1, hy(d.v[d.col]) + 5)]; }, value: function () { return d.col * 1000 + d.v[d.col]; }, want: function (x, y) { var i = Math.max(0, Math.min(n - 1, Math.round((x - x0) / gap))); return i * 1000 + Math.max(0, Math.min(r.top, nice(Math.round((yb - y) / u / r.step) * r.step))); }, set: function (v) { put(Math.floor(v / 1000), nice(v % 1000)); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      }
      var fire = function (end) { beam = 0; tween(X, 1100, function (q) { beam = q; X.draw(); }, end); };
      return {
        draw: function () {
          var s = '', i, won = X.won(), sky = P.grad(['#0a1030', '#1d2a63', '#5b3a7a']), help = X.teach >= 2 || X.help, c = r.tilt ? CYAN : LIME;
          s += sky.def + '<clipPath id="ssd"><rect x="4" y="33.600" width="92" height="42" rx="2"/></clipPath><g clip-path="url(#ssd)">' + D.rect(4, 33.6, 92, 42, sky.url); for (i = 0; i < 26; i++) s += D.circ(5 + (i * 37) % 90, 35 + (i * 23) % 26, 0.22 + (i % 3) * 0.1, '#ffffff', 'opacity=".7"');
          [[8, 9, 8], [21, 8, 12], [36, 10, 7], [47, 7, 14], [61, 11, 8], [73, 8, 11], [86, 10, 7]].forEach(function (q, j) { s += P.tower(q[0], yb + 1.6, q[1], q[2], '#26326b', won ? 0.9 : 0.35, 3 + j); });
          for (i = 0; i <= r.top; i += r.tick) s += D.line(13.6, hy(i), 96, hy(i), 'rgba(255,255,255,' + (i ? '.13' : '.6') + ')', i ? 0.3 : 0.5) + K.txt(12.4, hy(i) + 1.1, i, 3, '#cfe0ff', 'end');
          s += D.text(8.4, 39.4, r.y, 4.4, LIME, 'middle', '#121b45') + D.text(94, yb - 1.4, r.x, 4.4, LIME, 'middle', '#121b45');
          // the laser: in the tilt round it is the child's own line. In the others it is fired through the drones
          if (r.tilt) s += D.line(px(0), hy(r.b), px(n - 1) + 6, hy(r.b + d.m * (r.xs[n - 1] + 6 / gap * span / (n - 1))), PINK, 0.9, won ? '' : 'stroke-dasharray="2 1.400"');
          if (beam >= 0) { var pts = [], q; for (i = 0; i < n; i++) { q = beam * (n - 1); if (i <= q) pts.push([px(i), hy(r.tilt ? r.ans[i] : d.v[i])]); else { var a = i - 1, f = q - a; if (f > 0) pts.push([px(a) + gap * f, hy((r.tilt ? r.ans[a] : d.v[a]) + ((r.tilt ? r.ans[i] : d.v[i]) - (r.tilt ? r.ans[a] : d.v[a])) * f)]); break; } } if (won && beam >= 1) pts.push([97, hy(r.b + r.m * (r.xs[n - 1] + (97 - px(n - 1)) / gap * span / (n - 1)))]); if (!r.tilt || won) { var dd = pts.map(function (z, j) { return (j ? 'L' : 'M') + nice(z[0]) + ' ' + nice(z[1]); }).join(''); s += D.path(dd, 'none', 'stroke="' + c + '" stroke-width="3.400" opacity=".28"') + D.path(dd, 'none', 'stroke="#ffffff" stroke-width="1"'); } }
          for (i = 0; i < n; i++) { var y = hy(r.tilt ? r.ans[i] : d.v[i]), sel = !r.tilt && i === d.col && !won; s += P.beam(px(i), y + 1, px(i), yb + 0.6, 7, bad === i ? '#ff8a6b' : sel ? LIME : '#9fdcff') + DRONE(px(i), y, bad === i ? '#ff6b5a' : sel || won ? LIME : CYAN, sel || won); if (sel || r.tilt === false && (help || won)) s += D.text(px(i) + (i === n - 1 ? -5 : 4.6), Math.max(43, y - 2.6), d.v[i], 3.8, '#ffffff', i === n - 1 ? 'end' : 'start', '#121b45'); }
          s += '</g>';
          // the rule, on its own strip, worked out for the drone in hand
          var known = r.give === 'rule' || won, i0 = r.tilt ? n - 1 : d.col, top = r.y + ' = ' + (r.tilt && !won ? d.m + ' × ' : known ? (r.m === 1 ? '' : r.m) : '? × ') + r.x + (r.b ? ' + ' + r.b : ''), hot = help && !won && !r.tilt && known;
          s += D.rect(25.6, 32.4, 48.8, 7.6, 'rgba(4,20,31,.92)', 2, 'stroke="' + (r.tilt ? PINK : LIME) + '" stroke-width=".5"') + K.txt(50, 38, hot ? r.m + ' × ' + r.xs[i0] + (r.b ? ' + ' + r.b : '') + ' = ' + (d.v[i0] === r.ans[i0] ? r.ans[i0] : '?') : top, 4.8, r.tilt ? '#ffd3e6' : '#eaffb0');
          // the table: every number stands right under its drone
          s += D.rect(4, 77, 92, 13, 'rgba(255,255,255,.06)', 1.6, 'stroke="rgba(255,255,255,.25)" stroke-width=".3"') + D.line(4, 83.2, 96, 83.2, 'rgba(255,255,255,.25)', 0.3) + K.txt(9, 81.6, r.x, 4, T.soft) + K.txt(9, 88.3, r.y, 4, T.soft);
          for (i = 0; i < n; i++) { var g = r.give === 'table'; s += (i === d.col && !r.tilt && !won ? D.rect(px(i) - 7, 77.4, 14, 12.2, 'rgba(200,255,46,.16)', 1.4) : '') + K.txt(px(i), 81.6, r.xs[i], 4, T.soft) + K.txt(px(i), 88.6, g ? r.ans[i] : r.tilt && !won && !help ? '' : val(i), 4.8, bad === i ? '#ff9d86' : g ? GOLD : r.tilt ? '#ffd3e6' : '#ffffff'); if (r.tilt && !won && !help) s += K.txt(px(i), 88.3, '?', 4.4, T.soft); }
          V.set(bar(X, M) + s);
        },
        point: function () { if (X.teach < 1 && !X.help) return null; if (r.tilt) return d.m === r.m ? null : X.teach >= 2 || !d.moved ? [d.m < r.m ? 76 : 32, 112] : null; for (var i = 0; i < n; i++) if (d.v[i] !== r.ans[i]) { if (X.teach < 2 && d.moved) return null; return i === d.col ? [d.v[i] < r.ans[i] ? 67 : 39, 112] : [i > d.col ? 90 : 12, 112]; } return null; },
        miss: function () {
          fire(function () {
            if (r.tilt) { X.say('The laser goes up ' + d.m + ' each time. The drones do not.'); fx.shake(st, 0.8); return; }
            for (var i = 0; i < n; i++) if (d.v[i] !== r.ans[i]) { bad = i; break; } if (bad < 0) return; X.draw(); fx.shake(st, 1.1); fx.boom(st, 'smoke', px(bad), hy(d.v[bad]), { n: 10 }); sound('no'); X.say(r.give === 'table' ? 'The table says ' + r.ans[bad] + ' there. That drone is at ' + d.v[bad] + '.' : 'When ' + r.x + ' is ' + r.xs[bad] + ', the rule says ' + r.m + ' × ' + r.xs[bad] + (r.b ? ' + ' + r.b : '') + '.'); });
          X.later(5200, function () { beam = -1; X.say(X.askFor()); });
        },
        win: function () { if (!r.tilt) d.col = 0; fire(function () { fx.boom(st, 'firework', 72, 44, { colors: [LIME, CYAN, '#ffffff'], size: 0.9 }); fx.boom(st, 'firework', 34, 50, { colors: [PINK, GOLD, '#ffffff'], size: 0.8 }); }); X.say(X.index === X.total - 1 ? 'One rule, one table, one line. Perfect show.' : 'Straight through every drone!'); }
      };
    }
  };

  /* ================================================================ show 3: race */
  var orderBy = function (cs, f) { return cs.map(function (c, i) { return i; }).sort(function (a, b) { return f(cs[b]) - f(cs[a]); }); };
  SHOWS.race = {
    read: function (o, nm) { var cs = (o.chans || []).map(function (c, i) { return chan(c, i, nm); }), ans, d0; if (cs.length < 2 || cs.length > 3) fail('streamstats', nm + ' needs 2 or 3 chans'); ans = orderBy(cs, function (c) { return c.m; }); if (cs.some(function (c, i) { return cs.some(function (e, j) { return i !== j && e.m === c.m; }); }) || !Array.isArray(o.trap) || o.trap.length !== cs.length || o.trap.join() === ans.join()) fail('streamstats', nm + ': every rate must differ, and trap is another order'); d0 = cs.length === 2 ? o.trap.slice() : [[0, 1, 2], [2, 1, 0], [1, 0, 2], [0, 2, 1], [2, 0, 1], [1, 2, 0]].filter(function (a) { return a.join() !== ans.join() && a.join() !== o.trap.join(); })[nm.length % 4]; return { cs: cs, ans: ans, trap: o.trap, from: d0 }; },
    data: function (r) { return { o: r.from.slice() }; },
    say: function () { return 'Drag the cards. The fastest growing channel goes on top.'; },
    ask: function (r) { return r.cs.length === 2 ? 'Which channel grows faster? Put it on top.' : 'Rank them by growth: the most new fans per hour on top.'; },
    action: 'Run the race',
    how: function () { return ['Every card is a channel. Look at how much it grows in one hour.', { at: 1, say: 'The fastest one goes on the top.' }]; },
    lesson: function (r) { var o = r.ans.map(function (i) { return r.cs[i]; }); return ['Do not look at how big. Look at how much it grows.', o.map(function (c) { return c.n + ' +' + c.m; }).join(', ') + ' every hour.', { at: 1, say: 'The biggest step wins, so ' + o[0].n + ' goes on top.' }]; },
    win: function (r) { var a = r.cs[r.ans[0]], b = r.cs[r.ans[1]]; return a.n + ' gains ' + a.m + ' an hour. ' + b.n + ' gains ' + b.m + '.'; },
    why: function () { return 'A big number now is not fast growth. Look at how much it changes in one hour.'; },
    steps: function (r, slip) { var want = slip ? r.trap : r.ans, cur = r.from.slice(), out = [], n = want.length, y0 = n === 2 ? 48 : 43, H = n === 2 ? 27 : 19.2, i, mv = function (c, to) { out.push({ drag: 'c' + c, toXY: [50, y0 + to * H] }); cur.splice(cur.indexOf(c), 1); cur.splice(to, 0, c); }; if (cur.join() === want.join()) mv(cur[0], n - 1); for (i = 0; i < n; i++) if (cur[i] !== want[i]) mv(want[i], i); return out; },
    check: function (r, d) { return d.o.join() === r.ans.join(); }, trap: function (r, d) { return d.o.join() === r.trap.join(); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, n = r.cs.length, H = n === 2 ? 27 : 19.2, y0 = n === 2 ? 48 : 43, h = n === 2 ? 25 : 18, cards = [], hour = -1, was = '', slot = function (i) { return y0 + i * H; }, OV = K.view(X, 0, 26, 100, 72, 30, true), far = 10, big = Math.max.apply(null, r.cs.map(function (c) { return c.b + c.m * far; }));
      var zone = st.zone({ id: 'board', x: 3, y: 33, w: 94, h: 58, look: 'ghost', layout: 'free', label: 'The ranking, fastest on top', showLabel: false, onDrop: function (sp) { if (X.won()) return; var c = +sp.id.slice(1), to = Math.max(0, Math.min(n - 1, Math.round((sp.y - y0) / H))), from = d.o.indexOf(c); if (from !== to) { d.o.splice(from, 1); d.o.splice(to, 0, c); d.moved = true; sound('pop'); } else sound('tick'); X.wave += 1; hour = -1; X.say(X.askFor()); X.draw(); } });
      r.cs.forEach(function (c, i) { cards.push(X.g(st.sprite({ id: 'c' + i, html: '', w: 81, h: h, x: 55.6, y: slot(d.o.indexOf(i)), z: 12, drag: true, zone: 'board', label: c.n }))); });
      var swap = function (a) { return function () { var q = d.o[a]; d.o[a] = d.o[a + 1]; d.o[a + 1] = q; d.moved = true; hour = -1; sound('pop'); }; };
      if (n === 2) X.key('swap0', '⇅ Swap them', 50, 50, false, 'Swap the two cards', swap(0), 4.2, 107); else { X.key('swap0', '⇅ 1st and 2nd', 27, 44, false, 'Swap first and second', swap(0), 4, 107); X.key('swap1', '⇅ 2nd and 3rd', 73, 44, false, 'Swap second and third', swap(1), 4, 107); }
      var race = function (end) { hour = 0; tween(X, 1500, function (q) { hour = q * far; X.draw(); }, end); };
      return {
        draw: function () {
          var s = '', on = X.step() === 2, hint = X.teach >= 2 || X.help; if (on) d.o.forEach(function (c, i) { s += D.rect(4, slot(i) - h / 2, 9.4, h, i ? 'rgba(255,255,255,.07)' : LIME, 1.8) + K.txt(8.7, slot(i) + 1.6, i + 1, 5.4, i ? '#ffffff' : '#0c1a08'); });
          V.set(bar(X, M) + s);
          var key = [hint, on].join(); r.cs.forEach(function (c, i) { cards[i].moveTo(55.6, slot(d.o.indexOf(i))); if (was !== key) cards[i].set({ html: '<svg viewBox="0 0 81 ' + h + '" style="width:100%;height:100%;display:block">' + D.rect(0.3, 0.3, 80.4, h - 0.6, '#123646', 2.4, 'stroke="' + c.c + '" stroke-width=".6"') + D.rect(0.3, 0.3, 24, h - 0.6, P.mix(c.c, '#0c2a39', 0.7), 2.4) + D.pic(c.e, 12.3, h / 2 - 2.4, 9.6) + K.txt(12.3, h - 2, c.n, Math.min(3.4, 22 / c.n.length / 0.56), '#ffffff') + '<g transform="translate(26 0)">' + face(c, 49, h, { hint: hint }) + '</g><g fill="rgba(255,255,255,.4)">' + [0, 1, 2].map(function (k) { return D.circ(78, h / 2 - 2.4 + k * 2.4, 0.55, 'rgba(255,255,255,.45)'); }).join('') + '</g></svg>', w: 81, h: h }); }); was = key;
          // the race: a start block, then one block for every hour. Long blocks mean fast growth
          var o = ''; if (hour >= 0 && on) { o = D.rect(3, 32.6, 94, 58, '#061722', 2) + K.txt(50, 38, 'Hour ' + Math.min(far, Math.floor(hour)), 4.2, '#ffffff'); var L = 66 / big, lh = n === 2 ? 25 : 17; d.o.forEach(function (ci, i) { var c = r.cs[ci], y = 41 + i * lh, x = 15, w = c.b * L, k, full = Math.floor(hour + 1e-6), end; o += D.pic(c.e, 9, y + 5.6, 8.4) + D.rect(x, y, 66, 9, 'rgba(255,255,255,.05)', 1) + D.rect(x, y, w, 9, 'rgba(255,255,255,.38)', 0.8); end = x + w; for (k = 0; k < full; k++) { o += D.rect(end + 0.15, y, c.m * L - 0.3, 9, k % 2 ? P.light(c.c, 0.22) : c.c, 0.5); end += c.m * L; } var part = (hour - full) * c.m * L; if (part > 0.2) o += D.rect(end + 0.15, y, part, 9, c.c, 0.5); end += part; o += K.txt(end + 1.6, y + 6.2, Math.round(c.b + c.m * hour), 4.4, '#ffffff', 'start') + K.txt(x, y + 12.8, '+' + c.m + ' every hour', 3.4, c.c, 'start') + (hour >= far && ci === r.ans[0] ? D.pic('👑', x - 1.2, y - 1, 6.4, 'class="k-pop"') : ''); }); }
          OV.set(o);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help) || hour >= 0) return null; for (var i = 0; i < n; i++) if (d.o[i] !== r.ans[i]) return X.teach >= 2 || X.help ? [70, slot(d.o.indexOf(r.ans[i]))] : [70, slot(0)]; return null; },
        miss: function () { var a = r.cs[r.ans[0]]; race(function () { fx.shake(st, 0.8); }); X.say('Watch the blocks. ' + a.n + ' takes the longest steps.'); X.later(6000, function () { hour = -1; X.say(X.askFor()); }); },
        win: function () { race(function () { fx.boom(st, 'confetti', 80, 60, { n: 40, colors: [LIME, PINK, CYAN, '#ffffff'] }); }); X.say(X.index === X.total - 1 ? 'You read growth like a pro.' : r.cs[r.ans[0]].n + ' pulls away!'); }
      };
    }
  };

  /* ================================================================ show 4: rewind */
  SHOWS.rewind = {
    read: function (o, nm) { var cs = (o.chans || []).map(function (c, i) { return chan(c, i, nm); }), top; if (cs.length !== 2 || !Array.isArray(o.trap) || o.trap.length !== 2) fail('streamstats', nm + ' needs 2 chans and trap: [a, b]'); top = o.top || 12; if (cs[0].b === o.trap[0] && cs[1].b === o.trap[1] || cs.concat([]).some(function (c, i) { return c.b < 0 || c.b > top || o.trap[i] < 0 || o.trap[i] > top; }) || cs[0].b === 6 && cs[1].b === 6) fail('streamstats', nm + ': starts and trap must differ and fit from 0 to ' + top); return { cs: cs, ans: [cs[0].b, cs[1].b], trap: o.trap, top: top }; },
    data: function () { return { v: [6, 6] }; },
    say: function () { return 'Drag each channel to where it was at hour 0. Then rewind the tape.'; },
    ask: function () { return 'Hour 0: how many fans did each one start with?'; },
    action: 'Rewind',
    how: function () { return ['The two posts are hour 0. Slide each number to its start.', 'Then the tape rolls back and shows where they really began.']; },
    lesson: function (r) { return ['The start is hour 0. That is where x is 0.'].concat(r.cs.map(function (c) { var a = (c.at || [0])[0]; return c.n + ': ' + (c.as === 'rule' ? 'put in x = 0 and only ' + c.b + ' is left.' : c.as === 'words' ? 'it began with ' + c.b + '.' : c.as === 'graph' ? 'at 0 the line is at ' + c.b + '.' : a ? 'go back ' + a + (a > 1 ? ' steps' : ' step') + ' of ' + Math.abs(c.m) + '. That is ' + c.b + '.' : 'under x = 0 the table says ' + c.b + '.'); })); },
    win: function (r) { var a = r.cs[0], b = r.cs[1]; return a.b === b.b ? 'Both started with ' + a.b + '. Same start, different speed.' : (a.b > b.b ? a.n : b.n) + ' had the head start: ' + Math.max(a.b, b.b) + ' against ' + Math.min(a.b, b.b) + '.'; },
    why: function (r) { return 'That is how fast they grow. The start is y when x is 0.'; },
    steps: function (r, slip) { var w = slip ? r.trap : r.ans, out = []; ['a', 'b'].forEach(function (k, i) { var v = w[i] - 6; if (v) out.push({ tap: k + (v > 0 ? 'Up' : 'Down'), times: Math.abs(v) }); }); if (!out.length) out.push({ tap: 'aUp' }, { tap: 'aDown' }); return out; },
    check: function (r, d) { return d.v.join() === r.ans.join(); }, trap: function (r, d) { return d.v.join() === r.trap.join(); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, yb = 86.6, u = 32 / r.top, X0 = [13, 61], gx = 10.5, tape = -1, hold = 0, last = 3, hy = function (v) { return yb - v * u; };
      var nud = function (i, dv) { return function () { var v = d.v[i] + dv; if (v < 0 || v > r.top) { sound('no'); return; } hold = i; d.v[i] = v; d.moved = true; tape = -1; sound(dv > 0 ? 'pop' : 'tick'); }; };
      ['a', 'b'].forEach(function (k, i) { X.key(k + 'Down', r.cs[i].e + ' −', 14 + i * 48, 21, false, r.cs[i].n + ' down one', nud(i, -1), 4.6, 107); X.key(k + 'Up', r.cs[i].e + ' +', 38 + i * 48, 21, false, r.cs[i].n + ' up one', nud(i, 1), 4.6, 107); });
      K.touch(st, { x: 3, y: 50, w: 94, h: 40, z: 8, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy; }, start: function (p) { hold = p[0] < 50 ? 0 : 1; }, at: function () { return [X0[hold] + 8.6, hy(d.v[hold])]; }, value: function () { return hold * 100 + d.v[hold]; }, want: function (x, y) { return hold * 100 + Math.max(0, Math.min(r.top, Math.round((yb - y) / u))); }, set: function (v) { d.v[hold] = v % 100; d.moved = true; tape = -1; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      var rewind = function (end) { tape = last; tween(X, 1500, function (q) { tape = last * (1 - q); X.draw(); }, end); };
      return {
        draw: function () {
          var s = '', i, j, won = X.won(), show = X.teach >= 2 || X.help || won, hi = d.v[0] === d.v[1] ? -1 : d.v[0] > d.v[1] ? 0 : 1;
          s += D.rect(3, 50, 94, 40.4, '#0a2230', 2) + K.txt(4.6, 52.9, 'fans', 3, T.soft, 'start');
          for (i = 0; i <= r.top; i += 2) s += D.line(8, hy(i), 96, hy(i), 'rgba(255,255,255,' + (i ? '.1' : '.5') + ')', i ? 0.3 : 0.5) + K.txt(6.8, hy(i) + 1.2, i, 3.2, T.soft, 'end');
          r.cs.forEach(function (c, k) {
            var x0 = X0[k], w = 45.4, ox = 3 + k * 48.6, y = function (h) { return hy(Math.min(r.top + 1.6, c.b + c.m * h)); };
            s += D.rect(ox, 33, w, 16, '#123646', 2, 'stroke="' + c.c + '" stroke-width=".5"') + D.pic(c.e, ox + 6, 41, 8.4) + '<g transform="translate(' + (ox + 11) + ' 33)">' + face(c, 34, 16, { start: show, hint: false }) + '</g>';
            // the timeline: hour 0 is a glowing post
            s += D.line(x0, yb, x0 + gx * 3 + 1, yb, c.c, 0.7) + D.rect(x0 - 1.1, hy(r.top) - 1, 2.2, yb - hy(r.top) + 1, P.mix(c.c, '#0a2230', 0.55), 1.1); for (j = 0; j <= 3; j++) s += K.txt(x0 + gx * j, yb + 3.4, j || 'hour 0', 3, j ? T.soft : c.c);
            if (show) for (j = 1; j <= 3; j++) if (c.b + c.m * j <= r.top + 1.6 && c.b + c.m * j >= 0) s += D.circ(x0 + gx * j, y(j), 1.1, c.c, 'opacity=".8"');
            if (tape >= 0) { for (j = 3; j > tape; j -= 0.25) if (c.b + c.m * j <= r.top + 1.6) s += D.circ(x0 + gx * j, y(j), 0.5, c.c, 'opacity=".7"'); if (c.b + c.m * tape <= r.top + 3) s += D.pic(c.e, x0 + gx * tape, y(tape), 6.4); }
            if (k === hi) s += D.line(x0, hy(d.v[k]), X0[1 - k], hy(d.v[k]), GOLD, 0.4, 'stroke-dasharray="1.200 1"');
            // the pod the child slides
            s += D.rect(x0 - 5.2, hy(d.v[k]) - 3.6, 10.4, 7.2, tape === 0 && d.v[k] !== c.b ? '#7a2f2a' : '#061722', 2, 'stroke="' + (tape === 0 && d.v[k] === c.b ? LIME : '#ffffff') + '" stroke-width=".6"') + (tape === 0 && d.v[k] === c.b ? D.pic(c.e, x0, hy(d.v[k]), 6.2) : K.txt(x0, hy(d.v[k]) + 1.7, d.v[k], 4.6, '#ffffff'));
            if (k === hi && (won || d.moved)) s += D.pic('👑', x0, hy(d.v[k]) - 6, 5.4);
          });
          if (tape > 0) { s += K.txt(50, 56, '◀◀ REWIND', 4.4, '#ffffff'); for (j = 0; j < 8; j++) s += D.rect(3, 51 + ((j * 5.3 + tape * 40) % 38), 94, 0.5, '#ffffff', 0, 'opacity=".12"'); }
          V.set(bar(X, M) + s);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || tape >= 0) return null; for (var i = 0; i < 2; i++) if (d.v[i] !== r.ans[i]) return [d.v[i] < r.ans[i] ? 42 + i * 48 : 18 + i * 48, 112]; return null; },
        miss: function () { rewind(function () { for (var i = 0; i < 2; i++) if (d.v[i] !== r.ans[i]) { fx.boom(st, 'smoke', X0[i], hy(d.v[i]), { n: 10 }); X.say(r.cs[i].n + ' lands at ' + r.ans[i] + ', not ' + d.v[i] + '.'); break; } fx.shake(st, 0.9); }); X.later(5600, function () { tape = -1; X.say(X.askFor()); }); },
        win: function () { rewind(function () { r.cs.forEach(function (c, i) { fx.boom(st, 'ring', X0[i], hy(c.b), { colors: [c.c] }); fx.boom(st, 'spark', X0[i], hy(c.b), { n: 16, colors: [c.c, '#ffffff'] }); }); X.draw(); }); X.say(X.index === X.total - 1 ? 'You rewound the whole channel.' : 'Both land right in their pods.'); }
      };
    }
  };

  S.shell.add('streamstats', function (spec) {
    var W = SHOWS[spec.show]; if (!W) fail('streamstats', 'needs show: ' + Object.keys(SHOWS).join(', '));
    var on = function (f) { return typeof f === 'function' ? function (G) { return f(G.r); } : f; };
    return K.build('streamstats', spec, {
      picks: ['🌵', '🦆', '🥔', '👾', '🐙', '🧦'], pickKey: 'mascots', pickLabel: 'Pick this mascot', lines: ['Pick a mascot for your channel.', 'Three taps and you are live.'], intro: 'Pick a mascot for your channel. Then go live!', host: '🎧', hostLabel: 'Your producer', emoji: '📈', done: 'The stream is a hit.', last: 'Season finale. No help this time.', askSize: 4, cheerAt: [50, 40],
      read: W.read, data: function (G) { return W.data(G.r); }, say: on(W.say), ask: on(W.ask), action: on(W.action), win: on(W.win), why: on(W.why), lesson: on(W.lesson), how: on(W.how), steps: function (G, slip) { return W.steps(G.r, slip); }, check: W.check, trap: W.trap, ready: W.ready,
      scene: function (X) {
        var st = X.stage, taps = 0, V = K.view(X, 0, 26, 100, 72, 3, true), i = X.index, M = { watch: WATCH[i], chat: OPEN[i % OPEN.length] };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 80, h: 56, x: 50, y: 60, label: 'The record button', hand: [58, 70], onTap: function (n) { taps = n; fx.boom(st, 'spark', 50, 58, { colors: ['#ff3b4e', '#ffffff'], n: 12 + n * 8 }); if (n === 3) { fx.flash(st, 'rgba(255,255,255,.8)'); M.watch = WATCH[0]; } } });
        var gab = 0; X.g(st.sprite({ id: 'chat', html: '<div class="lk-hot"></div>', w: 92, h: 9.6, x: 50, y: 94, z: 9, label: 'The chat', tap: function () { if (!X.started() || X.won()) return; M.chat = SAGA[gab++ % SAGA.length]; sound('tick'); X.draw(); } }));
        var H = W.scene(X, M, V), draw = H.draw, win = H.win, miss = H.miss;
        H.draw = function () {
          if (X.started()) { draw(); return; }
          var s = P.glow(50, 58, 40, '#ff3b4e', 0.25 + taps * 0.2), k; for (k = 0; k < 3; k++) s += D.circ(50, 58, 27 - k * 0.2, 'none', 'stroke="' + (k < taps ? LIME : 'rgba(255,255,255,.14)') + '" stroke-width="2.600" stroke-dasharray="50 120" transform="rotate(' + (k * 120 - 90) + ' 50 58)"');
          s += D.circ(50, 58, 20, '#7a1420') + D.circ(50, 57, 20, '#ff3b4e') + D.oval(50, 48, 12, 5, '#ffffff', 'opacity=".2"') + (X.step() === 0 ? K.txt(50, 59.4, 'GO LIVE', 5.6, '#ffffff') : D.pic(X.pick(), 50, 57, 20, 'class="k-bob"'));
          V.set(s + K.txt(50, 93.6, X.step() === 0 ? '0 watching' : ['0 watching', '1 watching (you)', '2 watching (you, twice)', ''][taps], 3.8, T.soft)); if (H.idle) H.idle();
        };
        H.win = function () { var a = WATCH[i], b = WATCH[i + 1]; M.chat = YAY[i % YAY.length]; win(); (function up(k) { M.watch = a + (b - a) * k; if (k < 1) X.sk.after(70, function () { up(Math.min(1, k + 0.06)); if (M.watch === b) X.draw(); }); })(fx.calm ? 1 : 0); if (i === X.total - 1) fx.finale(X, [LIME, PINK, CYAN]); };
        H.miss = function () { M.chat = OOPS[(i + X.sk.round.attempts) % OOPS.length]; miss(); };
        return H;
      }
    });
  });
})();
