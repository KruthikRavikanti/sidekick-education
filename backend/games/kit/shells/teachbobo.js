/* Sidekick game shell: teachbobo. Teach Bobo. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Bobo is a baby monster. He does not know what a triangle is, and the child is his teacher. Everything he has eaten is in his tummy, and
   everything those shapes have in common is in his thought bubble. Feed him one that is different and an idea pops: "not always red!".
   Then press the button and watch him take a test by himself. He does exactly what he was taught, so a lesson with only red ones, all
   pointing up, makes him send a small blue triangle away.
     shape: 'triangle'                      what he has to learn: triangle, square, rectangle, rhombus, quadrilateral
     first: 'tri red big up'                the one he knows already
     cards: ['tri blue small tip', ...]     up to six shapes the child can feed him
     lessons: 2                             how many he can eat (1 to 3)
     feed: [0], trap: [1]                   cards of one good lesson, and of the slip: more of the same
     test: ['tri green small tip', ...]     five shapes that he meets at the end
     keys: ['color', ...]                   the ideas in the bubble. Leave it out for the usual ones.
   A shape is written as form color size turn, and open or curvy when it is not a real one. Forms: tri thin right square rect rhomb trapz kite ell penta.
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), room (nursery, school), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33214a', room = 'nursery';
  var ROOMS = { nursery: [['#ffe6c9', '#ffd0b5'], ['#e9b77f', '#c98a54'], '#ff8f7a', '#7ccfb6', '#ffd15c'], school: [['#cfe3ff', '#a9c4f5'], ['#b98ad8', '#8a5fb5'], '#5d7fe0', '#ffb84d', '#7fe0c0'] };

  /* ------------------------------------------------------------ the shapes */
  var INKS = { red: '#f0524f', blue: '#3f8fe8', yellow: '#f7b928', green: '#35b36b', pink: '#f277b0', purple: '#8f62dd' };
  var FORMS = {
    tri: { n: 3, p: [[0, -1], [0.92, 0.62], [-0.92, 0.62]] }, thin: { n: 3, p: [[0.1, -1.150], [0.5, 0.800], [-0.5, 0.800]] }, right: { n: 3, p: [[-0.8, -0.950], [0.950, 0.75], [-0.8, 0.75]] },
    square: { n: 4, eq: 'same', corner: 'square', p: [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]] }, rect: { n: 4, eq: 'long', corner: 'square', p: [[-1.150, -0.58], [1.150, -0.58], [1.150, 0.58], [-1.150, 0.58]] },
    rhomb: { n: 4, eq: 'same', corner: 'slant', p: [[0, -0.700], [1.150, 0], [0, 0.700], [-1.150, 0]] }, trapz: { n: 4, eq: 'long', corner: 'slant', p: [[-0.55, -0.7], [0.55, -0.7], [1.100, 0.7], [-1.100, 0.7]] }, kite: { n: 4, eq: 'long', corner: 'slant', p: [[0, -0.800], [0.750, -0.250], [0, 1.100], [-0.750, -0.250]] },
    ell: { n: 6, eq: 'long', corner: 'square', p: [[-0.9, -0.95], [0.05, -0.95], [0.05, 0.05], [0.95, 0.05], [0.95, 0.9], [-0.9, 0.9]] },
    penta: { n: 5, eq: 'same', corner: 'slant', p: [[0, -1], [0.950, -0.31], [0.59, 0.81], [-0.59, 0.81], [-0.950, -0.31]] }
  };
  // 'tri red big up' -> what it is and what it looks like
  function make(t) { var w = String(t).split(' '), f = FORMS[w[0]], o; if (!f || !INKS[w[1]] || !/^(big|small)$/.test(w[2]) || !/^(up|tip)$/.test(w[3])) fail('teachbobo', 'cannot draw "' + t + '"'); o = { form: w[0], color: w[1], size: w[2], turn: w[3], sides: f.n, eq: f.eq || '', corner: f.corner || '', closed: w.indexOf('open') < 0, straight: w.indexOf('curvy') < 0 }; return o; }
  var draw = function (o, x, y, r, more) {
    var f = FORMS[o.form], k = r * (o.size === 'big' ? 1 : 0.560), p = f.p.map(function (q) { return [q[0] * k, q[1] * k]; }), c = INKS[o.color], a = o.turn === 'up' ? 0 : o.form === 'square' ? 45 : f.n === 3 ? 205 : o.form === 'rhomb' ? 62 : 32, i, d = 'M' + p[0][0].toFixed(2) + ' ' + p[0][1].toFixed(2), g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.08)]), n = p.length;
    for (i = 1; i <= n; i++) { var q = p[i % n], b = p[i - 1]; if (!o.closed && i === n) { q = [b[0] + (q[0] - b[0]) * 0.45, b[1] + (q[1] - b[1]) * 0.45]; } if (o.straight) d += 'L' + q[0].toFixed(2) + ' ' + q[1].toFixed(2); else d += 'Q' + ((q[0] + b[0]) * 0.92).toFixed(2) + ' ' + ((q[1] + b[1]) * 0.92).toFixed(2) + ' ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2); }
    return '<g ' + (more || '') + '>' + '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + g.def + '<path d="' + d + (o.closed ? 'z' : '') + '" fill="' + (o.closed ? g.url : 'none') + '" stroke="' + (o.closed ? P.dark(c, 0.32) : c) + '" stroke-width="' + (o.closed ? Math.max(0.35, r * 0.11) : r * 0.24).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"/></g></g>';
  };
  // what makes a shape what it is. Everything else (color, size, turn) does not matter
  var RULES = { triangle: { sides: 3, closed: true, straight: true }, square: { sides: 4, eq: 'same', corner: 'square', closed: true, straight: true }, rectangle: { sides: 4, corner: 'square', closed: true, straight: true }, rhombus: { sides: 4, eq: 'same', closed: true, straight: true }, quadrilateral: { sides: 4, closed: true, straight: true } };
  var isA = function (o, shape) { var q = RULES[shape]; return Object.keys(q).every(function (k) { return o[k] === q[k]; }); };
  // Bobo's idea: what all the shapes he ate have in common. null: he knows that it does not matter
  var ideaOf = function (r, list) { var out = {}; r.keys.forEach(function (k) { var v = r.first[k]; out[k] = list.every(function (i) { return r.cards[i][k] === v; }) ? v : null; }); return out; };
  var likes = function (idea, o) { return Object.keys(idea).every(function (k) { return idea[k] === null || idea[k] === o[k]; }); };
  var knows = function (r, idea) { return r.keys.every(function (k) { return k in RULES[r.shape] ? idea[k] === RULES[r.shape][k] : idea[k] === null; }); };
  // the words for one idea, on its badge (two short lines) and in a sentence
  var WORD = function (k, v, shape) { return { color: [String(v), ''], size: [String(v), ''], turn: v === 'up' ? (shape === 'triangle' ? ['points', 'up'] : ['sits', 'flat']) : ['tipped', 'over'], eq: v === 'same' ? ['equal', 'sides'] : ['long and', 'short'], corner: v === 'square' ? ['square', 'corners'] : ['leaning', 'corners'], sides: [v + ' sides', ''], closed: ['closed', ''], straight: ['straight', ''] }[k]; };
  var turned = function (v, shape) { return v === 'up' ? (shape === 'triangle' ? 'pointing up' : 'sitting flat') : 'tipped over'; };
  var SAID = function (k, v, shape) { return { color: 'are ' + v, size: 'are ' + v, turn: 'are ' + turned(v, shape), eq: v === 'same' ? 'have equal sides' : 'have long and short sides', corner: v === 'square' ? 'have square corners' : 'have leaning corners', sides: 'have ' + v + ' sides', closed: 'are closed' }[k]; };
  var NOT = function (k, v, shape) { return { color: 'not ' + v, size: 'not ' + v, turn: 'not ' + turned(v, shape), eq: v === 'same' ? 'no equal sides' : 'no long and short sides', corner: v === 'square' ? 'no square corners' : 'no leaning corners' }[k]; };
  var badge = function (k, v, x, y, shape, o) {
    o = o || {}; var w = WORD(k, v, shape), two = !!w[1], s = '', iy = y - (two ? 3.200 : 2.200), core = o.gold;
    if (o.gone) return D.rect(x - 7.400, y - 7.200, 14.800, 14.400, 'none', 3, 'stroke="#c9b8dd" stroke-width=".5" stroke-dasharray="1.200 1.200"') + '<g opacity=".34">' + K.txt(x, y + 1.200, w[0], 3.300, INK) + (two ? K.txt(x, y + 4.600, w[1], 3.300, INK) : '') + '</g>' + D.line(x - 5.500, y - 4.500, x + 5.500, y + 5, '#ff7a7a', 0.9);
    s += D.rect(x - 7.400, y - 6.400, 14.800, 14.400, core ? '#e0a21c' : '#b9a5d6', 3) + D.rect(x - 7.400, y - 7.200, 14.800, 14.400, core ? '#fff3c4' : '#ffffff', 3, 'stroke="' + (core ? '#f0b429' : '#cdbbe6') + '" stroke-width=".7"');
    if (k === 'color') s += '<path d="M' + (x - 3.600) + ' ' + iy + 'q-.6 -3.400 3 -3.400 4.600 -.6 4.200 3 -.2 3.800 -3.800 3.400 -3.200 .4 -3.400 -3z" fill="' + INKS[v] + '"/>' + D.oval(x - 1, iy - 1.700, 0.9, 0.6, '#fff', 'opacity=".8"');
    if (k === 'size') s += D.circ(x, iy, v === 'big' ? 3.500 : 1.300, '#a48ad0') + (v === 'big' ? '' : D.circ(x, iy, 3.500, 'none', 'stroke="#cdbbe6" stroke-width=".4" stroke-dasharray=".9 .8"'));
    if (k === 'turn') s += v === 'up' ? (shape === 'triangle' ? '<path d="M' + x + ' ' + (iy - 3.300) + 'l3 5.600h-6z" fill="none" stroke="#7a5cb0" stroke-width="1" stroke-linejoin="round"/>' : D.rect(x - 2.600, iy - 2.700, 5.200, 4.600, 'none', 0.4, 'stroke="#7a5cb0" stroke-width="1"') + D.line(x - 4.200, iy + 2.900, x + 4.200, iy + 2.900, '#7a5cb0', 0.8)) : '<g transform="rotate(38 ' + x + ' ' + iy + ')">' + D.rect(x - 2.500, iy - 2.500, 5, 5, 'none', 0.4, 'stroke="#7a5cb0" stroke-width="1"') + '</g>';
    if (k === 'eq') s += v === 'same' ? D.rect(x - 2.800, iy - 2.800, 5.600, 5.600, 'none', 0.3, 'stroke="#2f8f6b" stroke-width="1.100"') + D.line(x, iy - 3.800, x, iy - 1.800, '#2f8f6b', 0.7) + D.line(x, iy + 1.800, x, iy + 3.800, '#2f8f6b', 0.7) + D.line(x - 3.800, iy, x - 1.800, iy, '#2f8f6b', 0.7) + D.line(x + 1.800, iy, x + 3.800, iy, '#2f8f6b', 0.7) : D.rect(x - 4.800, iy - 2, 9.600, 4, 'none', 0.3, 'stroke="#d9772b" stroke-width="1.100"');
    if (k === 'corner') s += v === 'square' ? '<path d="M' + (x - 2.800) + ' ' + (iy - 3.300) + 'v6.200h6.400M' + (x - 2.800) + ' ' + (iy + 0.6) + 'h2.300v2.300" fill="none" stroke="#3f7fd0" stroke-width="1.100" stroke-linejoin="round" stroke-linecap="round"/>' : '<path d="M' + (x + 0.5) + ' ' + (iy - 3.300) + 'l-3.800 6.200h6.800" fill="none" stroke="#3f7fd0" stroke-width="1.100" stroke-linejoin="round" stroke-linecap="round"/>';
    if (k === 'sides') s += K.txt(x, iy + 2.800, v, 8.600, '#d0432f'); if (k === 'closed') s += D.circ(x, iy, 3.100, 'none', 'stroke="#2f8f6b" stroke-width="1.200"') + D.circ(x, iy - 3.100, 0.9, '#2f8f6b'); if (k === 'straight') s += D.line(x - 3.600, iy + 1.800, x + 3.600, iy - 1.800, '#3f7fd0', 1.300);
    s += K.txt(x, y + (two ? 3 : 5.200), w[0], 3.400, INK) + (two ? K.txt(x, y + 6.400, w[1], 3.400, INK) : ''); return '<g ' + (o.more || '') + '>' + s + '</g>';
  };

  /* ------------------------------------------------------------ Bobo, 28 wide and 38 tall, standing on (0, 0). o: mood (idle open chew sad yay oh), tum [shapes], hat, more */
  var bobo = function (o) {
    o = o || {}; var g = P.grad(['#d9a8ff', '#a565e8', '#7a3fc4'], 'ball'), t = P.grad(['#fff6ff', '#ecd6ff']), m = o.mood || 'idle', s = g.def + t.def, wide = m === 'open' || m === 'yay';
    s += D.oval(0, 0.4, 14, 2, 'rgba(30,10,50,.22)') + '<path d="M-10 -29q-6 -2.500 -7 -7.500 5 -.5 9.500 4.500zM10 -29q6 -2.500 7 -7.500 -5 -.5 -9.500 4.500z" fill="#ffcf5c"/><path d="M-12.500 -13q-6 ' + (m === 'yay' ? '-4 -5 -9' : '2 -5.500 7') + 'M12.500 -13q6 ' + (m === 'yay' ? '-4 5 -9' : '2 5.500 7') + '" stroke="#8d4fd6" stroke-width="3.200" fill="none" stroke-linecap="round"/><path d="M-13 0Q-17.500 -20 -9.500 -30 0 -37 9.500 -30 17.500 -20 13 0 10 2.600 6.500 0 3 2.600 0 0 -3 2.600 -6.500 0 -10 2.600 -13 0z" fill="' + g.url + '"/><path d="M-1.500 -33q-1.500 -4 -4.500 -4.500M0 -33.300q0 -4 .6 -6M1.500 -33q2 -3.400 5 -3.600" stroke="#8d4fd6" stroke-width="1.300" fill="none" stroke-linecap="round"/>';
    // the tummy is a window: here is all he has seen
    s += D.oval(0, -6.600, 10.600, 5.900, t.url, 'stroke="#c49aee" stroke-width=".7"'); (o.tum || []).forEach(function (q, i, l) { s += draw(q, (i - (l.length - 1) / 2) * (l.length > 3 ? 4.700 : 5.800), -6.500, l.length > 3 ? 2.500 : 2.900); });
    var ey = m === 'oh' ? 5 : 4.400, ex = 5.200; s += m === 'yay' ? '<path d="M-8.500 -24q3 -4.600 6.200 0M2.300 -24q3 -4.600 6.200 0" stroke="' + INK + '" stroke-width="1.300" fill="none" stroke-linecap="round"/>' : D.circ(-ex, -24.500, ey, '#fff') + D.circ(ex, -24.500, ey, '#fff') + D.circ(-ex + (o.look || 0), -24.200, 2.500, INK) + D.circ(ex + (o.look || 0), -24.200, 2.500, INK) + D.circ(-ex + 0.900 + (o.look || 0), -25.200, 0.9, '#fff') + D.circ(ex + 0.900 + (o.look || 0), -25.200, 0.9, '#fff') + (m === 'sad' ? '<path d="M-9.500 -29l5 -1.800M9.500 -29l-5 -1.800" stroke="' + INK + '" stroke-width="1" stroke-linecap="round"/>' + D.oval(-7.500, -19, 0.9, 1.500, '#7fd3ff') : '');
    s += D.oval(-10, -18.500, 1.900, 1.200, '#ff7fae', 'opacity=".6"') + D.oval(10, -18.500, 1.900, 1.200, '#ff7fae', 'opacity=".6"');
    s += wide ? '<path d="M-6.500 -18.500q6.500 -1.800 13 0 .6 6 -6.500 6t-6.500 -6z" fill="#6b1f3f"/>' + D.oval(0, -13.600, 3.400, 1.300, '#ff7fae') + '<path d="M-3.600 -18.900h2.800v2.200q-1.400 .8 -2.800 0z" fill="#fff"/>' : m === 'chew' ? D.oval(-6, -16, 2.600, 2.200, '#b57cf0') + D.oval(6, -16, 2.600, 2.200, '#b57cf0') + '<path d="M-3 -16q1.500 1.600 3 0t3 0" stroke="' + INK + '" stroke-width=".9" fill="none" stroke-linecap="round"/>' : m === 'sad' ? '<path d="M-3 -14.800q3 -2.800 6 0" stroke="' + INK + '" stroke-width="1" fill="none" stroke-linecap="round"/>' : m === 'oh' ? D.oval(0, -15.800, 2.300, 2.700, '#6b1f3f') : '<path d="M-4.500 -17q4.500 4.400 9 0" stroke="' + INK + '" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M-1.800 -15.300h2.200v1.800q-1.100 .6 -2.200 0z" fill="#fff"/>';
    return '<g ' + (o.more || '') + '>' + s + (o.hat ? D.pic(o.hat, 0, -38, 11) : '') + '</g>';
  };
  K.look('teachbobo', { world: 'none|none|0||bubble|0', host: '👾', fx: 'chomp', face: function (m) { return '<svg width="100" height="100" viewBox="-15.500 -41 31 31">' + bobo({ mood: m === 'yay' ? 'yay' : m === 'oh' ? 'oh' : 'idle' }) + '</svg>'; }, art: function (p) {
    var L = ROOMS[room] || ROOMS.nursery, T = p.T, y = T > 130 ? p.top + 95 : T - 14, w = P.grad(L[0]), f = P.grad(L[1]), s = w.def + f.def + '<rect width="100" height="' + T + '" fill="' + w.url + '"/>', i;
    for (i = 0; i < 9; i++) s += D.rect(i * 12.500 - 1, 0, 5, y, '#ffffff', 0, 'opacity=".13"'); s += P.bunting(-2, 1, 104, 13, [L[2], L[3], L[4], '#ffffff']);
    // crayon drawings on the wall, a window, a shelf with toys
    var paper = function (x, q, a, c, body) { return '<g transform="translate(' + x + ' ' + q + ') rotate(' + a + ')">' + D.rect(-7, -5.500, 14, 11, '#fffdf6', 0.6, 'stroke="rgba(90,50,20,.18)" stroke-width=".4"') + '<g fill="none" stroke="' + c + '" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">' + body + '</g>' + D.circ(0, -4.900, 0.8, L[2]) + '</g>'; };
    s += paper(13, 24, -6, L[2], '<path d="M-3 3v-4l3 -2.500 3 2.500v4z"/>') + paper(39, 24, 4, L[3], '<circle cx="0" cy="0" r="2.400"/><path d="M0 -4v.6M0 3.400v.6M-4 0h.6M3.400 0h.6"/>') + paper(64, 23, -3, '#8f62dd', '<path d="M-4 2q2 -5 4 0t4 0"/>');
    s += D.rect(-2, y - 1.500, 104, 3, '#ffffff', 0, 'opacity=".7"') + D.rect(-2, y + 1, 104, T - y, f.url); for (i = 0; i < 8; i++) s += D.line(i * 15 - 4, y + 1, i * 17 - 12, T, 'rgba(70,30,10,.14)', 0.5);
    s += D.oval(24, y + 5, 30, 6, L[3]) + D.oval(24, y + 5, 25, 4.600, P.light(L[3], 0.35)) + D.oval(24, y + 5, 18, 3.200, L[4], 'opacity=".8"'); if (T > 130) s += p.pic('🧸', 92, T - 6, 9) + p.pic('🖍️', 6, T - 4, 6); return s;
  } });

  var tell = function (t) { var m = document.querySelector('.lk-mute'); if (m && m.innerHTML.indexOf('5 5M21') >= 0) return; K.speak(t); };
  var KEYS = { triangle: ['color', 'size', 'turn', 'sides', 'closed'], square: ['color', 'size', 'turn', 'eq', 'sides'], rectangle: ['color', 'turn', 'eq', 'corner', 'sides'], rhombus: ['color', 'size', 'corner', 'eq', 'sides'], quadrilateral: ['color', 'eq', 'corner', 'sides', 'closed'] };
  var many = function (s) { return s === 'rhombus' ? 'rhombuses' : s + 's'; };

  S.shell.add('teachbobo', function (spec) {
    room = ROOMS[spec.room] ? spec.room : 'nursery';
    // the first idea that he still has and that does not matter, and the first one that he lost and needs
    var extra = function (r, id) { return r.keys.filter(function (k) { return !(k in RULES[r.shape]) && id[k] !== null; })[0]; }, lost = function (r, id) { return r.keys.filter(function (k) { return k in RULES[r.shape] && id[k] === null; })[0]; };
    // what he believes after eating these, and why that is not enough
    var taught = function (r, fed) { var id = ideaOf(r, fed), l = lost(r, id), e = extra(r, id); return l ? 'One of those was not a ' + r.shape + '. Now he is mixed up!' : e ? 'All the ' + many(r.shape) + ' he saw ' + SAID(e, id[e], r.shape) + '. Show him a different one!' : null; };
    return K.build('teachbobo', spec, {
      picks: ['🎀', '🧢', '👑', '🎩', '🌼', '🦋'], pickKey: 'hats', pickLabel: 'Bobo wears this', lines: ['What does Bobo wear to school?', 'Tickle Bobo 3 times!'], intro: 'Pick something for Bobo to wear. Then tickle him!',
      host: '👾', hostLabel: 'Bobo', emoji: '👾', done: 'Bobo passed the whole school!', last: 'Last lesson. You are the teacher!', askSize: 4.500, cheerAt: [68, 58],
      read: function (o, name) {
        if (!RULES[o.shape] || !Array.isArray(o.cards) || o.cards.length < 3 || o.cards.length > 6 || !Array.isArray(o.test) || o.test.length !== 5 || !Array.isArray(o.feed) || !Array.isArray(o.trap)) fail('teachbobo', name + ' needs `shape`, 3 to 6 `cards`, `feed`, `trap` and 5 shapes in `test`');
        var r = { kind: o.shape, shape: o.shape, first: make(o.first), cards: o.cards.map(make), lessons: o.lessons || 2, feed: o.feed, trap: o.trap, test: o.test.map(make), keys: o.keys || KEYS[o.shape] }, good = {};
        if (!isA(r.first, r.shape)) fail('teachbobo', name + ': `first` must be a real ' + r.shape); if (r.feed.length > r.lessons || r.trap.length > r.lessons) fail('teachbobo', name + ': too many cards for ' + r.lessons + ' lessons');
        if (!knows(r, ideaOf(r, r.feed)) || knows(r, ideaOf(r, r.trap))) fail('teachbobo', name + ': `feed` must teach it and `trap` must not');
        r.keys.forEach(function (k) { good[k] = k in RULES[r.shape] ? RULES[r.shape][k] : null; }); r.test.forEach(function (t, i) { if (likes(good, t) !== isA(t, r.shape)) fail('teachbobo', name + ': test shape ' + (i + 1) + ' cannot be told apart with these ideas'); });
        r.keys.forEach(function (k) { var bad = {}, q; for (q in good) bad[q] = good[q]; bad[k] = k in RULES[r.shape] ? null : r.first[k]; if (r.test.every(function (t) { return likes(bad, t) === isA(t, r.shape); })) fail('teachbobo', name + ': no test shape shows a slip about ' + k); }); return r;
      },
      data: function () { return { fed: [] }; },
      say: function (G) { return 'Feed Bobo ' + many(G.r.shape) + ' that look different! Then test him.'; },
      ask: function (G) { var r = G.r, id = G.idea ? G.idea() : ideaOf(r, []), e = id && extra(r, id), l = id && lost(r, id); return G.solo ? 'Teach Bobo about ' + many(r.shape) + '!' : l ? 'Oh no. Now he is mixed up!' : e ? 'He thinks all ' + many(r.shape) + ' ' + SAID(e, id[e], r.shape) + '!' : 'Now he knows! Test him.'; },
      action: 'Test Bobo!',
      win: function (G) { var s = G.r.shape; return { triangle: 'A triangle has 3 straight sides and is closed. Color, size and turn do not matter!', square: 'A square has 4 sides, all the same. Color, size and turn do not matter!', rectangle: '4 sides and 4 square corners. So a square is a rectangle, too!', rhombus: '4 sides, all the same. So a square is a rhombus, too!', quadrilateral: 'A quadrilateral has 4 sides. Squares, kites and rectangles all do!' }[s]; },
      tell: function (G, d) { return taught(G.r, d.fed); },
      why: function (G) { return taught(G.r, G.r.trap); },
      how: function () { return ['Bobo is mixed up! Feed him one that looks different.', { at: 1, say: 'Pop! The gold ideas are the real rule.' }]; },
      lesson: function (G) { var r = G.r, id = ideaOf(r, []), all = r.keys.filter(function (k) { return !(k in RULES[r.shape]); }), a = ideaOf(r, r.feed.slice(0, 1)), gone = all.filter(function (k) { return a[k] === null; }), out = ['He saw just one. So he thinks they all ' + SAID(all[0], id[all[0]], r.shape) + '.', { at: 1, say: 'This one is a ' + r.shape + ', too. But ' + NOT(gone[0], id[gone[0]], r.shape) + (gone[1] ? ', and ' + NOT(gone[1], id[gone[1]], r.shape) : '') + '. Pop!' }]; if (r.feed.length > 1) out.push({ at: 2, say: 'Now only the real rule is left.' }); return out; },
      steps: function (G, slip) { return (slip ? G.r.trap : G.r.feed).map(function (i) { return { drag: 'card' + i, to: 'mouth' }; }); },
      check: function (r, d) { return d.fed.length > 0 && knows(r, ideaOf(r, d.fed)); }, trap: function (r, d) { return d.fed.length > 0 && !knows(r, ideaOf(r, d.fed)); }, ready: function (r, d) { return d.fed.length > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 72, 3, true), F = K.view(X, 0, 26, 100, 72, 11, true), BX = 23, BY = 97, grow = 0.92 + X.index * 0.05, tick = 0, cards = [], mood = 'idle', moodRun = 0, popped = [], T = null, run = 0, idea = function () { return ideaOf(r, d.fed); }, solo = X.solo;
        X.G.idea = idea; var MY = BY - 15.500 * grow;
        var feel = function (m, ms) { mood = m; var me = moodRun += 1; if (ms) X.sk.after(ms, function () { if (me === moodRun && !X.won()) { mood = 'idle'; X.draw(); } }); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 62, x: 50, y: 66, label: 'Bobo', hand: [62, 74], onTap: function (k) { tick = k; fx.boom(st, 'bubble', 50, 60, { n: 6 + k * 4 }); fx.boom(st, 'star', 50, 50, { n: k * 5 }); X.say(['Hee hee!', 'Hoo hoo hee!', 'Ahahaha! Bobo is ready!'][k - 1]); } });
        // feeding: drag a shape to his mouth, or tap the shape and then Bobo
        var mouth = st.zone({ id: 'mouth', x: 2, y: 56, w: 43, h: 42, label: 'Bobo', showLabel: false, look: 'ghost', layout: 'free', accepts: 'card', onDrop: function (sp) { eat(sp.value); sp.home(); } }); mouth.el.style.opacity = 0; var ateAt = 0, giggles = 0; mouth.el.addEventListener('click', function () { if (!X.started() || X.won() || T || st.picked || Date.now() - ateAt < 500) return; giggles += 1; feel('yay', 700); sound(giggles % 5 ? 'pop' : 'toot'); fx.note(st, BX + 6, MY - 24, giggles % 5 ? 'Hee hee!' : 'Hic!', '#fff3b0'); X.draw(); });
        var eat = function (i) {
          if (X.won() || T) return; if (d.fed.length >= r.lessons) { sound('no'); X.say('His tummy is full! Test him.'); return; } var was = idea(), now; d.fed = d.fed.concat([i]); d.moved = true; now = idea(); popped = r.keys.filter(function (k) { return was[k] !== null && now[k] === null; }); ateAt = Date.now(); feel('chew', 900); sound('chop'); fx.boom(st, 'spark', BX, MY, { n: 14, colors: [INKS[r.cards[i].color], '#ffffff'] });
          popped.forEach(function (k, j) { X.sk.after(260 + j * 260, function () { var at = spot(r.keys.indexOf(k)); sound(k in RULES[r.shape] ? 'no' : 'pop'); fx.boom(st, 'bubble', at[0], at[1], { n: 10 }); fx.boom(st, 'ring', at[0], at[1], { size: 0.6 }); if (j === popped.length - 1) fx.note(st, 27, 66, k in RULES[r.shape] ? 'Oh no!' : 'Not always!', k in RULES[r.shape] ? '#ffb3a8' : '#fff3b0'); }); });
          X.say(X.askFor()); if (!popped.length) { X.say('Yum! Just like the others. He learned nothing new.'); } X.draw(); X.sk.after(20, function () { st.changed(); });
        };
        var shapeCard = function (o) { return '<svg viewBox="-8.500 -8.500 17 17" style="width:100%;height:100%;overflow:visible">' + D.rect(-7.800, -7, 15.600, 15.600, 'rgba(70,30,60,.25)', 3) + D.rect(-7.800, -7.800, 15.600, 15.600, '#fffdf8', 3, 'stroke="#e5d6c4" stroke-width=".5"') + draw(o, 0, 0.300, 5.600) + '</svg>'; }, m = r.cards.length, cols = m > 4 ? 3 : 2;
        r.cards.forEach(function (o, i) { var row = Math.floor(i / cols), n = Math.min(cols, m - row * cols), x = 72.500 + (i % cols - (n - 1) / 2) * (cols === 3 ? 17.200 : 20); cards.push(X.g(st.sprite({ id: 'card' + i, html: shapeCard(o), w: 16.500, h: 16.500, x: x, y: (m > cols ? 65.500 : 74) + row * 18.500, z: 12, drag: true, kind: 'card', value: i, label: 'A shape: ' + o.color + ', ' + o.size + ', ' + o.sides + ' sides' }))); });
        X.key('back', '↩', 8.500, 12.500, false, 'Take the last one back', function () { if (T) return; if (!d.fed.length) { sound('no'); return; } d.fed = d.fed.slice(0, -1); d.moved = d.fed.length > 0; popped = []; feel('oh', 700); sound('tick'); }, 6, 112);
        var spot = function (i) { var n = r.keys.length, w = Math.min(17.500, 90 / n); return [50 + (i - (n - 1) / 2) * w, 41.500]; }, box = function (i) { return [28.500 + i * 14.800, 112]; };
        // the test: five shapes, one after the other. He does what he learned, right or not
        var test = function (then) {
          var me = run += 1, id = idea(); T = { i: -1, ate: [] }; r.test.forEach(function (o, i) { X.sk.after(350 + i * 820, function () { if (me !== run) return; var yes = likes(id, o), right = yes === isA(o, r.shape), b = box(i); T.i = i; T.ate.push(yes); mood = yes ? 'open' : 'idle'; if (yes) { fx.fly(st, '', b, [BX, MY], { html: '<svg viewBox="-7 -7 14 14">' + draw(o, 0, 0, 5.600) + '</svg>', size: 12, ms: 420, high: 20 }); X.sk.after(400, function () { if (me !== run) return; mood = 'chew'; sound('chop'); X.draw(); }); } else { sound('tick'); fx.note(st, BX + 13, MY - 18, 'No!', '#ffd1dc'); } if (!right) X.sk.after(300, function () { fx.shake(st, 0.6); sound('no'); }); X.draw(); }); });
          X.sk.after(350 + 5 * 820 + 200, function () { if (me !== run) return; then(id); X.draw(); });
        };
        return {
          begin: function () { sound('toot'); },
          draw: function () {
            var s = '', f = '', i, id = idea(), won = X.won(), on = X.started(); if (!on) { V.set(X.step() === 1 ? P.at(50, 97, 1.550, bobo({ mood: tick ? 'yay' : 'idle', hat: X.pick(), more: tick ? 'class="k-shake"' : 'class="k-bob"' })) : P.at(50, 94, 1.350, bobo({ mood: 'oh', more: 'class="k-bob"' }))); F.set(''); return; }
            // the thought bubble with everything he believes
            s += '<g fill="#ffffff" stroke="#d9c9ee" stroke-width=".6">' + D.rect(3, 26.500, 94, 25, '#ffffff', 9) + '</g>' + D.circ(21, 54, 2, '#ffffff') + D.circ(18.500, 57.600, 1.300, '#ffffff') + K.txt(50, 32, 'Bobo thinks: a ' + r.shape + ' is always...', 4, '#6b4c96');
            r.keys.forEach(function (k, j) { var at = spot(j), fresh = popped.indexOf(k) >= 0; s += badge(k, r.first[k], at[0], at[1] + 0.800, r.shape, { gone: id[k] === null, gold: (X.teach >= 1 || X.help || won) && k in RULES[r.shape], more: fresh ? 'class="k-pop"' : '' }); });
            var tum = [r.first].concat(d.fed.map(function (q) { return r.cards[q]; })), bad = T && T.end && !won; s += P.at(BX, BY, grow, bobo({ mood: won && !T ? 'yay' : bad ? 'sad' : mood, tum: tum, hat: won && X.index === X.total - 1 ? '🎓' : X.pick(), look: T ? 0.8 : 0.4, more: won && T && T.end ? 'class="k-bob" style="animation-duration:.6s"' : 'class="k-bob"' }));
            // how many shapes he can still eat
            var left = r.lessons - d.fed.length; if (!T && !won) s += D.text(72.500, 55.800, left ? 'He can eat ' + left + (d.fed.length ? ' more' : '') : 'Full! Test him.', 4.200, INK, 'middle', '#fff6ea');
            // the test at the bottom: five boxes on a belt
            s += P.belt(20, 118, 78, 0, '#c9b8dd'); r.test.forEach(function (o, j) { var b = box(j), done = T && j < T.ate.length, right = done && T.ate[j] === isA(o, r.shape), hide = solo && !done, now = T && T.i === j && !T.end; s += '<g ' + (done && !right ? 'class="k-shake"' : now ? 'class="k-pop"' : '') + '>' + D.rect(b[0] - 6.400, b[1] - 6.600, 12.800, 13, done ? (right ? '#d9f5dc' : '#ffdcd0') : '#fffaf0', 2.200, 'stroke="' + (done ? (right ? '#3fae5f' : '#f0733d') : '#c9a27c') + '" stroke-width="' + (done ? 1.100 : 0.7) + '"') + (hide ? K.txt(b[0], b[1] + 2.800, '?', 8, '#b9a08a') : T && done && T.ate[j] ? draw(o, b[0], b[1], 4.200, 'opacity=".28"') + K.txt(b[0], b[1] + 1.700, 'yum', 4.600, '#7a3fc4') : draw(o, b[0], b[1], 4.200)) + '</g>'; }); f += P.plank(90, 101.500, 15, 5, 'test', 3.800);
            cards.forEach(function (sp, j) { sp[(d.fed.indexOf(j) >= 0 || T || won) ? 'hide' : 'show'](); });
            // while he is tested, the shape he looks at is big
            if (T && T.i >= 0) { var o = r.test[T.i], yes = T.ate[T.i], ok = yes === isA(o, r.shape); s += D.circ(72, 76, 17, 'rgba(255,255,255,.75)') + draw(o, 72, 76, 12.500, yes ? 'class="k-shake"' : '') + K.txt(72, 98.500, yes ? 'Yum!' : 'No, thank you.', 5, ok ? '#23803f' : '#c94a1c'); }
            V.set(s); F.set(f);
          },
          point: function () { if (T || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var id = idea(), i, k; if (knows(r, id)) return null; if (lost(r, id) || d.fed.length >= r.lessons) return [11, 116]; for (i = 0; i < r.feed.length; i++) { k = r.feed[i]; if (d.fed.indexOf(k) < 0) return [cards[k].x + 2, cards[k].y + 2]; } for (i = 0; i < m; i++) if (d.fed.indexOf(i) < 0 && isA(r.cards[i], r.shape) && extra(r, id) && r.cards[i][extra(r, id)] !== id[extra(r, id)]) return [cards[i].x + 2, cards[i].y + 2]; return [11, 116]; },
          miss: function () {
            X.say('Let us see what he learned!'); test(function (id) { T.end = true; mood = 'sad'; var e = extra(r, id), l = lost(r, id); X.say(l ? 'He ate things that are not ' + many(r.shape) + '!' : 'He sent a ' + r.shape + ' away. He thinks they all ' + SAID(e, id[e], r.shape) + '!'); var me = run; X.sk.after(4200, function () { if (me !== run || X.won()) return; T = null; mood = 'idle'; popped = []; if (d.fed.length >= r.lessons) { d.fed = []; d.moved = false; sound('toot'); fx.boom(st, 'bubble', BX, MY, { n: 16 }); X.say('Burp! Empty tummy. Teach him again!'); } else X.say(X.askFor()); X.draw(); X.sk.after(20, function () { st.changed(); }); }); });
          },
          win: function () {
            X.say('Look! He does it all by himself.'); test(function () { T.end = true; mood = 'yay'; tell('Bobo passed!'); X.say(['Bobo passed! What a teacher!', 'Burp! That means thank you.', 'He knows it! Hug time!', 'Smart little monster!', 'Bobo graduates!'][X.index % 5]); fx.boom(st, 'confetti', 24, 70, { n: 40 }); fx.boom(st, 'star', 24, 60, { n: 20 }); if (X.index === X.total - 1) { fx.finale(X); for (var q = 0; q < 5; q++) (function (j) { X.sk.after(j * 160, function () { fx.fly(st, '🎓', [14 + j * 18, 118], [10 + j * 20, 40], { size: 11, ms: 1100, high: 10, spin: 340 }); }); })(q); } });
          }
        };
      }
    });
  });
})();
