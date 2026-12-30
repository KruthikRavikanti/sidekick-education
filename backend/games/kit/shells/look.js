/* Sidekick game shells: the look. Loaded after core.js, before the shell a game names.
   It gives every shell the same finish without the shell knowing about it:
     world    a painted scene for each shell (WORLDS below), one line per shell
     helper   a drawn character that blinks, cheers and looks surprised, in place of the emoji helper
     art      drawn pictures in place of emoji (art.json; frame.py sends only the ones a game can show)
     words    one short instruction at a time on the sign at the top, read aloud on request
     sound    a small instrument per world, soft music, and a sound button
   See KIT.md, "The look". */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis, S = root.Sidekick; if (!S || !S.shell) return;
  var doc = root.document, ART = root.__SK_SHELL_ART || {}, HEAD = 27;
  var reduced = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var f1 = function (v) { return Math.round(v * 100) / 100; };

  /* ---------------------------------------------------------------- the worlds
     name: top | surface | horizon (stage units, where the surface starts) | props on the shelf | instrument | music key
     tops: wall:color:pattern, sky, dusk, night, space, sea, stage     surfaces: wood, table, grass, sand, water, floor, tile, stone, road, desk, cloth, snow, dark, space, none */
  var WORLDS = {
    balloon: 'sky|grass|96|🌲🏡🌳|bell|0',
    bank: 'wall:#f7e3ec:dots|wood|36||chip|2',
    blanket: 'wall:#d9dcf7:stars|cloth:#c9cdf2|27|🌙🧸🛏️🕯️|bell|-3',
    blockzoo: 'sky|sand|27|🌴🦒🌿🐘|wood|0',
    burger: 'wall:#ffe1c4:tiles|wood|27|🍅🧅🥬🧀|wood|2',
    bus: 'sky|none|62|🌳🏢🏫🌳|chip|0',
    candy: 'wall:#ffe0ec:stripes|table:#f7e6cf|34||bell|4',
    casefile: 'wall:#e9dcc0:panel|desk:#c79a66|27|🔎📚🗝️🪴|pluck|-3',
    choco: 'wall:#ffe6cc:stripes|wood|90|🍫🫘🍪🍯|wood|0',
    clinic: 'wall:#d6f1e6:tiles|table:#f4dfb5|93|^🩺💊🧴|bell|2',
    clocktower: 'sky|stone:#f1dfc4|23||bell|5',
    comic: 'wall:#fff0b8:dots|desk:#e2b98a|27|🖍️📚🎨🖼️|pluck|4',
    corners: 'wall:#dcebfb:grid|desk:#dfb98c|27|📐✂️📏🪴|wood|2',
    dayline: 'wall:#ffe3bd:stripes|table:#fbe6c4|50|^⏰🥞🎒|bell|0',
    deli: 'wall:#fff0cf:stripes|wood|59|^🥖🥬🍅|wood|2',
    dispatcher: 'sky|stone:#c3ccd4|72|^🚉🌳🏡|chip|0',
    dragon: 'wall:#dcefd2:brick|stone:#cfdcc0|27|🌋🥚🏰🔥|wood|-3',
    drive: 'sky|grass|11|🌳🏢🏠🌳|chip|0',
    duel: 'wall:#ffdccd:banner|cloth:#f0c0ac|27|🏆🛡️🎴🏆|pluck|-3',
    eggs: 'sky|grass|24|🌾🏠🌻🐓|wood|0',
    feelings: 'wall:#e7dcfb:dots|table:#d9c6f1|27|💖🌈🪴📓|bell|4',
    fence: 'sky|grass|24|🌳🏠🌾🐄|wood|0',
    frog: 'sky|water|30|🌾🪷🌳🌿|bubble|0',
    frosting: 'wall:#ffd9b8:stripes|wood|27|🧁🍰🍩🍓|bell|2',
    gallery: 'wall:#f1dde6:panel|wood|92|^🖼️🏺🗿|pluck|5',
    garden: 'sky|grass|24|🌻🌳🥕🌷|wood|0',
    giftwrap: 'wall:#ffdfe9:dots|wood|27|🎁🎀🧸🎄|bell|4',
    golf: 'sky|grass|24|🌳⛳🌲🌳|wood|2',
    heist: 'wall:#35395f:panelnight|dark|96|🏺🖼️🗿💎|pluck|-5',
    hills: 'sky|none|0|⛰️🌲🏔️🌲|chip|0',
    hotel: 'wall:#fbe0bf:panel|cloth:#e9b98c|27|🛎️🧳🗝️🪴|bell|2',
    jelly: 'wall:#e2d9fb:tiles|table:#efe2ff|27|🍮🍇🍓🧊|bubble|4',
    junk: 'space|space|27|🪐🛰️🌍☄️|chip|-3',
    kitchen: 'wall:#ffe9c9:tiles|wood|58|^🍳🧂🫙|wood|0',
    ladybug: 'sky|grass|27|🌼🍄🌷🌿|bubble|4',
    lemonade: 'sky|wood|27|🍋🌳🧊☀️|bubble|5',
    lunchbox: 'wall:#ffe7bd:tiles|wood|27|🥪🍎🧃🍪|wood|4',
    machine: 'wall:#d5e3f7:rivets|table:#cfdcec|27|⚙️🔩🧪💡|chip|0',
    mirror: 'wall:#2f4660:brick|dark|96|💎🏛️🔮💎|bell|-5',
    mixer: 'wall:#f3e6d6:stripes|wood|88|🖌️🎨🖼️🪣|bubble|2',
    movers: 'sky|grass|38||wood|0',
    munch: 'wall:#d4efe0:brick|stone:#d9ecdc|27|🍖🌿🦴🌴|wood|-3',
    news: 'wall:#e8dfca:panel|desk:#c99e6c|27|📰☕🖊️📷|pluck|-3',
    oven: 'wall:#ffe2bf:tiles|wood|98|🥐🍞🥧🧁|bell|2',
    picnic: 'sky|grass|22|🌳🧺🌻🌳|wood|4',
    pitstop: 'sky|road|18|🏁🏆🚩🏁|chip|-3',
    pizza: 'wall:#ffdcb9:brick|wood|27|🍅🧄🌿🧀|wood|2',
    ramp: 'sky|grass|88|🌳🛹🏙️🌳|chip|0',
    reader: 'wall:#d8e9fa:panel|desk:#dcb489|27|📚🌍🍎✏️|chip|4',
    recycle: 'sky|over|0|^🌳🏡🌳|wood|0',
    rescue: 'dusk|over|0|^🏢🌳🏢|chip|-3',
    rocket: 'space|stone:#5a6580|85|^🪐🌍🛰️|chip|-3',
    scale: 'sky|sand|64|🌴🏝️⚓🌴|wood|0',
    shapes: 'wall:#dbe4fb:peg|table:#e4cfae|27|📐🧵🔨🪛|wood|2',
    shootout: 'sky|grass|34|^🏆🚩🥇|chip|0',
    smoothie: 'wall:#ffe5c0:tiles|table:#a5dcd3|92|🍓🍌🥭🫐|bubble|4',
    snail: 'sky|grass|27|🌷🏁🍄🌼|wood|4',
    snip: 'wall:#ffdede:dots|cloth:#f6cfcf|27|🧵🪡✂️🧶|pluck|2',
    socks: 'sky|grass|96|🌳🧺🏡🌳|bubble|0',
    stage: 'stage|none|0|^🎭🎻🎺|pluck|0',
    stickers: 'wall:#ffdceb:stripes|table:#f7d9e6|27|⭐🌈🦄💖|bell|5',
    storybook: 'wall:#e6dcc6:books|desk:#cfa06c|27|📖🕯️🪴📚|bell|0',
    tank: 'sea|sand|92|🐚🪸🐠🪸|bubble|-3',
    tiny: 'wall:#f8e3c6:stripes|wood|96|🪑🕯️🖼️🪴|bell|4',
    towers: 'sky|grass|88|🌳🏗️🏢🌳|wood|2',
    toys: 'wall:#d9e8f8:stars|cloth:#f3d9ae|27|🧸🪀🎲🚂|bell|4',
    train: 'sky|over|0|^🌲🏡🌉|chip|0',
    vending: 'wall:#dfe3fa:tiles|tile:#cfd6ee|27|🥨🧃🍫🪴|chip|2',
    vote: 'wall:#dbe8fb:banner|wood|96|🐶🐱🐰🏅|chip|2',
    wand: 'wall:#dccbf3:stars|wood:#9a78bd|27|🔮📜🧪🕯️|bell|-3',
    wheel: 'sky|road|96|🏘️🌳🎨🌳|bubble|0',
    wordlab: 'wall:#d3f0e2:tiles|table:#d9efe4|27|🧪⚗️🔬🧫|bubble|2',
    wordtrain: 'sky|grass|62|🌲🏡🌉🌲|chip|0',
    zap: 'wall:#e1d5f8:rivets|table:#d3c3ee|88|🧪🔬💡🧫|bubble|-3',
    zip: 'sky|grass|84|🌴🏕️🌲🌴|pluck|0'
  };

  /* ---------------------------------------------------------------- worlds that bring their own look
     A newer shell calls K.look(name, o) in its own file, so nothing in this file changes for a new world.
       o.world  the same line as in WORLDS          o.host  the emoji of the face on the cover        o.fx  the big button's sound (a key of FX, or 'press')
       o.art    function (p) -> svg, painted over the world's walls and floor. p: T (height), top (where the stage starts), H, pic, rnd, dark, light, mix, uid
       o.sleek  { bg: [c1, c2], acc, acc2, light, pattern, crew } the grown-up look for grades 6 and up, instead of walls and floors */
  var OWN = {}, SLEEK = null, EXTRA = [];
  function add(name, o) {
    o = o || {}; WORLDS[name] = o.world || (o.sleek ? 'none|none|0||' + (o.sound || 'pluck|0') : 'wall:#ffe7c9:stripes|wood|27||bell|0'); HOSTS[name] = o.host || '🤖'; OWN[name] = o; if (o.fx && FX[o.fx]) FX[o.fx] += ' ' + name;
    if (!o.sleek) return null;
    var k = o.sleek, lt = !!k.light, b1 = k.bg[0], b2 = k.bg[1] || k.bg[0], ink = lt ? '#14181f' : '#f4f7fb', acc = k.acc || '#ffb020', q = hex(acc), lum = (q[0] * .3 + q[1] * .59 + q[2] * .11) / 255;
    SLEEK = { bg1: b1, bg2: b2, ink: ink, soft: lt ? mixc(b1, '#14181f', .62) : mixc(b1, '#ffffff', .68), panel: lt ? '#ffffff' : mixc(b2, '#ffffff', .10), key: lt ? '#ffffff' : mixc(b2, '#ffffff', .18), line: lt ? mixc(b1, '#14181f', .16) : mixc(b2, '#ffffff', .26),
      acc: acc, acc2: k.acc2 || '#4cc9f0', accInk: lum > .52 ? '#14181f' : '#ffffff', good: lt ? '#0f9d63' : '#5ee0a0', warn: lt ? '#d9480f' : '#ff9d66', light: lt, pattern: k.pattern || 'grid', crew: k.crew || {} };
    return SLEEK;
  }
  function paintSleek(name, H) {
    uid += 1; var k = SLEEK, T = H + HEAD, id = 'sg' + uid, r = rnd(name.length * 977 + name.charCodeAt(0) * 31), out = '', c = k.light ? 'rgba(20,24,31,' : 'rgba(255,255,255,', i, y, d, p = k.pattern;
    out += '<defs>' + grad(id, [[0, k.bg1], [1, k.bg2]], .35) + '<radialGradient id="' + id + 'g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + k.acc + '" stop-opacity="' + (k.light ? .30 : .26) + '"/><stop offset="1" stop-color="' + k.acc + '" stop-opacity="0"/></radialGradient><radialGradient id="' + id + 'h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + k.acc2 + '" stop-opacity="' + (k.light ? .26 : .22) + '"/><stop offset="1" stop-color="' + k.acc2 + '" stop-opacity="0"/></radialGradient></defs><rect width="100" height="' + T + '" fill="url(#' + id + ')"/>';
    out += '<ellipse cx="88" cy="' + f1(T * .16) + '" rx="62" ry="48" fill="url(#' + id + 'g)"/><ellipse cx="6" cy="' + f1(T * .84) + '" rx="66" ry="52" fill="url(#' + id + 'h)"/>';
    if (p === 'grid') { for (i = 0; i <= 100; i += 10) out += '<path d="M' + i + ' 0V' + T + '" stroke="' + c + '.055)" stroke-width=".3"/>'; for (y = 0; y < T; y += 10) out += '<path d="M0 ' + y + 'H100" stroke="' + c + '.055)" stroke-width=".3"/>'; }
    if (p === 'dots') for (y = 3; y < T; y += 6) for (i = 3; i < 100; i += 6) out += '<circle cx="' + i + '" cy="' + y + '" r=".42" fill="' + c + '.11)"/>';
    if (p === 'diag') for (i = -T; i < 100; i += 9) out += '<path d="M' + i + ' ' + T + 'L' + (i + T) + ' 0" stroke="' + c + '.05)" stroke-width="2.6"/>';
    if (p === 'rings') for (i = 1; i < 12; i++) out += '<circle cx="78" cy="' + f1(T * .34) + '" r="' + i * 11 + '" fill="none" stroke="' + c + '.06)" stroke-width=".5"/>';
    if (p === 'waves') for (y = 6; y < T; y += 8) { d = 'M0 ' + y; for (i = 0; i <= 100; i += 5) d += ' L' + i + ' ' + f1(y + 1.6 * Math.sin(i * .13 + y * .3)); out += '<path d="' + d + '" fill="none" stroke="' + c + '.065)" stroke-width=".4"/>'; }
    if (p === 'topo') for (i = 0; i < 9; i++) { d = ''; for (y = 0; y <= 24; y++) { var a = y / 24 * 6.2832, q = 9 + i * 9 + 3 * Math.sin(a * 3 + i * .5) + 2 * Math.sin(a * 5 + 1); d += (y ? 'L' : 'M') + f1(24 + q * Math.cos(a) * 1.15) + ' ' + f1(T * .62 + q * Math.sin(a)); } out += '<path d="' + d + 'Z" fill="none" stroke="' + c + '.07)" stroke-width=".4"/>'; }
    if (p === 'court') out += '<g fill="none" stroke="' + c + '.09)" stroke-width=".7"><rect x="4" y="' + (HEAD + 2) + '" width="92" height="' + (T - HEAD - 6) + '"/><path d="M4 ' + f1((T + HEAD) / 2) + 'H96"/><circle cx="50" cy="' + f1((T + HEAD) / 2) + '" r="15"/><path d="M24 ' + (HEAD + 2) + 'v22h52v-22M24 ' + (T - 4) + 'v-22h52v22"/></g>';
    if (p === 'circuit') for (i = 0; i < 16; i++) { var x = f1(r() * 94 + 3), z = f1(r() * T), w = f1(6 + r() * 14); out += '<path d="M' + x + ' ' + z + 'v' + w + 'l5 5h' + w + '" fill="none" stroke="' + c + '.08)" stroke-width=".45"/><circle cx="' + x + '" cy="' + z + '" r=".9" fill="' + c + '.14)"/>'; }
    if (p === 'stars') for (i = 0; i < 90; i++) out += '<circle cx="' + f1(r() * 100) + '" cy="' + f1(r() * T) + '" r="' + f1(.12 + r() * .4) + '" fill="' + c + f1(.2 + r() * .5) + ')"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ' + T + '" preserveAspectRatio="none" aria-hidden="true">' + out + own(name, H, T) + '</svg>';
  }
  function own(name, H, T) { var o = OWN[name]; if (!o || typeof o.art !== 'function') return ''; try { return o.art({ T: T, top: HEAD, H: H, pic: pic, rnd: rnd(name.length * 53 + 11), dark: dark, light: light, mix: mixc, uid: 'own' + (uid += 1), cloud: cloud, hill: hill }) || ''; } catch (e) { if (root.console) root.console.warn('art', e && e.message); return ''; } }
  // the person on the ask card of a sleek world: a flat portrait in a ring. crew: { skin, hair, style, gear, top }
  //   style: crop fade bun long curls locs cap beanie scarf braids   gear: phones glasses visor none
  function crewFace(name) {
    var k = SLEEK, o = k.crew, n = name.length * 7 + name.charCodeAt(0) + name.charCodeAt(name.length - 1), of = function (a, j) { return a[(n >> j) % a.length]; }, sk = o.skin || of(['#8d5a3b', '#f0c3a0', '#c68a5e', '#5e3a26', '#e2ab82'], 0), hr = o.hair || of(['#1d1a22', '#3b2419', '#5a2e1b', '#26202e'], 1), st = o.style || of(['crop', 'fade', 'bun', 'long', 'curls', 'locs', 'cap', 'beanie', 'scarf', 'braids'], 0), gr = o.gear || of(['phones', 'none', 'glasses', 'none'], 2), top = o.top || k.acc2, id = 'cf' + (uid += 1), sh = mixc(sk, '#2a1208', .22), back = '', front = '';
    if (st === 'long' || st === 'braids') back = '<path d="M27 44q0-26 23-26t23 26v30H27z" fill="' + hr + '"/>'; if (st === 'bun') back = '<circle cx="50" cy="15" r="9" fill="' + hr + '"/>'; if (st === 'curls') back = '<g fill="' + hr + '"><circle cx="30" cy="38" r="10"/><circle cx="70" cy="38" r="10"/><circle cx="34" cy="25" r="11"/><circle cx="66" cy="25" r="11"/><circle cx="50" cy="19" r="12"/></g>'; if (st === 'locs') back = '<g stroke="' + hr + '" stroke-width="6" stroke-linecap="round"><path d="M30 36v26M36 28v38M64 28v38M70 36v26"/></g>'; if (st === 'scarf') back = '<path d="M24 46q0-32 26-32t26 32q0 26-10 34H34q-10-8-10-34z" fill="' + k.acc + '"/>';
    if (/^(crop|bun|long|braids|locs|curls)$/.test(st)) front = '<path d="M31 42q-2-22 19-22t19 22q-5-9-12-11-12 3-19 0-5 4-7 11z" fill="' + hr + '"/>'; if (st === 'fade') front = '<path d="M33 34q1-14 17-14t17 14q-17-5-34 0z" fill="' + hr + '"/>'; if (st === 'cap') front = '<path d="M30 35q0-17 20-17t20 17z" fill="' + k.acc + '"/><path d="M50 31q24-1 30 5-14 2-30 0z" fill="' + mixc(k.acc, '#000000', .25) + '"/>'; if (st === 'beanie') front = '<path d="M30 35q-1-19 20-19t20 19z" fill="' + k.acc + '"/><rect x="28" y="31" width="44" height="7.5" rx="3.4" fill="' + mixc(k.acc, '#000000', .2) + '"/>'; if (st === 'scarf') front = '<path d="M30 46q0-23 20-23t20 23q-4-13-20-13t-20 13z" fill="' + mixc(k.acc, '#000000', .12) + '"/>'; if (st === 'braids') front += '<g stroke="' + hr + '" stroke-width="5" stroke-dasharray="3 2.4" stroke-linecap="round"><path d="M30 56v24M70 56v24"/></g>';
    if (gr === 'phones') front += '<path d="M29 46Q27 15 50 15t21 31" fill="none" stroke="' + k.ink + '" stroke-width="3.4"/><rect x="24.5" y="42" width="8" height="14" rx="3.6" fill="' + k.acc + '"/><rect x="67.5" y="42" width="8" height="14" rx="3.6" fill="' + k.acc + '"/>'; if (gr === 'glasses') front += '<g fill="rgba(255,255,255,.18)" stroke="#14181f" stroke-width="1.9"><rect x="34" y="42.5" width="13.5" height="10" rx="3.5"/><rect x="52.5" y="42.5" width="13.5" height="10" rx="3.5"/><path d="M47.5 46.500h5"/></g>'; if (gr === 'visor') front += '<rect x="31" y="40.5" width="38" height="12.5" rx="6" fill="' + k.acc2 + '" opacity=".85"/><path d="M36 43.500h12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>';
    var eye = function (y) { return '<ellipse cx="41.5" cy="' + y + '" rx="2" ry="2.5" fill="#17131a"/><ellipse cx="58.5" cy="' + y + '" rx="2" ry="2.5" fill="#17131a"/>'; }, brow = function (a, b) { return '<path d="M37.5 ' + a + 'q4-2 7.5 0M55 ' + b + 'q4-2 7.5 0" fill="none" stroke="' + mixc(hr, '#17131a', .4) + '" stroke-width="1.9" stroke-linecap="round"/>'; };
    return '<div class="lk-ch" data-m="idle"><svg viewBox="0 0 100 100"><defs><clipPath id="' + id + '"><circle cx="50" cy="50" r="44"/></clipPath></defs><circle cx="50" cy="50" r="46" fill="' + mixc(k.bg2, k.light ? '#ffffff' : '#000000', .25) + '"/><g clip-path="url(#' + id + ')"><circle cx="50" cy="50" r="46" fill="' + mixc(k.acc2, k.bg1, .45) + '"/>' + back + '<path d="M14 104q2-30 36-30t36 30z" fill="' + top + '"/><path d="M38 76q12 11 24 0l-3 -1q-9 7-18 0z" fill="' + mixc(top, '#000000', .28) + '"/><path d="M43 62h14v13q-7 6-14 0z" fill="' + sh + '"/><path d="M32 42q0-16 18-16t18 16v8q0 18-18 18T32 50z" fill="' + sk + '"/><path d="M49 49l-1.5 5h3" fill="none" stroke="' + sh + '" stroke-width="1.6" stroke-linecap="round"/>'
      + '<g class="m-idle">' + brow(41, 41) + '<g class="lk-blink" style="transform-origin:50px 47px">' + eye(47) + '</g><path d="M44.5 59.500q5.5 3.400 11 0" fill="none" stroke="#7a2f2a" stroke-width="2" stroke-linecap="round"/></g><g class="m-yay">' + brow(39, 39) + eye(47) + '<path d="M42.5 58q7.5 2 15 0-1.5 7-7.5 7t-7.500-7z" fill="#fff" stroke="#7a2f2a" stroke-width="1.5" stroke-linejoin="round"/></g><g class="m-oh">' + brow(38.500, 41.500) + eye(47) + '<path d="M46 60.500q4-2 8 .5" fill="none" stroke="#7a2f2a" stroke-width="2" stroke-linecap="round"/></g>'
      + front + '</g><circle class="lk-ring" cx="50" cy="50" r="46" fill="none" stroke="' + k.acc + '" stroke-width="4"/></svg></div>';
  }

  /* ---------------------------------------------------------------- painting */
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mixc(c, to, k) { var a = hex(c), b = hex(to); return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * k).toString(16)).slice(-2); }).join(''); }
  var dark = function (c, k) { return mixc(c, '#3a1c08', k); }, light = function (c, k) { return mixc(c, '#ffffff', k); };
  function pic(e, x, y, s, o) { var src = ART[e.replace(/\uFE0F/g, '')]; return src ? '<ellipse cx="' + x + '" cy="' + f1(y + s * .47) + '" rx="' + f1(s * .4) + '" ry="' + f1(s * .07) + '" fill="rgba(60,28,8,.22)"/><image href="data:image/webp;base64,' + src + '" x="' + f1(x - s / 2) + '" y="' + f1(y - s / 2) + '" width="' + s + '" height="' + s + '"' + (o ? ' opacity="' + o + '"' : '') + '/>' : ''; }
  function grad(id, stops, x2, y2) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 == null ? 1 : y2) + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>'; }
  function cloud(x, y, s, o) { return '<g fill="#fff" opacity="' + (o || .9) + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + s + '" ry="' + s * .36 + '"/><circle cx="' + (x - s * .35) + '" cy="' + (y - s * .22) + '" r="' + s * .36 + '"/><circle cx="' + (x + s * .2) + '" cy="' + (y - s * .34) + '" r="' + s * .46 + '"/></g>'; }
  function hill(y, amp, col, off, H) { var d = 'M0 ' + H + ' L0 ' + y, i; for (i = 0; i <= 10; i++) d += ' L' + i * 10 + ' ' + f1(y - amp * (.5 + .5 * Math.sin(i * .9 + off))); return '<path d="' + d + ' L100 ' + H + 'Z" fill="' + col + '" stroke="' + col + '" stroke-width="3" stroke-linejoin="round"/>'; }
  var uid = 0, sleekName = '', here = '';
  function paint(name, H) {
    if (SLEEK) return paintSleek(name, H);
    uid += 1; var LT = 'lt' + uid, LS = 'ls' + uid, LP = 'lp' + uid, LV = 'lv' + uid;
    var row = (WORLDS[name] || 'wall:#ffe7c9:stripes|wood|27||bell|0').split('|'), top = row[0].split(':'), sur = row[1].split(':'), T = H + HEAD, hz = HEAD + (+row[2]), r = rnd(name.length * 977 + name.charCodeAt(0) * 31), out = '', defs = '', i, c, x, y, hi = row[3].charAt(0) === '^', over = sur[0] === 'over', props = Array.from(row[3].replace('^', '')).filter(function (e) { return e !== '\uFE0F'; });
    if (sur[0] === 'none' || sur[0] === 'over') hz = Math.max(hz, HEAD);
    var skyish = top[0] !== 'wall', y0 = sur[0] === 'over' ? HEAD : Math.min(T, hz);
    // the top
    if (top[0] === 'sky' || top[0] === 'dusk') {
      defs += grad(LT, top[0] === 'sky' ? [[0, '#7fcdf6'], [.55, '#bfe8fb'], [1, over ? '#c9ebfb' : '#fdf3da']] : [[0, '#f7a37c'], [.6, '#ffd0a0'], [1, '#fff0cf']]); out += '<rect width="100" height="' + T + '" fill="url(#' + LT + ')"/>';
      out += '<circle cx="88" cy="20" r="11" fill="#fff6c9" opacity=".45"/><circle cx="88" cy="20" r="6.4" fill="#ffe27a"/>' + cloud(22, 19, 9, .9) + cloud(63, 24, 7, .75); if (y0 > 60) out += cloud(80, 52, 9, .55) + cloud(14, 64, 8, .5);
      if (!over) out += hill(y0 + 1, 9, top[0] === 'sky' ? '#a9d8a0' : '#e5a583', 0, y0 + 4) + hill(y0 + 2, 5, top[0] === 'sky' ? '#8fcb86' : '#d58f74', 2.2, y0 + 4);
    } else if (top[0] === 'space' || top[0] === 'night') {
      defs += grad(LT, [[0, '#141437'], [.6, '#2b2b66'], [1, '#4a3f86']]); out += '<rect width="100" height="' + T + '" fill="url(#' + LT + ')"/><ellipse cx="70" cy="' + T * .5 + '" rx="60" ry="26" fill="#7a5bc7" opacity=".20" transform="rotate(-24 70 ' + T * .5 + ')"/>'; for (i = 0; i < 90; i++) out += '<circle cx="' + f1(r() * 100) + '" cy="' + f1(r() * T) + '" r="' + f1(.15 + r() * .45) + '" fill="#fff" opacity="' + f1(.3 + r() * .7) + '"/>';
    } else if (top[0] === 'sea') {
      defs += grad(LT, [[0, '#8fe0f2'], [.5, '#4fb9e0'], [1, '#2f93c9']]); out += '<rect width="100" height="' + T + '" fill="url(#' + LT + ')"/>'; for (i = 0; i < 5; i++) out += '<path d="M' + (8 + i * 20) + ' 0 L' + (16 + i * 20) + ' 0 L' + (i * 22 - 4) + ' ' + T + ' L' + (i * 22 - 18) + ' ' + T + 'Z" fill="#fff" opacity=".09"/>'; for (i = 0; i < 22; i++) out += '<circle cx="' + f1(r() * 100) + '" cy="' + f1(r() * T) + '" r="' + f1(.4 + r() * 1.1) + '" fill="none" stroke="#fff" stroke-width=".25" opacity=".6"/>';
    } else if (top[0] === 'stage') {
      defs += grad(LT, [[0, '#7d1530'], [1, '#c2283a']]); out += '<rect width="100" height="' + T + '" fill="#3b2a4a"/><rect width="100" height="' + (HEAD + 3) + '" fill="url(#' + LT + ')"/>'; for (i = 0; i < 13; i++) out += '<rect x="' + i * 8 + '" y="0" width="3" height="' + (HEAD + 3) + '" fill="rgba(0,0,0,.14)"/>';
    } else {
      c = top[1] || '#ffe7c9'; var nite = hex(c)[0] < 100; defs += grad(LT, [[0, nite ? mixc(c, '#0c0f24', .35) : dark(c, .09)], [1, light(c, nite ? .04 : .42)]]); out += '<rect width="100" height="' + T + '" fill="url(#' + LT + ')"/>'; var p = top[2], ink = nite ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.38)';
      if (p === 'stripes') for (i = 0; i < 10; i++) out += '<rect x="' + (i * 10 + 2.5) + '" width="5" height="' + Math.max(0, y0) + '" fill="' + ink + '"/>';
      if (p === 'dots') for (y = 4; y < y0; y += 7) for (x = (y % 14 < 7 ? 3 : 7); x < 100; x += 8) out += '<circle cx="' + x + '" cy="' + y + '" r="1" fill="' + ink + '"/>';
      if (p === 'stars') for (i = 0; i < y0 * .5; i++) out += '<path d="M0 -1.3 L.35 -.35 L1.3 0 L.35 .35 L0 1.3 L-.35 .35 L-1.3 0 L-.35 -.35Z" transform="translate(' + f1(r() * 100) + ' ' + f1(r() * y0) + ')" fill="' + (nite ? '#fff' : 'rgba(255,255,255,.75)') + '"/>';
      if (p === 'tiles' || p === 'grid') { for (y = 0; y < y0; y += 8) out += '<path d="M0 ' + y + 'H100" stroke="' + ink + '" stroke-width=".7"/>'; for (x = 4; x < 100; x += 8) out += '<path d="M' + x + ' 0V' + y0 + '" stroke="' + ink + '" stroke-width=".7"/>'; }
      if (p === 'brick') for (y = 0, i = 0; y < y0; y += 5, i++) for (x = i % 2 ? -5 : 0; x < 100; x += 11) out += '<rect x="' + (x + .4) + '" y="' + (y + .4) + '" width="10.2" height="4.2" rx=".9" fill="' + (nite ? 'rgba(255,255,255,' : 'rgba(255,255,255,') + f1((nite ? .02 : .1) + r() * (nite ? .06 : .22)) + ')"/>';
      if (p === 'panel' || p === 'panelnight') for (i = 0; i < 4; i++) for (y = 3; y < y0 - 6; y += 42) out += '<rect x="' + (i * 25 + 2.5) + '" y="' + y + '" width="20" height="' + Math.max(4, Math.min(37, y0 - y - 3)) + '" rx="1.6" fill="' + ink + '" stroke="' + (nite ? 'rgba(255,255,255,.08)' : dark(c, .16)) + '" stroke-width=".4"/>';
      if (p === 'peg') for (y = 3; y < y0; y += 4.5) for (x = 3; x < 100; x += 4.5) out += '<circle cx="' + x + '" cy="' + y + '" r=".55" fill="' + dark(c, .2) + '" opacity=".5"/>';
      if (p === 'rivets') for (i = 0; i < 5; i++) { out += '<path d="M' + i * 25 + ' 0V' + y0 + '" stroke="' + dark(c, .16) + '" stroke-width=".5"/>'; for (y = 3; y < y0; y += 9) out += '<circle cx="' + (i * 25 + 1.8) + '" cy="' + y + '" r=".7" fill="' + light(c, .5) + '" stroke="' + dark(c, .2) + '" stroke-width=".2"/>'; }
      if (p === 'banner') for (i = 0; i < 9; i++) out += '<path d="M' + (i * 11.5 + 1) + ' ' + f1(13.4 + 1.5 * Math.sin(i * .8)) + ' h9 l-4.5 8Z" fill="' + ['#f79256', '#b7ce63', '#aa6da3', '#ffd45c'][i % 4] + '" opacity=".85"/>';
      if (p === 'books') for (x = 2, i = 0; x < 97; i++) { var bw = 2.4 + r() * 2, bh = 7 + r() * 4; out += '<rect x="' + f1(x) + '" y="' + f1(HEAD + 1 - bh) + '" width="' + f1(bw) + '" height="' + f1(bh) + '" rx=".5" fill="' + ['#c0564b', '#4f8f6f', '#d9a441', '#7c6bb0', '#5b8fb9', '#e58a5a'][i % 6] + '"/>'; x += bw + .3; }
    }
    // a shelf or the skyline, with the world's own things on it
    if (props.length) {
      var base = HEAD + (hi ? -4.4 : 1.6), shelf = !skyish && top[2] !== 'books'; if (shelf) out += '<rect x="24" y="' + (base + 2.9) + '" width="76" height="2.2" fill="' + (hex(top[1])[0] < 100 ? '#4b4f80' : '#b97a48') + '"/><rect x="24" y="' + (base + 5.1) + '" width="76" height="1" fill="rgba(60,28,8,.25)"/>';
      if (top[2] !== 'books') props.forEach(function (e, k) { if (k > 2) return; var s = [11, 12, 11][k]; out += pic(e, [31, 46, 60][k], base + 3 - s / 2 + (skyish ? 1.6 : 0), s, top[0] === 'sky' ? .96 : 1); });
    }
    // the surface under the puzzle
    if (sur[0] !== 'none' && sur[0] !== 'over') {
      var h = Math.max(1, T - hz), cols = { wood: '#e6b07a', table: '#efd3aa', desk: '#d6a675', cloth: '#f0cdb0', grass: '#a3d97f', sand: '#f4dba0', water: '#7ccbe0', floor: '#e2b98a', tile: '#d9deee', stone: '#d5d8cc', road: '#8f97a8', snow: '#f4faff', dark: '#1d2742', space: '#2b2b66' }; c = sur[1] || cols[sur[0]] || '#e6b07a';
      if (sur[0] !== 'space') { defs += grad(LS, sur[0] === 'dark' ? [[0, '#2b3558'], [1, '#141b33']] : [[0, dark(c, .10)], [.12, light(c, .16)], [.6, c], [1, dark(c, .16)]]); out += '<rect x="0" y="' + (hz - 1.2) + '" width="100" height="2" fill="rgba(60,28,8,.16)"/><rect x="0" y="' + hz + '" width="100" height="' + h + '" fill="url(#' + LS + ')"/>'; }
      if (sur[0] === 'wood' || sur[0] === 'desk' || sur[0] === 'floor') { for (i = 0; i < 34; i++) { y = hz + 1.5 + r() * (h - 3); x = r() * 80; out += '<path d="M' + f1(x) + ' ' + f1(y) + ' q' + f1(8 + r() * 10) + ' ' + f1(r() * 1.6 - .8) + ' ' + f1(20 + r() * 24) + ' 0" fill="none" stroke="' + (r() < .5 ? dark(c, .35) : light(c, .6)) + '" stroke-width="' + f1(.2 + r() * .3) + '" opacity=".2"/>'; } for (y = hz + 34; y < T; y += 40) out += '<path d="M0 ' + y + 'H100" stroke="' + dark(c, .4) + '" stroke-width=".35" opacity=".5"/>'; }
      if (sur[0] === 'table' || sur[0] === 'cloth' || sur[0] === 'stone') for (i = 0; i < 90; i++) out += '<circle cx="' + f1(r() * 100) + '" cy="' + f1(hz + r() * h) + '" r="' + f1(.15 + r() * (sur[0] === 'stone' ? 1.1 : .4)) + '" fill="' + (r() < .5 ? '#fff' : dark(c, .3)) + '" opacity=".28"/>';
      if (sur[0] === 'grass') for (i = 0; i < Math.min(60, h * .7); i++) { x = r() * 98; y = hz + 2 + r() * (h - 3); out += '<path d="M' + f1(x) + ' ' + f1(y) + ' l.7 -2 l.6 2 l.8 -1.6 l.3 1.6" fill="none" stroke="' + (r() < .6 ? '#7dbb5a' : '#c6ec9d') + '" stroke-width=".4" stroke-linecap="round" opacity=".38"/>'; }
      if (sur[0] === 'sand') for (i = 0; i < 120; i++) out += '<circle cx="' + f1(r() * 100) + '" cy="' + f1(hz + 1 + r() * h) + '" r="' + f1(.15 + r() * .35) + '" fill="' + (r() < .5 ? '#fff6d8' : '#cfa75c') + '" opacity=".6"/>';
      if (sur[0] === 'water') for (i = 0; i < 26; i++) { x = r() * 88; y = hz + 3 + r() * (h - 5); out += '<path d="M' + f1(x) + ' ' + f1(y) + ' q2.5 -1.6 5 0 t5 0" fill="none" stroke="#fff" stroke-width=".5" stroke-linecap="round" opacity="' + f1(.25 + r() * .35) + '"/>'; }
      if (sur[0] === 'tile') { for (y = hz; y < T; y += 11) out += '<path d="M0 ' + y + 'H100" stroke="#fff" stroke-width=".6" opacity=".6"/>'; for (x = 0; x <= 100; x += 11) out += '<path d="M' + x + ' ' + hz + 'V' + T + '" stroke="#fff" stroke-width=".6" opacity=".6"/>'; }
      if (sur[0] === 'road' && h < 60) out += '<path d="M0 ' + (hz + h * .5) + 'H100" stroke="#fff" stroke-width="1" stroke-dasharray="6 5" opacity=".7"/>';
      if (sur[0] !== 'dark' && sur[0] !== 'space') { defs += '<radialGradient id="' + LP + '" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#fffbe9" stop-opacity=".72"/><stop offset="1" stop-color="#fffbe9" stop-opacity="0"/></radialGradient>'; out += '<rect x="0" y="' + hz + '" width="100" height="' + h + '" fill="url(#' + LP + ')"/>'; }
      if (sur[0] !== 'space') out += '<rect x="0" y="' + hz + '" width="100" height=".6" fill="#fff" opacity=".5"/>';
    }
    defs += '<radialGradient id="' + LV + '" cx=".5" cy=".5" r=".78"><stop offset=".66" stop-color="#4a1c04" stop-opacity="0"/><stop offset="1" stop-color="#4a1c04" stop-opacity=".22"/></radialGradient>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ' + T + '" preserveAspectRatio="none" aria-hidden="true"><defs>' + defs + '</defs>' + out + own(name, H, T) + '<rect width="100" height="' + T + '" fill="url(#' + LV + ')"/></svg>';
  }

  /* ---------------------------------------------------------------- the helpers: emoji -> kind, color, second color, hat, extra */
  var CAST = {
    '🐶': 'flop #d9a066 #8a5a34', '🐕': 'flop #d9a066 #8a5a34', '🐱': 'point #f2a65a #ffd9ad', '🐈': 'point #f2a65a #ffd9ad', '🐰': 'long #efe6e0 #ffb9c6', '🐇': 'long #efe6e0 #ffb9c6 straw', '🐻': 'round #b97a4b #e3b688', '🧸': 'round #d9a066 #f4d3a4 night', '🐼': 'round #ffffff #2c2c34 - patch', '🐨': 'round #a9b4c0 #e7edf2', '🐯': 'point #f59b3f #fff0d8 - stripe', '🦁': 'round #f3b54d #ffe2a3 - mane', '🦊': 'point #ef7d3b #fff3e2', '🐸': 'frog #7cc957 #d8f2b4', '🐷': 'pig #ffb3c1 #ff8fa6', '🐖': 'pig #ffb3c1 #ff8fa6', '🐵': 'round #a9714a #f3cfa4', '🐒': 'round #a9714a #f3cfa4', '🐭': 'round #b9bfca #ffc6d2', '🐹': 'round #e9b36d #fff2dc visor', '🦝': 'point #9aa3ad #f3f5f7 - mask', '🐿️': 'point #c9783f #ffe3c0 straw', '🐐': 'flop #ece6dc #b7a48c - horn', '🐮': 'flop #ffffff #5a4a42 - horn', '🐔': 'bird #ffffff #ffb02e - comb', '🐧': 'bird #3d4a66 #ffb02e - belly', '🦉': 'bird #a9784c #ffb02e grad belly', '🐦': 'bird #6ab7e8 #ffb02e cap belly', '🦜': 'bird #e5533d #ffd04a pirate belly', '🦆': 'bird #ffd84d #ff9a3c', '🐬': 'fish #6fb5e6 #e8f6ff', '🐢': 'frog #6dbb7a #e2f3c9', '🦋': 'bug #aa7bd6 #ffd45c', '🐞': 'bug #e5533d #2c2c34', '🤖': 'robot #a9bfd6 #5fe0d0', '🧶': 'ball #f0789a #ffc3d2', '🚪': 'door #c98a52 #ffd45c', '🦖': 'frog #63b86a #d6f0b0', '🐲': 'frog #63b86a #d6f0b0 - horn', '🦄': 'long #ffffff #d79af0 - horn',
    '🧑‍🍳': 'kid #f6c99b #6b3f22 chef', '👩‍🍳': 'kid #c98a5b #3a2116 chef long', '👨‍🍳': 'kid #f3c092 #3a2116 chef', '🧑‍🌾': 'kid #f3c092 #a8672c straw', '👨‍🌾': 'kid #c98a5b #3a2116 straw', '👷': 'kid #e0a878 #4a2a18 hard', '🧑‍🔧': 'kid #e0a878 #3a2116 cap', '👩‍🔧': 'kid #f3c092 #b4512f cap long', '🧑‍🎨': 'kid #f3c092 #7a3f8f beret', '🧑‍🎤': 'kid #c98a5b #e2577f - quiff', '🧑‍🏫': 'kid #f3c092 #6b3f22 grad glasses', '👩‍🔬': 'kid #c98a5b #2f2320 - goggles', '🧑‍🔬': 'kid #f3c092 #6b3f22 - goggles', '🧑‍🚀': 'kid #f3c092 #6b3f22 space', '👩‍🚀': 'kid #c98a5b #2f2320 space', '👨‍🚀': 'kid #9c6440 #2f2320 space', '🧑‍🚒': 'kid #e0a878 #3a2116 fire', '👩‍🚒': 'kid #c98a5b #3a2116 fire long', '🧑‍✈️': 'kid #f3c092 #3a2116 pilot', '🧑‍✈': 'kid #f3c092 #3a2116 pilot', '👵': 'kid #f3c9a6 #e9e4ea - bun', '👴': 'kid #f3c9a6 #e9e4ea - beard', '🧔': 'kid #e0a878 #5a3420 - beard', '🧒': 'kid #e0a878 #4a2a18 cap', '👦': 'kid #c98a5b #2f2320 -', '👧': 'kid #f3c092 #a8542c - pigtails', '🧑': 'kid #c98a5b #2f2320 -', '👩': 'kid #e0a878 #3a2116 - long', '👨': 'kid #f3c092 #6b3f22 -', '🧑‍🦰': 'kid #f9d2ae #e0672f -', '🧑‍🦱': 'kid #9c6440 #2b1a12 - curls', '👨‍🦳': 'kid #e0a878 #e0a878 - beard', '🧢': 'kid #c98a5b #2f2320 cap', '🧝': 'kid #f3c092 #e6b34a elf long', '🕵️': 'kid #e0a878 #3a2116 cap'
  };
  var COATS = { chef: '#ffffff', straw: '#5b8fb9', hard: '#f79256', cap: '#4f8f6f', beret: '#aa6da3', space: '#eef2f8', fire: '#d8493a', pilot: '#31476b', grad: '#7c6bb0', elf: '#3f9a5c', '-': '#f79256' };
  var HATS = {
    chef: '<g transform="rotate(7 50 26)"><circle cx="37" cy="17" r="10" fill="#fff"/><circle cx="63" cy="17" r="10" fill="#fff"/><circle cx="50" cy="12" r="12.5" fill="#fff"/><path d="M36 14h28v14H36z" fill="#fff"/><rect x="34" y="25" width="32" height="7.5" rx="3" fill="#f79256"/><path d="M43 23v-7M50 23v-8M57 23v-7" stroke="#e3d6c6" stroke-width="1.6" stroke-linecap="round"/></g>',
    straw: '<ellipse cx="50" cy="29" rx="37" ry="7.5" fill="#e2b04c"/><path d="M31 28q2-20 19-20t19 20q-19 6-38 0z" fill="#f4cd6c"/><path d="M31.5 25q18.5 6 37 0l.5 4q-19 6-38 0z" fill="#d8493a"/>',
    hard: '<path d="M24 31q0-23 26-23t26 23z" fill="#ffc83d"/><rect x="19" y="29" width="62" height="6" rx="3" fill="#f0a91f"/><rect x="45" y="6" width="10" height="24" rx="4" fill="#ffdc78"/>',
    cap: '<path d="M25 32q0-22 25-22t25 22z" fill="#3f8f6a"/><path d="M60 28q22-1 27 6-14 3-28 0z" fill="#2f7355"/><circle cx="50" cy="10" r="2.6" fill="#b7ce63"/>',
    beret: '<ellipse cx="46" cy="20" rx="28" ry="11" fill="#aa6da3" transform="rotate(-8 46 20)"/><circle cx="42" cy="8" r="2.6" fill="#8a4f84"/>',
    grad: '<path d="M50 6 88 19 50 31 12 19z" fill="#3c3a5c"/><path d="M30 24v8q20 8 40 0v-8" fill="#4d4a74"/><path d="M84 20v13" stroke="#ffd45c" stroke-width="2.4"/><circle cx="84" cy="35" r="3" fill="#ffd45c"/>',
    fire: '<path d="M24 31q0-23 26-23t26 23z" fill="#e0483a"/><path d="M14 33q36-10 72 0-36 8-72 0z" fill="#c13a2e"/><path d="M50 12l8 5v9l-8 5-8-5v-9z" fill="#ffd45c"/>',
    pilot: '<path d="M22 24q4-14 28-14t28 14l-4 8H26z" fill="#31476b"/><path d="M27 31q23 9 46 0l-2 5q-21 6-42 0z" fill="#1c2a42"/><circle cx="50" cy="22" r="4.4" fill="#ffd45c"/>',
    elf: '<path d="M25 32Q36 6 78 6 66 14 75 32z" fill="#3f9a5c"/><circle cx="78" cy="7" r="4" fill="#ffd45c"/><rect x="22" y="28" width="56" height="7" rx="3.5" fill="#d8f2b4"/>',
    night: '<path d="M25 30Q36 6 76 12 66 18 74 32z" fill="#7c86c9"/><circle cx="78" cy="13" r="4.5" fill="#fff"/><rect x="22" y="27" width="56" height="7.5" rx="3.7" fill="#fff"/>',
    pirate: '<path d="M16 30Q50-10 84 30q-34-9-68 0z" fill="#2c2c34"/><circle cx="50" cy="17" r="4" fill="#fff"/><path d="M42 24l16 4M58 24l-16 4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
    visor: '<path d="M25 30q25-12 50 0l12 5q-38-8-64 0z" fill="#fff" stroke="#d5dbe0" stroke-width="1"/>', space: ''
  };
  // a world may draw its own helper: face(mood) -> svg inside 0 0 100 100, for 'idle', 'yay' and 'oh'. Any other emoji without a drawn face shows its picture, big, with a hop and a tilt
  function ownFace(o) { return '<div class="lk-ch" data-m="idle"><svg viewBox="0 0 100 100">' + ['idle', 'yay', 'oh'].map(function (m) { return '<g class="m-' + m + '">' + o.face(m) + '</g>'; }).join('') + '</svg></div>'; }
  function picFace(e) { var src0 = ART[e.replace(/\uFE0F/g, '')]; if (!src0) return null; var im = function (t) { return '<g transform="' + t + '"><image href="data:image/webp;base64,' + src0 + '" x="6" y="6" width="88" height="88"/></g>'; }; return '<div class="lk-ch" data-m="idle"><svg viewBox="0 0 100 100"><g class="m-idle">' + im('') + '</g><g class="m-yay">' + im('rotate(-8 50 60)') + '</g><g class="m-oh">' + im('rotate(9 50 90)') + '</g></svg></div>'; }
  function helper(e) {
    if (SLEEK) return crewFace(sleekName);
    if (OWN[here] && OWN[here].face && e === HOSTS[here]) return ownFace(OWN[here]);
    var row = CAST[e] || CAST[e.replace(/\uFE0F/g, '')] || CAST[e + '\uFE0F']; if (!row) return OWN[here] ? picFace(e) : null;
    var p = row.split(' '), k = p[0], a = p[1], b = p[2], hat = p[3] || '-', x = p[4] || '', id = 'h' + (uid += 1), o = '', under = '', kid = k === 'kid', EY = kid ? 53 : 51;
    var g = '<radialGradient id="' + id + '" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="' + light(a, .42) + '"/><stop offset=".62" stop-color="' + a + '"/><stop offset="1" stop-color="' + dark(a, .2) + '"/></radialGradient>', body = 'url(#' + id + ')';
    var coat = COATS[hat] || '#f79256'; o += '<path d="M20 102q1-24 30-24t30 24z" fill="' + coat + '"/><path d="M40 80q10 10 20 0" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="2.5"/>'; if (hat === 'chef') o += '<path d="M34 88h32v14H34z" fill="#054a29"/>';
    if (k === 'point') under = '<path d="M20 44 18 13 42 25z" fill="' + dark(a, .06) + '"/><path d="M80 44 82 13 58 25z" fill="' + dark(a, .06) + '"/><path d="M24 34 23.5 20 35 27z" fill="' + b + '"/><path d="M76 34 76.5 20 65 27z" fill="' + b + '"/>';
    if (k === 'round') under = (x === 'mane' ? '<circle cx="50" cy="51" r="42" fill="#c9762b"/>' : '') + '<circle cx="22" cy="25" r="12" fill="' + (x === 'patch' ? b : dark(a, .06)) + '"/><circle cx="78" cy="25" r="12" fill="' + (x === 'patch' ? b : dark(a, .06)) + '"/>' + (x === 'patch' ? '' : '<circle cx="22" cy="25" r="6.5" fill="' + b + '"/><circle cx="78" cy="25" r="6.5" fill="' + b + '"/>');
    if (k === 'long') under = '<ellipse cx="35" cy="13" rx="8" ry="21" fill="' + dark(a, .05) + '" transform="rotate(-9 35 13)"/><ellipse cx="66" cy="13" rx="8" ry="21" fill="' + dark(a, .05) + '" transform="rotate(12 66 13)"/><ellipse cx="35" cy="14" rx="4" ry="15" fill="' + b + '" transform="rotate(-9 35 14)"/><ellipse cx="66" cy="14" rx="4" ry="15" fill="' + b + '" transform="rotate(12 66 14)"/>';
    if (k === 'frog') under = '<circle cx="30" cy="25" r="13" fill="' + a + '"/><circle cx="70" cy="25" r="13" fill="' + a + '"/>';
    if (k === 'bug') under = '<path d="M36 26Q30 8 22 8M64 26Q70 8 78 8" fill="none" stroke="#5a3b28" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="8" r="4" fill="' + b + '"/><circle cx="78" cy="8" r="4" fill="' + b + '"/>';
    if (k === 'robot') under = '<path d="M50 20V8" stroke="#7d90a8" stroke-width="4"/><circle cx="50" cy="7" r="5.5" fill="#ff7f6b"/><rect x="8" y="42" width="10" height="20" rx="4" fill="#7d90a8"/><rect x="82" y="42" width="10" height="20" rx="4" fill="#7d90a8"/>';
    if (x === 'comb') under += '<path d="M38 22q0-13 7-8 4-12 9-1 8-6 7 9z" fill="#e5533d"/>'; if (k === 'fish') under += '<path d="M46 20Q50 4 66 8 60 14 62 22z" fill="' + dark(a, .1) + '"/>';
    if (kid && (x === 'long' || x === 'pigtails')) under += x === 'long' ? '<path d="M15 52q0-36 35-36t35 36v26q-8 6-14 0H29q-6 6-14 0z" fill="' + b + '"/>' : '<circle cx="13" cy="50" r="10" fill="' + b + '"/><circle cx="87" cy="50" r="10" fill="' + b + '"/>'; if (kid && x === 'bun') under += '<circle cx="50" cy="12" r="11" fill="' + b + '"/>'; if (hat === 'space') under += '<circle cx="50" cy="50" r="43" fill="#f4f7fb"/><circle cx="50" cy="50" r="43" fill="none" stroke="#c9d3e0" stroke-width="2.5"/>';
    o += under; o += k === 'robot' ? '<rect x="16" y="20" width="68" height="60" rx="17" fill="' + body + '"/><rect x="24" y="33" width="52" height="36" rx="12" fill="#24344d"/>' : k === 'door' ? '<rect x="19" y="8" width="62" height="78" rx="9" fill="' + body + '"/><rect x="27" y="15" width="46" height="18" rx="4" fill="rgba(80,40,10,.16)"/><circle cx="72" cy="66" r="4" fill="' + b + '"/>' : '<ellipse cx="50" cy="51" rx="' + (kid ? 32 : 36) + '" ry="' + (kid ? 32 : 33) + '" fill="' + body + '"/>';
    if (k === 'ball') o += '<path d="M20 40q30-20 60 0M16 54q34-16 68 0M22 68q28-12 56 0" fill="none" stroke="' + b + '" stroke-width="2.4" opacity=".8"/>';
    if (x === 'patch') o += '<ellipse cx="34" cy="50" rx="11" ry="13" fill="' + b + '" transform="rotate(18 34 50)"/><ellipse cx="66" cy="50" rx="11" ry="13" fill="' + b + '" transform="rotate(-18 66 50)"/>'; if (x === 'mask') o += '<path d="M15 50q18-14 35-3 17-11 35 3-10 15-26 9-9-5-18 0-16 6-26-9z" fill="#4d5560"/>'; if (x === 'stripe') o += '<path d="M44 19v9M50 18v11M56 19v9M17 45l9 3M83 45l-9 3" stroke="#6b3a14" stroke-width="3.4" stroke-linecap="round"/>'; if (x === 'horn') o += '<path d="M33 22Q24 14 27 4q10 5 13 16zM67 22Q76 14 73 4q-10 5-13 16z" fill="#fff0cf"/>'; if (x === 'belly') o += '<ellipse cx="34" cy="49" rx="13" ry="15" fill="#fff"/><ellipse cx="66" cy="49" rx="13" ry="15" fill="#fff"/>';
    if (/^(point|round|long|flop)$/.test(k)) o += '<ellipse cx="50" cy="66" rx="15" ry="11.5" fill="' + (x === 'patch' ? '#fff' : light(b, .35)) + '"/><ellipse cx="50" cy="60" rx="5" ry="3.6" fill="#4a2c22"/>'; if (k === 'flop') o += '<path d="M18 28Q2 38 9 62q12 4 15-10 2-14 4-22zM82 28q16 10 9 34-12 4-15-10-2-14-4-22z" fill="' + b + '"/>'; if (k === 'pig') o += '<path d="M20 34 17 15l18 7zM80 34 83 15l-18 7z" fill="' + b + '"/><ellipse cx="50" cy="63" rx="13" ry="9" fill="' + b + '"/><circle cx="45" cy="63" r="2.4" fill="#b5475f"/><circle cx="55" cy="63" r="2.4" fill="#b5475f"/>'; if (k === 'bird') o += '<path d="M41 59h18L50 71z" fill="' + b + '"/>';
    if (kid) { o += '<ellipse cx="18.5" cy="54" rx="5" ry="6.5" fill="' + a + '"/><ellipse cx="81.5" cy="54" rx="5" ry="6.5" fill="' + a + '"/>'; if (e !== '👨‍🦳') o += x === 'curls' ? '<g fill="' + b + '"><circle cx="26" cy="33" r="10"/><circle cx="38" cy="24" r="11"/><circle cx="53" cy="21" r="11"/><circle cx="67" cy="26" r="11"/><circle cx="76" cy="36" r="8"/></g>' : x === 'quiff' ? '<path d="M18 45Q14 12 52 8q34-2 30 36-10-14-26-15-18 0-38 16z" fill="' + b + '"/>' : '<path d="M18 47Q16 18 50 18t32 29q-8-14-22-16-22 1-42 16z" fill="' + b + '"/>'; if (x === 'beard') o += '<path d="M19 56q3 32 31 32t31-32q-8 9-18 7-13-5-26 0-10 2-18-7z" fill="' + b + '"/>'; if (x === 'glasses') o += '<g fill="rgba(255,255,255,.35)" stroke="#3c3a5c" stroke-width="2.6"><circle cx="37" cy="53" r="10"/><circle cx="63" cy="53" r="10"/><path d="M47 53h6"/></g>'; if (x === 'goggles') o += '<rect x="22" y="24" width="56" height="13" rx="6.5" fill="#8fd9ee" stroke="#4d5f73" stroke-width="2.6"/>'; }
    if (k === 'fish') o += '<path d="M22 60q28 22 56 0-6 24-28 24T22 60z" fill="' + b + '"/>';
    if (HATS[hat]) o += HATS[hat];
    var eyeY = k === 'frog' ? 25 : k === 'robot' ? 48 : EY, dx = k === 'frog' ? 20 : 14, col = k === 'robot' ? b : '#3b2114', white = k === 'frog' ? '<circle cx="' + (50 - dx) + '" cy="' + eyeY + '" r="8.5" fill="#fff"/><circle cx="' + (50 + dx) + '" cy="' + eyeY + '" r="8.5" fill="#fff"/>' : '', my = k === 'robot' ? 60 : /^(point|round|long|flop)$/.test(k) ? 67 : k === 'pig' ? 76 : k === 'bird' ? 0 : 66;
    var eye = function (s) { return [50 - dx, 50 + dx].map(function (cx) { return '<ellipse cx="' + cx + '" cy="' + eyeY + '" rx="' + 5.2 * s + '" ry="' + 6.4 * s + '" fill="' + col + '"/><circle cx="' + (cx + 1.8) + '" cy="' + (eyeY - 2.3) + '" r="' + 2 * s + '" fill="#fff"/>'; }).join(''); };
    var smile = function (m) { return !my ? '' : m === 'yay' ? '<path d="M41 ' + my + 'q9 3 18 0-2 12-9 12t-9-12z" fill="#8c2f3c" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/>' : m === 'oh' ? '<ellipse cx="50" cy="' + (my + 5) + '" rx="4.4" ry="5.6" fill="#8c2f3c"/>' : '<path d="M42.5 ' + (my + 1) + 'q7.5 7.5 15 0" fill="none" stroke="' + col + '" stroke-width="2.8" stroke-linecap="round"/>'; };
    o += white + (k === 'robot' ? '' : '<ellipse cx="' + (kid ? 28 : 24) + '" cy="63" rx="6" ry="3.8" fill="rgba(240,98,120,.38)"/><ellipse cx="' + (kid ? 72 : 76) + '" cy="63" rx="6" ry="3.8" fill="rgba(240,98,120,.38)"/>');
    o += '<g class="m-idle"><g class="lk-blink" style="transform-origin:50px ' + eyeY + 'px">' + eye(1) + '</g>' + smile('idle') + '</g><g class="m-yay"><path d="M' + (44 - dx) + ' ' + (eyeY + 2) + 'q6-8 12 0M' + (44 + dx) + ' ' + (eyeY + 2) + 'q6-8 12 0" fill="none" stroke="' + col + '" stroke-width="3.4" stroke-linecap="round"/>' + smile('yay') + '</g><g class="m-oh">' + eye(1.2) + smile('oh') + '</g>';
    return '<div class="lk-ch" data-m="idle"><svg viewBox="0 0 100 100"><defs>' + g + '</defs>' + o + '</svg></div>';
  }

  /* ---------------------------------------------------------------- sound: a few voices, one per world, all made in the browser */
  var ac = null, bus = null, musicBus = null, quiet = false, inst = 'bell', key0 = 0, run = 0, lastPop = 0, clockId = null;
  var SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], hz = function (n) { return 392 * Math.pow(2, (n + key0) / 12); };
  function audio() {
    var A = root.AudioContext || root.webkitAudioContext, touched = root.navigator && root.navigator.userActivation; if (!A || (touched && !touched.hasBeenActive)) return null;   // no browser plays a sound before the first tap
    if (!ac) { ac = new A(); bus = ac.createGain(); bus.gain.value = quiet ? 0 : 1.3; var comp = ac.createDynamicsCompressor ? ac.createDynamicsCompressor() : null; if (comp) { bus.connect(comp); comp.connect(ac.destination); } else bus.connect(ac.destination); musicBus = ac.createGain(); musicBus.gain.value = .26; musicBus.connect(bus); }
    if (ac.state === 'suspended' && ac.resume) ac.resume(); return ac;
  }
  function osc(type, f, t, d, v, to, out) { var o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(out || bus); o.start(t); o.stop(t + d + .03); }
  function hiss(t, d, v, f, q, type, to, out) { var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0), i; for (i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; var s = ac.createBufferSource(), a = ac.createGain(), k = ac.createBiquadFilter(); s.buffer = b; k.type = type || 'bandpass'; k.frequency.setValueAtTime(f, t); if (to) k.frequency.exponentialRampToValueAtTime(to, t + d); k.Q.value = q || 1; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(k); k.connect(a); a.connect(out || bus); s.start(t); }
  // one note on this world's instrument
  function note(n, t, v, out) {
    var f = hz(n);
    if (inst === 'wood') { osc('sine', f, t, .22, v, null, out); osc('sine', f * 3.9, t, .06, v * .4, null, out); }
    else if (inst === 'pluck') { osc('triangle', f, t, .34, v, null, out); osc('sine', f * 2, t, .2, v * .3, null, out); }
    else if (inst === 'chip') { osc('triangle', f, t, .16, v, null, out); osc('square', f * 2, t, .05, v * .09, null, out); }
    else if (inst === 'bubble') { osc('sine', f * .7, t, .17, v * 1.1, f * 1.5, out); }
    else { osc('sine', f, t, .55, v, null, out); osc('sine', f * 2.76, t, .28, v * .22, null, out); osc('sine', f * 5.4, t, .1, v * .1, null, out); }
  }
  // the big button sounds like the place: an engine, a splash, a coin, a chomp
  var FX = { splash: 'tank jelly frog frosting smoothie rescue mixer wheel gallery', vroom: 'bus drive hills train dispatcher pitstop recycle movers wordtrain ramp', coin: 'bank lemonade wand machine garden giftwrap eggs', chomp: 'munch pizza burger deli kitchen picnic choco candy oven lunchbox', whoosh: 'balloon zip rocket golf shootout toys stickers junk socks', zing: 'mirror zap wordlab vending reader heist duel', bell: 'hotel clocktower dayline vote snail stage scale storybook', snip: 'snip comic corners blanket clinic dragon', thud: 'towers tiny shapes blockzoo fence casefile news feelings ladybug', press: '' }, fx = 'press';
  function place(t) {
    if (fx === 'splash') { hiss(t, .42, .2, 900, .7, 'bandpass', 2600); [0, 1, 2].forEach(function (i) { osc('sine', 420 + i * 130, t + .08 + i * .07, .12, .11, 760 + i * 180); }); }
    else if (fx === 'vroom') { osc('triangle', 82, t, .5, .24, 190); osc('sine', 164, t, .5, .12, 380); hiss(t, .4, .07, 500, .8, 'lowpass', 1500); }
    else if (fx === 'coin') { osc('sine', 988, t, .1, .14); osc('sine', 1319, t + .08, .4, .14); hiss(t, .03, .08, 5000, 1); }
    else if (fx === 'chomp') { [0, .13, .26].forEach(function (d) { hiss(t + d, .08, .24, 1300, .9, 'bandpass', 420); osc('sine', 170, t + d, .07, .14, 95); }); }
    else if (fx === 'whoosh') { hiss(t, .5, .2, 500, 1.2, 'bandpass', 3800); osc('sine', 300, t, .4, .07, 900); }
    else if (fx === 'zing') { osc('sine', 520, t, .3, .12, 1560); osc('triangle', 1040, t + .06, .24, .06, 2080); }
    else if (fx === 'bell') { [0, .16].forEach(function (d) { osc('sine', 880, t + d, .5, .13); osc('sine', 2429, t + d, .2, .04); }); }
    else if (fx === 'snip') { [0, .1].forEach(function (d) { hiss(t + d, .05, .2, 4200, 1.4); osc('triangle', 1500, t + d, .04, .06, 900); }); }
    else { osc('sine', 170, t, .16, .26, 75); hiss(t, .06, .14, 900, .8); }
  }
  function sound(kind) {
    try {
      if (quiet || !audio()) return; var t = ac.currentTime + .004, now = Date.now();
      if (kind === 'pop') { run = now - lastPop < 1400 ? Math.min(run + 1, 10) : 0; lastPop = now; note(SCALE[run], t, .2); hiss(t, .03, .05, 3200, 1); }
      else if (kind === 'tick') { osc('sine', 880, t, .05, .1, 620); hiss(t, .02, .06, 2400, 1); }
      else if (kind === 'chop') { hiss(t, .09, .3, 1800, .8, 'bandpass', 500); osc('sine', 190, t, .12, .24, 80); }
      else if (kind === 'no') { osc('triangle', 260, t, .2, .15, 170); osc('triangle', 200, t + .15, .28, .13, 125); }
      else if (kind === 'ding') { note(12, t, .16); note(16, t + .08, .14); note(24, t + .16, .1); }
      else if (kind === 'toot') { osc('triangle', hz(0), t, .16, .14); osc('triangle', hz(7), t + .16, .34, .15); osc('triangle', hz(4), t + .16, .34, .09); }
      else if (kind === 'yes') { run = 0; [0, 4, 7, 12, 16].forEach(function (n, i) { note(n, t + i * .085, .17); }); [12, 16, 19, 24].forEach(function (n) { note(n, t + .46, .08); }); hiss(t + .42, .5, .05, 6500, .6, 'highpass'); }
      else if (kind === 'start') { [0, 7, 12].forEach(function (n, i) { note(n, t + i * .1, .15); }); }
      else if (kind === 'page') { note(7, t, .09); note(12, t + .07, .08); }                                      // a new line to read
      else if (kind === 'watch') { [12, 9, 7, 4].forEach(function (n, i) { note(n, t + i * .13, .13); }); }        // eyes here: a soft walk down
      else if (kind === 'turn') { [0, 4, 7].forEach(function (n, i) { note(n, t + i * .09, .17); }); [12, 16].forEach(function (n) { note(n, t + .3, .16); }); osc('sine', hz(-12), t + .3, .5, .16); }   // your turn!
      else if (kind === 'ready') { note(7, t, .1); note(14, t + .09, .11); }                                       // the big button is awake
      else if (kind === 'air') hiss(t, .12, .1, 900, .7, 'bandpass', 420);                                         // nothing there
      else if (kind === 'press') osc('sine', 330, t, .09, .13, 210);
      else if (kind === 'go') place(t);
    } catch (e) { /* no sound on this device */ }
  }
  // ---- music: every world has its own little song, made up from its name: a style, four chords, and a tune with its own rhythm. It is always the same song in
  // the same world. The mood changes it: 'play' while the child works, 'watch' (slow, no tune, no drums) while the hand shows something, 'last' (quicker, brighter).
  var PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], PROG = [[[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], [[0, 4, 7], [4, 7, 11], [5, 9, 12], [7, 11, 14]], [[5, 9, 12], [7, 11, 14], [4, 7, 11], [-3, 0, 4]], [[-3, 0, 4], [5, 9, 12], [0, 4, 7], [7, 11, 14]], [[0, 4, 7], [2, 5, 9], [7, 11, 14], [0, 4, 7]]], DARK = [[[-3, 0, 4], [2, 5, 9], [-3, 0, 4], [4, 7, 11]], [[-3, 0, 4], [5, 9, 12], [2, 5, 9], [4, 7, 11]]];
  //         speed, eighths in a bar, swing, low notes, chord notes, drums, dark
  var STYLE = { bounce: [98, 8, 0, [0], [2, 6]], march: [108, 8, 0, [0, 4], [2, 6]], waltz: [150, 6, 0, [0], [2, 4]], drift: [80, 8, 0, [0], 'arp'], skip: [104, 8, .3, [0, 4], [3, 7]], island: [100, 8, 0, [0, 3, 6], [2, 5, 7]], sneak: [90, 8, .2, [0, 5], [3], , 1],
    lofi: [80, 8, .24, [0, 5], [0], [[0, 5], [4], [0, 2, 4, 6]]], pulse: [104, 8, 0, [0, 2, 4, 6], [3, 6], [[0, 4], [], [2, 6]]], night: [92, 8, 0, [0], 'arp', [[0], [4], [2, 6]], 1], groove: [96, 8, .16, [0, 3, 6], [2, 7], [[0, 3], [4], [0, 1, 2, 3, 4, 5, 6, 7]]] };
  var RHYTHM = [[0, 3, 6], [0, 2, 4, 5], [0, 1, 3, 5], [2, 4, 5, 7], [0, 3, 4, 6], [1, 3, 4, 6], [0, 2, 3, 6, 7]], mood = 'play', soloNow = false, songNow = null;
  function songOf(name) {
    var h = 7, k; for (k = 0; k < name.length; k++) h = (h * 31 + name.charCodeAt(k)) % 99991; var r = rnd(h), one = function (l) { return l[Math.floor(r() * l.length)]; }, st = STYLE[one(SLEEK ? ['lofi', 'pulse', 'night', 'groove'] : ['bounce', 'march', 'waltz', 'drift', 'skip', 'island', 'sneak'])], q = 2 + Math.floor(r() * 3), tuneA = [];
    one(RHYTHM).forEach(function (b) { if (b < st[1]) { q = Math.max(0, Math.min(7, q + one([-2, -1, -1, 1, 1, 2]))); tuneA.push([b, q]); } }); return { bpm: st[0] * (.96 + r() * .08), n: st[1], swing: st[2], low: st[3], chord: st[4], drums: st[5], ch: one(st[6] ? DARK : PROG), tune: tuneA, turn: one([1, 2, -1]) };
  }
  // one bar of it, starting at time t. Returns how long it lasts
  function playBar(g, m, t) {
    var c = g.ch[m % 4], slow = mood === 'watch', step = 60 / (g.bpm * (slow ? .74 : mood === 'last' ? 1.14 : 1)) / 2, at = function (b) { return t + (b + (b % 2 && !slow ? g.swing : 0)) * step; }, part = Math.floor(m / 4) % 4, b;
    g.low.forEach(function (b, i) { if (!slow || !i) osc('sine', hz(c[i % 2 && g.low.length > 1 ? 2 : 0] - 24), at(b), i ? step * 1.6 : step * 3.4, i ? .1 : .16, null, musicBus); });
    if (slow || g.chord === 'arp') for (b = 0; b < g.n; b++) note(c[[0, 1, 2, 1][b % 4]] - (b % 4 === 0 ? 12 : 0), at(b), slow ? .055 : .045, musicBus); else g.chord.forEach(function (b) { note(c[1] - 12, at(b), .05, musicBus); note(c[2] - 12, at(b), .04, musicBus); });
    if (slow) return g.n * step;
    if (g.drums) { g.drums[0].forEach(function (b) { osc('sine', 118, at(b), .17, .3, 44, musicBus); }); g.drums[1].forEach(function (b) { hiss(at(b), .11, .13, 1900, .8, 'bandpass', 1200, musicBus); }); (mood === 'last' ? [0, 1, 2, 3, 4, 5, 6, 7] : g.drums[2]).forEach(function (b) { hiss(at(b), .035, b % 2 ? .035 : .06, 7600, 1, 'highpass', null, musicBus); }); }
    // the tune: said, answered a little higher or lower, then a rest, so it never nags
    if (part === 3 && mood !== 'last') return g.n * step;
    g.tune.forEach(function (x, i) { if (m % 4 === 3 && i > 1) return; if (part === 2 && i % 2) return; var p = PENTA[Math.max(0, Math.min(9, x[1] + (m % 4 === 2 ? g.turn : m % 4 === 3 ? -1 : 0)))]; if (x[0] % 4 === 0) p = c.concat([c[0] + 12]).sort(function (a, z) { return Math.abs(a - p) - Math.abs(z - p); })[0]; note(p, at(x[0]), .085, musicBus); if (mood === 'last' && x[0] % 4 === 0) note(p + 12, at(x[0]), .04, musicBus); });
    return g.n * step;
  }
  function tune(m) { if (m === 'play' && soloNow) m = 'last'; if (m === mood) return; mood = m; if (clockId) music(true); }
  function music(on) {
    if (clockId) { clearInterval(clockId); clockId = null; } if (!on || quiet || reduced) return;
    try { if (!audio()) return; } catch (e) { return; }
    var next = ac.currentTime + .35, bar = 0, g = songNow || songOf(here || 'sidekick');
    clockId = setInterval(function () { try { if (doc.hidden || ac.state !== 'running') { next = ac.currentTime + .2; return; } while (next < ac.currentTime + .6) { next += playBar(g, bar, next); bar += 1; } } catch (e) { clearInterval(clockId); } }, 200);
  }
  // big friendly words over the picture for a moment
  function shout(wrap, text) { if (!wrap || !wrap.appendChild) return; var e = doc.createElement('div'); e.className = 'lk-shout' + (SLEEK ? ' sl' : ''); if (SLEEK) { e.style.setProperty('--acc', SLEEK.acc); e.style.setProperty('--accink', SLEEK.accInk); } e.innerHTML = '<b>' + text + '</b>'; wrap.appendChild(e); setTimeout(function () { e.remove(); }, 1700); }

  /* ---------------------------------------------------------------- styles */
  var CSS = [
    '.lk #sk-root,#sk-root.lk{padding:2px 2px 10px}', '.lk .sk-top,.lk .sk-say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}',
    '.lk .sk-stage-wrap{position:relative;border:0;border-radius:26px;box-shadow:0 10px 26px rgba(84,40,10,.28),0 2px 0 rgba(255,255,255,.6) inset;background:#ffe7c9}', '.lk .sk-stage{background:none!important}',
    '.lk-scene{position:absolute;inset:0;pointer-events:none}.lk-scene>svg{display:block;width:100%;height:100%}',
    '.lk-head{position:relative;container-type:inline-size;height:auto}.lk-head-in{height:' + HEAD + 'cqw;position:relative}',
    '.lk-sign{position:absolute;left:3cqw;right:14.5cqw;top:2cqw;min-height:10.4cqw;display:flex;align-items:center;gap:1.6cqw;padding:1cqw 2cqw 1cqw 3cqw;border:0;border-radius:4cqw;background:rgba(255,253,246,.96);box-shadow:0 .8cqw 1.8cqw rgba(84,40,10,.22);font:600 clamp(14px,4.1cqw,27px)/1.14 Fredoka,sans-serif;color:#1f3a2c;text-align:left;cursor:pointer}',
    '.lk-sign b{flex:1;font-weight:600}.lk-more{flex:none;min-width:8cqw;height:8cqw;border-radius:99px;display:grid;place-items:center;background:#ffb27f;color:#4a1c04;font-size:.86em}.lk-more[hidden]{display:none}',
    '.lk-mute{position:absolute;right:2.5cqw;top:2.2cqw;width:10cqw;height:10cqw;min-width:34px;min-height:34px;padding:0;border:0;border-radius:50%;background:rgba(255,253,246,.96);box-shadow:0 .8cqw 1.8cqw rgba(84,40,10,.22);display:grid;place-items:center;cursor:pointer}.lk-mute svg{width:62%;height:62%}',
    '.lk-ch{width:100%;height:100%}.lk-ch svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 .7cqw .8cqw rgba(84,40,10,.26))}.lk-ch .m-yay,.lk-ch .m-oh{display:none}.lk-ch[data-m=yay] .m-idle,.lk-ch[data-m=oh] .m-idle{display:none}.lk-ch[data-m=yay] .m-yay,.lk-ch[data-m=oh] .m-oh{display:block}.lk-blink{animation:lk-blink 4.2s infinite}@keyframes lk-blink{0%,95%,100%{transform:scaleY(1)}97.5%{transform:scaleY(.08)}}',
    '.lk-ch[data-m=yay]{animation:lk-hop .5s ease-out 2}@keyframes lk-hop{0%,100%{transform:none}45%{transform:translateY(-18%) rotate(-3deg)}}',
    '.lk-bub{border:0!important;box-shadow:0 .9cqw 2cqw rgba(84,40,10,.24);background:#fffefa!important}',
    '.lk .sk-sprite.sk-emoji{filter:drop-shadow(0 .5cqw .5cqw rgba(84,40,10,.24))}.lk img.lk-a{display:inline-block;height:1.140em;width:1.140em;vertical-align:-.24em;pointer-events:none;-webkit-user-drag:none}.lk .sk-emoji>img.lk-a{width:100%;height:100%;display:block;vertical-align:0}',
    '.lk .sk-tap.sk-nomove{transition:none!important}.lk .sk-tap{transition:left .32s cubic-bezier(.3,1.3,.5,1),top .32s cubic-bezier(.3,1.3,.5,1),opacity .2s,filter .12s}.lk .sk-tap:active>.lk-key{transform:translateY(.7cqw);box-shadow:0 .3cqw 0 var(--kd),0 .6cqw 1cqw rgba(84,40,10,.2)}',
    '.lk-key{width:100%;height:100%;box-sizing:border-box;position:relative;display:grid;place-items:center;text-align:center;font-family:Fredoka,sans-serif;font-weight:700;line-height:1.05;color:#4a1c04;border-radius:3.6cqw;cursor:pointer;--kd:#d9cdb6;background:linear-gradient(#fff,#f6ecd9);box-shadow:0 1cqw 0 var(--kd),0 1.7cqw 1.8cqw rgba(84,40,10,.22);transition:transform .08s,box-shadow .08s}.lk-key.on{--kd:#c45d25;background:linear-gradient(#ffb885,#f58c4d)}.lk-key:before{content:"";position:absolute;left:8%;right:8%;top:8%;height:18%;border-radius:99px;background:rgba(255,255,255,.42)}.lk-key>*{position:relative}',
    '.lk .sk-bar{justify-content:center;padding:14px 4px 0}.lk .sk-check{flex:1 1 220px;max-width:420px;min-height:60px;font-size:24px;font-weight:700;color:#4a1c04;background:linear-gradient(#ffb885,#f2803f);box-shadow:0 6px 0 #c45d25,0 12px 18px rgba(84,40,10,.22)}.lk .sk-check.next{color:#0b3d22;background:linear-gradient(#d5ea86,#a9c94c);box-shadow:0 6px 0 #7f9c2f,0 12px 18px rgba(84,40,10,.2)}.lk .sk-check[disabled]{opacity:1;color:#a08c78;background:linear-gradient(#f3eadc,#e8dccb);box-shadow:0 6px 0 #d6c7b1}',
    '.lk .sk-check:not([disabled]):not(.sk-shake){animation:lk-ready 1.8s ease-in-out infinite}@keyframes lk-ready{0%,100%{transform:none}50%{transform:scale(1.018)}}.lk .sk-hint{border:0;min-height:56px;font-family:Fredoka,sans-serif;font-weight:600;font-size:17px;box-shadow:0 5px 0 #ddd0ba,0 9px 14px rgba(84,40,10,.16)}.lk .sk-back{flex:1 1 100%;justify-content:center;text-align:center;font-family:Fredoka,sans-serif;font-weight:500;font-size:18px;border-radius:20px}.lk .sk-back.good{background:#e4f3b4}.lk .sk-back.try{background:#ffe9d3}',
    '.lk .sk-card{position:relative;overflow:hidden;border:0;border-radius:28px;box-shadow:0 10px 26px rgba(84,40,10,.28);padding:0 18px 30px;background:#fffaf0;isolation:isolate}.lk .sk-card>*{position:relative}.lk .sk-card .lk-cover{position:relative;height:58vw;max-height:300px;margin:0 -18px 14px;overflow:hidden}.lk-cover .lk-scene{bottom:auto;height:auto}.lk-cover .lk-ch{position:absolute;left:50%;bottom:-4%;width:min(46vw,230px);height:min(46vw,230px);transform:translateX(-50%);animation:none!important}.lk .sk-card .sk-art{display:none}.lk .sk-card h1{color:#1f3a2c;font-weight:700}.lk .sk-card p{font-family:Fredoka,sans-serif;font-weight:500;color:#5b4636;font-size:19px}.lk .sk-card .sk-check{flex:none;width:min(100%,300px);max-width:none}',
    '.lk-slot{width:100%;height:100%;box-sizing:border-box;border-radius:50%;border:.5cqw dashed rgba(90,50,20,.55);background:rgba(255,253,246,.7)}',
    '.lk-touch{position:absolute;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent}.lk-touch:active{cursor:grabbing}.lk-grip{position:absolute;z-index:9;width:8.4cqw;height:8.4cqw;margin:-4.2cqw 0 0 -4.2cqw;border-radius:50%;background:#fff;box-shadow:0 .7cqw 1.6cqw rgba(84,40,10,.4),0 0 0 .5cqw rgba(140,79,157,.35);display:grid;place-items:center;pointer-events:none;transition:left .12s,top .12s}.lk-grip svg{width:70%;height:70%}.lk-chev{width:100%;height:100%;display:grid;place-items:center;color:#b7ce63;font-size:3.4cqw;animation:lk-ready 1.8s infinite}',
    '.lk-big{scale:1.65}', '.lk .lk-key.on img.lk-a{filter:drop-shadow(0 0 .25cqw #fff) drop-shadow(0 0 .25cqw #fff)}',
    '.lk .sk-custom>svg{filter:drop-shadow(0 .45cqw .5cqw rgba(84,40,10,.22))}',
    '.lk-num{width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6cqw;text-align:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:3cqw;font-weight:700;line-height:1.05;font-family:Fredoka,sans-serif;color:#ffd45c}.lk-num small{font-size:.7em;font-weight:600;color:#e3eee8}.lk-hot{width:100%;height:100%;border-radius:2.4cqw;cursor:pointer}',
    '.k-pop,.k-grow,.k-fall,.k-rise,.k-shake,.k-bob,.k-spin,.k-glow{transform-box:fill-box;transform-origin:center}.k-pop{animation:kpop .34s cubic-bezier(.3,1.5,.5,1) backwards}@keyframes kpop{from{opacity:0;transform:scale(.3)}}.k-grow{animation:kgrow .7s cubic-bezier(.3,.8,.4,1) backwards}@keyframes kgrow{from{transform:scale(.05)}}.k-fall{animation:kfall .6s cubic-bezier(.5,0,.8,.6) backwards}@keyframes kfall{from{transform:translateY(-34px);opacity:0}}.k-rise{animation:krise 1.4s ease-in-out both}@keyframes krise{to{transform:translateY(-26px)}}',
    '.k-shake{animation:kshake .5s ease-in-out 2}@keyframes kshake{25%{transform:translateX(-1.4px) rotate(-3deg)}75%{transform:translateX(1.4px) rotate(3deg)}}.k-bob{animation:kbob 2.4s ease-in-out infinite}@keyframes kbob{50%{transform:translateY(-1.4px)}}.k-spin{animation:kspin 6s linear infinite}@keyframes kspin{to{transform:rotate(360deg)}}.k-glow{animation:kglow 1.4s ease-in-out infinite}@keyframes kglow{50%{opacity:.45}}.k-draw{stroke-dasharray:300;animation:kdraw 1.1s ease-out both}@keyframes kdraw{from{stroke-dashoffset:300}to{stroke-dashoffset:0}}',
    '.sleek{background:var(--bg1);border-radius:24px}.sleek .sk-stage-wrap{border-radius:20px;box-shadow:none;background:var(--bg1)}.sleek .sk-stage,.sleek .sk-stage *{font-family:Lexend,Fredoka,sans-serif}.sleek .sk-stage .sk-emoji{font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}.sleek .sk-stage{color:var(--ink)}',
    '.sleek .lk-sign{background:var(--panel);color:var(--ink);border-radius:2.6cqw;box-shadow:0 0 0 .25cqw var(--line);font:500 clamp(13px,3.75cqw,25px)/1.18 Lexend,Fredoka,sans-serif}.sleek .lk-sign b{font-weight:500}.sleek .lk-more{background:var(--acc);color:var(--accink);border-radius:2cqw}.sleek .lk-mute{background:var(--panel);box-shadow:0 0 0 .25cqw var(--line);border-radius:2.6cqw}.sleek .lk-mute svg *{stroke:var(--ink)}.sleek .lk-mute svg path:first-child{fill:var(--ink)}',
    '.sleek .lk-bub{background:var(--panel)!important;box-shadow:0 0 0 .25cqw var(--line)!important;border-radius:2.8cqw!important}.sleek .lk-ch svg{filter:none}.sleek .lk-ch[data-m=yay]{animation:lk-ready .5s ease-out 2}.sleek .lk-ch[data-m=yay] .lk-ring{stroke:var(--good)}.sleek .lk-ch[data-m=oh] .lk-ring{stroke:var(--warn)}',
    '.sleek .lk-key{border-radius:2.4cqw;color:var(--ink);font-family:Lexend,Fredoka,sans-serif;font-weight:600;letter-spacing:-.01em;--kd:rgba(0,0,0,.34);background:var(--key);box-shadow:0 .7cqw 0 var(--kd),inset 0 0 0 .22cqw var(--line)}.sleek.lt .lk-key{--kd:rgba(20,24,31,.16)}.sleek .lk-key:before{display:none}.sleek .lk-key.on{color:var(--accink);background:var(--acc);box-shadow:0 .7cqw 0 var(--kd)}.sleek .lk-key.on img.lk-a{filter:none}.sleek .sk-tap:active>.lk-key{box-shadow:0 .1cqw 0 var(--kd),inset 0 0 0 .22cqw var(--line)}',
    '.sleek .lk-pick{background:var(--panel)!important;border:.3cqw solid var(--line)!important;box-shadow:none!important;border-radius:3cqw!important}.sleek .lk-slot{border:.35cqw solid var(--line);background:none}.sleek .lk-cheer{background:var(--acc)!important;color:var(--accink)!important;border:0!important;box-shadow:none!important;transform:none!important;border-radius:2cqw!important}.sleek .lk-cap{background:var(--panel)!important;border:.25cqw solid var(--line)!important;color:var(--ink)!important}.sleek .lk-cap b{color:var(--acc)!important}.sleek .lk-note{color:var(--soft)!important}.sleek .lk-chev{color:var(--acc)}.sleek .lk-grip{background:var(--acc);box-shadow:0 0 0 .5cqw rgba(255,255,255,.28),0 .8cqw 2cqw rgba(0,0,0,.4)}.sleek .lk-grip svg{stroke:var(--accink)}',
    '.sleek .lk-num{background:var(--panel);box-shadow:inset 0 0 0 .25cqw var(--line);border-radius:2.6cqw;color:var(--ink);font-family:Lexend,Fredoka,sans-serif;font-weight:600;font-variant-numeric:tabular-nums}.sleek .lk-num small{color:var(--soft);font-weight:500}.sleek .sk-custom>svg,.sleek .sk-sprite.sk-emoji{filter:none}',
    '.sleek .sk-check{min-height:58px;border-radius:14px;font-family:Lexend,Fredoka,sans-serif;font-weight:600;font-size:20px;color:var(--accink);background:var(--acc);box-shadow:none}.sleek .sk-check.next{color:#0c2a1b;background:#5ee0a0;box-shadow:none}.sleek .sk-check[disabled]{color:var(--soft);background:var(--panel);box-shadow:inset 0 0 0 1px var(--line)}.sleek .sk-hint{border-radius:14px;background:var(--panel);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line);font-family:Lexend,Fredoka,sans-serif;font-weight:500;font-size:16px}.sleek .sk-back{font-family:Lexend,Fredoka,sans-serif;font-weight:400;font-size:16px;border-radius:14px;color:#14181f}.sleek .sk-back.good{background:#c9f5de}.sleek .sk-back.try{background:#ffe0cc}',
    '.sleek .sk-card{background:var(--bg2);box-shadow:none;border-radius:22px}.sleek .sk-card h1{color:var(--ink);font-family:Lexend,Fredoka,sans-serif;font-weight:700;letter-spacing:-.02em}.sleek .sk-card p{color:var(--soft);font-family:Lexend,Fredoka,sans-serif;font-weight:400;font-size:17px}.sleek .sk-card .lk-cover .lk-ch{bottom:7%;width:min(38vw,190px);height:min(38vw,190px)}',
    '.lk-teach-box{position:absolute;left:0;right:0;top:0;height:0;z-index:46;container-type:inline-size}.lk-teach{position:absolute;left:2cqw;right:2cqw;top:1.4cqw;box-sizing:border-box;min-height:21cqw;display:flex;align-items:center;gap:2.4cqw;padding:2cqw 3cqw;border-radius:4.4cqw;background:#fffdf2;border:.9cqw solid #ffb443;box-shadow:0 1.2cqw 0 rgba(70,34,8,.35),0 3cqw 6cqw rgba(40,18,4,.35);color:#4a2412}.lk-teach b{flex:1;font:600 5.2cqw/1.18 Fredoka,sans-serif}.lk-teach b.long{font-size:4.3cqw}.lk-teach .lk-film{font-style:normal;font-size:9cqw;line-height:1}.lk-teach button{flex:none;min-height:44px;min-width:52px;border:0;border-radius:99px;padding:0 12px;font:600 15px/1 Fredoka,sans-serif;color:#7a4a22;background:#ffe9c4;cursor:pointer}.lk-teach.sl{background:#141a26;border:.5cqw solid var(--acc,#7de3ff);color:#f4f7fb;box-shadow:0 3cqw 8cqw rgba(0,0,0,.55)}.lk-teach.sl b,.lk-teach.sl button{font-family:Lexend,sans-serif;font-weight:500}.lk-teach.sl b{font-size:4.5cqw}.lk-teach.sl b.long{font-size:3.8cqw}.lk-teach.sl button{background:rgba(255,255,255,.12);color:#fff}' +
    '.lk-teach b span{display:inline-block;animation:lkWord .22s backwards}@keyframes lkWord{from{opacity:0;transform:translateY(35%)}}.lk-shout{position:absolute;inset:0;z-index:48;pointer-events:none;display:grid;place-items:center;container-type:inline-size}.lk-shout b{font:700 11cqw/1 Fredoka,sans-serif;color:#4a1c04;background:#ffd45c;border:1cqw solid #fff;border-radius:99px;padding:3.4cqw 6cqw;box-shadow:0 2cqw 5cqw rgba(40,18,4,.4);animation:lkShout 1.7s both}.lk-shout.sl b{font:700 9cqw/1 Lexend,sans-serif;background:var(--acc,#ffd45c);color:var(--accink,#111);border:0;border-radius:4cqw}@keyframes lkShout{0%{opacity:0;transform:scale(.4) rotate(-6deg)}16%{opacity:1;transform:scale(1.08) rotate(2deg)}26%,74%{opacity:1;transform:none}100%{opacity:0;transform:scale(.92) translateY(-30%)}}' +
    '.lk-shield{position:absolute;inset:0;z-index:40;cursor:default;touch-action:manipulation}.lk-watching{outline:4px solid #ffb443;outline-offset:-4px;border-radius:inherit}.lk-ghost{position:absolute;z-index:70;width:0;height:0;pointer-events:none}.lk-ghost span{position:absolute;left:-19px;top:-5px;width:56px;height:56px;font-size:50px;line-height:56px;filter:drop-shadow(0 4px 5px rgba(0,0,0,.45));transform-origin:38% 8%}.lk-ghost::before{content:"";position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;border:5px solid #fff;box-sizing:border-box;opacity:0}.lk-ghost.tap span{animation:lkTap .3s}.lk-ghost.tap::before{animation:lkRing .45s}.lk-ghost.hold span{transform:scale(.86)}.lk-ghost.hold::before{opacity:.8}@keyframes lkTap{40%{transform:scale(.8)}}@keyframes lkRing{0%{opacity:.95;transform:scale(.4)}100%{opacity:0;transform:scale(1.5)}}' +
    '.lk-nope{position:absolute;width:9cqw;height:9cqw;margin:-4.5cqw 0 0 -4.5cqw;border-radius:50%;border:.7cqw dashed rgba(255,255,255,.95);box-shadow:0 0 0 .3cqw rgba(40,20,10,.35);z-index:30;pointer-events:none;animation:lkNope .46s ease-out both}@keyframes lkNope{0%{opacity:.95;transform:scale(.5)}40%{transform:scale(1) translateX(-6%)}70%{transform:scale(1) translateX(6%)}100%{opacity:0;transform:scale(1.05)}}' +
    '.lk-pill{position:absolute;right:10px;z-index:60;min-height:56px;padding:0 24px;border:0;border-radius:99px;font:700 20px/1 Fredoka,sans-serif;color:#4a1c04;background:linear-gradient(#ffb885,#f2803f);box-shadow:0 5px 0 #c45d25,0 12px 24px rgba(40,18,4,.45),0 0 0 4px rgba(255,255,255,.75);cursor:pointer;animation:lk-ready 1.2s ease-in-out infinite}.lk-pill[hidden]{display:none}.lk-pill.next{color:#0b3d22;background:linear-gradient(#d5ea86,#a9c94c);box-shadow:0 5px 0 #7f9c2f,0 12px 24px rgba(40,18,4,.45),0 0 0 4px rgba(255,255,255,.75)}.lk-pill.sl{font-family:Lexend,Fredoka,sans-serif;font-weight:600;border-radius:16px;color:var(--accink,#14181f);background:var(--acc,#ffb020);box-shadow:0 10px 26px rgba(0,0,0,.5),0 0 0 3px rgba(255,255,255,.3)}.lk-pill.sl.next{color:#0c2a1b;background:#5ee0a0}',
    '.lk .sk-label{color:inherit}.lk .sk-badge{background:#8c4f9d}', '@media (prefers-reduced-motion:reduce){.lk *,.lk{animation:none!important}}'
  ].join('\n');

  /* ---------------------------------------------------------------- pictures for emoji, wherever a shell writes one */
  var EMO = null; try { EMO = new RegExp('\\p{Extended_Pictographic}\\uFE0F?(?:\\u200D\\p{Extended_Pictographic}\\uFE0F?)*', 'gu'); } catch (e) { EMO = null; }
  var src = function (e) { var v = ART[e.replace(/\uFE0F/g, '')]; return v && (v.charAt(0) === '+' ? 'data:image/svg+xml;base64,' + v.slice(1) : 'data:image/webp;base64,' + v); };
  function swapText(n) {
    var t = n.nodeValue, up = n.parentNode; if (!t || !up || !EMO) return; EMO.lastIndex = 0; if (!EMO.test(t)) return; EMO.lastIndex = 0;
    if (up.namespaceURI === 'http://www.w3.org/2000/svg') { // an emoji alone in an SVG <text> becomes an <image> in the same place
      var one = t.trim(), s = src(one); if (!s || up.tagName !== 'text' || up.childNodes.length !== 1) return; var fs = parseFloat(up.getAttribute('font-size')) || 6, x = parseFloat(up.getAttribute('x')) || 0, y = parseFloat(up.getAttribute('y')) || 0, an = up.getAttribute('text-anchor'), im = doc.createElementNS('http://www.w3.org/2000/svg', 'image'), w = fs * 1.16;
      im.setAttribute('href', s); im.setAttribute('x', an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x); im.setAttribute('y', y - fs * .98); im.setAttribute('width', w); im.setAttribute('height', w); ['transform', 'opacity', 'style'].forEach(function (k) { if (up.getAttribute(k)) im.setAttribute(k, up.getAttribute(k)); }); up.parentNode.replaceChild(im, up); return;
    }
    var out = doc.createDocumentFragment(), at = 0, any = false; t.replace(EMO, function (m, i) { var s2 = src(m); if (!s2) return m; any = true; if (i > at) out.appendChild(doc.createTextNode(t.slice(at, i))); var im2 = doc.createElement('img'); im2.className = 'lk-a'; im2.alt = ''; im2.draggable = false; im2.src = s2; out.appendChild(im2); at = i + m.length; return m; });
    if (!any) return; if (at < t.length) out.appendChild(doc.createTextNode(t.slice(at))); up.replaceChild(out, n);
  }
  function swapAll(el) { if (el.nodeType === 3) { swapText(el); return; } if (el.nodeType !== 1 || (el.classList && el.classList.contains('lk-scene'))) return; var w = doc.createTreeWalker(el, 4), list = [], n; while ((n = w.nextNode())) list.push(n); list.forEach(swapText); }

  /* ---------------------------------------------------------------- putting it on */
  var SPK = function (on) { return '<svg viewBox="0 0 24 24" fill="none" stroke="#1f3a2c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="#1f3a2c"/>' + (on ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + '</svg>'; };
  function sentences(text) { return String(text || '').replace(/([.!?])\s+(?=[A-Z0-9])/g, '$1\u0001').split('\u0001').map(function (s) { return s.trim(); }).filter(Boolean); }
  var plainOf = function (s) { return s.replace(/\{(\d+)\/(\d+)\}/g, '<sup>$1</sup>&frasl;<sub>$2</sub>'); }, esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var ready = false, styled = null;
  function dress(name) {
    here = name;
    if (SLEEK) sleekName = name;
    if (!doc || !doc.getElementById) return; var row = (WORLDS[name] || '|||bell|0').split('|'); inst = row[4] || 'bell'; key0 = +row[5] || 0; fx = Object.keys(FX).filter(function (k) { return (' ' + FX[k] + ' ').indexOf(' ' + name + ' ') >= 0; })[0] || 'press'; songNow = songOf(name);
    var host = doc.getElementById('sk-root'); if (!host) return; host.classList.add('lk'); if (ready) return; ready = true;
    var face = '', k = SLEEK, fonts = root.__SK_SLEEK_FONTS || {}; if (k) { Object.keys(fonts).forEach(function (w) { face += '@font-face{font-family:Lexend;font-weight:' + w + ';font-display:block;src:url(data:font/woff2;base64,' + fonts[w] + ') format("woff2")}'; }); host.classList.add('sleek'); if (k.light) host.classList.add('lt'); [['bg1', k.bg1], ['bg2', k.bg2], ['ink', k.ink], ['soft', k.soft], ['panel', k.panel], ['key', k.key], ['line', k.line], ['acc', k.acc], ['accink', k.accInk], ['good', k.good], ['warn', k.warn]].forEach(function (v) { host.style.setProperty('--' + v[0], v[1]); }); }
    styled = doc.createElement('style'); styled.textContent = face + CSS; doc.head.appendChild(styled);
    if (root.MutationObserver) new MutationObserver(function (list) { list.forEach(function (m) { if (m.type === 'characterData') swapText(m.target); else Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.isConnected) { swapAll(n); } }); }); }).observe(host, { childList: true, characterData: true, subtree: true });
    host.style.position = 'relative'; try { inSight(host); } catch (e) { /* the plain button is still there */ }
    var woke = false; doc.addEventListener('pointerdown', function (e) { if (!woke) { woke = true; music(true); } var el = e.target.closest && e.target.closest('.sk-check,.sk-hint'); if (el && !el.disabled) sound(el.classList.contains('sk-check') && !/^next|play|again/i.test(el.textContent.trim()) ? 'go' : 'press'); }, true);
  }
  // the big button is always in sight. On a big screen the game is only as wide as fits the screen's height; and when the button is
  // still below the edge (a short window, a page that scrolls), a copy of it floats where the child is looking. Works inside the app's frame:
  // an IntersectionObserver knows what part of the game is really on the screen.
  function inSight(host) {
    var told = false, fit = function () { var h = (root.screen && root.screen.availHeight) || 0; if (told) { host.removeAttribute('data-own-width'); return; } host.setAttribute('data-own-width', ''); host.style.maxWidth = root.innerWidth > 480 && h > 500 ? Math.max(330, Math.min(760, Math.round((h - 230) / 1.76))) + 'px' : ''; }; fit(); root.addEventListener('resize', fit); root.addEventListener('message', function (e) { if (e && e.data && e.data.type === 'fit' && !told) { told = true; fit(); } });   // the app says how tall the game may be: then it decides
    if (!root.IntersectionObserver) return;
    var pill = doc.createElement('button'), low = 0, seen = true, since = 0, steps = [], i; pill.type = 'button'; pill.className = 'lk-pill' + (SLEEK ? ' sl' : ''); if (SLEEK) { pill.style.setProperty('--acc', SLEEK.acc); pill.style.setProperty('--accink', SLEEK.accInk); } pill.hidden = true; pill.setAttribute('aria-hidden', 'true'); pill.tabIndex = -1; doc.body.appendChild(pill); for (i = 0; i <= 50; i++) steps.push(i / 50);
    new IntersectionObserver(function (l) { var e = l[l.length - 1]; low = e.intersectionRect.bottom; }, { threshold: steps }).observe(host);
    var btn = null, eye = new IntersectionObserver(function (l) { seen = l[l.length - 1].intersectionRatio > 0.55; }, { threshold: [0, 0.55, 1] });
    pill.addEventListener('click', function () { if (btn && !btn.disabled) btn.click(); });
    var slept = true, tick = function () { var b = host.querySelector('[data-sk-id="sk-check"]'); if (!host.isConnected) return; if (b) { if (slept && !b.disabled && !b.classList.contains('next')) sound('ready'); slept = b.disabled; } if (b !== btn) { if (btn) eye.unobserve(btn); btn = b; seen = true; if (b) eye.observe(b); } var want = !!(b && !b.disabled && !seen && low > 120 && b.offsetParent); if (!want) { since = 0; pill.hidden = true; } else { since += 1; if (since > 2) { if (pill.hidden) sound('ding'); pill.hidden = false; pill.textContent = b.textContent; pill.classList.toggle('next', b.classList.contains('next')); pill.style.top = Math.round(low - 68) + 'px'; pill.style.right = Math.max(8, Math.round(root.innerWidth - host.getBoundingClientRect().right + 10)) + 'px'; } } };
    root.setInterval(tick, 200);
  }
  function cover(host, name, face) { var c = doc.createElement('div'); c.className = 'lk-cover'; c.innerHTML = '<div class="lk-scene">' + paint(name, 74) + '</div>' + (face || ''); host.insertBefore(c, host.firstChild); }

  // hands on the picture for shells whose controls are keys: a slide, a swipe or a tap on the picture presses the same keys.
  // [key that must be showing, area x, y, w, h, what the gesture does]
  var DIAL = { scrub: { x: ['less', 'more'] }, per: 5, tap: 'more' }, HANDS = {
    eggs: [['less', 25, 93, 50, 15, DIAL]], picnic: [['less', 17, 91, 66, 22, DIAL]], bus: [['less', 17, 99, 66, 22, DIAL]], scale: [['less', 17, 98, 66, 23, DIAL]],
    drive: [['west', 20, 34, 76, 70, { left: 'west', right: 'east', up: 'north', down: 'south' }]],
    dragon: [['less', 2, 28, 96, 60, { scrub: { x: ['less', 'more'] }, per: 6 }]],
    smoothie: [['up', 30, 30, 48, 58, { scrub: { y: ['down', 'up'] }, per: 5 }]],
    garden: [['rowLess', 4, 28, 92, 60, { scrub: { x: ['colLess', 'colMore'], y: ['rowMore', 'rowLess'] }, per: 7 }], ['one', 4, 28, 92, 60, { tap: 'one' }]],
    vote: [['up1', 14, 30, 74, 74, { tap: function (x) { return 'up' + (x < 38 ? 1 : x < 62 ? 2 : 3); } }]],
    socks: [['pair', 3, 28, 94, 52, { tap: 'pair' }]] };
  function hands(stage, name) {
    (HANDS[name] || []).forEach(function (h) { var o = { x: h[1], y: h[2], w: h[3], h: h[4], z: 8 }, k, sp = function (id) { var q = stage.sprites[id]; return !!q && !q.el.classList.contains('sk-hidden'); }; for (k in h[5]) o[k] = h[5][k]; o.on = function () { return sp(h[0]) && !(o.not && sp(o.not)); }; S.shell.kit.touch(stage, o); });
  }
  function frameStage(stage, name, round, solo) {
    var last = null, wrap = null, bubbles = 0, baseDone = false, H = round.height || 124;
    var mkBlock = stage.block.bind(stage), mkSprite = stage.sprite.bind(stage), over = /\|over\|/.test(WORLDS[name] || '');
    stage.block = function (o) {
      var b;
      if (!baseDone && !o.x && !o.y && o.w === 100 && o.h >= 100) { baseDone = true; b = mkBlock(o); if (!over) { b.el.style.background = 'none'; var set0 = b.set; b.set = function (n) { if (n && n.color) { n = Object.assign({}, n); delete n.color; } return set0(n); }; } return b; }
      if (o.border === 'border' && /^rgba\(255,255,255/.test(String(o.color)) && o.h < 30) { b = mkBlock(o); b.el.classList.add('lk-bub'); bubbles += 1; return b; }
      return mkBlock(o);
    };
    stage.sprite = function (o) {
      if (o && o.emoji === '💭' && last && (o.size || 0) < 7) { // the little mood cloud: the helper's own face does that now
        var m = mkSprite(o), who = last; m.el.style.display = 'none'; m.set = function (n) { if (n && n.emoji) { var c = who.el.querySelector('.lk-ch'); if (c) { c.setAttribute('data-m', /[🎉😍😋🤩👏💖😀😴⭐]/u.test(n.emoji) ? 'yay' : /[🤔🥵🥶😮😢]/u.test(n.emoji) ? 'oh' : 'idle'); if (/🤔|🎉|😍/u.test(n.emoji)) { var mine = c; setTimeout(function () { if (mine.isConnected && n.emoji !== '🎉') mine.setAttribute('data-m', 'idle'); }, 2600); } } } return m; }; return m;
      }
      var face = o && o.emoji && o.float && (o.size || 0) >= 8 && o.emoji !== '👆' && !(name === 'bank' && o.x >= 14) ? helper(o.emoji) : null;   // in the toy shop only the helper gets a face, not the toy for sale
      if (face) {
        var big = o.size < 10.5 ? 17.5 : o.size * 1.24, q = Object.assign({}, o, { html: face, w: big, h: big }); delete q.emoji; if (o.size < 10.5) { q.y = o.y - 1.6; if (o.x < 14) q.x = 10.8; }
        var sp = mkSprite(q), set1 = sp.set; sp.emoji = o.emoji; sp.set = function (n) { if (n && n.emoji != null) { var fc = helper(n.emoji); sp.emoji = n.emoji; n = Object.assign({}, n); if (fc) { n.html = fc; n.w = n.h = big; delete n.emoji; } } return set1.call(sp, n); };
        if (o.x < 14) last = sp; return sp;
      }
      if (o && /^star\d$/.test(o.id || '') && o.emoji === '⚪') { o = Object.assign({}, o, { html: '<div class="lk-slot"></div>', w: 4.6, h: 4.6, y: name === 'shootout' || o.x < 60 ? o.y : 1.9 }); delete o.emoji; }
      else if (o && /^star\d$/.test(o.id || '') && o.x > 60) o = Object.assign({}, o, { size: 4.6, y: 1.9 });
      return mkSprite(o);
    };
    // no robot voice, so no speaker buttons
    var quietSprite = stage.sprite; stage.sprite = function (o) { var sp = quietSprite(o); if (!S.shell.voice && o && /^(ear|hear|listen)$/.test(o.id || '')) sp.el.style.display = 'none'; return sp; };
    // the pointing hand points at things from below and to the right, so it never sits on the words
    // in the opening round the thing to tap is big until it has been tapped three times
    var WARM = { blanket: 'pet', munch: 'pet', tank: 'pet', snail: 'bell', zap: 'lamp' }[name] || '';
    var hand0 = stage.sprite; stage.sprite = function (o) { var sp = hand0(o); if (o && o.id && o.hidden && WARM.split(' ').indexOf(o.id) >= 0) { var left = 3; sp.el.classList.add('lk-big'); sp.el.addEventListener('click', function () { left -= 1; if (left <= 0) sp.el.classList.remove('lk-big'); }); } if (o && o.emoji === '👆' && !o.id) { var mv = sp.moveTo; sp.moveTo = function (x, y, p) { return mv.call(sp, Math.min(96, x + 3.4), Math.min(H - 3.4, y + 3.2), p); }; } return sp; };
    // the scene behind the stage, and the sign above it
    wrap = stage.el.parentNode; if (!wrap || !wrap.classList || !wrap.classList.contains('sk-stage-wrap')) return;
    var sc = doc.createElement('div'); sc.className = 'lk-scene'; sc.innerHTML = paint(name, H); wrap.insertBefore(sc, stage.el);
    var list = sentences(round.say), i = 0, picked = 0, gateN = !solo && /^Pick /.test(list[0] || '') && list.length > 1 ? (/^Then /.test(list[1]) && !/^Then /.test(list[2] || '') ? 1 : 2) : 0, back = round.back && gateN ? list.splice(0, gateN) : null, head = doc.createElement('div'); if (back) { gateN = 0; if (!list.length) list = sentences(round.askNow ? round.askNow() : ''); } head.className = 'lk-head';
    head.innerHTML = '<div class="lk-head-in"><button type="button" class="lk-sign" aria-label="Read the next step"><b></b><span class="lk-more">▶</span></button><button type="button" class="lk-mute" aria-label="Sound on or off">' + SPK(!quiet) + '</button></div>'; wrap.insertBefore(head, stage.el);
    var sign = head.querySelector('.lk-sign'), b0 = sign.querySelector('b'), more = sign.querySelector('.lk-more'), mute = head.querySelector('.lk-mute');
    var show = function () { b0.innerHTML = plainOf(esc((list[i] || '').replace(/^(Then|And then|But) (\S)/, function (m, a, c) { return c.toUpperCase(); }))); more.hidden = list.length < 2 || i < gateN; }; show();
    var step = function (n) { i = n; show(); if (!reduced && b0.animate) b0.animate([{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], { duration: 220 }); };
    sign.addEventListener('click', function () { if (list.length > 1 && i >= gateN) { sound('tick'); step(i + 1 < list.length ? i + 1 : gateN); } });
    mute.addEventListener('click', function () { quiet = !quiet; mute.innerHTML = SPK(!quiet); if (bus) bus.gain.value = quiet ? 0 : 1.3; if (quiet) { music(false); try { root.speechSynthesis.cancel(); } catch (e) { /* fine */ } } else { sound('ding'); music(true); } });
    if (gateN) stage.el.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-sk-id]'), id = t && t.getAttribute('data-sk-id'); if (!id) return; if (/^pick\d/.test(id) && i === 0) step(1); else if (id === 'play') setTimeout(function () { var p = stage.sprites.play; if (i < gateN && (!p || p.el.classList.contains('sk-hidden') || (stage.get('state') && stage.get('state').data.started))) step(gateN); }, 30); });
    // longer explanations turn their own pages, slowly, until the child has started
    var auto = setInterval(function () { if (!stage.el.isConnected) { clearInterval(auto); return; } if (i >= gateN && i + 1 < list.length) step(i + 1); else if (i + 1 >= list.length) clearInterval(auto); }, 6500);
  }

  // ---- "Let's do one together". When a child misses twice in a round, the game teaches: a problem of the same kind is set up, a hand
  // plays it slowly while the lines are read aloud, and then the child's own round comes back with the help left on. Nothing in it is counted.
  //   the problem   def.demo(i) (core.js picks a sister round), or another guided round for shells that build their own rounds
  //   the words     cfg.lesson(G) in the world: 2 or 3 short lines made from the numbers in G.r (best); or teachMe: ['First ...', 'Then ...'] on a
  //                 round or on the game; or else the round's first hint. Lines are read while the steps play. A step may
  //                 carry its own line: { tap: 'tens', times: 3, say: 'Three tens.' }
  var LESSON = { speed: 1, after: 2, intro: true };
  function together(def, dressUp) {
    var rec = null, n = 0, timer = null, down = 0; doc.addEventListener('pointerdown', function () { down = Date.now(); }, true); ['pointerup', 'pointercancel', 'click'].forEach(function (t) { root.addEventListener(t, function () { down = 0; }, true); });
    var game = function () { return root.__SK && root.__SK.game && root.__SK.game(); };
    def.rounds.forEach(function (r, i) {
      var miss = r.onMiss;
      r.onMiss = function (stage, sk, info) {
        if (miss) miss.call(r, stage, sk, info); var g = game(); if (!g || !g.lesson || g.teaching) return; if (g.record !== rec) { rec = g.record; n = 0; } n += 1;
        if (g.canStop && g.canStop()) { g.showMe = function () { start(g, i, r); }; g.hintButton.textContent = '🎬 Show me'; g.hintButton.hidden = false; }   // the last round, three tries in: Check, Show me or Finish
        if (n < LESSON.after) return;
        var mine = g.record; clearTimeout(timer); if (r.phase !== 'solo') { g.showMe = function () { start(g, i, r); }; g.hintButton.textContent = '🎬 Show me'; }
        var go = function () { if (g.record !== mine || mine.solved || g.teaching || g.stage !== stage) return; if (down && Date.now() - down < 4000 / LESSON.speed) { timer = setTimeout(go, 400 / LESSON.speed); return; } start(g, i, r); }; timer = setTimeout(go, 3000 / LESSON.speed);
      };
    });
    // the first round opens with "Watch one first!": after the warm-up the hand plays one example and says what to do. Never when a robot plays.
    var r0 = def.rounds[0], shown = false, intro = function (wait) { var g = game(); if (shown || !LESSON.intro || !g || !g.lesson || g.index !== 0 || g.teaching || root.__SK.driven) return; shown = true; setTimeout(function () { if (g.index === 0 && g.record && !g.record.attempts && !g.teaching && !root.__SK.driven) start(g, 0, r0, true); }, wait / LESSON.speed); };
    if (r0 && r0.phase !== 'solo') { if (r0.gated) r0.started = function () { intro(900); }; else { var set0 = r0.setup; r0.setup = function (stage, sk) { var out = set0.call(r0, stage, sk); intro(1500); return out; }; } }
    var start = function (g, i, r, first) {
      clearTimeout(timer); var demo = null, own = true, same = false, k;
      if (def.demo) { try { demo = def.demo(i, first); if (demo) { dressUp(demo); same = !!demo.same; } } catch (e) { demo = null; if (root.console) root.console.warn('lesson', e && e.message); } }
      if (!demo && first) return;   // no puzzle that is only for showing: better no example than the answer to a round that is still to come
      if (!demo) { own = false; for (k = i - 1; k >= 0 && !demo; k--) if (def.rounds[k].phase !== 'solo') demo = def.rounds[k]; if (!demo) { if (r.phase === 'solo') return; demo = r; same = true; } }
      var T = g.lesson(demo, { back: 'Your turn!', keepHint: !first && (r.phase !== 'solo' || g.canStop()), hintLabel: '🎬 Show me', onEnd: function () { if (r.phase !== 'solo' || g.canStop()) g.showMe = function () { start(g, i, r); }; } }); if (!T) return; n = 0; g.hintButton.hidden = true;
      var ui = lessonUi(g, T), alive = function () { return g.teaching === T && g.stage === T.stage; }, pend = null, end0 = T.end; T.ui = ui;
      T.end = function () { ui.close(); pend = null; if (r.comeBack) r.comeBack(); tune('play'); end0(); sound('turn'); shout(g.wrap, 'Your turn!'); };
      ui.skip.addEventListener('click', function () { T.end(); });
      var wait = function (ms, fn) { var id, go = function () { clearTimeout(id); if (pend !== go) return; pend = null; if (alive()) fn(); }; pend = go; id = setTimeout(go, ms / LESSON.speed / (first ? 1.2 : 1)); };
      ui.shield.addEventListener('pointerdown', function () { if (pend && !T.done) pend(); });   // a tap turns the page
      // a line is read aloud; the hand starts moving part way through it, and the next line waits until this one is over
      var over = 0, long = function (line) { return Math.max(1900, 900 + String(line).split(/\s+/).length * 330); }, say = function (line, then, soon) { var ms = long(line); over = Date.now() + ms / LESSON.speed / (first ? 1.2 : 1); ui.say(line); sound('page'); if (then) wait(soon ? Math.max(1300, ms * 0.5) : ms, then); }, quietly = function (fn) { var left = (over - Date.now()) * LESSON.speed * (first ? 1.2 : 1); if (left > 60) wait(left, fn); else fn(); };
      var plan = []; try { plan = typeof demo.solution === 'function' ? demo.solution(T.stage, g.sk) : demo.solution; } catch (e) { plan = []; } plan = (plan || []).slice();
      // the lines are spread over the presses: the first before the first press, the next one half way ... or exactly after `at` presses: { at: 10, say: 'Ten is full!' }
      var idea = first ? (demo.how || sentences(demo.say).slice(0, 2)) : demo.lines ? [].concat(demo.lines) : (demo.hints || []).slice(0, 1), size = function (s) { return s && s.wait != null ? 0 : s && s.tap != null ? (s.times || 1) : 1; }, total = plan.reduce(function (n, s) { return n + size(s); }, 0), words = [], cut = [], seen = 0;
      var marks = plan.some(function (s) { return s && s.say; }) ? [] : idea.map(function (l, q) { return typeof l === 'object' ? { at: Math.max(0, Math.min(total, l.at || 0)), say: l.say } : { at: Math.floor(q * total / idea.length), say: l }; });
      plan.forEach(function (s) { var left = size(s), first = true; do { var line = marks.filter(function (m) { return !m.used && m.at <= seen && (left > 0 || m.at < seen); }).map(function (m) { m.used = true; return m.say; }).join(' '), nxt = marks.filter(function (m) { return !m.used && m.at > seen && m.at < seen + left; })[0], take = nxt ? nxt.at - seen : left; words.push([first && s && s.say, line].filter(Boolean).join(' ')); cut.push(take !== left || !first ? Object.assign({}, s, { times: take }) : s); seen += take; left -= take; first = false; } while (left > 0); });
      plan = cut; marks.forEach(function (m) { if (!m.used) { plan.push({ wait: 200 }); words.push(m.say); } });
      var step = function (q) {
        if (q >= plan.length) { quietly(function () { wait(350, press); }); return; } var run = function () { var list; try { list = root.__SK.act(plan[q]); } catch (e) { step(q + 1); return; } doAll(plan[q], list, 0, function () { wait(words[q + 1] ? 420 : 160, function () { step(q + 1); }); }); };
        if (words[q]) quietly(function () { say(words[q], run, true); }); else run();
      };
      // the hand: goes to the place, presses, and the real thing happens (the same taps and drags a child makes)
      var doAll = function (st, list, j, then) {
        var a = list[j]; if (!a) { then(); return; } var next = function (ms) { wait(ms, function () { doAll(st, list, j + 1, then); }); };
        if (a.type === 'wait') { next(a.ms); return; }
        // a step can say how a child would do it: { drag: 'chop', toXY: [...], show: [x1, y1, x2, y2] } makes the hand swipe there, and the step happens at the end of the swipe
        if (st.show && !a.shown) { var S0 = T.stage.toClient(st.show[0], st.show[1]), S1 = T.stage.toClient(st.show[2], st.show[3]), g0 = 0; ui.to(S0.x, S0.y, 420); wait(460, function () { ui.press(true); var slide = function () { g0 += 1; var e = g0 / 12, x5 = S0.x + (S1.x - S0.x) * e, y5 = S0.y + (S1.y - S0.y) * e; ui.to(x5, y5, 0); if (g0 < 12) wait(28, slide); else { ui.press(false); a.shown = true; doAll(st, list, j, then); } }; slide(); }); return; }
        if (a.type === 'click') { var el = st.tap != null ? ((T.stage.handles[st.tap] || {}).el || g.root && g.root.querySelector('[data-sk-id="' + st.tap + '"]') || doc.querySelector('[data-sk-id="' + st.tap + '"]')) : ui.under(a.at.x, a.at.y), quick = j > 0 && list.length > 3; if (!el) { next(0); return; }
          var b = el.getBoundingClientRect(), x = st.tap != null ? b.left + b.width / 2 : a.at.x, y = st.tap != null ? b.top + b.height / 2 : a.at.y, move = ui.to(x, y, j ? 150 : 460); wait(j ? (move ? 170 : 20) : 480, function () { ui.press(); ['pointerdown', 'pointerup'].forEach(function (t) { try { el.dispatchEvent(new root.PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true, button: 0, clientX: x, clientY: y })); } catch (e) { /* an old browser */ } }); el.dispatchEvent(new root.MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); next(quick ? Math.max(130, 420 - j * 60) : 430); }); return; }
        var sp = T.stage.sprites[st.drag != null ? st.drag : st.slide], de = sp && sp.el; if (!de) { next(0); return; }
        var fire = function (type, x2, y2) { var e; try { e = new root.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true, button: 0, clientX: x2, clientY: y2 }); } catch (err) { return; } de.dispatchEvent(e); };
        var hid = !!a.shown; if (!hid) ui.to(a.from.x, a.from.y, 420); wait(hid ? 10 : 450, function () { if (!hid) ui.press(true); fire('pointerdown', a.from.x, a.from.y); var s = 0, N = LESSON.speed > 4 || hid ? 4 : 16, glide = function () { s += 1; var f = s / N, e = f * f * (3 - 2 * f), x3 = a.from.x + (a.to.x - a.from.x) * e, y3 = a.from.y + (a.to.y - a.from.y) * e; if (!hid) ui.to(x3, y3, 0); fire('pointermove', x3, y3); if (s < N) wait(hid ? 8 : 42, glide); else { fire('pointerup', a.to.x, a.to.y); ui.press(false); next(420); } }; glide(); });
      };
      var press = function () {
        var b = g.checkButton.getBoundingClientRect(); ui.to(b.left + b.width / 2, b.top + b.height / 2, 420); wait(460, function () { ui.press(); sound('go'); var ok = false; try { var res = demo.check(T.stage, g.sk); ok = res === true || !!(res && res.ok === true); } catch (e) { ok = false; } T.ok = ok; ui.hide(); if (!ok && root.console) root.console.warn('lesson did not reach the answer');
          T.stage.lock(); if (ok) { T.stage.burst(50, T.stage.H / 2, ['⭐', '✨', '🎉']); if (own && demo.onWin) { try { demo.onWin(T.stage, g.sk); } catch (e2) { if (root.console) root.console.warn('lesson', e2 && e2.message); } } else sound('yes'); }
          wait(700, function () { say(demo.win || 'That is how it goes!'); wait(1500, function () { ui.done(); T.finish('Now you try!'); }); }); });
      };
      tune('watch'); sound('watch'); if (first) say('Watch one first!', function () { step(0); }); else say(same ? 'Let’s do this one together. Watch!' : 'Let’s do one together. Watch!', function () { var ask = demo.askNow ? demo.askNow() : sentences(demo.say).pop(); if (ask) say(ask, function () { step(0); }); else step(0); });
    };
    return start;
  }
  function lessonUi(g, T) {
    var wrap = T.stage.el.parentNode, host = doc.getElementById('sk-root') || wrap, bar = doc.createElement('div'), shield = doc.createElement('div'), hand = doc.createElement('div'), px = null, py = null;
    bar.className = 'lk-teach' + (SLEEK ? ' sl' : ''); bar.setAttribute('role', 'status'); bar.innerHTML = '<i class="lk-film">🎬</i><b></b><button type="button" data-sk-id="lesson-skip" aria-label="Skip the example">Skip</button>'; shield.className = 'lk-shield'; hand.className = 'lk-ghost'; hand.innerHTML = '<span>👆</span>'; hand.style.opacity = 0;
    wrap.classList.add('lk-watching'); var box = doc.createElement('div'); box.className = 'lk-teach-box'; box.appendChild(bar); wrap.appendChild(shield); wrap.appendChild(box); host.appendChild(hand); var words = bar.querySelector('b');
    return { shield: shield, skip: bar.querySelector('button'),
      say: function (t) { words.innerHTML = String(t).split(/\s+/).map(function (w, q) { return '<span style="animation-delay:' + (q * 0.11).toFixed(2) + 's">' + plainOf(esc(w)) + '</span>'; }).join(' '); words.style.fontSize = ''; words.classList.toggle('long', String(t).length > 62); for (var fs = 5.2, w = box.getBoundingClientRect().width || 1; fs > 3 && bar.offsetHeight > w * 0.252; fs -= 0.3) words.style.fontSize = fs.toFixed(1) + 'cqw'; },
      to: function (x, y, ms) { var h = host.getBoundingClientRect(), far = px === null || Math.abs(px - x) + Math.abs(py - y) > 6; px = x; py = y; hand.style.transition = ms && !reduced ? 'left ' + ms / LESSON.speed + 'ms cubic-bezier(.4,0,.3,1),top ' + ms / LESSON.speed + 'ms cubic-bezier(.4,0,.3,1),opacity .2s' : 'none'; hand.style.opacity = 1; hand.style.left = x - h.left + 'px'; hand.style.top = y - h.top + 'px'; return far; },
      press: function (hold) { hand.classList.remove('tap', 'hold'); void hand.offsetWidth; if (hold === false) return; hand.classList.add(hold ? 'hold' : 'tap'); },
      under: function (x, y) { return (doc.elementsFromPoint ? doc.elementsFromPoint(x, y) : []).filter(function (e) { return e !== shield && !hand.contains(e) && !bar.contains(e) && wrap.contains(e); })[0] || null; },
      hide: function () { hand.style.opacity = 0; }, done: function () { hand.remove(); shield.remove(); bar.querySelector('button').hidden = true; },
      close: function () { hand.remove(); shield.remove(); box.remove(); wrap.classList.remove('lk-watching'); } };
  }

  var make = S.shell, wrapShell = function (spec) {
    var def = make(spec), name = spec && spec.shell; if (!def || !Array.isArray(def.rounds) || !doc) return def; dress(name);
    var faceOf = null; if (!/\byou(?:’ve|'ve| have)? (?:did|made|got|helped|fixed|built|saved|won|found|finished|filled|fed|solved)\b|well done|great job|nice work|all done|hooray|\byay\b/i.test(def.outro || '')) def.idea = def.outro;   // the takeaway, for a last card that does not say "You did it!"
    var dressUp = function (r) { var setup = r.setup; if (typeof setup !== 'function') return; r.setup = function (stage, sk) { soloNow = r.phase === 'solo'; tune(r.demo ? 'watch' : 'play'); if (soloNow && !r.back) shout(stage.el.parentNode, 'Last one!'); try { frameStage(stage, name, r, r.phase === 'solo'); } catch (e) { if (root.console) root.console.warn('look', e && e.message); } var made = setup.call(r, stage, sk); try { hands(stage, name); } catch (e2) { if (root.console) root.console.warn('hands', e2 && e2.message); } return made; }; }; def.rounds.forEach(dressUp); LESSON.start = together(def, dressUp);
    // the first and last card get the world and its helper
    var hostEl = doc.getElementById('sk-root'); if (hostEl && root.MutationObserver) new MutationObserver(function () { Array.prototype.forEach.call(hostEl.querySelectorAll('.sk-card'), function (c) { if (c.hidden || !c.querySelector('h1') || c.querySelector('.lk-cover')) return; faceOf = helper(HOSTS[name] || '🤖'); var won = /You did it!/.test(c.querySelector('h1').textContent); cover(c, name, won && faceOf ? faceOf.replace('data-m="idle"', 'data-m="yay"') : faceOf); if (won) sound('yes'); }); }).observe(hostEl, { childList: true, subtree: true });
    return def;
  };
  var HOSTS = { balloon: '🧑‍✈️', bank: '🐷', blanket: '🧸', blockzoo: '🧑‍🎨', burger: '🧒', bus: '🐦', candy: '🧑‍🍳', casefile: '🧔', choco: '🧑‍🍳', clinic: '🐶', clocktower: '🧑‍🍳', comic: '🧒', corners: '🦉', dayline: '🧒', deli: '🐻', dispatcher: '🧑‍✈️', dragon: '🧑‍🌾', drive: '🐰', duel: '🧑‍🏫', eggs: '🧑‍🌾', feelings: '🧑‍🚀', fence: '🧑‍🌾', frog: '🐸', frosting: '👩‍🍳', gallery: '🦊', garden: '🐇', giftwrap: '🧝', golf: '🐹', heist: '👷', hills: '🐐', hotel: '🧑‍🍳', jelly: '🐧', junk: '👩‍🚀', kitchen: '🐰', ladybug: '🦋', lemonade: '🧑‍🌾', lunchbox: '🧑‍🍳', machine: '👩‍🔬', mirror: '🧑‍🔧', mixer: '🧑‍🎨', movers: '👷', munch: '🧑‍🍳', news: '🧑‍🎤', oven: '🧑‍🍳', picnic: '🐿️', pitstop: '🧑‍🔧', pizza: '🧑‍🍳', ramp: '🧢', reader: '🧑‍🏫', recycle: '🦝', rescue: '🧑‍🚒', rocket: '🧑‍🚀', scale: '🦜', shapes: '🤖', shootout: '🐻', smoothie: '🐻', snail: '🦉', snip: '🧶', socks: '🦝', stage: '🦉', stickers: '🧑‍🎨', storybook: '🦉', tank: '🐬', tiny: '👵', towers: '🧒', toys: '🚪', train: '🧑‍✈️', vending: '🤖', vote: '🤖', wand: '🧔', wheel: '👩‍🔧', wordlab: '👩‍🔬', wordtrain: '🧑‍✈️', zap: '🤖', zip: '🧑‍🚒' };
  wrapShell.add = make.add; wrapShell.kit = make.kit; S.shell = wrapShell;
  S.shell.look = { song: function (name, m, t, ctx, out) { var a0 = ac, b0 = musicBus, m0 = mood, g = songOf(name), i, n = 0; ac = ctx; musicBus = out; mood = m; for (i = 0; i < 16; i++) n += playBar(g, i, t + n); ac = a0; musicBus = b0; mood = m0; return n; }, lesson: LESSON, add: add, worlds: WORLDS, hosts: HOSTS, sound: sound, paint: paint, helper: helper, music: music, sentences: sentences };
})();
