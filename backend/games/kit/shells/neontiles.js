/* Sidekick game shell: neontiles. Neon Tiles, one arcade cabinet after midnight (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Long cyan bars are x, green bars are y, small yellow squares are 1. A negative tile is hollow and red. Opposites zap each other away.
   Every win moves YOU up the high score board. Gary has held the top spot since 1994. Tap the board to hear from Gary.
     join: '3x + 5 - x + 2'                drag glass tubes together to make the sign shorter. Then zap opposites and snap halves.   trap: bars and squares in one tube (9x)
     flip: [-2, 3, -4]                     -2(3x - 4): pull down copies of the box, then sweep the minus beam over EVERY tile.        trap: the beam stops after the bars (-6x - 8)
     call: [-3, 2, -1], trap: [-6, -3]     the same, but call the answer first: pull bars and squares to the plus or the minus side.  trap: [x, ones]
     call: [-1, 2, 3], out: 5              5 - (2x + 3): something waits outside the box                                               trap: [-2, 8]
     rect: [6, 9], trap: [3, 1]            6x + 9: fold the bars and the squares until they make one rectangle, 3(2x + 3).            trap: [rows of bars, rows of squares]: 3(2x + 9)
   Round keys: one of join, flip, call, rect; out, trap; teach, ask, why, win, say, hint or hints, tag. Coefficients may be halves (0.5x, 1.5x).
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), icons (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, CY = '#25e2ff', YE = '#ffe04a', GR = '#5dff9b', RE = '#ff3f7f', HOT = '#ff9a4d', INKY = '#04171c', XL = 2.6, COL = { x: CY, y: GR, 1: YE }, LEN = { x: XL, y: 1.8, 1: 1 };
  var line = function (d, c, w, more) { return '<g ' + (more || '') + '>' + [[4.4, 0.13], [2.3, 0.3], [1, 1]].map(function (q) { return D.path(d, 'none', 'stroke="' + (q[0] === 1 ? P.light(c, 0.4) : c) + '" stroke-width="' + (w * q[0]).toFixed(2) + '" opacity="' + q[1] + '"'); }).join('') + '</g>'; };
  var neon = function (x, y, t, z, c, a) { return [[0.42, 0.14], [0.2, 0.32]].map(function (q) { return K.txt(x, y, t, z, 'none', a, ' stroke="' + c + '" stroke-linejoin="round" stroke-width="' + (z * q[0]).toFixed(2) + '" opacity="' + q[1] + '"'); }).join('') + K.txt(x, y, t, z, P.light(c, 0.6), a); };

  var T = K.look('neontiles', { sound: 'chip|0', fx: 'zing', host: '🕹️', sleek: { bg: ['#04080c', '#0a2a30'], acc: CY, acc2: RE, pattern: 'none', crew: { style: 'cap', gear: 'none', skin: '#c68a5e', hair: '#3b2419', top: '#ffe04a' } }, art: function (p) {
    var t = p.top, u = p.H < 90 ? t - 13.4 : t, s = '', i, x, m = P.grad(['#1b4a55', '#0b2229']), c = P.grad(['#0c1a22', '#060d12']);
    // the marquee, the glass, the panel with the buttons
    s += P.glow(24, u - 4, 44, RE, 0.3) + P.glow(76, u - 6, 40, CY, 0.24) + '<g transform="rotate(-1.500 40 ' + u + ')">' + neon(5, u - 1.8, 'NEON', 8, RE, 'start') + neon(33.5, u - 1.8, 'TILES', 8, CY, 'start') + '</g>';
    for (i = 0; i < 26; i++) s += D.circ(2 + i * 3.84, t + 24.4, 0.42, i % 3 ? '#0f4650' : YE, i % 3 ? '' : 'class="k-glow" style="animation-delay:-' + (i * 0.17).toFixed(2) + 's"');
    s += c.def + D.rect(1.4, t + 25.4, 97.2, 73.4, c.url, 3.4, 'stroke="#17505c" stroke-width=".9"') + P.glow(50, t + 62, 50, CY, 0.13);
    for (i = 0; i < 36; i++) s += D.line(3, t + 27.4 + i * 2, 97, t + 27.4 + i * 2, '#7df0ff', 0.12, 'opacity=".13"');
    s += D.poly([[70, t + 26], [90, t + 26], [34, t + 98.4], [14, t + 98.4]], '#ffffff', 'opacity=".022"');
    s += m.def + D.poly([[1, t + 99.6], [99, t + 99.6], [100, t + 112], [0, t + 112]], m.url) + D.line(1, t + 99.6, 99, t + 99.6, '#3f8b98', 0.4) + D.rect(0, t + 112, 100, 30, '#03090c');
    [0.6, 99.4].forEach(function (e, k) { s += line('M' + e + ' ' + (t + 6) + 'V' + p.T, k ? RE : CY, 0.4); });
    return s;
  } });

  // ------------------------------------------------------------ tiles and signs
  var tile = function (k, sg, x, y, u, half, more) {
    var w = LEN[k] * u * (half ? 0.5 : 1) - u * 0.1, h = u * 0.9, c = COL[k], t = (sg < 0 ? '−' : '') + (half ? '½' : '') + (k === '1' ? (half ? '' : '1') : k), z = Math.min(u * 0.66, w / (t.length * 0.62)), r = u * 0.16;
    return '<g ' + (more || '') + '>' + (sg > 0 ? D.rect(x - 0.35, y - 0.35, w + 0.7, h + 0.7, c, r + 0.3, 'opacity=".26"') + D.rect(x, y, w, h, c, r) + D.rect(x + u * 0.08, y + u * 0.08, w - u * 0.16, h * 0.3, '#ffffff', r * 0.7, 'opacity=".5"') : D.rect(x + 0.15, y + 0.15, w - 0.3, h - 0.3, 'rgba(255,63,127,.16)', r, 'stroke="' + RE + '" stroke-width="' + Math.max(0.3, u * 0.07).toFixed(2) + '"')) + (u > 2.9 ? K.txt((x + w / 2).toFixed(2), (y + h / 2 + z * 0.35).toFixed(2), t, z.toFixed(2), sg > 0 ? INKY : '#ff9dbd') : '') + '</g>';
  };
  // rows of tiles, as big as the space allows. list: [kind, sign, half]; a new kind or sign starts a new row
  var pile = function (list, x, y, w, h, max) {
    var u, rows, o = ''; for (u = max || 8; u > 1; u -= 0.1) { rows = []; var was = '', room = 0; list.forEach(function (q) { var key = q[0] + q[1], l = LEN[q[0]] * u * (q[2] ? 0.5 : 1); if (key !== was || room + l > w) { rows.push([]); room = 0; } was = key; room += l; rows[rows.length - 1].push(q); }); if (rows.length * u * 1.06 <= h && rows.every(function (r) { return r.reduce(function (a, q) { return a + LEN[q[0]] * u * (q[2] ? 0.5 : 1); }, 0) <= w; })) break; }
    rows.forEach(function (r, i) { var tot = r.reduce(function (a, q) { return a + LEN[q[0]] * u * (q[2] ? 0.5 : 1); }, 0), px = x + (w - tot) / 2, py = y + (h - rows.length * u * 1.06) / 2 + i * u * 1.06; r.forEach(function (q) { o += tile(q[0], q[1], px, py, u, q[2]); px += LEN[q[0]] * u * (q[2] ? 0.5 : 1); }); }); return o;
  };
  var num = function (v) { v = Math.abs(v); var f = v % 1; return f ? (Math.floor(v) || '') + (f === 0.5 ? '½' : '.' + String(f).slice(2)) : String(v); };
  // [[coefficient, kind]...] -> colored parts of a sign
  var parts = function (terms) { var o = []; terms.forEach(function (t) { if (!t[0]) return; var a = num(t[0]) + (t[1] === '1' ? '' : t[1]); if (t[1] !== '1' && Math.abs(t[0]) === 1) a = t[1]; o.push([o.length ? (t[0] < 0 ? ' − ' : ' + ') : t[0] < 0 ? '−' : '', '#ffffff'], [a, t[2] || COL[t[1]]]); }); return o.length ? o : [['0', YE]]; };
  var plain = function (ps) { return ps.map(function (q) { return q[0]; }).join(''); };
  var sign = function (ps, y, size, on) { var t = plain(ps), z = Math.min(size || 6.6, 86 / (t.length * 0.58)); return D.rect(4, y - 6.6, 92, 9.4, 'rgba(0,0,0,.5)', 2, 'stroke="' + (on || '#1f6672') + '" stroke-width=".45"') + K.txt(50, y, t, z, 'none', 'middle', ' xml:space="preserve" stroke="' + CY + '" stroke-linejoin="round" stroke-width="' + (z * 0.3).toFixed(2) + '" opacity=".2"') + K.txt(50, y, ps.map(function (q) { return '<tspan fill="' + q[1] + '">' + q[0] + '</tspan>'; }).join(''), z, '#ffffff', 'middle', ' xml:space="preserve"'); };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : Math.abs(a); }, prime = function (n) { for (var i = 2; i < n; i++) if (n % i === 0) return i; return n; };
  var grip = function (x, y, way) { return D.circ(x, y, 3.5, CY, 'opacity=".25"') + D.circ(x, y, 2.7, CY) + D.path(way === 'v' ? 'M' + (x - 1) + ' ' + (y - 0.5) + 'l1 -1 1 1M' + (x - 1) + ' ' + (y + 0.5) + 'l1 1 1 -1' : 'M' + (x - 0.5) + ' ' + (y - 1) + 'l-1 1 1 1M' + (x + 0.5) + ' ' + (y - 1) + 'l1 1 -1 1', 'none', 'stroke="' + INKY + '" stroke-width=".6"'); };

  // ------------------------------------------------------------ join: tubes on the glass
  var parse = function (t) { var o = []; String(t).replace(/\s+/g, '').replace(/([+-]?)(\d*\.?\d*)([xy]?)/g, function (m, s, n, v) { if (!m) return ''; o.push([(s === '-' ? -1 : 1) * (n === '' ? 1 : +n), v || '1']); return ''; }); return o; };
  var fill = function (c, k) { var o = [], i, a = Math.abs(c); for (i = 0; i < Math.floor(a); i++) o.push([k, c < 0 ? -1 : 1, 0]); if (a % 1) o.push([k, c < 0 ? -1 : 1, 1]); return o; };
  var tidy = function (g) { return !g || (!has(g, 1) || !has(g, -1)) && halves(g, 1) < 2 && halves(g, -1) < 2; };
  function has(g, s) { return g.tiles.some(function (q) { return q[1] === s; }); }
  function halves(g, s) { return g.tiles.filter(function (q) { return q[1] === s && q[2]; }).length; }
  var tubeOf = function (c, k) { return { k: k, t: [c], tiles: fill(c, k) }; };
  var merge = function (a, b) { var g = { k: a.k === b.k ? a.k : 'mix', t: a.t.concat(b.t), tiles: a.tiles.concat(b.tiles) }; g.tiles.sort(function (p, q) { return 'xy1'.indexOf(p[0]) - 'xy1'.indexOf(q[0]) || q[1] - p[1] || p[2] - q[2]; }); if (g.k !== 'mix' && tidy(g)) g.t = [K.nice(g.t.reduce(function (s, v) { return s + v; }, 0))]; return g; };
  // one zap: a pair of opposites goes, or two halves snap into one, or a whole is cut so that a half can cancel
  var zap = function (g) {
    var L = g.tiles.slice(), find = function (s, h) { for (var i = 0; i < L.length; i++) if (L[i][1] === s && !!L[i][2] === h) return i; return -1; }, out = function (i, j) { L = L.filter(function (q, n) { return n !== i && n !== j; }); }, how = '';
    if (find(1, false) >= 0 && find(-1, false) >= 0) { out(find(1, false), find(-1, false)); how = 'zap'; } else if (find(1, true) >= 0 && find(-1, true) >= 0) { out(find(1, true), find(-1, true)); how = 'zap'; }
    else [1, -1].forEach(function (s) { if (how) return; if (halves(g, s) > 1) { var i = find(s, true), j; for (j = i + 1; j < L.length; j++) if (L[j][1] === s && L[j][2]) break; out(i, j); L.unshift([g.k, s, 0]); how = 'snap'; } });
    if (!how) { var s = find(1, true) >= 0 ? -1 : 1, k = find(s, false); if (k < 0) return null; L.splice(k, 1, [g.k, s, 1], [g.k, s, 1]); how = 'cut'; }
    var n = { k: g.k, t: g.t, tiles: L }; if (!L.length) return { how: how, g: null }; if (tidy(n)) n.t = [K.nice(g.t.reduce(function (a, v) { return a + v; }, 0))]; return { how: how, g: n };
  };
  var claims = function (list) { var o = []; list.forEach(function (g) { if (!g) return; if (g.k === 'mix') { var v = g.tiles.some(function (q) { return q[0] === 'x'; }) ? 'x' : 'y'; o.push([K.nice(g.t.reduce(function (a, b) { return a + b; }, 0)), v, HOT]); } else g.t.forEach(function (c) { o.push([c, g.k]); }); }); return o; };
  var worth = function (terms) { return K.nice(terms.reduce(function (a, t) { return a + t[0] * (t[1] === 'x' ? 10 : t[1] === 'y' ? 5 : 1); }, 0)); };
  var solveJoin = function (terms) { var g = {}, moves = [], z = 0; terms.forEach(function (t, i) { var n = tubeOf(t[0], t[1]); if (!g[t[1]]) g[t[1]] = { at: i, g: n }; else { moves.push([i, g[t[1]].at]); g[t[1]].g = merge(g[t[1]].g, n); } }); Object.keys(g).forEach(function (k) { var q = g[k].g, m; while (q && !tidy(q) && z < 30) { m = zap(q); q = m.g; z++; } g[k].end = q; }); return { moves: moves, zaps: z }; };

  var JOBS = {
    join: {
      read: function (o, no) { var t = parse(o.join); if (t.length < 3 || t.length > 6 || !t.every(function (q) { return q[0] && Math.abs(q[0]) <= 9 && q[0] * 2 % 1 === 0; })) no('needs `join`: 3 to 6 terms such as "3x + 5 - x + 2", up to 9 of each, whole or half'); if (t[0][1] === t[1][1]) no('must start with two different kinds, so the slip can be played'); return { terms: t, plan: solveJoin(t) }; },
      data: function (r) { return { g: r.terms.map(function (t) { return tubeOf(t[0], t[1]); }) }; },
      say: 'Drag one tube onto another to join them.', action: 'Light the sign', ask: 'Oz pays for every letter. Make this sign shorter, worth the same.',
      win: function (r) { return plain(parts(r.terms)) + ' = ' + plain(parts(r.end || JOBS.join.end(r))) + '. Same worth, less neon.'; }, end: function (r) { var o = {}; r.terms.forEach(function (t) { o[t[1]] = K.nice((o[t[1]] || 0) + t[0]); }); var seen = []; r.terms.forEach(function (t) { if (seen.indexOf(t[1]) < 0) seen.push(t[1]); }); return seen.map(function (k) { return [o[k], k]; }); },
      lesson: function (r) { var o = ['A bar is x long. A square is 1. Only the same kind can join.']; JOBS.join.end(r).forEach(function (e) { var same = r.terms.filter(function (t) { return t[1] === e[1]; }); if (same.length > 1 && o.length < 4) o.push((e[1] === '1' ? 'Squares: ' : e[1] + ' bars: ') + plain(parts(same)) + ' = ' + plain(parts([e])) + '.'); }); if (o.length < 3) o.push('The rest has no partner. It stays as it is.'); return o; },
      why: function () { return 'A bar is x long and a square is 1. Only the same kind can join.'; },
      steps: function (r, slip) { if (slip) return [{ drag: 'tube1', to: 'slot0' }]; var o = r.plan.moves.map(function (m) { return { drag: 'tube' + m[0], to: 'slot' + m[1] }; }); if (r.plan.zaps) o.push({ tap: 'zap', times: r.plan.zaps }); return o; },
      check: function (r, d) { var seen = {}; return d.g.every(function (g) { if (!g) return true; if (g.k === 'mix' || seen[g.k] || !tidy(g)) return false; seen[g.k] = 1; return true; }); }, trap: function (r, d) { return d.g.some(function (g) { return g && g.k === 'mix'; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, n = r.terms.length, rows = Math.ceil(n / 2), H = 57.4 / rows, W = 46, tubes = [], past = [], live = function () { return X.started() && !X.won(); }, spot = function (i) { return [i % 2 ? 74 : 26, 41 + H * (Math.floor(i / 2) + 0.5)]; };
        if (n % 2) { var s0 = spot; spot = function (i) { return i === n - 1 ? [50, s0(i)[1]] : s0(i); }; }
        r.terms.forEach(function (t, i) {
          var at = spot(i); st.zone({ id: 'slot' + i, x: at[0] - W / 2, y: at[1] - H / 2 + 0.6, w: W, h: H - 1.2, look: 'ghost', accepts: 'tube', showLabel: false, label: 'Spot ' + (i + 1), z: 3, onDrop: function (sp) { var a = sp.value; sp.home().moveTo(sp.homeX, sp.homeY, { jump: true }); if (!live() || a === i || !d.g[a]) return; if (!d.g[i]) { sound('tick'); return; } X.wave += 1; past.push(JSON.stringify(d.g)); d.g[i] = merge(d.g[i], d.g[a]); d.g[a] = null; d.moved = true; X.say(X.askFor()); if (d.g[i].k === 'mix') { sound('no'); fx.boom(st, 'spark', at[0], at[1], { n: 20, colors: [HOT, RE] }); fx.shake(st, 0.6); if (X.teach >= 1 || X.help) X.say('It fits, barely. But bars and squares are not the same kind.'); } else { sound('ding'); fx.boom(st, 'ring', at[0], at[1], { colors: [COL[d.g[i].k]], size: 1.3 }); if (!tidy(d.g[i])) X.say(has(d.g[i], 1) && has(d.g[i], -1) ? 'Opposites in one tube. Zap them.' : 'Two halves in one tube. Zap them into one bar.'); } X.draw(); } });
          tubes.push(X.g(st.sprite({ id: 'tube' + i, html: '', w: W - 2, h: H - 2.6, x: at[0], y: at[1], z: 12, drag: true, kind: 'tube', value: i, label: 'A glass tube of tiles' })));
        });
        X.key('undo', '↩', 15, 22, false, 'Undo the last move', function () { if (!past.length) { sound('no'); return; } d.g = JSON.parse(past.pop()); d.moved = past.length > 0; sound('tick'); }, 5.4, 105.6, 10.6);
        X.key('zap', 'Zap a pair', 62, 66, true, 'Zap one pair of opposites, or snap two halves', function () { var i = -1; d.g.forEach(function (g, k) { if (i < 0 && g && g.k !== 'mix' && !tidy(g)) i = k; }); if (i < 0) { sound('no'); X.say('Nothing to zap yet.'); return; } past.push(JSON.stringify(d.g)); var m = zap(d.g[i]), at = spot(i); d.g[i] = m.g; d.moved = true; if (m.how === 'zap') { sound('chop'); fx.boom(st, 'spark', at[0], at[1] + 3, { n: 34, colors: [RE, '#ffffff', CY] }); fx.flash(st, 'rgba(255,63,127,.22)'); fx.note(st, at[0], at[1], '0!', '#ff9dbd'); } else { sound('pop'); fx.boom(st, 'ring', at[0], at[1], { colors: [CY] }); fx.note(st, at[0], at[1], m.how === 'cut' ? 'cut' : 'snap', '#a8f4ff'); } if (!m.g) X.say('All gone. That kind is worth 0.'); }, 5, 105.6, 10.6);
        return {
          draw: function () {
            var done = X.won(), list = claims(d.g); V.set(sign(parts(list), 33, 6.8, done ? CY : list.some(function (t) { return t[2]; }) ? HOT : null) + K.txt(50, 39.8, d.moved || done ? 'old sign: ' + plain(parts(r.terms)) : 'the sign on the wall', 3.3, T.soft));
            tubes.forEach(function (sp, i) { var g = d.g[i]; if (!g || !X.started()) { sp.hide(); return; } sp.show(); var w = W - 2, h = H - 2.6, mix = g.k === 'mix', c = mix ? HOT : COL[g.k], busy = !tidy(g) && !mix, own = [g.t.map(function (v) { return [v, g.k]; }), claims([g])][mix ? 1 : 0], gl = P.grad([P.mix(c, '#04080c', 0.72), P.mix(c, '#04080c', 0.86)]);
              sp.set({ html: '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:100%;overflow:visible">' + gl.def + D.rect(0, 0, w, h, c, 5, 'opacity=".12"') + D.rect(0.5, 0.5, w - 1, h - 1, gl.url, 4.6, 'stroke="' + c + '" stroke-width=".55"' + (mix ? ' stroke-dasharray="2 1"' : '')) + D.path('M4 2.200H' + (w * 0.55), 'none', 'stroke="#ffffff" stroke-width=".6" opacity=".45"') + '<g class="' + (mix ? 'k-shake' : done ? 'k-pop' : '') + '">' + pile(g.tiles, 2.4, 2.8, w - 4.8, h - 9.8, 7.4) + '</g>' + K.txt(w / 2, h - 2.2, plain(parts(own)), 4.6, mix ? HOT : P.light(c, 0.5)) + (busy ? '<g class="k-glow">' + D.pic('⚡', w - 5, h - 4.8, 5.4) + '</g>' : '') + '</svg>', w: w, h: h }); });
          },
          point: function () { var seen = {}, at = null; d.g.forEach(function (g, i) { if (!g || at) return; if (seen[g.k] != null) at = [spot(i)[0] + 4, spot(i)[1] + 8]; seen[g.k] = i; }); return at || (d.g.some(function (g) { return g && !tidy(g); }) ? [66, 112] : null); },
          miss: function () { var mix = d.g.some(function (g) { return g && g.k === 'mix'; }), k = {}, two = ''; if (mix) return 'Try x = 10. The old sign is worth ' + worth(r.terms) + '. Yours is worth ' + worth(claims(d.g)) + '.'; d.g.forEach(function (g) { if (g && k[g.k]) two = g.k; if (g) k[g.k] = 1; }); return two ? 'Two tubes still hold ' + (two === '1' ? 'squares' : two + ' bars') + '. Same kind can join.' : 'Look inside the tubes. Something can still be zapped.'; }, at: [50, 66]
        };
      }
    },

    // the box, its copies and the minus beam
    flip: {
      read: function (o, no) { var a = o.flip; if (!Array.isArray(a) || a.length !== 3 || !a.every(function (v) { return v && v % 1 === 0 && Math.abs(v) <= 6; }) || a[0] >= 0) no('needs `flip`: [a negative number, bars, squares], each up to 6'); return { k: a[0], p: a[1], q: a[2], cols: Math.abs(a[1]) + Math.abs(a[2]) }; },
      data: function () { return { n: 1, b: 0 }; }, say: 'Pull down the copies. Then sweep the beam.', action: 'Light the sign',
      ask: function (r) { return Math.abs(r.k) + ' copies of the box, and the minus flips it. Open ' + brac(r) + '.'; },
      win: function (r) { return brac(r) + ' = ' + plain(parts([[r.k * r.p, 'x'], [r.k * r.q, '1']])) + '. The minus reached every tile.'; }, why: function (r) { return 'The minus is outside the box. It flips EVERY tile inside, the squares too.'; },
      lesson: function (r) { var x = plain(parts([[r.p, 'x']])), y = plain(parts([[r.q, '1']])); return [r.k === -1 ? 'Just a minus outside means one copy, flipped.' : 'The ' + -r.k + ' outside means ' + -r.k + ' copies of the box.', { at: -r.k - 1, say: 'The minus flips every tile. ' + x + ' turns into ' + plain(parts([[-r.p, 'x']])) + '.' }, { at: -r.k, say: 'The ' + y + ' flips too. It turns into ' + plain(parts([[-r.q, '1']])) + '.' }]; },
      steps: function (r, slip) { var o = []; if (r.k < -1) o.push({ tap: 'more', times: -r.k - 1 }); o.push({ tap: 'beamOn', times: slip ? 1 : 2 }); return o; },
      check: function (r, d) { return d.n === -r.k && d.b === r.cols; }, trap: function (r, d) { return d.n === -r.k && d.b === Math.abs(r.p); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, np = Math.abs(r.p), u = Math.min(7.4, 74 / (np * XL + Math.abs(r.q))), x0 = 21, y0 = 52, e = [0], i, last = 0; for (i = 0; i < r.cols; i++) e.push(e[i] + (i < np ? XL : 1) * u); var pitch = function () { return Math.min(u * 1.12, 38 / Math.max(1, d.n)); };
        var setB = function (v) { if (v === d.b) return; last = d.b; d.b = v; d.moved = true; sound(v > last ? 'pop' : 'tick'); }, setN = function (v) { if (v < 1 || v > 6) { sound('no'); return; } d.n = v; last = d.b; d.moved = true; sound('pop'); };
        X.key('less', '− copy', 14, 23, false, 'one copy less', function () { setN(d.n - 1); }, 4, 105.6, 10.6); X.key('more', '+ copy', 38, 23, false, 'one copy more', function () { setN(d.n + 1); }, 4, 105.6, 10.6); X.key('beamOff', '◀ beam', 62, 23, false, 'pull the beam back', function () { if (!d.b) { sound('no'); return; } setB(d.b > np ? np : 0); }, 4, 105.6, 10.6); X.key('beamOn', 'beam ▶', 86, 23, false, 'push the beam on', function () { if (d.b >= r.cols) { sound('no'); return; } setB(d.b < np ? np : r.cols); }, 4, 105.6, 10.6);
        K.touch(st, { x: 1, y: 38, w: 16.6, h: 59, z: 8, dir: 'v', on: live, at: function () { return [10, y0 + (d.n - 0.5) * pitch()]; }, value: function () { return d.n; }, want: function (px, py) { return Math.max(1, Math.min(6, Math.round((py - y0) / (u * 1.12)))); }, set: function (v) { setN(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        K.touch(st, { x: 18, y: 37, w: 81, h: 60, z: 8, dir: 'h', on: live, at: function () { return [x0 + e[d.b] - (d.b ? 0.3 : 1.2), 43]; }, value: function () { return d.b; }, want: function (px) { var v = 0, k; for (k = 0; k < r.cols; k++) if (px - x0 > (e[k] + e[k + 1]) / 2) v = k + 1; return v; }, set: function (v) { setB(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var done = X.won(), fp = Math.min(d.b, np), fq = Math.max(0, d.b - np), sp = r.p > 0 ? 1 : -1, sq = r.q > 0 ? 1 : -1, w = e[r.cols], ph = pitch(), j, s = '', terms = [[-sp * fp * d.n, 'x'], [sp * (np - fp) * d.n, 'x'], [-sq * fq * d.n, '1'], [sq * (Math.abs(r.q) - fq) * d.n, '1']];
            s += sign([[brac(r), '#ffffff'], [done ? ' = ' : ' → ', T.soft]].concat(parts(terms)), 33, 6.4, done ? CY : null);
            s += K.txt(x0 + w / 2, y0 + d.n * ph + 5.8, d.n === 1 ? 'the box' : d.n + ' copies of the box', 3.7, T.ink) + D.rect(x0 - 1.6, y0 - 1.8, w + 3, d.n * ph + 3, 'rgba(37,226,255,.06)', 2, 'stroke="' + (done ? CY : 'rgba(255,255,255,.4)') + '" stroke-width=".5"');
            for (j = 0; j < d.n; j++) for (i = 0; i < r.cols; i++) { var k = i < np ? 'x' : '1', sg = (i < np ? sp : sq) * (i < d.b ? -1 : 1), fresh = i >= last && i < d.b; s += tile(k, sg, x0 + e[i], y0 + j * ph, u, 0, fresh && !fx.calm ? 'class="k-pop"' : ''); }
            s += neon(10, y0 + d.n * ph + 6.4, '× ' + d.n, 5, CY);
            // the beam: everything it has passed is flipped
            var bx = x0 + e[d.b] - (d.b ? 0.3 : 1.2), by = y0 + d.n * ph + 2.4; if (!done) s += D.poly([[x0 - 1.2, 43], [bx, 43], [bx, by], [x0 - 1.2, by]], RE, 'opacity=".09"') + line('M' + bx + ' 45V' + by, RE, 0.6);
            if (!done) { s += K.txt(bx > 55 ? bx - 5.6 : bx + 5.6, 44.2, 'minus beam', 3.4, '#ff9dbd', bx > 55 ? 'end' : 'start'); if (d.b === np && (X.help || X.teach >= 1) && d.n > 1) s += '<g class="k-glow">' + D.arrow(bx + 2, 48, x0 + w + 1, 48, HOT, 0.9) + '</g>'; }
            last = d.b; V.set(s);
          },
          point: function () { return d.n < -r.k ? [40, 112] : d.n > -r.k ? [16, 112] : d.b < r.cols ? [88, 112] : null; },
          miss: function () { return d.n !== -r.k ? 'The number outside says ' + -r.k + (r.k === -1 ? ' copy.' : ' copies.') : d.b < np ? 'The minus beam has not reached the bars.' : d.b < r.cols ? 'The squares are not flipped yet. The minus wants them too.' : 'Look at the sign again.'; }, at: [50, 62]
        };
      }
    },

    // call the answer before the machine runs
    call: {
      read: function (o, no) { var a = o.call, out = o.out || 0, x, c; if (!Array.isArray(a) || a.length !== 3 || !a.every(function (v) { return v && v % 1 === 0 && Math.abs(v) <= 9; }) || a[0] >= 0) no('needs `call`: [a negative number, bars, squares]'); x = a[0] * a[1]; c = a[0] * a[2] + out; if (Math.abs(x) > 12 || Math.abs(c) > 12) no('has an answer over 12'); if (!Array.isArray(o.trap) || o.trap.length !== 2 || !o.trap.every(function (v) { return v % 1 === 0 && Math.abs(v) <= 12; }) || (o.trap[0] === x && o.trap[1] === c)) no('needs a `trap`: [bars, squares] from -12 to 12, not the answer'); return { k: a[0], p: a[1], q: a[2], out: out, x: x, c: c, trap: o.trap }; },
      data: function () { return { x: 0, c: 0 }; }, say: 'Pull the bars and squares to the side they end on.', action: 'Run the machine',
      ask: function (r) { return 'Call it before the machine runs. What does ' + full(r) + ' make?'; }, win: function (r) { return full(r) + ' = ' + plain(parts(r.out ? [[r.c, '1'], [r.x, 'x']] : [[r.x, 'x'], [r.c, '1']])) + '. You called it.'; },
      why: function (r) { return r.out ? 'The minus flips the ' + num(r.q) + ' too. So take it away from the ' + r.out + '.' : 'The minus flips every tile in the box, the squares too.'; },
      lesson: function (r) { var x = plain(parts([[r.p, 'x']])), y = plain(parts([[r.q, '1']])), k = '−' + -r.k; if (r.out) return ['The minus flips everything in the box.', x + ' turns into ' + plain(parts([[-r.p, 'x']])) + '. ' + y + ' turns into ' + plain(parts([[-r.q, '1']])) + '.', { at: Math.abs(r.x), say: r.out + (r.q > 0 ? ' − ' : ' + ') + num(r.q) + ' = ' + plain(parts([[r.c, '1']])) + ' squares. Put them on the ' + (r.c < 0 ? 'minus' : 'plus') + ' side.' }]; return ['The ' + k + ' multiplies the bars AND the squares.', k + ' × ' + x + ' = ' + plain(parts([[r.x, 'x']])) + '.', { at: Math.abs(r.x), say: k + ' × ' + y + ' = ' + plain(parts([[r.c, '1']])) + (r.q < 0 ? '. Two minuses make a plus.' : '. That is the minus side.') }]; },
      steps: function (r, slip) { var v = slip ? r.trap : [r.x, r.c], o = []; if (v[0]) o.push({ tap: v[0] > 0 ? 'moreX' : 'lessX', times: Math.abs(v[0]) }); if (v[1]) o.push({ tap: v[1] > 0 ? 'moreC' : 'lessC', times: Math.abs(v[1]) }); return o; },
      check: function (r, d) { return d.x === r.x && d.c === r.c; }, trap: function (r, d) { return d.x === r.trap[0] && d.c === r.trap[1]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, u = 3.4, ran = false, Y = { x: 66.4, c: 84 }, put = function (k, v) { if (Math.abs(v) > 12) { sound('no'); return; } d[k] = v; d.moved = true; ran = false; sound('tick'); };
        [['x', 'X', 26], ['c', 'C', 74]].forEach(function (a) { X.key('less' + a[1], '−', a[2] - 9.6, 17.6, false, 'one to the minus side', function () { put(a[0], d[a[0]] - 1); }, 6, 106.4, 9.8); X.key('more' + a[1], '+', a[2] + 9.6, 17.6, false, 'one to the plus side', function () { put(a[0], d[a[0]] + 1); }, 6, 106.4, 9.8);
          K.touch(st, { x: 4, y: Y[a[0]] - 8, w: 92, h: 15, z: 8, dir: 'h', on: live, at: function () { return [50 + d[a[0]] * u + (d[a[0]] < 0 ? -4 : d[a[0]] > 0 ? 4 : 0), Y[a[0]]]; }, value: function () { return d[a[0]]; }, want: function (px) { return Math.max(-12, Math.min(12, Math.round((px - 50) / u))); }, set: function (v) { put(a[0], v); X.say(X.askFor()); X.draw(); st.changed(); } }); });
        return {
          run: function () { ran = true; },
          draw: function () {
            var done = X.won(), s = '', i, np = Math.abs(r.p), nq = Math.abs(r.q), pre = r.out ? r.out + ' −' : r.k === -1 ? '−' : '−' + -r.k + ' ×', got = r.out ? [[d.c, '1'], [d.x, 'x']] : [[d.x, 'x'], [d.c, '1']], on = done || ran, bu = Math.min(6.4, (r.out ? 58 : 64) / (np * XL + nq)), bw = (np * XL + nq) * bu, bx = 58 - bw / 2, bad = ran && !done && (r.c - r.out) * (d.c - r.out) < 0;
            s += sign([[full(r), '#ffffff'], [done || !(d.x || d.c) ? ' = ' : ' =? ', T.soft]].concat(d.x || d.c ? parts(got) : [['?', T.soft]]), 33, 6.4, done ? CY : null);
            // the machine: the number outside, the box, the beam
            s += neon(bx - 4, 46.6, pre, 7, RE, 'end') + D.rect(bx - 1.8, 39.4, bw + 3.2, 10.2, 'rgba(37,226,255,.07)', 2, 'stroke="rgba(255,255,255,.45)" stroke-width=".5"');
            for (i = 0; i < np + nq; i++) { var sq = i >= np, sg = (sq ? r.q : r.p) > 0 ? 1 : -1; if (done) sg = -sg; s += tile(sq ? '1' : 'x', sg, bx + (sq ? np * XL + i - np : i * XL) * bu, 44.5 - bu * 0.45, bu, 0, done ? 'class="k-pop" style="animation-delay:' + i * 0.05 + 's"' : bad && sq ? 'class="k-shake"' : ''); }
            if (ran && !done) { var ex = bx + (bad ? np * XL * bu : bw); s += line('M' + ex + ' 38V51', RE, 0.7); if (bad) s += K.txt(ex + nq * bu / 2, 54.6, 'not flipped', 3.6, HOT); }
            // two rails with 0 in the middle
            s += D.line(50, 57, 50, 89.6, '#ffffff', 0.4, 'opacity=".55"') + K.txt(50, 93, '0', 3.6, T.ink) + K.txt(9, 58.6, 'minus side', 3.4, '#ff9dbd', 'start') + K.txt(91, 58.6, 'plus side', 3.4, P.light(CY, 0.4), 'end');
            [['x', 9], ['c', u]].forEach(function (a) { var v = d[a[0]], y = Y[a[0]], h = a[1], c = a[0] === 'x' ? CY : YE; s += D.line(9, y + h / 2 + 0.7, 91, y + h / 2 + 0.7, c, 0.3, 'opacity=".5"'); for (i = -12; i < 12; i++) s += D.line(50 + i * u, y + h / 2 + 0.7, 50 + i * u, y + h / 2 + 1.5, c, 0.2, 'opacity=".6"');
              for (i = 0; i < Math.abs(v); i++) { var px = 50 + (v > 0 ? i * u : -(i + 1) * u) + 0.15, w = u - 0.3; s += v > 0 ? D.rect(px, y - h / 2, w, h, c, 0.6) + D.rect(px + 0.4, y - h / 2 + 0.4, w - 0.8, 0.8, '#ffffff', 0.3, 'opacity=".6"') : D.rect(px + 0.15, y - h / 2 + 0.1, w - 0.3, h - 0.2, 'rgba(255,63,127,.2)', 0.6, 'stroke="' + RE + '" stroke-width=".35"'); } });
            s += K.txt(26, 97.6, 'x bars: ' + (d.x < 0 ? '−' : '') + Math.abs(d.x), 3.7, CY) + K.txt(74, 97.6, 'squares: ' + (d.c < 0 ? '−' : '') + Math.abs(d.c), 3.7, YE); V.set(s);
          },
          point: function () { return d.x !== r.x ? [d.x < r.x ? 38 : 18, 112] : d.c !== r.c ? [d.c < r.c ? 86 : 66, 112] : null; },
          miss: function () { var nk = -r.k; return d.x === -r.x ? 'The minus flips the bars. They land on the other side.' : d.x !== r.x ? (nk > 1 ? nk + ' copies of ' + num(r.p) + ' bars. Count them again.' : 'There are ' + num(r.p) + ' bars in the box.') : (d.c - r.out) * (r.c - r.out) < 0 ? 'The minus never reached the squares. They need the flip too.' : 'Bars are right. Count the squares once more.'; }, at: [50, 74]
        };
      }
    },

    // fold two blocks until they make one rectangle
    rect: {
      read: function (o, no) { var a = o.rect, g; if (!Array.isArray(a) || a.length !== 2 || !(a[0] % 1 === 0 && a[0] >= 2 && a[0] <= 18 && a[1] % 1 === 0 && a[1] && Math.abs(a[1]) <= 24)) no('needs `rect`: [bars, squares], such as [6, 9] or [8, -12]'); g = gcd(a[0], a[1]); if (g < 2 || g > 9) no('needs a shared factor from 2 to 9'); if (!Array.isArray(o.trap) || o.trap.length !== 2 || !o.trap.every(function (v) { return v % 1 === 0 && v >= 1 && v <= 9; }) || (o.trap[0] === g && o.trap[1] === g) || (o.trap[0] === 1 && o.trap[1] === 1)) no('needs a `trap`: [rows of bars, rows of squares]'); return { a: a[0], b: a[1], g: g, trap: o.trap }; },
      data: function () { return { a: 1, b: 1 }; }, say: 'Drag a block down to fold it into rows.', action: 'Light the sign',
      ask: function (r) { return 'The slot takes one rectangle. Fold ' + plain(parts([[r.a, 'x'], [r.b, '1']])) + ', as tall as it can be.'; }, win: function (r) { return plain(parts([[r.a, 'x'], [r.b, '1']])) + ' = ' + r.g + '(' + plain(parts([[r.a / r.g, 'x'], [r.b / r.g, '1']])) + '). ' + r.g + ' tall, and it holds every tile.'; },
      why: function (r) { return r.trap[0] === r.trap[1] ? 'It is a rectangle, but a taller one fits too. Find the biggest shared factor.' : r.trap[0] + ' rows for the bars means ' + r.trap[0] + ' rows for the squares too.'; },
      lesson: function (r) { var g = r.g, b = Math.abs(r.b); return [g + ' goes into ' + r.a + ' and into ' + b + '. So make ' + g + ' rows.', { at: 1, say: r.a + ' bars in ' + g + ' rows is ' + (r.a / g === 1 ? '1 bar' : r.a / g + ' bars') + ' in each row.' }, { at: g - 1, say: b + (r.b < 0 ? ' minus' : '') + ' squares in ' + g + ' rows is ' + b / g + ' in each row. Now it is one rectangle.' }]; },
      steps: function (r, slip) { var v = slip ? r.trap : [r.g, r.g], o = []; if (v[0] > 1) o.push({ tap: 'moreA', times: v[0] - 1 }); if (v[1] > 1) o.push({ tap: 'moreB', times: v[1] - 1 }); return o; },
      check: function (r, d) { return d.a === r.g && d.b === r.g; }, trap: function (r, d) { return d.a === r.trap[0] && d.b === r.trap[1]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, nb = Math.abs(r.b), sb = r.b > 0 ? 1 : -1, geo = {}, who = 'a', from = 0, py0 = 0, put = function (k, v) { if (v < 1 || v > 9 || v > (k === 'a' ? r.a : nb)) { sound('no'); return; } d[k] = v; d.moved = true; var one = whole() && v > 1; sound(one ? 'ding' : 'pop'); if (one) { fx.boom(st, 'ring', 50, 66, { colors: [CY], size: 2 }); fx.punch(st, 50, 66, 1.04); } }, whole = function () { return d.a === d.b && r.a % d.a === 0 && nb % d.b === 0; };
        [['a', 'A', 26, 'bars'], ['b', 'B', 74, 'squares']].forEach(function (a) { X.key('less' + a[1], '− row', a[2] - 9.8, 18.2, false, 'one row of ' + a[3] + ' less', function () { put(a[0], d[a[0]] - 1); }, 4, 106.4, 9.8); X.key('more' + a[1], '+ row', a[2] + 9.8, 18.2, false, 'one row of ' + a[3] + ' more', function () { put(a[0], d[a[0]] + 1); }, 4, 106.4, 9.8); });
        K.touch(st, { x: 2, y: 38, w: 96, h: 60, z: 8, dir: 'v', relative: true, on: live, start: function (p) { who = p[0] < geo.split ? 'a' : 'b'; from = d[who]; py0 = p[1]; }, value: function () { return d[who]; }, want: function (px, py) { return Math.max(1, Math.min(9, who === 'a' ? r.a : nb, from + Math.round((py - py0) / 5))); }, set: function (v) { put(who, v); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var done = X.won(), one = whole() && d.a > 1, long = d.a === 1 && d.b === 1, ca = Math.ceil(r.a / d.a), cb = Math.ceil(nb / d.b), gapW = one || long ? 0 : 5, u = Math.min(9, (80 - gapW) / (ca * XL + cb), 44 / Math.max(d.a, d.b)), w = (ca * XL + cb) * u + gapW, x0 = 52 - w / 2, xb = x0 + ca * XL * u + gapW, y0 = 47, s = '', i, j, pa = r.a % d.a ? '?' : r.a / d.a, pb = nb % d.b ? '?' : nb / d.b, block = function (k, n, rows, cols, x, sg) { var o = ''; for (j = 0; j < rows; j++) { var c = Math.floor(n / rows) + (j < n % rows ? 1 : 0); for (i = 0; i < cols; i++) o += i < c ? tile(k, sg, x + i * LEN[k] * u, y0 + j * u, u, 0, done ? 'class="k-pop" style="animation-delay:' + ((i + j) * 0.03).toFixed(2) + 's"' : '') : D.rect(x + i * LEN[k] * u + 0.2, y0 + j * u + 0.2, LEN[k] * u - 0.6, u * 0.9 - 0.4, 'none', 0.5, 'stroke="' + HOT + '" stroke-width=".3" stroke-dasharray=".8 .6"'); } return o; };
            geo.split = xb - gapW / 2;
            s += sign([[plain(parts([[r.a, 'x'], [r.b, '1']])), '#ffffff'], [done || long ? ' = ' : ' =? ', T.soft], [String(d.a), GR], ['(', '#ffffff'], [(pa === 1 ? '' : pa) + 'x', CY], [sb < 0 ? ' − ' : ' + ', '#ffffff'], [String(pb), YE], [')', '#ffffff']], 33, 6.4, done ? CY : one ? '#5dff9b' : null);
            if (one) s += D.rect(x0 - 1.4, y0 - 1.4, w + 2.4, d.a * u + 2.4, 'rgba(93,255,155,.1)', 1.6) + line('M' + (x0 - 1.4) + ' ' + (y0 - 1.4) + 'h' + (w + 2.4) + 'v' + (d.a * u + 2.4) + 'h' + -(w + 2.4) + 'z', GR, 0.5);
            s += block('x', r.a, d.a, ca, x0, 1) + block('1', nb, d.b, cb, xb, sb);
            // the sides carry the numbers of the sign
            var top = function (x, ww, t, c) { return D.line(x + 0.4, 44.4, x + ww - 0.8, 44.4, c, 0.4) + K.txt(x + ww / 2, 42.8, t, 4.4, c); }; s += top(x0, ca * XL * u, (pa === 1 ? '' : pa) + 'x', CY) + top(xb, cb * u, (sb < 0 ? '−' : '') + pb, sb < 0 ? '#ff9dbd' : YE);
            var side = function (x, rows, a, c) { return D.line(x, y0, x, y0 + rows * u - 0.6, c, 0.4) + K.txt(x + (a === 'end' ? -1.6 : 1.6), y0 + rows * u / 2 + 1.4, rows, 5, c, a); }; s += side(x0 - 2.6, d.a, 'end', GR) + (one ? '' : side(x0 + w + 1.8, d.b, 'start', d.a === d.b ? GR : HOT)); if (long) s += K.txt(50, 72, 'one long row', 4.6, T.ink) + K.txt(50, 78, 'pull a block down to fold it', 4, T.soft) + '<g class="k-glow">' + D.arrow(x0 + ca * XL * u / 2, y0 + 9, x0 + ca * XL * u / 2, y0 + 19, CY, 0.9) + D.arrow(xb + cb * u / 2, y0 + 9, xb + cb * u / 2, y0 + 19, CY, 0.9) + '</g>';
            if (!done) s += grip(x0 + ca * XL * u / 2, y0 + d.a * u + 3, 'v') + grip(xb + cb * u / 2, y0 + d.b * u + 3, 'v');
            s += K.txt(26, 97.6, 'x bars', 3.7, CY) + K.txt(74, 97.6, sb < 0 ? 'minus squares' : 'squares', 3.7, sb < 0 ? '#ff9dbd' : YE); V.set(s);
          },
          point: function () { return d.a !== r.g ? [d.a < r.g ? 38 : 18, 112] : d.b !== r.g ? [d.b < r.g ? 86 : 66, 112] : null; },
          miss: function () { return whole() ? 'A rectangle! But ' + prime(r.g / d.a) + ' still goes into ' + r.a / d.a + ' and ' + nb / d.a + '. Go taller.' : r.a % d.a ? r.a + ' bars do not fill ' + d.a + ' rows.' : nb % d.b ? nb + ' squares do not fill ' + d.b + ' rows.' : 'The bars are ' + d.a + ' tall. The squares are ' + d.b + ' tall. Not one rectangle.'; }, at: [50, 66]
        };
      }
    }
  };
  function brac(r) { return (r.k === -1 ? '−' : '−' + -r.k) + '(' + plain(parts([[r.p, 'x'], [r.q, '1']])) + ')'; }
  function full(r) { return r.out ? r.out + ' ' + brac(r).replace('−', '− ') : brac(r); }

  // the board at the bottom. YOU climbs one place for every win
  var NAMES = ['GARY', 'LIZ', 'DOT', 'MOM', 'KEV'], PASS = ['You passed KEV. He blames the joystick.', 'You passed MOM. She wants a rematch.', 'You passed DOT. Dot is five.', 'You passed LIZ. Liz is calling Gary.', 'You passed GARY. He held it since 1994.'], GARY = ['GARY: who is this', 'GARY: cute', 'GARY: ok wait', 'GARY: the button is sticky', 'GARY: mom, come look at this'], TALK = { LIZ: 'LIZ: I taught Gary everything he knows.', DOT: 'DOT: I am five. I like the red button.', MOM: 'MOM: one more game. Then homework.', KEV: 'KEV: my joystick is sticky, ok?' };
  var board = function (wins, icon, fresh) { var list = NAMES.slice(), s = '', me = Math.max(0, 5 - wins); list.splice(me, 0, 'YOU'); list.forEach(function (n, i) { var x = 2.6 + i * 15.9, on = n === 'YOU'; s += '<g' + (on && fresh ? ' class="k-pop"' : '') + '>' + D.rect(x, 114, 15, 8.6, on ? CY : '#0b1c22', 1.6, 'stroke="' + (on ? '#d6fbff' : '#1f5661') + '" stroke-width=".35"') + (on ? D.pic(icon, x + 3.6, 118.3, 5) + K.txt(x + 10.2, 119.700, 'YOU', 3.7, INKY) : K.txt(x + 2.6, 119.5, i + 1, 3, '#5f8d97') + K.txt(x + 9, 119.6, n, 3.5, i ? '#a9cdd4' : YE)) + '</g>'; }); return s; };

  S.shell.add('neontiles', function (spec) {
    return K.build('neontiles', spec, {
      picks: ['👾', '🚀', '🦖', '🛸', '👻', '🪩'], pickKey: 'icons', pickLabel: 'Play as this one', lines: ['Pick a player.', 'Drop in a coin. Tap 3 times.'], intro: 'Pick a player. Then drop in 3 coins.', host: '🕹️', hostLabel: 'Oz, who runs the arcade at night', emoji: '🕹️', done: 'New high score.', last: 'Last level. No help this time.', askSize: 4, cheerAt: [50, 58],
      read: function (o, name) { var job = ['join', 'flip', 'call', 'rect'].filter(function (k) { return o[k] != null; })[0], no = function (m) { fail('neontiles', name + ' ' + m); }; if (!job) no('needs one of `join`, `flip`, `call`, `rect`'); var r = JOBS[job].read(o, no); r.job = r.kind = job; return r; },
      data: function (G) { return JOBS[G.r.job].data(G.r); }, say: function (G) { return JOBS[G.r.job].say; }, ask: function (G) { var a = JOBS[G.r.job].ask; return typeof a === 'function' ? a(G.r) : a; }, action: function (G) { return JOBS[G.r.job].action; }, win: function (G) { return JOBS[G.r.job].win(G.r); }, why: function (G) { return JOBS[G.r.job].why(G.r); }, steps: function (G, slip) { return JOBS[G.r.job].steps(G.r, slip); },
      how: function (G) {
        var r = G.r; return r.job === 'join' ? ['Drag a tube onto one with the same kind of tile.'].concat(r.plan.zaps ? [{ at: r.plan.moves.length, say: r.terms.some(function (t) { return t[0] < 0; }) ? 'A solid one and a hollow one zap to 0.' : 'Two half bars zap into one whole x.' }] : []) : r.job === 'flip' ? ['Pull down one row for every copy of the box.', { at: -r.k - 1, say: 'Push the minus beam. Every tile it passes flips.' }]
          : r.job === 'call' ? ['Long bars are x. Small squares are 1.', { at: 1, say: 'Left is the minus side. Right is the plus side.' }] : ['Pull the bars down to fold them into rows.', { at: r.g - 1, say: 'Fold the squares into just as many rows.' }, { at: 2 * r.g - 2, say: 'One rectangle! Its height goes in front.' }];
      },
      lesson: function (G) { return JOBS[G.r.job].lesson(G.r); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 86, 3, true), V2 = K.view(X, 0, 112, 100, 12, 3, true), coins = 0, J = JOBS[X.r.job].scene(X, V);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 64, h: 54, x: 50, y: 66, label: 'The coin slot', hand: [58, 82], onTap: function (n) { coins = n; sound('ding'); fx.fly(st, '', [50, 98], [50, 63], { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + P.coin(0, 0, 5, '1', YE) + '</svg>', size: 12, ms: 420, high: 4, spin: 360 }); fx.boom(st, 'spark', 50, 60, { n: 18, colors: [YE, CY, '#ffffff'] }); if (n === 3) fx.flash(st, 'rgba(37,226,255,.6)'); } });
        // every name on the board has something to say
        [0, 1, 2, 3, 4, 5].forEach(function (i) { K.hot(X, i ? 'name' + i : 'gary', 10 + i * 16, 118.4, 15.6, 9.8, 'Number ' + (i + 1) + ' on the high score board', function () { var me = 5 - X.index, who = i === me ? 'YOU' : NAMES[i < me ? i : i - 1]; sound(who === 'GARY' && X.index > 2 ? 'no' : 'tick'); X.say(who === 'YOU' ? 'YOU: number ' + (me + 1) + ', and climbing.' : who === 'GARY' ? GARY[Math.min(4, X.index)] : TALK[who]); }); });
        return {
          draw: function () {
            V2.set(board(X.index + (X.won() ? 1 : 0), X.pick(), X.won())); if (X.started()) { J.draw(); return; }
            var s = '', i, on = X.step() === 1, c = [CY, YE, RE]; for (i = 0; i < 3; i++) { var lit = i < coins; s += D.rect(20 + i * 21, 30, 18, 9, lit ? c[i] : 'rgba(255,255,255,.05)', 1.6, 'stroke="' + c[i] + '" stroke-width=".5" opacity="' + (lit ? 1 : 0.6) + '"') + K.txt(29 + i * 21, 36, lit ? 'IN' : 'COIN', 3.8, lit ? INKY : c[i]); }
            var m = P.grad(['#33525b', '#132a31']); s += m.def + P.glow(50, 66, 40, YE, on ? 0.3 : 0.12) + D.rect(30, 45, 40, 44, m.url, 4, 'stroke="#4f8792" stroke-width=".6"') + D.rect(34, 49, 32, 20, '#071115', 2.4) + D.rect(48.6, 51.6, 2.8, 14.8, '#000', 1.4, 'stroke="' + YE + '" stroke-width=".6"' + (on ? ' class="k-glow"' : '')) + neon(41, 61, '25', 5, RE) + neon(59, 61, '¢', 5, RE) + D.rect(40, 74, 20, 9, '#071115', 1.6) + D.path('M42 82q8 -7 16 0', '#1f3d45');
            V.set(s);
          },
          point: function () { return X.teach >= 2 || X.help || (X.teach >= 1 && !X.d.moved) ? J.point() : null; },
          miss: function () { if (J.run) J.run(); fx.shake(st, 1); fx.flash(st, 'rgba(255,63,127,.3)'); X.say(J.miss()); X.sk.after(500, function () { fx.note(st, 11, 110, 'ha ha', YE); }); X.later(5800, function () { X.say(X.askFor()); }); },
          win: function () { var end = X.index === X.total - 1; fx.flash(st, 'rgba(37,226,255,.55)'); fx.punch(st, J.at[0], J.at[1], 1.08); fx.boom(st, 'firework', J.at[0], J.at[1], { colors: [CY, YE, RE, '#ffffff'] }); fx.boom(st, 'spark', 90 - X.index * 16, 116, { n: 22, colors: [CY, '#ffffff'] }); X.say(end ? PASS[4] : PASS[X.index % 4]); if (end) fx.finale(X, [CY, YE, RE]); }
        };
      }
    });
  });
})();
