/* Sidekick game shell: dwarfmine. Dwarf Mine, adding and taking away in columns. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Every place has its own track and its own gem. Ten gems on a track fill a crate, and the crate rides over to the next track and turns
   into ONE bigger gem. To take away from a track that is too empty, a bigger gem gets smashed into ten, even across two empty tracks.
     kind 'add'     a: 376, b: 458, trap: 724            tip each cart, drag every full crate one track over.      trap: the crates left standing
     kind 'train'   a: 8406, b: 795, start: 2, trap: 16356   first drag the lower train under the right tracks.    trap: parked one track too far left
     kind 'take'    a: 60005, b: 23478, trap: 43473      smash bigger gems, then let the dwarfs load up.           trap: small from big in every column
   Round keys: kind, a, b, trap, start (train: tracks too far left at first, 0 to 2), zeros (no effect, tells the lesson which rounds go across zeros); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), charms (six emoji), cave ('teal', 'lava' or 'ice'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var GEMS = ['#2ee6c5', '#ffb52e', '#ff5f9e', '#5aa9ff', '#b57bff'], NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'], ONE = ['one', 'ten', 'hundred', 'thousand', 'ten thousand'];
  var CAVES = { teal: ['#2f6f86', '#1b3d5c', '#7fe9da'], lava: ['#b5503f', '#5a2036', '#ffb46b'], ice: ['#5b86d6', '#2c448c', '#bfe6ff'] };

  // Grumble, the boss: a big beard, a helmet with a lamp, and eyebrows that never sit still
  var face = function (m) {
    var yay = m === 'yay', oh = m === 'oh', s = '<path d="M16 102q2-20 34-20t34 20z" fill="#3f8fd6"/><path d="M28 44h44v26q-6 14-22 14t-22-14z" fill="#f0c3a0"/><circle cx="26" cy="56" r="6" fill="#f0c3a0"/><circle cx="74" cy="56" r="6" fill="#f0c3a0"/>';
    s += '<path d="M25 58q3 6 8 7 8-7 17-2 9-5 17 2 5-1 8-7 6 30-9 37-9 5-16 5t-16-5q-15-7-9-37z" fill="#e8833a"/><path d="M36 78q4 8 3 14M50 80v16M64 78q-4 8-3 14" stroke="#c4621f" stroke-width="2" fill="none" stroke-linecap="round"/>';
    s += oh ? '<ellipse cx="50" cy="73" rx="5" ry="6" fill="#7a2f2a"/>' : yay ? '<path d="M38 69q12 3 24 0-1 13-12 13t-12-13z" fill="#7a2f2a"/><path d="M44 79q6-4 12 0-2 3-6 3t-6-3z" fill="#ff8f8f"/>' : '<path d="M42 71q8 6 16 0" stroke="#7a2f2a" stroke-width="3" fill="none" stroke-linecap="round"/>';
    s += '<path d="M33 66q8-7 17-2 9-5 17 2-9 3-17 0-8 3-17 0z" fill="#f79a55"/><ellipse cx="50" cy="59" rx="7" ry="6" fill="#e8a27c"/>';
    s += yay ? '<path d="M35 53q4-6 8 0M57 53q4-6 8 0" stroke="#241a33" stroke-width="3" fill="none" stroke-linecap="round"/>' : '<circle cx="39" cy="52" r="' + (oh ? 4.6 : 3.8) + '" fill="#241a33"/><circle cx="61" cy="52" r="' + (oh ? 4.6 : 3.8) + '" fill="#241a33"/><circle cx="40.400" cy="50.600" r="1.300" fill="#fff"/><circle cx="62.400" cy="50.600" r="1.300" fill="#fff"/>';
    s += oh ? '<path d="M32 43q6-5 12-1M56 42q6-4 12 1" stroke="#c4621f" stroke-width="4.500" fill="none" stroke-linecap="round"/>' : '<path d="M31 46q7-6 13 0M56 46q6-6 13 0" stroke="#c4621f" stroke-width="4.500" fill="none" stroke-linecap="round"/>';
    return s + '<path d="M22 38q0-30 28-30t28 30z" fill="#ffc83d"/><path d="M50 8q28 0 28 30H62q2-22-12-30z" fill="#f0a91f"/><rect x="16" y="35" width="68" height="7" rx="3.500" fill="#e39a1c"/><circle cx="50" cy="22" r="10" fill="#8a6a2a"/><circle cx="50" cy="22" r="7.600" fill="' + (yay ? '#ffffff' : '#fff6c9') + '"/>';
  };
  K.look('dwarfmine', { world: 'wall:#4a3560:none|none|0||wood|-3', host: '🧔', fx: 'thud', face: function (m) { return face(m); }, art: function (p) {
    var g = P.grad(['#5a3f78', '#7a4a6e', '#3b2748', '#241730']), w = P.grad(['#b9763f', '#7a4722']), T = p.T, t = p.top, s = g.def + w.def, i, r = p.rnd;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>';
    for (i = 0; i < 26; i++) { var x = r() * 100, y = r() * T, q = 5 + r() * 11; s += D.poly([[x - q, y + q * 0.3], [x - q * 0.4, y - q * 0.6], [x + q * 0.6, y - q * 0.5], [x + q, y + q * 0.2], [x + q * 0.1, y + q * 0.7]], r() < 0.5 ? '#ffffff' : '#170c22', 'opacity="' + (0.03 + r() * 0.06).toFixed(2) + '"'); }
    // crystals that grow out of the rock
    [[4, t + 4, -18, '#2ee6c5'], [10, t + 7, 8, '#7fe9da'], [96, t + 2, 16, '#ff7fb2'], [90, t + 6, -6, '#ff5f9e'], [3, T - 3, -14, '#b57bff'], [9, T - 2, 10, '#d3b0ff'], [97, T - 3, 14, '#5aa9ff'], [91, T - 2, -9, '#9accff']].forEach(function (c) { s += P.glow(c[0], c[1] - 5, 11, c[3], 0.5) + P.at(c[0], c[1], 1, '<g transform="rotate(' + c[2] + ')"><path d="M-2.600 0v-8l2.600 -4 2.600 4v8z" fill="' + c[3] + '"/><path d="M0 -12l2.600 4v8H0z" fill="' + P.dark(c[3], 0.25) + '"/><path d="M-1.700 -1v-6.600" stroke="#fff" stroke-width=".6" opacity=".7"/></g>'); });
    // the wooden gate of the mine and its lanterns
    s += D.rect(0, t - 13, 100, 5, w.url, 1) + D.rect(0, t - 13, 5.4, T, w.url, 1) + D.rect(94.6, t - 13, 5.4, T, w.url, 1) + D.rect(0, t - 12.4, 100, 0.8, '#e0a068', 0.4, 'opacity=".6"');
    [22, 60].forEach(function (x) { s += P.glow(x, t - 2.6, 15, '#ffcf6b', 0.85) + D.line(x, t - 8, x, t - 5.600, '#2b1a12', 0.6) + D.rect(x - 2.2, t - 5.8, 4.4, 1.2, '#3a2a24', 0.4) + D.rect(x - 1.8, t - 4.600, 3.600, 4.600, '#ffe59a', 0.8) + D.rect(x - 2.2, t - 0.2, 4.4, 1, '#3a2a24', 0.4); });
    return s;
  } });

  // ---- pictures
  // one gem of a place, centered at x, y. Every place has its own cut
  var wrap = function (more, body) { return more ? '<g ' + more + '>' + body + '</g>' : body; };
  var gem = function (x, y, r, k, more) {
    var c = GEMS[k], a = P.dark(c, 0.28), b = P.light(c, 0.55), z = r / 5, o;
    if (k === 0) o = '<circle r="4.600" fill="' + c + '"/><path d="M0 -4.600L3.300 -1 2 3.900H-2L-3.300 -1z" fill="' + b + '" opacity=".55"/><path d="M2 3.900L3.300 -1 4.600 0A4.600 4.600 0 0 1 2 4.100z" fill="' + a + '"/>';
    else if (k === 1) o = '<path d="M-2.600 -4.600h5.200L5 0 2.600 4.600h-5.200L-5 0z" fill="' + c + '"/><path d="M-1.500 -2.700h3L2.900 0 1.500 2.700h-3L-2.900 0z" fill="' + b + '" opacity=".75"/><path d="M5 0L2.600 4.600h-5.200l1.100 -1.900h3L2.900 0z" fill="' + a + '"/>';
    else if (k === 2) return wrap(more, P.gem(x, y, r * 1.06, c));
    else if (k === 3) o = '<path d="M-3.300 -5h6.600L5 -3.300v6.600L3.300 5h-6.600L-5 3.300v-6.600z" fill="' + c + '"/><path d="M-2 -3h4l1 1v4l-1 1h-4l-1 -1v-4z" fill="' + b + '" opacity=".8"/><path d="M5 -3.300v6.600L3.300 5h-6.600l1.300 -2h4l1 -1v-4z" fill="' + a + '"/>';
    else o = '<path d="M0 -5.400L1.700 -1.800 5.400 -1.500 2.600 1.100 3.400 4.900 0 3 -3.400 4.900 -2.600 1.100 -5.400 -1.500 -1.700 -1.800z" fill="' + c + '" stroke="' + a + '" stroke-width=".5" stroke-linejoin="round"/><path d="M0 -4L1.200 -1.200 0 .600 -1.200 -1.200z" fill="' + b + '"/>';
    return wrap(more, P.at(x, y, z, o));
  };
  var BEARD = ['#e8833a', '#f4efe4', '#8a5530', '#ffd36b', '#d9534a'], SHIRT = ['#3f8fd6', '#5fb04f', '#c95f8f', '#8a6ad8', '#e0a02e'];
  // a dwarf, standing on x, y, about 13 wide and 18 tall. mood: happy, sad, wow
  var dwarf = function (x, y, s, i, mood, charm, more) {
    var b = BEARD[i % 5], c = SHIRT[(i + 2) % 5], sad = mood === 'sad';
    return wrap(more, P.at(x, y, s, D.oval(0, 0.2, 6, 1.1, 'rgba(10,4,20,.35)') + '<path d="M-3.600 0h3v-2h-3zM.6 0h3v-2h-3z" fill="#4a2f22"/><path d="M-5 -1.600q-.8 -6.800 5 -7.200 5.800 .4 5 7.200z" fill="' + c + '"/><path d="M-5 -3.800h10v1.300h-10z" fill="#5b3a26"/><rect x="-1" y="-4" width="2" height="1.700" rx=".3" fill="#ffd23f"/>'
      + (sad ? '<path d="M-4.400 -6.600l-2.600 3.400M4.400 -6.600l2.600 3.400" stroke="' + c + '" stroke-width="1.900" stroke-linecap="round"/>' : '<path d="M-4.200 -7l-2.700 -3.400M4.200 -7l2.700 -3.400" stroke="' + c + '" stroke-width="1.900" stroke-linecap="round"/><circle cx="-7.200" cy="-10.900" r="1.100" fill="#f0c3a0"/><circle cx="7.200" cy="-10.900" r="1.100" fill="#f0c3a0"/>')
      + '<path d="M-3.700 -13.400h7.400v5h-7.400z" fill="#f0c3a0"/><path d="M-4.300 -11.600q0 1.900 1.300 2.200 1.500 -1.500 3 -.5 1.500 -1 3 .5 1.300 -.3 1.300 -2.200 1.500 7.600 -4.300 8.800 -5.800 -1.200 -4.300 -8.800z" fill="' + b + '"/><circle cx="0" cy="-10.700" r="1.300" fill="#e8a27c"/>'
      + '<circle cx="-1.900" cy="-12" r=".7" fill="#241a33"/><circle cx="1.900" cy="-12" r=".7" fill="#241a33"/>' + (sad ? '<path d="M-1.300 -7.600q1.300 -1.100 2.600 0" fill="none" stroke="#5a2a20" stroke-width=".6" stroke-linecap="round"/>' : '<path d="M-1.500 -8.500q1.500 2.300 3 0z" fill="#7a2f2a"/>')
      + '<path d="M-5 -13q0 -5.600 5 -5.600t5 5.600z" fill="#ffc83d"/><path d="M-5.800 -13.600h11.600v1.300h-11.600z" fill="#e39a1c" /><circle cx="0" cy="-15.600" r="1.700" fill="#fff6c9" stroke="#8a6a2a" stroke-width=".5"/>' + (charm ? D.pic(charm, 0, -19.600, 5.6) : '')));
  };
  var cart = function (x, y, w, h, t, k, more) { var c = GEMS[k], a = P.grad([P.light('#7d88a8', 0.25), '#5b6482', '#3d4460']); return '<g ' + (more || '') + '>' + a.def + (t > 0 ? gem(x - w * 0.22, y - h + 0.6, w * 0.13, k) + gem(x + w * 0.2, y - h + 0.4, w * 0.13, k) + gem(x, y - h - 0.4, w * 0.15, k) : '') + D.poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.4, y - 1.6], [x - w * 0.4, y - 1.6]], a.url, 'stroke="#2a2038" stroke-width=".5"') + D.rect(x - w / 2 - 0.4, y - h - 0.5, w + 0.8, 1.4, c, 0.7) + D.circ(x - w * 0.24, y - 1, 1.5, '#2a2038') + D.circ(x + w * 0.24, y - 1, 1.5, '#2a2038') + D.circ(x - w * 0.24, y - 1, 0.6, '#c9d0e4') + D.circ(x + w * 0.24, y - 1, 0.6, '#c9d0e4') + K.txt(x, y - h * 0.24, t, h * 0.72, '#ffffff') + '</g>'; };
  // who ordered the gems: a dragon, a king in his bath, a giant (only his boots fit in the mine), a cake, the moon. When the load is right they get it
  var client = function (i, x, y, got) {
    var s = D.oval(x, y + 0.2, 13, 1.4, 'rgba(10,4,20,.45)'), k, heap = function (n, y0, w) { var o = ''; for (k = 0; k < n; k++) o += gem(x - w / 2 + (k * 7.3) % w, y0 - (k * 5 % 4) * 1.3, 1.8, k % 3); return o; }, bob = got ? 'class="k-bob"' : '';
    if (i === 0) return s + (got ? heap(18, y - 1.4, 24) : '') + D.pic('🐉', x, y - (got ? 12.4 : 8.4), 17) + (got ? K.txt(x - 10, y - 11, 'z', 5, '#fff3d6') + K.txt(x - 13.2, y - 14.6, 'z', 3.6, '#fff3d6') : '');
    if (i === 1) return s + D.pic('🫅', x - 1, y - 12, 12.5, bob) + (got ? heap(7, y - 6.8, 9) : '') + D.pic('🛁', x, y - 6, 17);
    if (i === 2) return s + [-6.4, 6.4].map(function (v, j) { return '<g ' + (got ? 'class="k-bob" style="animation-delay:-' + j * 0.5 + 's"' : '') + '>' + D.rect(x + v - 4.4, y - 36, 6.4, 27, j ? '#3f5f8f' : '#35527d', 1.6) + D.pic('🥾', x + v, y - 6.2, 13) + '</g>'; }).join('') + (got ? heap(10, y - 0.8, 24) : '');
    if (i === 3) return s + D.pic('🎂', x, y - 7.6, 15.5, bob) + (got ? heap(6, y - 10.6, 10) + heap(7, y - 1, 24) : '');
    return s + D.pic('🌝', x, y - 10, 15, 'class="k-bob"') + (got ? heap(16, y - 1, 24) : '');
  };
  var comma = function (s) { s = String(s); return s.length < 4 ? s : s.slice(0, -3) + ',' + s.slice(-3); };
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var digits = function (v, n) { return ('000000' + v).slice(-n).split('').reverse().map(Number); };   // index 0 is the ones place

  S.shell.add('dwarfmine', function (spec) {
    var cave = CAVES[spec.cave] || CAVES.teal;
    // what the signs under the tracks say. A crate that still stands there is not counted, and a waiting dwarf shows how many he still wants
    var signs = function (d) { return d.n.map(function (v, i) { return !d.did[i] && v === 0 ? 0 : v >= 10 ? (d.take ? v : v - 10) : Math.abs(v); }); };
    var reads = function (d) { return Number(signs(d).slice().reverse().join('')); };
    // the moves that finish the job, from any start. add: carry every full crate. take: smash down from the closest track that has something
    var moves = function (r, bad) {
      var out = [], n, i, k, A = digits(r.a, r.n), B = digits(r.b, r.n);
      if (r.kind === 'take') { n = A.slice(); for (i = 0; i < r.n; i++) { if (!bad && n[i] < B[i]) { for (k = i + 1; k < r.n && n[k] === 0; k++); for (; k > i; k--) { out.push({ tap: 'smash' + k }); n[k] -= 1; n[k - 1] += 10; } } out.push({ tap: 'load' + i }); n[i] -= B[i]; } return out; }
      var sh = r.kind === 'train' && bad && r.slip === 'park' ? 1 : 0, go = r.kind === 'train' ? sh - r.start : 0; if (go) out.push({ tap: go < 0 ? 'right' : 'left', times: Math.abs(go) });
      B = digits(r.b * Math.pow(10, sh), r.n); n = A.map(function (v, j) { return v + B[j]; });
      if (r.kind === 'train') out.push({ tap: 'tip' });
      for (i = 0; i < r.n; i++) { if (r.kind === 'add') out.push({ tap: 'tip' + i }); if (!(bad && r.slip === 'crate') && i < r.n - 1 && n[i] >= 10) { out.push({ drag: 'crate' + i, to: 'bin' + (i + 1) }); n[i] -= 10; n[i + 1] += 1; } }
      return out;
    };
    // the lines follow the hand: smash when the first thing to do is a hammer, load when it is a dwarf
    var takeHow = function (r) { var m = moves(r), hit = function (s) { return /^smash/.test(s.tap); }, first = m.map(hit).indexOf(true), then = m.map(hit).indexOf(false), top = 'Every dwarf holds up how many gems he wants.'; return first < 0 ? [top, 'Tap a dwarf to load him.'] : first === 0 ? [top, { at: 1, say: 'Too few gems? Hit a yellow hammer!' }, { at: Math.max(2, then), say: 'Now tap a dwarf to load him.' }] : [top, { at: 1, say: 'Tap a dwarf to load him.' }, { at: Math.max(2, first), say: 'Too few gems? Hit a yellow hammer!' }]; };
    return K.build('dwarfmine', spec, {
      picks: ['⭐', '💎', '🍄', '🔥', '🌙', '👑'], pickKey: 'charms', pickLabel: 'Put this on the helmets', lines: ['Pick a helmet charm!', 'Hit the rock 3 times!'], intro: 'Pick a charm for the helmets. Then hit the rock!',
      host: '🧔', hostLabel: 'Grumble, the boss of the mine', emoji: '⛏️', done: 'The whole mine is singing!', last: 'Last load. No help this time!', askSize: 4.3, cheerAt: [50, 27],
      read: function (o, name) {
        var bad = function (t) { fail('dwarfmine', name + ' ' + t); }, int = function (v) { return typeof v === 'number' && v % 1 === 0 && v > 0; };
        if (['add', 'train', 'take'].indexOf(o.kind) < 0) bad('needs `kind`: add, train or take'); if (!int(o.a) || !int(o.b) || !int(o.trap)) bad('needs whole numbers `a`, `b` and `trap`');
        var ans = o.kind === 'take' ? o.a - o.b : o.a + o.b, n = o.kind === 'train' ? 5 : String(Math.max(o.a, ans)).length; if (n < 2 || n > 5 || ans < 1 || ans > 99999 || o.trap > 99999 || o.trap === ans) bad(': everything must fit on 5 tracks, and `trap` must not be the answer');
        var r = { kind: o.kind, a: o.a, b: o.b, n: n, ans: ans, trap: o.trap, start: o.kind === 'train' ? o.start || 0 : 0 }, A = digits(o.a, n), B = digits(o.b, n);
        if (r.start && String(o.b).length + r.start > 5) bad(': `start` pushes the train off the tracks');
        var loose = Number(A.map(function (v, i) { return (v + B[i]) % 10; }).reverse().join('')), flip = Number(A.map(function (v, i) { return Math.abs(v - B[i]); }).reverse().join(''));
        r.slip = o.kind === 'take' ? (o.trap === flip ? 'flip' : '') : o.trap === loose ? 'crate' : o.kind === 'train' && o.trap === o.a + o.b * 10 ? 'park' : ''; if (!r.slip) bad(': `trap` must be ' + (o.kind === 'take' ? flip : loose + (o.kind === 'train' ? ' or ' + (o.a + o.b * 10) : '')));
        return r;
      },
      data: function (G) { var r = G.r, A = digits(r.a, r.n), z = A.map(function () { return 0; }); return { take: r.kind === 'take', n: r.kind === 'take' ? A : z, did: z.slice(), sh: r.start }; },
      say: function (G) { return { add: 'Tip the carts. Drag each full crate one track over!', train: 'Drag the lower train. Line up the ones!', take: 'Load the dwarfs. Too few gems? Smash a bigger one!' }[G.r.kind]; },
      ask: function (G) {
        var r = G.r, a = comma(r.a), b = comma(r.b), i = G.index % 5; return r.kind === 'take' ? ['We dug ' + a + ' gems. A dragon buys ' + b + '. What stays?', a + ' gems! The king takes ' + b + ' for his bathtub. What stays?', 'The mine has ' + a + ' gems. A giant wants ' + b + '. What stays?', a + ' gems, and ' + b + ' go into a birthday cake. What stays?', 'We dug ' + a + ' gems. The moon ordered ' + b + '. What stays?'][i]
          : ['A dragon wants a gem bed. We dug ' + a + ' and ' + b + '.', 'The king fills his bathtub: ' + a + ' gems, then ' + b + ' more.', 'A giant lost his marbles! Send him ' + a + ' and ' + b + ' gems.', 'The cake needs sparkle: ' + a + ' gems and ' + b + ' more.', 'Two loads for the moon: ' + a + ' and ' + b + ' gems.'][i];
      },
      how: function (G) { return { add: ['Tap two carts. Their gems fall onto the track.', 'Ten gems make a crate. Drag it one track to the left.'], train: ['Drag the lower train until ones stand under ones.', 'Then tip the carts. Full crates go one track left.'], take: takeHow(G.r) }[G.r.kind]; },
      action: function (G) { return G.r.kind === 'take' ? 'Send them off!' : 'Count the gems!'; },
      win: function (G) { var r = G.r; return comma(r.a) + (r.kind === 'take' ? ' − ' : ' + ') + comma(r.b) + ' = ' + comma(r.ans) + '. Rich!'; },
      why: function (G) { var r = G.r; return r.slip === 'crate' ? 'Ten gems make one bigger gem. Send that crate over!' : r.slip === 'park' ? 'Ones go under ones. Slide the train to the right.' : 'You cannot flip it. Smash a bigger gem to get ten.'; },
      steps: function (G, slip) { return moves(G.r, slip); },
      lesson: function (G) {
        var r = G.r, A = digits(r.a, r.n), B = digits(r.b, r.n), i, k, c = 0;
        if (r.kind === 'take') { for (i = 0; i < r.n && A[i] >= B[i]; i++); for (k = i + 1; k < r.n && !A[k]; k++); return ['The ' + NAMES[i] + ' dwarf wants ' + B[i] + '. Only ' + A[i] + (A[i] === 1 ? ' is' : ' are') + ' here.', k > i + 1 ? 'The track next to it is empty. So start further left, at the ' + NAMES[k] + '.' : 'Smash one ' + ONE[k] + '. It bursts into 10 ' + NAMES[i] + '.', 'Now there are ' + (A[i] + 10) + '. Take ' + B[i] + ', and ' + (A[i] + 10 - B[i]) + ' stay.']; }
        for (i = 0; i < r.n - 1 && A[i] + B[i] + c < 10; i++); var t = A[i] + B[i], one = [cap(NAMES[i]) + ': ' + A[i] + ' and ' + B[i] + ' make ' + t + ' gems.', 'Ten of them fill a crate. ' + (t - 10 ? t - 10 : 'None') + (t === 11 ? ' stays.' : ' stay.'), 'The crate rides over and turns into one ' + ONE[i + 1] + '.'];
        return r.kind === 'add' && t >= 10 ? one : ['Ones go with ones. Roll the last cart over the ones track.', 'Now tip. Every gem lands on its own track.', t >= 10 ? 'Ten on a track? Send that crate one track over.' : 'No track has ten. So we just read the signs.'];
      },
      ready: function (r, d) { return d.did.every(function (v) { return v; }); },
      check: function (r, d) { return d.did.every(function (v) { return v; }) && d.n.every(function (v) { return v >= 0 && v < 10; }) && reads(d) === r.ans; },
      trap: function (r, d) { return d.did.every(function (v) { return v; }) && reads(d) === r.trap && (r.slip === 'park' || d.n.some(function (v) { return v < 0 || v > 9; })); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), n = r.n, cw = 84 / n, cx = function (i) { return 94 - (i + 0.5) * cw; }, A = digits(r.a, n), sub = r.kind === 'take', hits = 0, cry = false, bare = -1, B = function () { return digits(r.b * Math.pow(10, d.sh), n); };
        var up = n > 3, fc = up ? 2 : 5, gw = Math.min(5.9, (cw - 2.2) / (up ? 4 : 5)), gr = gw * 0.46, fw = fc * gw + (up ? 0.8 : 1.4), fh = (up ? 5 : 2) * gw + 1.8, big3 = r.kind === 'add', y1 = big3 ? 39.6 : 37.8, y2 = big3 ? 55.4 : 50.2, ch = big3 ? 11.4 : 8.8, by = sub ? 27.4 : big3 ? 58.4 : 53, bh = up ? fh + 2.8 : fh * 2 + 3.4, crew = X.memo.crew = X.memo.crew || {}, hist = [];
        var hy = by + bh + 6.4, base = hy + 36, sy = sub ? base + 1.8 : by + bh + 2.4;   // the hammers, the floor of the dwarfs, the signs
        var fx0 = function (i, f) { return up ? cx(i) - fw - 0.2 + f * (fw + 0.4) : cx(i) - fw / 2; }, fy0 = function (f) { return by + 1.4 + (up ? 0 : f * (fh + 0.6)); };
        var spot = function (i, k) { var f = k < 10 ? 0 : 1, q = k % 10; return [fx0(i, f) + fw / 2 + (q % fc - (fc - 1) / 2) * gw, fy0(f) + 0.9 + (Math.floor(q / fc) + 0.5) * gw]; };
        var help = function () { return X.teach >= 2 || X.help; }, touchUp = function () { d.moved = true; cry = false; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 46, h: 40, x: 50, y: 70, label: 'The big rock', hand: [60, 78], onTap: function (t) { hits = t; fx.boom(st, 'dust', 50, 74, { n: 16 }); fx.boom(st, 'spark', 50, 66, { n: 6 + t * 8, colors: GEMS }); fx.shake(st, 0.8 + t * 0.4); } });
        var pour = function (i) { d.did[i] = 1; d.n[i] += A[i] + B()[i]; for (var k = 0; k < Math.min(4, d.n[i]); k++) fx.fly(st, '', [cx(i) + k * 2 - 3, y2 - 8], spot(i, k), { html: '<svg viewBox="0 0 10 10">' + gem(5, 5, 4.6, i) + '</svg>', size: gw * 1.2, high: 3, ms: 240 + k * 60 }); fx.boom(st, 'spark', cx(i), by + 8, { n: 8, colors: [GEMS[i], '#ffffff'] }); };

        if (!sub) {
          for (var z = 0; z < n; z++) (function (i) {
            st.zone({ id: 'bin' + i, x: cx(i) - cw / 2 + 0.6, y: by, w: cw - 1.2, h: bh, look: 'ghost', showLabel: false, layout: 'free', label: 'The track of the ' + NAMES[i], accepts: function (sp) { return +sp.id.slice(5) === i - 1; },
              onReject: function (sp) { if (X.started() && +sp.id.slice(5) !== i) { X.say('That crate only fits the next track.'); sound('no'); } },
              onDrop: function (sp) { sp.home(); if (d.n[i - 1] < 10) return; X.wave += 1; d.n[i - 1] -= 10; d.n[i] += 1; touchUp(); sound('ding'); X.say(X.askFor()); fx.boom(st, 'ring', cx(i), by + fh, { colors: [GEMS[i]] }); fx.boom(st, 'spark', cx(i), by + fh, { n: 22, colors: [GEMS[i], GEMS[i - 1], '#ffffff'] }); if (X.teach >= 1) fx.note(st, cx(i), by, '+1', '#fff3b0'); X.draw(); } });
            if (i < n - 1) { var bw = Math.max(9.8, fw + 1.4), cs = X.g(st.sprite({ id: 'crate' + i, html: '', w: bw, h: fh, x: fx0(i, 0) + fw / 2, y: fy0(0) + fh / 2, drag: true, z: 12, label: 'A full crate of ten ' + NAMES[i] })), s = '', k; for (k = 0; k < 10; k++) s += gem(bw / 2 + (k % fc - (fc - 1) / 2) * gw, 0.9 + (Math.floor(k / fc) + 0.5) * gw, gr, i); cs.set({ html: '<svg viewBox="0 0 ' + bw + ' ' + fh + '" style="width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 1.200cqw ' + GEMS[i] + ')">' + D.rect(0, 0, bw, fh, '#d48f4e', 1.4) + D.rect(0.8, 0.8, bw - 1.6, fh - 1.6, '#5b3420', 1) + s + '<g transform="translate(' + bw / 2 + ' ' + (fh - 0.6) + ')"><circle r="2.700" fill="#ff8a3c" stroke="#fff" stroke-width=".6"/><path d="M.9 -1.500l-2.300 1.500 2.300 1.500z" fill="#fff"/></g></svg>', w: bw, h: fh }); }
            if (r.kind === 'add') K.hot(X, 'tip' + i, cx(i), 41, cw - 1, 29, 'Tip the ' + NAMES[i] + ' carts', function () { if (d.did[i]) { sound('no'); return; } touchUp(); sound('chop'); pour(i); });
          })(z);
          if (r.kind === 'add') K.touch(st, { x: 10, y: 26.4, w: 84, h: 30, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (px) { var i = Math.max(0, Math.min(n - 1, Math.floor((94 - px) / cw))); return Math.abs(px - cx(i)) < cw * 0.46 ? 'tip' + i : null; } });
          if (r.kind === 'train') {
            var len = String(r.b).length, roll = function (v) { if (d.did[0]) { sound('no'); X.say('Fill the carts again first!'); return; } if (v < 0 || v + len > n) { sound('no'); return; } d.sh = v; touchUp(); sound('tick'); };
            X.key('left', '◀', 14, 15, false, 'Roll the train one track left', function () { roll(d.sh + 1); }, 5, 115, 12); X.key('tip', 'Tip the carts!', 50, 48, true, 'Tip all the carts', function () { if (d.did[0]) { d.did = d.did.map(function () { return 0; }); d.n = d.did.slice(); touchUp(); sound('toot'); return; } touchUp(); sound('chop'); fx.shake(st, 1.4); for (var i = 0; i < n; i++) pour(i); }, 5, 115, 12); X.key('right', '▶', 86, 15, false, 'Roll the train one track right', function () { roll(d.sh - 1); }, 5, 115, 12);
            K.touch(st, { x: 6, y: 38.4, w: 88, h: 13, z: 11, dir: 'h', on: function () { return X.started() && !X.won() && !d.did[0] && len < n; }, at: function () { return [94 - (d.sh + len) * cw - 1.6, 45]; }, value: function () { return d.sh; }, start: function (p) { d.grab = Math.floor((94 - p[0]) / cw) - d.sh; if (d.grab < 0 || d.grab >= len) d.grab = Math.max(0, Math.min(len - 1, d.grab)); }, want: function (px) { return Math.max(0, Math.min(n - len, Math.floor((94 - px) / cw) - (d.grab || 0))); }, set: function (v) { X.wave += 1; roll(v); X.say(X.askFor()); X.draw(); st.changed(); } });
          }
        } else {
          var W = digits(r.b, n), save = function () { hist.push(JSON.stringify([d.n, d.did])); touchUp(); };
          for (var q = 0; q < n; q++) (function (i) {
            K.hot(X, 'load' + i, cx(i), base - 13, cw - 0.6, 26, 'Load ' + W[i] + ' ' + NAMES[i], function () { if (d.did[i]) { sound('no'); return; } save(); d.did[i] = 1; d.n[i] -= W[i]; if (d.n[i] < 0) { sound('no'); fx.boom(st, 'smoke', cx(i), base - 14, { n: 6 }); X.say(-d.n[i] === 1 ? 'One gem short! Smash a bigger one.' : -d.n[i] + ' gems short! Smash a bigger one.'); X.wave += 1; } else { sound('pop'); for (var k = 0; k < Math.min(4, W[i]); k++) fx.fly(st, '', spot(i, k), [cx(i), base - 6], { html: '<svg viewBox="0 0 10 10">' + gem(5, 5, 4.6, i) + '</svg>', size: gw * 1.2, high: 2, ms: 260 + k * 60 }); } });
            if (i > 0) K.hot(X, 'smash' + i, cx(i) - cw / 2, hy, Math.min(15, cw - 1), 10.8, 'Smash one ' + ONE[i] + ' into ten ' + NAMES[i - 1], function () {
              if (d.n[i] < 1) { sound('no'); fx.boom(st, 'dust', cx(i), 60, { n: 8 }); X.wave += 1; bare = i; X.say('No ' + NAMES[i] + ' here! Go one more track left.'); X.later(2600, function () { bare = -1; X.say(X.askFor()); }); return; } if (d.n[i - 1] > 9) { sound('no'); X.say('That track is full already.'); return; }
              save(); bare = -1; d.n[i] -= 1; d.n[i - 1] += 10; sound('chop'); fx.shake(st, 1); fx.boom(st, 'spark', cx(i) - cw / 2, hy - 6, { n: 26, colors: [GEMS[i], GEMS[i - 1], '#ffffff'] }); fx.boom(st, 'ring', cx(i - 1), by + fh, { colors: [GEMS[i - 1]] }); if (X.teach >= 1) fx.note(st, cx(i - 1), by + 6, '+10', '#fff3b0');
            }, 12);
          })(q);
          X.key('undo', '↩', n > 4 ? 88.4 : 87, n > 4 ? 11 : 13, false, 'Take the last move back', function () { if (!hist.length) { sound('no'); return; } var o = JSON.parse(hist.pop()); d.n = o[0]; d.did = o[1]; d.moved = hist.length > 0; sound('tick'); }, 5, hy, 10);
          // swipe right across a track: the biggest gem rolls over and bursts into ten
          K.touch(st, { x: 10, y: by, w: 84, h: bh, z: 11, on: function () { return X.started() && !X.won(); }, start: function (p) { d.at = Math.max(0, Math.min(n - 1, Math.floor((94 - p[0]) / cw))); }, left: 'none', right: 'swipe', up: 'none', down: 'none' });
          st.sprite({ id: 'swipe', html: '', w: 1, h: 1, x: 1, y: 2, z: 1, label: 'swipe', data: {} }); st.sprites.swipe.el.addEventListener('click', function () { var sp = st.sprites['smash' + d.at]; if (sp) sp.el.click(); });
        }
        return {
          draw: function () {
            var s = '', i, k, on = X.won(), g = P.grad([cave[0], cave[1]]), b = B(), sg = signs(d);
            if (!X.started()) {
              s += P.glow(50, 74, 40, cave[2], 0.6) + dwarf(17, 96, 1.5, 0, 'happy', X.step() ? X.pick() : '') + dwarf(84, 96, 1.4, 1, hits ? 'wow' : 'happy', X.step() ? X.pick() : '');
              var rk = P.grad(['#a18bb8', '#6d5788', '#46365e']); s += rk.def + D.oval(50, 95.4, 22, 2.6, 'rgba(10,4,20,.4)') + (hits < 3 ? D.poly([[29, 95], [31, 76], [40, 62], [54, 58], [66, 66], [71, 82], [71, 95]], rk.url, 'stroke="#33264a" stroke-width=".8"') + D.poly([[40, 62], [54, 58], [50, 72], [38, 76]], '#ffffff', 'opacity=".14"') : '');
              if (hits) s += D.path('M52 59l-4 9 5 5 -6 9 3 6', 'none', 'stroke="' + cave[2] + '" stroke-width="' + hits * 0.8 + '"'); if (hits > 1) s += D.path('M47 68l-9 3 -3 8M53 73l9 2 4 8', 'none', 'stroke="' + cave[2] + '" stroke-width="1.200"');
              V.set(s); return;
            }
            if (big3) s += client(X.index % 5, 79, 121.6, on);
            s += g.def + D.rect(9.2, by - 1.2, 85.6, bh + 2.4, '#1a1026', 2) + D.rect(9.9, by - 0.6, 84.2, bh + 1.2, g.url, 1.6);
            for (i = 0; i < n; i++) {
              var x = cx(i), l = x - cw / 2, v = Math.max(0, d.n[i]); if (i) s += D.line(x + cw / 2, by, x + cw / 2, by + bh, 'rgba(255,255,255,.28)', 0.5);
              // ten places for ten gems, then room for the rest
              s += D.rect(fx0(i, 0), fy0(0), fw, fh, 'rgba(10,4,24,.34)', 1.2, 'stroke="rgba(255,255,255,.34)" stroke-width=".35"'); for (k = 0; k < 10; k++) { var e = spot(i, k); s += D.circ(e[0], e[1], gr * 0.7, 'rgba(255,255,255,.08)'); }
              for (k = 0; k < Math.min(20, v); k++) { if (!sub && v >= 10 && k < 10 && i < n - 1) continue; var p = spot(i, k); s += gem(p[0], p[1], gr, i, 'class="k-pop" style="animation-delay:' + (k * 0.018).toFixed(2) + 's"'); }
              if (!sub && i < n - 1) { var cr = st.sprites['crate' + i]; if (v >= 10 && !on) cr.show(); else cr.hide(); }
              if (bare === i) s += wrap('class="k-pop"', D.text(x, by + bh * 0.6, 'empty!', 5, '#ffe9c4', 'middle', '#7a1420'));
              // the sign under the track
              var low = d.n[i] < 0, lead = d.n.slice(i).every(function (q) { return q === 0; }) && i > 0, big = v >= 10 && sub; s += D.rect(x - Math.min(6.4, cw * 0.36), sy, Math.min(12.8, cw * 0.72), 9.4, low || big ? '#ff8f6b' : on ? '#fff3b0' : '#ffe9c4', 1.4, 'stroke="#7a4722" stroke-width=".8"') + K.txt(x, sy + 7.3, (d.did[i] || sub) && !lead ? sg[i] : '', sg[i] > 9 ? 6 : 7.4, low ? '#7a1420' : '#3b2412');
                            NAMES[i].split(' ').forEach(function (q, j) { s += D.text(x, sy + 12.9 + j * 3.2, q, n > 4 ? 3 : 3.4, GEMS[i], 'middle', '#1d1230'); });
            }
            if (n > 3) s += K.txt(cx(2) - cw / 2, sy + 9.4, ',', 9, '#ffe9c4');
            if (!sub) {
              // two trains over the tracks
              s += D.rect(5.4, y1 - 0.2, 89.2, 0.9, '#c9d0e4', 0.4) + D.rect(5.4, y2 - 0.2, 89.2, 0.9, '#c9d0e4', 0.4); for (i = 0; i < 22; i++) s += D.rect(6.4 + i * 4.1, y1 + 0.6, 1.5, 0.9, '#6b4326') + D.rect(6.4 + i * 4.1, y2 + 0.6, 1.5, 0.9, '#6b4326');
              var row = function (list, num, y, sh) { var L = String(num).length; list.forEach(function (t, i) { if (i < sh || i >= L + sh) return; var tip = d.did[i]; if (i < L + sh - 1) s += D.line(cx(i) - cw * 0.44, y - 3, cx(i) - cw * 0.56, y - 3, '#2a2038', 0.9); s += cart(cx(i), y, Math.min(big3 ? 23 : 20, cw * 0.88), ch, t, i, tip ? 'opacity=".45"' : ''); }); };
              row(A, r.a, y1, 0); row(b, r.b, y2, d.sh);
              if (!d.did.every(Boolean)) s += K.txt(94 - (String(r.b).length + d.sh) * cw - (r.kind === 'train' && String(r.b).length < n ? 7.4 : 1.6), y2 - 1.6, '+', 7.4, '#ffe9c4', 'end');
              if (r.kind === 'train' && !d.did[0] && help()) s += '<g class="k-glow">' + D.rect(cx(0) - cw / 2 + 0.4, 26.4, cw - 0.8, 25, 'none', 1.6, 'stroke="#fff3b0" stroke-width=".9" stroke-dasharray="2 1.600"') + '</g>';
            } else {
              // every dwarf holds up what he wants from his own track
              s += K.txt(cx(n - 1) - cw / 2 + 1, base - 19.4, '−', 8, '#ffe9c4', 'end') + D.rect(5.4, base, 89.2, 1.2, '#c9d0e4', 0.4);
              for (i = 0; i < n; i++) {
                var full = d.did[i] && d.n[i] >= 0, sac = d.did[i] ? Math.min(W[i], W[i] + Math.min(0, d.n[i])) : 0, c = cx(i), w = Math.min(12, cw * 0.74), o = '';
                if (!d.did[i] || !full) o += D.line(c - w * 0.34, base - 17, c - w * 0.34, base - 11, '#8a5530', 0.9) + D.line(c + w * 0.34, base - 17, c + w * 0.34, base - 11, '#8a5530', 0.9) + D.rect(c - w / 2, base - 26.6, w, 10, full ? '#e9ffd9' : d.did[i] ? '#ffc2ae' : '#fffdf2', 1.2, 'stroke="#8a5530" stroke-width=".7"') + K.txt(c, base - 18.6, d.did[i] ? -d.n[i] : W[i], 8.4, d.did[i] ? '#a3201f' : '#3b2412');
                o = dwarf(c, base, Math.min(0.96, cw / 16), i, d.did[i] && !full ? 'sad' : 'happy', full ? X.pick() : '') + o;
                if (sac > 0) o += D.path('M' + (c - 3.8) + ' ' + base + 'q-1.900 -6 1.800 -7.400h4q3.700 1.400 1.800 7.400z', '#c98a52', 'stroke="#7a4722" stroke-width=".5"') + K.txt(c, base - 1.4, sac, 4.8, '#3b2412');
                s += wrap(cry && !full ? 'class="k-shake"' : on ? 'class="k-bob"' : '', o);
              }
              for (i = 1; i < n; i++) { var hx = cx(i) - cw / 2, live = d.n[i] > 0; s += D.rect(hx - 5.2, hy - 4.2, 10.4, 9.2, '#5b3420', 3) + D.rect(hx - 5.2, hy - 5, 10.4, 9.2, live ? '#ffc83d' : '#b39a78', 3) + D.pic('🔨', hx - 0.8, hy - 0.4, 7.4, live ? '' : 'opacity=".5"') + D.poly([[hx + 5.8, hy - 2.4], [hx + 8, hy - 0.4], [hx + 5.8, hy + 1.6]], live ? '#ffc83d' : '#b39a78'); }
            }
            // the crew gets bigger with every load
            if (r.kind === 'train') st.sprites.tip.set({ html: K.tile(d.did[0] ? '↩ Fill them again' : 'Tip the carts!', !d.did[0], 5), w: 48, h: 12 });
            var who = 0, cy = sub ? 122.6 : r.kind === 'train' ? 107.8 : 122.4, z = sub ? 0.64 : r.kind === 'train' ? 0.6 : 0.8;
            for (i = 0; i < X.total; i++) if (crew[i]) { s += sub ? P.chest(23 + who * 13.5, cy, z, true) : dwarf((big3 ? 15 : 20) + who * (big3 ? 12 : 15), cy, z, i, 'happy', X.pick(), on ? 'class="k-bob"' : ''); who += 1; }
            V.set(s);
          },
          point: function () {
            if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; var i, k;
            if (sub) { for (i = 0; i < n; i++) { if (d.n[i] >= 10 && d.did[i]) return [91, hy + 5]; if (d.did[i] && d.n[i] >= 0) continue; if (d.did[i] || d.n[i] < W[i]) { for (k = i + 1; k < n && d.n[k] < 1; k++); return [cx(Math.min(k, n - 1)) - cw / 2 + 3, hy + 6]; } return [cx(i) + 3, base - 6]; } return null; }
            if (r.kind === 'train' && d.did[0] && d.sh) return [54, 121];
            if (r.kind === 'train' && !d.did[0]) return d.sh ? [88, 121] : [54, 121];
            for (i = 0; i < n; i++) { if (!d.did[i]) return [cx(i) + 2, y2 - 3]; if (d.n[i] >= 10 && i < n - 1) return [fx0(i, 0) + fw / 2 + 3, by + fh * 0.8]; } return null;
          },
          miss: function () {
            cry = true; fx.shake(st, 1.4); var left = d.n.filter(function (v, i) { return v >= 10 && i < n - 1; }).length, sad = d.n.filter(function (v) { return v < 0; }).length;
            X.say(sub ? (sad ? (sad === 1 ? 'One dwarf has' : sad + ' dwarfs have') + ' an empty sack! Smash more.' : 'Too many gems on one track. Take a smash back.') : left ? (left === 1 ? 'A full crate is' : left + ' full crates are') + ' still waiting!' : comma(reads(d)) + '? That is far too many! Check the tracks.');
            if (!sub) d.n.forEach(function (v, i) { if (v >= 10 && i < n - 1) st.sprites['crate' + i].shake(); }); fx.boom(st, 'dust', 50, 98, { n: 18 }); X.later(4800, function () { cry = false; X.say(X.askFor()); });
          },
          win: function () {
            crew[X.index] = 1; fx.punch(st, 50, 80, 1.06); for (var i = 0; i < n; i++) (function (k) { X.sk.after(90 * k, function () { fx.boom(st, 'spark', cx(k), by + bh / 2, { n: 16, colors: [GEMS[k], '#ffffff'] }); fx.boom(st, 'coin', cx(k), by + bh, { n: 5 }); }); })(i);
            X.say(X.index === X.total - 1 ? 'The mine is full of treasure!' : ['The dragon sleeps on gems tonight. Zzz!', 'The king hops into his bath. Ouch! Shiny!', 'The giant found his marbles!', 'That cake goes crunch!'][X.index % 4]); if (X.index === X.total - 1) fx.finale(X, GEMS);
          }
        };
      }
    });
  });
})();
