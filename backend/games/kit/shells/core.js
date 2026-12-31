/* Sidekick game shells (kit-1): the core.
   A shell is a whole small game loop, built once and reused for many skills. A game picks a shell and
   supplies only its content: the questions, the right answers and the known slip. The shell supplies the
   world, what the child does, how the world reacts, the rule for winning, a worked solution and the mistakes.

   Sidekick.game(Sidekick.shell({ shell: 'kitchen', ... }))

   Every shell is its own file beside this one. The frame adds this file and only the shell a game names.
   This file holds what the shells share. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var S = root.Sidekick; if (!S) return;
  var INK = '#054a29', EDGE = '#c9a27c', LINE = '#7d5535', THEME = null;   // THEME is set by a sleek world (look.js)

  var fail = function (shell, text) { throw new Error('shell ' + shell + ': ' + text); };
  var str = function (v) { return String(v == null ? '' : v); };
  var isNum = function (v) { return typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(str(v).trim()); };
  var nice = function (x) { return Number(Number(x).toFixed(6)); };
  // "1 rows" becomes "1 row", "1 more boxes" "1 more box" and "1 plates are full" "1 plate is full". A world writes a number and then the thing it counts, and the number can be 1.
  // Only things that can be counted are on the list, so "1 lands on 8" and "The 1 means tens" stay as they are
  var COUNTED = new RegExp('\\b1( more | whole | full | equal | empty | |\\u00a0)(acorns|ants|apples|babies|bags|balloons|balls|bands|barrels|bars|bats|beads|beams|beans|bears|beavers|bees|beetles|bells|berries|bikes|bins|birds|bits|blocks|boats|bobas|bolts|books|bottles|bowls|bows|boxes|branches|bricks|brooms|buckets|bugs|bulbs|bunnies|burgers|burritos|buses|cabs|cakes|candies|canisters|cans|capsules|cards|carrots|cars|carts|cases|cats|cells|centimeters|cents|chairs|chests|chicks|chutes|circles|clams|clips|clubs|coins|columns|cookies|copies|corners|cows|crabs|crates|crayons|crumbs|cubes|cups|days|degrees|dewdrops|digits|dimes|dogs|dollars|dominoes|doors|dots|drinks|drones|drummers|ducks|dumplings|edges|eggs|eighths|engines|eyes|faces|fans|feet|fifths|figs|fireflies|flags|flowers|folds|fourths|frames|friends|frogs|gallons|games|gems|glasses|goals|goats|grams|groups|gumballs|halves|hamsters|hats|hearts|hedgehogs|horses|hours|hundreds|hundredths|inches|jars|jobs|jugs|keys|kids|kilograms|kilometers|kites|kits|knots|lamps|laps|layers|lefties|lemons|lengths|letters|liters|lobsters|logs|mammoths|maps|marbles|meters|mice|miles|milliliters|millimeters|minutes|monkeys|nests|noodles|notches|notes|numbers|nuts|ones|ounces|packs|pads|pages|pairs|pancakes|panels|panes|parcels|parrots|parts|patches|peanuts|pearls|pebbles|pegs|pencils|penguins|pennies|people|pets|photos|pictures|pieces|pigs|pillows|pins|pipes|pirates|pixels|pizzas|planks|plants|plates|players|points|pots|pounds|puppets|pups|quarters|quarts|rabbits|rails|riders|righties|rings|robots|rockets|rods|rooms|ropes|rows|rungs|runners|sacks|samples|sandbags|scoops|scooters|seats|seconds|seeds|shapes|shards|sheets|shells|ships|shirts|shoes|shots|sides|singers|sixes|sixths|slabs|slices|slots|snails|snakes|socks|songs|spaces|spoons|spots|squares|stairs|stamps|stars|steps|stickers|sticks|stones|straws|strips|students|tacos|tanks|taps|tens|tenths|thirds|thousands|thousandths|tickets|tiles|tires|toads|tons|towers|toys|tracks|trains|trays|treats|triangles|trucks|trumpets|tubs|turtles|twirls|units|weeks|whales|wheels|wholes|windows|words|worms|yards|years|zeros)(?![\\w’-])(?: (are|were|have|fill|need|make|fit|hide|stay)\\b)?', 'g');
  var ODD = { feet: 'foot', mice: 'mouse', people: 'person', halves: 'half', cookies: 'cookie', lefties: 'lefty', dominoes: 'domino' }, ONE_DOES = { are: 'is', were: 'was', have: 'has' };
  var one1 = function (t) {
    if (typeof t !== 'string') return t;
    if (/\b[Aa] (?:8|1[18]\b)/.test(t)) t = t.replace(/(^|[^\w×÷+−=·\/] ?|[a-z] )([Aa]) (8\d{0,2}|1[18])(?=[ .,!?-])(?! ?[,.]\d)/g, '$1$2n $3');   // an 8, an 11, an 18, an 80
    return t.indexOf('1') < 0 ? t : t.replace(COUNTED, function (all, gap, w, v, at) {
      var before = t.slice(Math.max(0, at - 6), at); if (/[\d.,\/−-]$|\d,? $|\d (?:and|or|\+) $/.test(before)) return all;   // 0.1 tenths, 2/1 cups, 10, 5, 1 cents, 4 and 1 balls
      return '1' + gap + (ODD[w] || (/ies$/.test(w) ? w.slice(0, -3) + 'y' : /(?:x|ch|sh|ss)es$/.test(w) || w === 'buses' ? w.slice(0, -2) : w.slice(0, -1))) + (v ? ' ' + (ONE_DOES[v] || v + 's') : '');
    });
  };
  var tidy = function (l) { return typeof l === 'string' ? one1(l) : Array.isArray(l) ? l.map(tidy) : l && typeof l.say === 'string' ? Object.assign({}, l, { say: one1(l.say) }) : l; };
  // a stable shuffle for guided rounds, so a round looks the same every time it is played
  function mix(list, key) {
    var a = 2166136261, i, out = list.slice();
    for (i = 0; i < key.length; i++) { a ^= key.charCodeAt(i); a = Math.imul(a, 16777619); }
    a >>>= 0;
    var r = function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (i = out.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }
  // a pill or round button face: yellow when it is the one picked
  var chip = function (on, round) {
    return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:' + (round ? '50%' : '3cqw') + ';background:' + (on ? '#ffd45c' : '#ffffff') + ';border:.6cqw solid ' + (on ? INK : '#d9d2bd') + ';box-shadow:0 .8cqw 0 ' + (on ? INK : '#d9d2bd') + '"></div>';
  };
  // a tile with words or a number on it: a soft raised key. The look (look.js) styles .lk-key
  var tile = function (text, on, size) { return '<div class="lk-key' + (on ? ' on' : '') + '" style="font-size:' + size + 'cqw"><span>' + text + '</span></div>'; };
  // which of the numbers in `list` add up to `sum`, as their positions, or null
  function subset(list, sum) {
    for (var mask = 1; mask < (1 << list.length); mask++) { var t = 0, pick = [], i; for (i = 0; i < list.length; i++) if (mask & (1 << i)) { t += list[i]; pick.push(i); } if (Math.abs(t - sum) < 1e-9) return pick; }
    return null;
  }

  // clock time is kept as minutes after 12:00, from 0 to 719
  var toMin = function (text) { var m = /^(\d{1,2}):(\d{2})$/.exec(str(text).trim()); if (!m || +m[1] < 1 || +m[1] > 12 || +m[2] > 59) return null; return (+m[1] % 12) * 60 + (+m[2]); };
  var hm = function (mins) { mins = ((Math.round(mins) % 720) + 720) % 720; var h = Math.floor(mins / 60) || 12, m = mins % 60; return h + ':' + (m < 10 ? '0' : '') + m; };
  // a clock face showing `mins`. The short hand creeps between the numbers as the long hand goes round, like a real one.
  function clock(mins, r, rim) {
    var out = '<circle r="' + r + '" fill="' + (rim || INK) + '"/><circle r="' + (r * 0.88).toFixed(2) + '" fill="#fffdf7"/>', i, a, x, y;
    for (i = 0; i < 60; i++) { a = i * 6 * Math.PI / 180; out += '<line x1="' + (Math.sin(a) * r * (i % 5 ? 0.82 : 0.77)).toFixed(2) + '" y1="' + (-Math.cos(a) * r * (i % 5 ? 0.82 : 0.77)).toFixed(2) + '" x2="' + (Math.sin(a) * r * 0.86).toFixed(2) + '" y2="' + (-Math.cos(a) * r * 0.86).toFixed(2) + '" stroke="' + LINE + '" stroke-width="' + (i % 5 ? r * 0.012 : r * 0.03).toFixed(2) + '"/>'; }
    for (i = 1; i <= 12; i++) { a = i * 30 * Math.PI / 180; x = Math.sin(a) * r * 0.64; y = -Math.cos(a) * r * 0.64; out += '<text x="' + x.toFixed(2) + '" y="' + (y + r * 0.075).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="' + (r * 0.2).toFixed(2) + '" fill="' + INK + '">' + i + '</text>'; }
    var ha = (mins / 720) * 2 * Math.PI, ma = ((mins % 60) / 60) * 2 * Math.PI;
    out += '<line x1="0" y1="0" x2="' + (Math.sin(ha) * r * 0.42).toFixed(2) + '" y2="' + (-Math.cos(ha) * r * 0.42).toFixed(2) + '" stroke="#d6453c" stroke-width="' + (r * 0.075).toFixed(2) + '" stroke-linecap="round"/>'
      + '<line x1="0" y1="0" x2="' + (Math.sin(ma) * r * 0.72).toFixed(2) + '" y2="' + (-Math.cos(ma) * r * 0.72).toFixed(2) + '" stroke="#3f93d2" stroke-width="' + (r * 0.05).toFixed(2) + '" stroke-linecap="round"/><circle r="' + (r * 0.06).toFixed(2) + '" fill="' + INK + '"/>';
    return '<svg viewBox="' + [-r - 1, -r - 1, 2 * r + 2, 2 * r + 2].join(' ') + '">' + out + '</svg>';
  }

  // tiny built-in sounds, made in the browser (no files, no network). Silent if the device will not play them.
  var actx = null, TUNES = { tick: [[700, 0.04]], pop: [[540, 0.07]], no: [[233, 0.14], [196, 0.2]], yes: [[523, 0.09], [659, 0.09], [784, 0.2]], ding: [[1319, 0.45]], toot: [[784, 0.14], [1047, 0.3]], chop: [[180, 0.06]] };
  function sound(kind) {
    if (S.shell.look) { S.shell.look.sound(kind); return; }
    try {
      var A = window.AudioContext || window.webkitAudioContext, tune = TUNES[kind], touched = navigator.userActivation; if (!A || !tune || (touched && !touched.hasBeenActive)) return;
      actx = actx || new A(); if (actx.state === 'suspended' && actx.resume) actx.resume();
      var t = actx.currentTime;
      tune.forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'chop' || kind === 'no' ? 'triangle' : 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1] * 0.85;
      });
    } catch (e) { /* no sound on this device */ }
  }

  // how many rounds in a row, ending with this one, were right on the first try
  var streak = function (tally, index) { var n = 0, i; for (i = index; i >= 0 && tally[i] === true; i--) n += 1; return n; };
  // a badge that pops up for a run of first-try wins
  var cheer = function (stage, sk, n, x, y) {
    if (n < 2) return;
    var sp = stage.sprite({ html: '<div class="lk-cheer" style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#ff8a5c;border:.4cqw solid ' + EDGE + ';border-radius:99px;box-shadow:0 .8cqw 0 ' + EDGE + ';transform:rotate(-4deg);font:700 3.8cqw/1 Fredoka,sans-serif;color:#fff;white-space:nowrap">' + n + ' in a row!</div>', w: 34, h: 9, x: x, y: y, z: 45 });
    sp.el.style.pointerEvents = 'none'; sp.pop(); sound('ding'); sk.after(2400, function () { sp.remove(); });
  };
  // a game may bring its own list for a theme (flavors, toys, crew...). A list that is not usable falls back to the shell's own.
  var themed = function (list, fallback, ok) { return Array.isArray(list) && list.length && list.every(ok || function (v) { return typeof v === 'string' && v; }) ? list.slice() : fallback; };

  var SHELLS = {};
  S.shell = function (spec) {
    spec = spec || {};
    var make = SHELLS[spec.shell];
    if (!make) fail(str(spec.shell || '?'), 'unknown shell. Shells here: ' + (Object.keys(SHELLS).join(', ') || 'none'));
    return make(spec);
  };
  S.shell.add = function (name, make) { SHELLS[name] = make; };
  // The device's robot voice is OFF (Deesha: "the robot voice sucks"). Games talk with words, pictures and music. `Sidekick.shell.voice = true`
  // turns it back on; a real recorded voice could take this place one day. While it is off the speaker buttons are not shown.
  function speak(text) {
    if (!S.shell.voice) return false;
    try {
      var w = window, u; if (!w.speechSynthesis || !w.SpeechSynthesisUtterance) return false;
      w.speechSynthesis.cancel(); u = new w.SpeechSynthesisUtterance(String(text).replace(/\{(\d+)\/(\d+)\}/g, '$1 over $2').replace(/[^\x20-\x7E]/g, ' ')); u.rate = 0.9; w.speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  }
  // a speaker button for the ask card: tap it to hear the line again. `say` returns the line to read.
  function ear(stage, say, hidden) { return mutes(stage.sprite({ id: 'ear', emoji: '🔊', size: 8.8, x: 90, y: 15.5, z: 8, hidden: !!hidden, label: 'Hear it read aloud', tap: function (sp) { sp.pop(); speak(say()); } })); }
  function mutes(sp) { if (!S.shell.voice) sp.el.style.display = 'none'; return sp; }

  // ------------------------------------------------------------------ the common frame of the newer shells
  // A shell written with `build` supplies only what is its own: how to read a round, the picture, what a miss and a
  // win look like, the worked steps and the checks. The frame carries the rest: the pick step and the play step that
  // open round 1, the ask card with its host, the pointing hand, the sticker row, teaching that fades (teach 2, 1, 0),
  // the solo last round with { alt: [...] }, first-try streaks, and the finale.
  //   cfg: picks, pickKey, pickLabel, lines [pick line, play line], intro, playTaps, ear, host, hostLabel, bg, done,
  //        read(o, name, spec) -> r,  data(G) -> start state,  scene(X) -> { draw, point, miss, win, begin, picked },
  //        say(G), ask(G), win(G), action(G), height(G), why(G), steps(G, slip), check(r, d), trap(r, d), ready(r, d), star(G, k), tell(G, d)
  //   `why` is said whenever `trap` is true, so it must fit every stage that `trap` lets through. When it cannot, `tell` makes the line from what the child built.
  //   The state lives in X.d, a plain object kept on a hidden sprite, so check and trap read exactly what the scene wrote.
  var txt = function (x, y, s, size, fill, anchor, extra) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="' + (anchor || 'middle') + '" fill="' + (fill || (THEME ? THEME.ink : INK)) + '" font-family="' + (THEME ? 'Lexend,' : '') + 'Fredoka,sans-serif"' + (extra || '') + '>' + one1(s) + '</text>'; };
  // lay word chips out in rows: returns [{x, y, w}] for each word, centered rows between x0 and x1
  function flow(words, o) {
    var x0 = o.x0 == null ? 6 : o.x0, x1 = o.x1 == null ? 94 : o.x1, k = o.k || 2.3, pad = o.pad == null ? 3.4 : o.pad, minW = o.minW || 10, gap = o.gap == null ? 1.6 : o.gap, rowH = o.rowH || 12.5, rows = [[]], wsum = 0, out = [], i, w;
    for (i = 0; i < words.length; i++) { w = o.widths ? o.widths[i] : Math.max(minW, String(words[i]).length * k + pad); if (rows[rows.length - 1].length && wsum + w > x1 - x0) { rows.push([]); wsum = 0; } rows[rows.length - 1].push({ i: i, w: w }); wsum += w + gap; }
    rows.forEach(function (row, ri) { var tot = row.reduce(function (a, b) { return a + b.w + gap; }, -gap), x = (x0 + x1) / 2 - tot / 2; row.forEach(function (c) { out[c.i] = { x: x + c.w / 2, y: o.y + ri * rowH, w: c.w, row: ri }; x += c.w + gap; }); });
    out.rows = rows.length; return out;
  }

  // ------------------------------------------------------------------ drawing helpers for the newer worlds
  // view(X, x, y, w, h, z): one picture on the stage, drawn in STAGE UNITS (the same x and y as everything else).
  //   var V = K.view(X, 0, 26, 100, 68); V.set(svgString) in draw(). It never takes a tap. It is hidden until the play step is done, unless `always`.
  function view(X, x, y, w, h, z, always) {
    var sp = X.stage.sprite({ html: '', w: w, h: h, x: x + w / 2, y: y + h / 2, z: z || 3, label: 'The picture' }), was = null; sp.el.style.pointerEvents = 'none'; if (!always) X.g(sp);
    return { sprite: sp, set: function (svg) { if (svg === was) return; was = svg; sp.set({ html: '<svg viewBox="' + [x, y, w, h].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + svg + '</svg>', w: w, h: h }); } };
  }
  // hot(X, id, x, y, w, h, label, fn): a see-through button over a part of the picture. fn runs with the usual guards, then the scene is drawn again.
  function hot(X, id, x, y, w, h, label, fn, z) { return X.g(X.stage.sprite({ id: id, html: '<div class="lk-hot"></div>', w: Math.max(9.6, w), h: Math.max(9.6, h), x: x, y: y, z: z || 10, label: one1(label), tap: X.act(fn) })); }
  // sign(text, sub, size): the face of the number sign, for a sprite's html
  function sign(text, sub, size) { return '<div class="lk-num" style="font-size:' + (size || 5) + 'cqw"><span>' + one1(text) + '</span>' + (sub ? '<small>' + (String(text) === '1' ? one1('1 ' + sub).slice(2) : one1(sub)) + '</small>' : '') + '</div>'; }
  // readout(X, x, y, w, h): a number sign on the stage; .set(text, sub, size)
  function readout(X, x, y, w, h, z) { var sp = X.g(X.stage.sprite({ html: '', w: w, h: h, x: x, y: y, z: z || 6, label: 'What you made' })); sp.el.style.pointerEvents = 'none'; return { sprite: sp, set: function (t, sub, size) { sp.set({ html: sign(t, sub, size), w: w, h: h }); } }; }
  var fx2 = function (v) { return Math.round(v * 100) / 100; };
  // small svg makers. Every one returns a string. `more` is extra attributes, such as 'class="k-pop"' or 'opacity=".5"'.
  var D = {
    line: function (x1, y1, x2, y2, c, w, more) { return '<line x1="' + fx2(x1) + '" y1="' + fx2(y1) + '" x2="' + fx2(x2) + '" y2="' + fx2(y2) + '" stroke="' + c + '" stroke-width="' + (w || 0.6) + '" stroke-linecap="round" ' + (more || '') + '/>'; },
    rect: function (x, y, w, h, c, r, more) { return '<rect x="' + fx2(x) + '" y="' + fx2(y) + '" width="' + fx2(Math.max(0, w)) + '" height="' + fx2(Math.max(0, h)) + '" rx="' + (r || 0) + '" fill="' + c + '" ' + (more || '') + '/>'; },
    circ: function (x, y, r, c, more) { return '<circle cx="' + fx2(x) + '" cy="' + fx2(y) + '" r="' + fx2(Math.max(0, r)) + '" fill="' + c + '" ' + (more || '') + '/>'; },
    oval: function (x, y, rx, ry, c, more) { return '<ellipse cx="' + fx2(x) + '" cy="' + fx2(y) + '" rx="' + fx2(rx) + '" ry="' + fx2(ry) + '" fill="' + c + '" ' + (more || '') + '/>'; },
    poly: function (pts, c, more) { return '<polygon points="' + pts.map(function (p) { return fx2(p[0]) + ',' + fx2(p[1]); }).join(' ') + '" fill="' + c + '" stroke-linejoin="round" ' + (more || '') + '/>'; },
    path: function (d, c, more) { return '<path d="' + d + '" fill="' + (c || 'none') + '" stroke-linecap="round" stroke-linejoin="round" ' + (more || '') + '/>'; },
    // words on a picture, with a soft halo so they can be read on anything
    text: function (x, y, t, size, c, anchor, halo) { return '<g style="paint-order:stroke" stroke="' + (halo || (THEME ? THEME.bg1 : '#fffaf0')) + '" stroke-width="' + fx2((size || 5) * 0.2) + '" stroke-linejoin="round">' + txt(x, y, t, size || 5, c, anchor) + '</g>'; },
    // a drawn picture (an emoji) inside the picture, centered at x, y
    pic: function (e, x, y, s, more) { return '<g ' + (more || '') + '><text x="' + fx2(x) + '" y="' + fx2(y + s * 0.42) + '" font-size="' + fx2(s * 0.862) + '" text-anchor="middle">' + e + '</text></g>'; },
    grad: function (id, stops, flat) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (flat ? 1 : 0) + '" y2="' + (flat ? 0 : 1) + '">' + stops.map(function (c, i) { return '<stop offset="' + fx2(i / (stops.length - 1)) + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient>'; },
    ball: function (id, c1, c2) { return '<radialGradient id="' + id + '" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>'; },
    arrow: function (x1, y1, x2, y2, c, w, more) { var a = Math.atan2(y2 - y1, x2 - x1), k = (w || 0.8) * 3.2; return D.line(x1, y1, x2 - Math.cos(a) * k * 0.6, y2 - Math.sin(a) * k * 0.6, c, w || 0.8, more) + D.poly([[x2, y2], [x2 - k * Math.cos(a - 0.5), y2 - k * Math.sin(a - 0.5)], [x2 - k * Math.cos(a + 0.5), y2 - k * Math.sin(a + 0.5)]], c, more); },
    // a stacked fraction centered at x, y
    frac: function (x, y, a, b, size, c) { size = size || 5; var w = Math.max(String(a).length, String(b).length) * size * 0.62 + 0.8, col = c || (THEME ? THEME.ink : INK); return txt(x, y - size * 0.22, a, size, col) + D.line(x - w / 2, y + size * 0.1, x + w / 2, y + size * 0.1, col, size * 0.12) + txt(x, y + size * 1.02, b, size, col); },
    // a number line from a to b; o: step (ticks), every (which ticks get a number), fmt(v), color, size, tick
    numline: function (x, y, w, a, b, o) { o = o || {}; var st = o.step || 1, n = Math.round((b - a) / st), c = o.color || (THEME ? THEME.ink : INK), s = D.line(x, y, x + w, y, c, 0.7), i, v, px; for (i = 0; i <= n; i++) { v = nice(a + i * st); px = x + w * i / n; var big = i % (o.every || 1) === 0; s += D.line(px, y - (big ? 1.8 : 1.1), px, y + (big ? 1.8 : 1.1), c, 0.5); if (big) s += txt(px, y + 3 + (o.size || 4), o.fmt ? o.fmt(v) : v, o.size || 4, c); } return s; }
  };
  // ---- which puzzles one play is made of. See KIT.md, "Fresh puzzles".
  // A game file has its guided rounds and a few puzzles for the last round (`alt`). A game whose `alt` has none like round 1 also has a spare puzzle
  // in spares.json (frame.py sends it as __SK_SPARES), or brings its own as `spares`. deal() says which puzzles are played this time:
  //   the first play     the rounds as written and one of `alt` at the end
  //   a play after that  the next one of `alt` at the end, and the ones left over in the earlier rounds of the same kind
  // What is left over is `spare`: the examples are taken from there, so an example never solves a puzzle the child is about to get.
  //   kinds   functions that name the kind of a puzzle, the closest first. Two puzzles are alike when one of them gives both the same name.
  var ALONG = /^(why|win|say|hint|hints|tag|teach|teachMe|trap)$/, face = function (o) { return JSON.stringify(Object.keys(o).filter(function (k) { return !ALONG.test(k); }).sort().map(function (k) { return [k, o[k]]; })); };
  function alike(kinds, a, b) { for (var k = 0; k < kinds.length; k++) { var n = kinds[k](a); if (n != null && n === kinds[k](b)) return k; } return -1; }
  // the puzzles in `pool` that are like `me`, the closest first. `not`: puzzles that must not be shown
  function near(kinds, me, pool, not, job) { var no = (not || []).map(face), done = job ? (not || []).map(job) : [], out = kinds.map(function () { return []; }); pool.forEach(function (o) { var k = no.indexOf(face(o)) < 0 && (!job || done.indexOf(job(o)) < 0) ? alike(kinds, me, o) : -1; if (k >= 0) out[k].push(o); }); return [].concat.apply([], out); }
  function draw(seed) { var a = (seed >>> 0) + 0x6D2B79F5 >>> 0, t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }   // the kit's first pick for a seed
  // a puzzle written for the last round, told in the middle of a game: "Last ride! Which tower ..." is "Which tower ..." there. Null when it still speaks of the end
  function midway(o) {
    var out = Object.assign({}, o), late = false; ['ask', 'say', 'story', 'win'].forEach(function (k) {
      if (typeof o[k] !== 'string') return; var t = o[k].replace(/^(?:Last (?:one: |ride! )|Closing time\. |The big finale! )/, '').replace(/^Last ([a-z]+)(?: of the (?:day|night)| on the shelf)?/, 'Next $1').replace(/\b([Oo])ne last\b/g, '$1ne more')
        .replace(/\b([Tt])he (?:last|final) (one|two|three|song|dance|jump|track|star|train|scene|order|copy)\b/g, '$1he next $2'); if (t !== o[k]) out[k] = t.charAt(0).toUpperCase() + t.slice(1); if (/^(?:last|final)\b|\b(?:the|one) (?:last|final)\b|finale/i.test(t)) late = true; }); return late ? null : out;
  }
  // `job` names what a puzzle comes down to, so the last round is not one the child has just done, told in other words
  function deal(spec, kinds, job) {
    job = job || face;
    var all = spec.rounds, last = all.length - 1, end = all[last], alt = Array.isArray(end.alt) && end.alt.length ? end.alt : [end], mine = all.slice(0, last), init = root.__SK_INIT || {}, n = Math.max(0, Math.floor(+init.play) || 0), moved = [];
    var has = all.concat(alt).map(face), extra = (spec.spares || root.__SK_SPARES || []).filter(function (o) { return has.indexOf(face(o)) < 0; });
    var at = Math.floor((n && init.first != null ? draw(+init.first) : S.rand ? S.rand() : 0) * alt.length) % alt.length, order = alt.map(function (o, i) { return alt[(at + i) % alt.length]; }), done = mine.map(job), again = function (o) { return done.indexOf(job(o)) >= 0; };
    order = order.filter(function (o) { return !again(o); }).concat(order.filter(again));   // one the child has just done comes up last of all
    // the puzzle for the opening example is set aside first, so it is not the one at the end, and it comes up last of all in later plays
    var ex = extra.length ? null : near(kinds, all[0], order.slice(1), mine, job)[0] || (order.length > 1 && near(kinds, all[0], order.slice(0, 1), mine, job)[0]) || null;
    if (ex) order = order.filter(function (o) { return o !== ex; }).concat([ex]);
    order = order.filter(function (o, i) { return order.map(face).indexOf(face(o)) === i; });   // the same puzzle twice is one puzzle
    var solo = order[n % order.length], rest = order.slice(n % order.length + 1).concat(order.slice(0, n % order.length));
    if (n) {
      var free = mine.map(function (o, i) { return i; }), hinted = spec.hint || (spec.hints || []).length, put = function (o, i) { moved.push(mine[i]); mine[i] = midway(o); free.splice(free.indexOf(i), 1); rest = rest.filter(function (q) { return q !== o; }); };
      var fits = function (o) { return (hinted || o.hint || (o.hints || []).length) && !!midway(o); };   // a round in the middle needs a hint
      if (n % 2 && extra.length && fits(extra[0]) && alike(kinds, mine[0], extra[0]) === 0) put(extra.shift(), 0);
      rest.filter(fits).forEach(function (o) {
        var way = [0].concat(free.filter(function (i) { return i; }).reverse()).filter(function (i) { return free.indexOf(i) >= 0; }), i = way.filter(function (j) { return alike(kinds, mine[j], o) === 0; })[0];
        if (i == null) i = way.filter(function (j) { return j && alike(kinds, mine[j], o) > 0; })[0];
        if (i != null) put(o, i);
      });
      if (!moved.length && last > 1) { var any = rest.filter(fits)[0]; if (any) put(any, last - 1); }
    }
    return { rounds: mine.concat([solo]), extra: extra, spare: extra.concat(moved, rest), kinds: kinds, job: job };
  }
  // the round a lesson plays in round i: like the child's, and either done already or not in this play at all. A round that would end on the very
  // sentence of one still to come is passed over. `make(o, true)` builds one to be shown, `make(o)` a round for the child. `first`: the example that opens the game.
  // With nothing to show there is no example (null), because the answer to a later round is worse than none. After two misses it is the child's own round.
  function sister(T, i, first, make) {
    var now = T.rounds, pool = first ? T.spare : now.slice(0, i).reverse().concat(T.spare), ahead = null, D = null, from = null, second = null;
    var ahead0 = now.slice(i).map(T.job); (first ? T.extra : []).concat(near(T.kinds, now[i], pool, now.slice(i), T.job)).filter(function (o) { return ahead0.indexOf(T.job(o)) < 0; }).some(function (o) {   // `extra` was written to go before round 1
      var P = make(o, true); ahead = ahead || now.slice(i).map(function (q) { return make(q.hint || q.hints ? q : Object.assign({ hint: '?' }, q)).win; });
      if (ahead.indexOf(P.win) < 0) { D = P; from = o; return true; }
      if (!second && !/\d/.test(P.win || '')) second = [P, o];   // the same general words, and no number in them: only if there is nothing else
      return false;
    });
    if (!D && second) { D = second[0]; from = second[1]; } if (!D && first) return null; if (!D) D = make(now[i], true); D.same = !from; D.from = from || now[i]; return D;
  }
  function build(name, spec, cfg) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail(name, 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, last = total - 1, tally = [], memo0 = { kind: 0, wins: 0 }, end = rounds[last];
    if (Array.isArray(end.alt)) end.alt.forEach(function (x, j) { cfg.read(x, 'the last round, variant ' + (j + 1), spec); });
    var sig = function (o) { try { var r = cfg.read(o, 'a lesson', spec), k = cfg.like ? cfg.like(r, o) : r.kind || r.mode || r.type; return [typeof k === 'string' || typeof k === 'number' ? k + '|' : '', Object.keys(o).filter(function (q) { return !/^(why|win|say|hint|hints|ask|tag|teach|teachMe|trap)$/.test(q); }).sort().join()]; } catch (e) { return null; } };
    // what a puzzle comes down to, whatever its words and its trap are: "Cut me 5/4 of a meter" twice is one puzzle. A shell names it itself (`cfg.job`)
    // when two kinds of round end in the same move
    var job = function (o) { if (o == null) return null; try { var r = cfg.read(o, 'a lesson', spec); return cfg.job ? String(cfg.job(r, o)) : JSON.stringify(Object.keys(r).filter(function (k) { return k !== 'trap'; }).sort().map(function (k) { return [k, r[k]]; })); } catch (e) { return face(o); } };
    var kinds = [function (o) { var q = sig(o); return q && q.join(''); }, function (o) { var q = sig(o); return q && q[0] || null; }];   // the same kind with the same keys, then the same kind
    // `example`: a game (or a world) that brings its own puzzle for the lesson. Then the rounds are played as they are
    var T = spec.example ? { rounds: rounds.slice(0, last).concat([Array.isArray(end.alt) && end.alt.length ? end.alt[0] : end]), extra: [], spare: [spec.example], kinds: kinds, job: job } : deal(spec, kinds, job);
    if (!spec.example) { spec.rounds = T.rounds.slice(0, last).concat([end]); rounds = spec.rounds; }
    var PICKS = themed(spec[cfg.pickKey || 'picks'], cfg.picks), val = function (v, G) { return typeof v === 'function' ? v(G) : v; };
    // one round. `demo` is the same kind of round for "Let's do one together": full help, nothing it does is counted, and what the world keeps stays as it was
    var one = function (o0, index, demo) {
      var solo = !demo && index === last, nm = solo ? 'the last round' : 'round ' + (index + 1);
      var o = o0, r = cfg.read(o, nm, spec), again = false, memo = memo0; if (demo) { try { memo = JSON.parse(JSON.stringify(memo0)); } catch (e) { memo = Object.assign({}, memo0); } }
      var teach = demo ? 2 : solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate = !demo && index === 0 && !solo && spec.play !== false && cfg.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail(name, nm + ' is a guided round with no hint');
      var G = { r: r, o: o, spec: spec, demo: !!demo, index: index, total: total, solo: solo, teach: teach, gate: gate, memo: memo, PICKS: PICKS, tally: tally };
      var pre = function () { return gate && !again ? [{ tap: 'pick1' }, { tap: 'play', times: cfg.playTaps || 3 }] : []; };
      var askFor = function () { return one1(str(o.ask || val(cfg.ask, G))); }, task = one1(str(val(cfg.say, G))), hooks = {}, won = false, X = null, lines = cfg.lines || ['Pick one!', 'Tap 3 times!'];
      return {
        id: name + (index + 1), phase: solo ? 'solo' : 'guided', action: val(cfg.action, G) || 'Check', scene: 'paper', height: val(cfg.height, G) || 124,
        say: o.say || (solo ? (cfg.last || 'Last one. You can do it!') : gate ? cfg.intro + ' Then ' + task.charAt(0).toLowerCase() + task.slice(1) : task),
        hints: hints.slice(0, 3), win: solo ? '' : one1(str(o.win || val(cfg.win, G))),
        gated: gate, how: demo && cfg.how ? tidy([].concat(cfg.how(G))) : null,   // `how`: what to DO, for the example that opens the game (else the how-to line)
        lines: demo && cfg.lesson ? tidy(cfg.lesson(G)) : null,   // the lesson's own words, made from the numbers on the screen
        askNow: function () { return X ? X.askFor() : task; },
        comeBack: function () { again = true; this.back = true; },   // after a lesson: no opening step this time, and after a miss the help stays on
        setup: function (stage, sk) {
          var gate = G.gate && !again, step = gate ? 0 : 2, taps = 0, gated = [], k, d, playSp = null, playAt = null, pickY = cfg.pickY || 106; won = false;
          stage.block({ x: 0, y: 0, w: 100, h: 160, color: val(cfg.bg, G) || '#fffaf0', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: val(cfg.host, G) || '🤖', size: 9, x: 11, y: 15.5, z: 6, float: true, label: cfg.hostLabel || 'Your helper' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var line = function () { return step === 2 ? askFor() : lines[step]; };
          var ask = stage.label({ id: 'ask', text: line(), x: (cfg.ear && S.shell.voice) || cfg.playTaps ? 53 : 58, y: 15.5, w: (cfg.ear && S.shell.voice) || cfg.playTaps ? 62 : 72,   // room at the right for the speaker, or for a lesson shell's replay key
            size: cfg.askSize || 4.4, z: 5 });
          if (cfg.ear) ear(stage, line);
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: {} }); state.el.style.pointerEvents = 'none'; d = state.data;
          var init = cfg.data ? cfg.data(G) : {}; Object.keys(init).forEach(function (key) { d[key] = init[key]; }); d.started = step === 2; d.moved = false;
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var starOf = function (j) { return cfg.star ? cfg.star(G, j) : PICKS[memo.kind]; };
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : starOf(k), size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Round ' + (k + 1) });
          X = { stage: stage, sk: sk, G: G, r: r, d: d, teach: teach, solo: solo, gate: gate, index: index, total: total, memo: memo, PICKS: PICKS, wave: 0, busy: false, help: again && !!(sk && sk.round && sk.round.attempts), demo: !!demo,   // help after a real try, not after the example that opens the game: some worlds write the answer out then
           
            started: function () { return step === 2; }, step: function () { return step; }, won: function () { return won; }, pick: function () { return PICKS[memo.kind]; },
            ask: ask, say: function (t) { ask.set(one1(t)); }, askFor: askFor, feel: feel, host: host, hand: hand,
            // a sprite that only shows once the play step is done
            g: function (sp) { gated.push(sp); if (step < 2) sp.hide(); return sp; },
            // a tap handler with the usual guards: nothing before the round starts or after a win; the ask line goes back to the question
            act: function (fn) { return function (sp) { if (won || step < 2 || X.busy) return; X.wave += 1; ask.set(askFor()); fn(sp); X.draw(); }; },
            key: function (id, text, x, w, hot, label, fn, size, y, h) { var sp = stage.sprite({ id: id, html: tile(text, hot, size || 4.6), w: w, h: h || 12, x: x, y: y || 106, z: 9, label: one1(label), tap: X.act(fn) }); return X.g(sp); },
            // the main button in the picture instead of under it, where the finger already is: go([x, y, w, h], 'All aboard!'), or go(null)
            go: function (at, text) { stage.main(at, text); },
            // the thing tapped in the play step of round 1. keep: true leaves it on the stage afterwards
            play: function (opts) {
              // the warm-up toy is big, and the dots under it say how many taps are left
              var need = cfg.playTaps || 3, big = opts.keep || opts.html ? 1 : 1.75, pips = gate && !opts.html && !opts.keep ? stage.sprite({ html: '', w: 40, h: 5, x: opts.x, y: opts.y + (opts.size || 14) * big / 2 + 6, z: 8, hidden: true }) : null;
              var pip = function () { if (!pips) return; var s = '', i; for (i = 0; i < need; i++) s += '<i style="width:3cqw;height:3cqw;border-radius:50%;background:' + (i < taps ? '#ff9e5e' : 'rgba(255,255,255,.75)') + ';box-shadow:0 0 0 .45cqw rgba(84,40,10,.28)"></i>'; pips.set({ html: '<div style="width:100%;height:100%;display:flex;gap:2.4cqw;align-items:center;justify-content:center">' + s + '</div>', w: 40, h: 5 }); if (step === 1) pips.show(); else pips.hide(); }; X.pip = pip;
              if (opts.size) opts.size *= big;
              playAt = opts.hand || [opts.x + 4, opts.y + 8 * Math.min(big, 1.4)];
              playSp = stage.sprite({ id: 'play', emoji: opts.emoji, html: opts.html, size: opts.size, w: opts.w, h: opts.h, x: opts.x, y: opts.y, z: opts.z || 9, hidden: gate ? step !== 1 : !opts.keep, label: opts.label || 'Tap me', tap: function (sp) {
                if (step !== 1) { if (opts.after && !won) opts.after(sp); return; }
                taps += 1; sp.pop(); sound('pop'); if (opts.onTap) opts.onTap(taps, sp); pip();
                if (taps >= (cfg.playTaps || 3)) { step = 2; sound('ding'); feel('😍'); if (!opts.keep) sp.hide(); pip(); gated.forEach(function (q) { q.show(); }); ask.set(askFor()); if (cfg.ear) speak(askFor()); if (hooks.begin) hooks.begin(); if (made[index].started) made[index].started(); }
                X.draw();
              } });
              return playSp;
            },
            later: function (ms, fn) { var mine = X.wave; sk.after(ms, function () { if (mine !== X.wave || won) return; fn(); X.draw(); }); },
            draw: function () {}
          };
          var dots = [];
          if (gate) PICKS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div class="lk-pick" style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + EDGE + ';box-shadow:0 .8cqw 0 ' + EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: pickY, z: 12, label: cfg.pickLabel || 'Pick this one', tap: function () {
              if (step !== 0) return; memo.kind = i; step = 1; dots.forEach(function (q) { q.hide(); }); if (playSp) { playSp.show(); playSp.pop(); if (X.pip) X.pip(); } sound('ding'); ask.set(lines[1]); if (hooks.picked) hooks.picked(); X.draw();
            } }));
          });
          hooks = cfg.scene(X) || {};
          if (gate && !playSp) fail(name, 'the scene made no play step');
          X.draw = function () {
            if (hooks.draw) hooks.draw(); d.started = step === 2;
            var at = null;
            if (!solo && !won && !X.busy) { if (step === 0) at = [15, pickY + 7]; else if (step === 1) at = playAt; else if (hooks.point) at = hooks.point(); }
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          X.draw(); if (step === 2 && cfg.ear) speak(askFor());
          X.mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
        },
        check: function (stage) { var s = stage.get('state'); return !!(s && s.data.started && cfg.check(r, s.data)); },
        solution: function () { return pre().concat(cfg.steps(G, false)); },
        mistakes: [{ tag: str(o.tag || spec.tag || 'known_slip'), when: function (stage) { var s = stage.get('state'); return !!(s && s.data.started && cfg.trap(r, s.data)); }, say: one1(str(o.why || val(cfg.why, G))), steps: function () { return pre().concat(cfg.steps(G, true)); } }],
        onWin: function () {
          if (!X) return; won = true; X.wave += 1; X.help = true; var firstTry = X.sk.round.attempts <= 1; X.mark(firstTry); if (firstTry) memo.wins += 1;
          X.feel('🎉'); sound('yes'); X.hand.hide(); if (demo) { if (hooks.win) hooks.win(); if (hooks.draw) hooks.draw(); X.hand.hide(); return; }
          var st = X.stage.get('star' + index); if (st) st.set({ emoji: cfg.star ? cfg.star(G, index) : PICKS[memo.kind] }).pop();
          if (hooks.win) hooks.win(); if (hooks.draw) hooks.draw(); X.hand.hide();
          var at = cfg.cheerAt || [50, 30]; cheer(X.stage, X.sk, streak(tally, index), at[0], at[1]);
          if (index === total - 1) X.sk.after(cfg.finale || 2200, function () { var n1 = tally.filter(function (v) { return v === true; }).length; X.say((cfg.done || 'All done!') + ' ' + n1 + ' of ' + total + ' first try.'); X.stage.burst(72, 6, ['🎉', '⭐', '✨']); X.sk.confetti(); });
        },
        onMiss: function () { if (!X || won) return; X.wave += 1; X.help = true; X.mark(false); sound('no'); X.feel('🤔'); X.host.shake(); if (hooks.miss) hooks.miss(); X.draw(); },
        tell: function (stage) { var s = stage.get('state'); return cfg.tell && s ? one1(cfg.tell(G, s.data)) : null; },   // a line about what the child really built. It comes before `why`
        ready: function (stage) { var s = stage.get('state'); return !!(s && s.data.started && (cfg.ready ? cfg.ready(r, s.data) : s.data.moved)); }
      };
    };
    var made = T.rounds.map(function (o, i) { return one(o, i); });
    // a sister problem for a lesson in round i. easy: the example that opens the game
    var demo = function (i, easy) {
      var make = function (o, show) { return one(show ? Object.assign({}, o, { teach: 2 }) : o, Math.min(i, last - 1), !!show); }, D0;
      if (spec.example) { D0 = make(spec.example, true); D0.same = false; D0.from = spec.example; } else D0 = sister(T, i, easy, make);
      if (D0) D0.lines = D0.from.teachMe || D0.lines || spec.teachMe || null; return D0;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || cfg.emoji || '🎮', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || cfg.emoji || '🎉', rounds: made, used: T.rounds, job: job };
  }
  // ---- lesson helpers, for shells that teach an idea before the game
  // watch(X, caps): the play step of round 1 becomes a short picture lesson. There is one caption per picture; a fixed
  // "Next" button steps through them and its last tap starts the round. Set `playTaps` to caps.length. The scene draws
  // picture number W.at() while W.on() is true, and calls W.show() at the end of every draw.
  function watch(X, caps, y) {
    var n = 0, cap = X.stage.sprite({ html: '', w: 94, h: 14, x: 50, y: y || 93, z: 12, label: 'What the picture shows' }); cap.el.style.pointerEvents = 'none';
    var face = function (last) { return tile(last ? 'Got it! ▶' : 'Next ▶', true, 5); };
    X.play({ html: face(caps.length === 1), w: 46, h: 12, x: 50, y: 109, label: 'Next picture', hand: [58, 116], onTap: function (k, sp) { n = k; sp.set({ html: face(k >= caps.length - 1), w: 46, h: 12 }); } });
    // from round 2 on a small key shows the lesson again, one picture a tap, and then goes back to the round
    var again = 0, live = function () { return X.gate && X.step() === 1; };
    if (X.teach < 2 && !X.gate) X.g(X.stage.sprite({ id: 'again', emoji: '🎬', size: 8.8, x: 90, y: 15.5, z: 8, label: 'See the trick again, one picture a tap', tap: X.act(function (sp) { again = again >= caps.length ? 0 : again + 1; sound('tick'); sp.pop(); }) }));
    return { at: function () { return again ? again - 1 : Math.min(n, caps.length - 1); }, on: function () { return live() || again > 0; },
      show: function () { var k = again ? again - 1 : Math.min(n, caps.length - 1); cap.set({ html: live() || again ? '<div class="lk-cap" style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:0 2cqw;background:#fffdf2;border:.4cqw solid ' + EDGE + ';border-radius:2.6cqw;font:600 ' + (again ? 3.9 : 4.3) + 'cqw/1.15 Fredoka,sans-serif;color:' + INK + '"><span><b style="color:#e8590c">' + (k + 1) + ' of ' + caps.length + '. </b>' + caps[k] + (again ? ' <b style="color:#868e96">(🎬 ' + (again >= caps.length ? 'done' : 'next') + ')</b>' : '') + '</span></div>' : '', w: 94, h: 14 }); } };
  }
  // dial(X, opts): the usual three keys that build a number in X.d.n: undo, + big, + small. opts: big (10), small (1), cap (99), y (108), after (fn)
  // touch(stage, o): hands on the picture. A drag, a swipe or a tap on a part of the stage presses the shell's own keys, so
  // the guards, the sounds and the checks stay the shell's. Coordinates are stage units.
  //   o.x, y, w, h   the area      o.on()   whether it is live now
  //   drag:  o.value() the number now, o.want(px, py) the number under the finger, o.inc / o.dec key ids (or o.set(v)),
  //          o.at() -> [x, y] where the white grip sits (null hides it), o.dir 'h', 'v' or 'turn'
  //   swipe: o.left, o.right, o.up, o.down key ids        tap: o.tap key id, or o.tap(px, py) -> key id
  // A layer that listens only while the round is live. It looks right after every tap and 25 times a second, so a quick child's first tap is never lost.
  function wake(st, look) { var soon = function () { setTimeout(look, 0); }; st.addEventListener('click', soon); st.addEventListener('pointerup', soon, true); look(); soon(); return setInterval(look, 40); }
  function touch(stage, o) {
    var doc = document, el = doc.createElement('div'), st = stage.el, grip = null, down = null; if (!st || !st.appendChild) return null;
    el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:calc(' + o.x + '*1cqw);top:calc(' + o.y + '*1cqw);width:calc(' + o.w + '*1cqw);height:calc(' + o.h + '*1cqw);z-index:' + (o.z || 8); st.appendChild(el);
    var press = function (id) { var sp = stage.sprites[id]; if (!sp || sp.el.classList.contains('sk-hidden')) return false; sp.el.click(); return true; };
    var live = function () { return !stage.locked && (!o.on || o.on()); }, at = function (e) { var b = st.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; };
    if (o.at) { grip = doc.createElement('div'); grip.className = 'lk-grip'; grip.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#8c4f9d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + (o.dir === 'v' ? '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>' : o.dir === 'turn' ? '<path d="M5 14a7 7 0 1 0 3-7M8 3v4h4"/>' : '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>') + '</svg>'; st.appendChild(grip); }
    var place = function () { if (!el.isConnected) { clearInterval(tick); return; } var on = live(); el.style.pointerEvents = on ? 'auto' : 'none'; if (grip) { var p = on ? o.at() : null; grip.style.display = p ? 'grid' : 'none'; if (p) { grip.style.left = 'calc(' + p[0] + '*1cqw)'; grip.style.top = 'calc(' + p[1] + '*1cqw)'; } } }, tick = 0; tick = wake(st, place);
    var follow = function (p) { var v = o.want(p[0], p[1]), n = 0, was; if (v == null || isNaN(v)) return; if (o.set) { if (v !== o.value()) { o.set(v); place(); } return; } while (o.value() !== v && n++ < 40) { was = o.value(); if (!press(was < v ? o.inc : o.dec) || o.value() === was) break; } place(); };
    el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } down = at(e); walked = [0, 0]; if (o.start) o.start(down); if (o.want && !o.relative) follow(down); });
    el.addEventListener('pointermove', function (e) { if (!down) return; if (o.want) follow(at(e)); else if (o.scrub) scrub(at(e)); });
    var walked = [0, 0], scrub = function (p) { ['x', 'y'].forEach(function (ax, i) { var ids = o.scrub[ax], per = o.per || 6, dv; if (!ids) return; dv = (i ? down[1] - p[1] : p[0] - down[0]); while (Math.abs(dv - walked[i]) >= per) { var fwd = dv > walked[i]; walked[i] += fwd ? per : -per; if (!press(ids[fwd ? 1 : 0])) break; } }); };
    var up = function (e) { if (!down) return; var a = down, b = at(e), dx = b[0] - a[0], dy = b[1] - a[1]; down = null; if (o.want) return; if (walked[0] || walked[1]) return; if (Math.max(Math.abs(dx), Math.abs(dy)) > 6 && (o.left || o.up)) { var id = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? o.right : o.left) : (dy > 0 ? o.down : o.up); if (id) press(id); } else if (o.tap) { var t = typeof o.tap === 'function' ? o.tap(b[0], b[1]) : o.tap; if (t) press(t); else if (t === null) nope(stage, b[0], b[1]); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', function () { down = null; });
    return el;
  }
  // tape(X, y, o): the sign that shows the child's number can be slid like a tape: right adds, left takes away. o: w, h, cap, set(v)
  function tape(X, y, o) {
    var from = 0, x0 = 0, cx = o.x || 50, w = o.w || 56, d = X.d, lim = o.cap || 99;
    ['◀', '▶'].forEach(function (c, i) { var sp = X.g(X.stage.sprite({ html: '<div class="lk-chev">' + c + '</div>', w: 5, h: 5, x: i ? cx + w / 2 - 3.4 : cx - w / 2 + 3.4, y: y, z: 7 })); sp.el.style.pointerEvents = 'none'; });
    return touch(X.stage, { x: cx - w / 2, y: y - (o.h || 11) / 2, w: w, h: o.h || 11, on: function () { return X.started() && !X.won(); }, relative: true, start: function (p) { from = d.n || 0; x0 = p[0]; }, value: function () { return d.n || 0; },
      want: function (px) { var k = (px - x0) / 2.6, v = from + Math.round(Math.abs(k) > 9 ? k * 1.6 : k); return Math.max(0, Math.min(lim, v)); },
      set: function (v) { o.set(v); d.n = v; d.moved = v > 0; sound('tick'); X.say(X.askFor()); X.draw(); X.stage.changed(); } });
  }
  // padNote(X, y, big, small): one quiet line under a number pad that says what its keys do
  function padNote(X, y, big, small) { if (X.teach >= 2) return null; var sp = X.g(X.stage.sprite({ html: '<div class="lk-note" style="width:100%;height:100%;display:grid;place-items:center;text-align:center;font:600 3.1cqw/1 Fredoka,sans-serif;color:#3f4c57">Slide the ' + (THEME ? '' : 'green ') + 'sign, or tap +' + big + ' and +' + small + '. ↩ goes back.</div>', w: 98, h: 4.6, x: 50, y: y + 9.6, z: 26, label: 'How the number keys work' })); sp.el.style.pointerEvents = 'none'; return sp; }
  function dial(X, opts) {
    opts = opts || {}; var hist = [], d = X.d, big = opts.big || 10, small = opts.small || 1, cap = opts.cap || 99, y = opts.y || 108, after = opts.after || function () {};
    var bump = function (dv) { return function () { if (d.n + dv > cap) { sound('no'); return; } hist.push(d.n); d.n += dv; d.moved = true; sound('pop'); after(); }; };
    X.key('undo', '↩', 12, 16, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } d.n = hist.pop(); d.moved = d.n > 0; sound('tick'); after(); }, 5, y);
    if (opts.tape !== false) tape(X, opts.tapeY || 94, { x: opts.tapeX, w: opts.tapeW || 56, h: 12, cap: cap, set: function () { hist.push(d.n); after(); } });
    X.key('ten', '+' + big, 44, 34, true, big + ' more', bump(big), 5, y); X.key('one', '+' + small, 81, 30, true, small + ' more', bump(small), 5, y); padNote(X, y, big, small);
    return { point: function (ans) { return d.n === ans ? null : d.n > ans ? [15, y + 7] : ans - d.n >= big ? [48, y + 7] : [85, y + 7]; } };
  }
  function dialSteps(v, big, small) { big = big || 10; small = small || 1; var out = []; if (v >= big) out.push({ tap: 'ten', times: Math.floor(v / big) }); if (v % big) out.push({ tap: 'one', times: Math.round((v % big) / small) }); return out; }
  // Deesha: "make it where they actually have to click on the correct object and not just anywhere on the screen". A tap beside the thing answers with a
  // little empty ring and a puff of air, and does nothing else. In touch(), `tap: function (x, y)` returns the key id when a real thing is there, or null.
  function nope(stage, x, y) { var e = document.createElement('i'); e.className = 'lk-nope'; e.style.left = 'calc(' + x + '*1cqw)'; e.style.top = 'calc(' + y + '*1cqw)'; stage.el.appendChild(e); sound('air'); setTimeout(function () { e.remove(); }, 480); }
  // loupe: a magnifying glass the child picks up and holds over things. What lies under it shows big, live, wherever it goes.
  //   var L = K.loupe(X, { x: 87, y: 50, r: 11, big: 16, zoom: 2.7, bg: '#fff3df', spots: function () { return [{ x, y, r, html, id }] }, look: function (id) {} });
  //   spots: what can be seen, drawn around 0, 0 in stage units. look(id) runs when the child has held the glass over one thing for a moment.
  //   L.draw() in draw(). L.show(id, ms) lets the glass fly there and back by itself (for a lesson). L.used is true once the child has held it.
  function loupe(X, o) {
    var st = X.stage, doc = document, z = o.zoom || 2.7, r0 = o.r || 11, r1 = o.big || 16, at = [o.x, o.y], to = null, hold = null, off = [0, 0], rad = r0, seen = null, since = 0, told = null, back = 0, was = '', id = 'lp' + (loupe.n = (loupe.n || 0) + 1), me = { used: false, on: false };
    var el = doc.createElement('div'); el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:' + (o.z || 26); if (!st.el || !st.el.appendChild) return me;
    el.innerHTML = '<svg viewBox="0 0 100 ' + st.H + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs><clipPath id="' + id + '"><circle r="20"/></clipPath><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#e2a93b"/><stop offset="1" stop-color="#a86f1c"/></linearGradient><linearGradient id="' + id + 'h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a6a"/><stop offset="1" stop-color="#c94a34"/></linearGradient></defs>'
      + '<g data-l="all"><g transform="rotate(-18)"><rect x="-2" y="20" width="4" height="5" fill="#e2a93b"/><rect x="-2.900" y="23.500" width="5.800" height="19" rx="2.900" fill="url(#' + id + 'h)"/><rect x="-1.700" y="25.500" width="1.200" height="14" rx=".6" fill="#ffffff" opacity=".45"/></g><ellipse cx="1" cy="2.400" rx="21" ry="21" fill="rgba(60,30,10,.22)"/><g clip-path="url(#' + id + ')"><circle r="20" fill="' + (o.bg || '#fff3df') + '"/><g data-l="in"></g></g><path d="M-14.500 -5q2.500 -8.500 11 -10.500" fill="none" stroke="#ffffff" stroke-width="2.200" stroke-linecap="round" opacity=".8"/><circle r="20" fill="none" stroke="url(#' + id + 'g)" stroke-width="2.800"/><circle r="18.600" fill="none" stroke="#ffffff" stroke-width=".4" opacity=".6"/></g></svg>';
    st.el.appendChild(el); var part = function (n) { return el.querySelector('[data-l=' + n + ']'); }, all = part('all'), inn = part('in'), grip = doc.createElement('div'); grip.className = 'lk-touch lk-loupe'; grip.setAttribute('aria-hidden', 'true'); grip.style.zIndex = (o.z || 26) + 1; st.el.appendChild(grip);
    var live = function () { return X.started() && !X.won() && !X.demo; }, ease = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    var near = function () { var best = null, d = 1e9; me.spots.forEach(function (q) { var e = Math.hypot(q.x - at[0], q.y - at[1]); if (e < d) { d = e; best = q; } }); return best && d < (best.r || 7) + 4 ? [best, d] : null; };
    me.spots = []; me.draw = function () { me.spots = o.spots() || []; var s = me.spots.map(function (q) { return '<g transform="translate(' + q.x + ' ' + q.y + ')">' + q.html + '</g>'; }).join(''); if (s !== was) { was = s; inn.innerHTML = s; } var on = X.started(); el.style.display = on ? '' : 'none'; grip.style.display = on && !X.won() && !X.demo ? '' : 'none'; };
    me.show = function (k, ms) { var q = me.spots.filter(function (p) { return p.id === k; })[0]; if (q) { to = [q.x, q.y]; back = Date.now() + (ms || 1500); var g = doc.querySelector('.lk-ghost'); if (g) { g.style.visibility = 'hidden'; setTimeout(function () { g.style.visibility = ''; }, ms || 1500); } } };
    var paint = function () {
      var out = Math.hypot(at[0] - o.x, at[1] - o.y), want = hold || to ? r1 : r0 + (r1 - r0) * Math.min(1, out / 20); rad += (want - rad) * 0.25; var n = near(), f = [at[0], at[1]], k; if (n) { k = ease(1.4 - n[1] / ((n[0].r || 7) + 4) * 1.4); f = [at[0] + (n[0].x - at[0]) * k, at[1] + (n[0].y - at[1]) * k]; }
      all.setAttribute('transform', 'translate(' + at[0].toFixed(2) + ' ' + at[1].toFixed(2) + ') scale(' + (rad / 20).toFixed(3) + ')'); inn.setAttribute('transform', 'scale(' + (z * 20 / r1).toFixed(3) + ') translate(' + (-f[0]).toFixed(2) + ' ' + (-f[1]).toFixed(2) + ')'); inn.style.opacity = out < 4 ? 0 : Math.min(1, (out - 4) / 6);
      grip.style.left = 'calc(' + (at[0] - rad) + '*1cqw)'; grip.style.top = 'calc(' + (at[1] - rad) + '*1cqw)'; grip.style.width = 'calc(' + rad * 2 + '*1cqw)'; grip.style.height = 'calc(' + rad * 3 + '*1cqw)';
      var see = n && (hold || to) ? n[0].id : null; if (see !== seen) { seen = see; since = Date.now(); } else if (see != null && told !== see && Date.now() - since > 260) { told = see; if (o.look) o.look(see); }
    };
    var tick = function () { if (!el.isConnected) return; var t = hold || (to && Date.now() < back ? to : (to = null, [o.x, o.y])), e = hold ? 0.45 : 0.14; if (Math.hypot(t[0] - at[0], t[1] - at[1]) < 0.05 && !hold && !to && Math.abs(rad - r0) < 0.05) { told = null; } else { at = [at[0] + (t[0] - at[0]) * e, at[1] + (t[1] - at[1]) * e]; paint(); } (window.requestAnimationFrame || setTimeout)(tick); };
    var pos = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, aim = function (p) { hold = [Math.max(2, Math.min(98, p[0] + off[0])), Math.max(24, Math.min(st.H - 6, p[1] + off[1]))]; };
    grip.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); e.stopPropagation(); try { grip.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } var p = pos(e); off = e.pointerType === 'touch' ? [-4, -r1 * 1.25] : [at[0] - p[0], at[1] - p[1]]; me.used = true; me.on = true; told = null; to = null; aim(p); sound('pop'); X.draw(); });
    grip.addEventListener('pointermove', function (e) { if (hold) { e.stopPropagation(); aim(pos(e)); } }); ['pointerup', 'pointercancel'].forEach(function (t) { grip.addEventListener(t, function () { if (!hold) return; to = hold; back = Date.now() + 700; hold = null; me.on = false; X.draw(); }); });
    me.draw(); paint(); tick(); return me;
  }
  // flock: things that must be touched themselves (fireflies, fish, falling leaves). n of them are spread over box [x, y, w, h]. Reaching one, with a tap or on a
  // sweep, presses the key `id` (made with K.hot: it moves along to a thing that is still there, for keyboards, the robot and the lesson's hand).
  //   f.at      the place of the one just touched, for fx.fly         f.sync(k)  call it in draw: k of them are left now
  //   f.list()  [[x, y, number], ...] still there, to draw them (number 0 has just come over when f.fresh went up)       o.r        how near counts (6.5)      o.z  layer (11)
  function flock(X, id, box, n, o) {
    var st = X.stage, all = [], gone = [], i, el = document.createElement('div'), down = false, f = { at: null }; o = o || {}; var R = o.r || 6.5;
    for (i = 0; i < n; i++) all.push([box[0] + 4 + (i * 0.618 + 0.13) % 1 * (box[2] - 8), box[1] + 4 + (i * 0.7548 + 0.31) % 1 * (box[3] - 8), i]);
    var near = function (p) { var best = null, d = 1e9; f.list().forEach(function (a) { var e = Math.sqrt(Math.pow(a[0] - p[0], 2) + Math.pow(a[1] - p[1], 2)); if (e < d) { d = e; best = a; } }); return best ? { a: best, d: d } : null; };
    var place = function () { var sp = st.sprites[id], a = f.list()[0]; if (sp && a && (sp.x !== a[0] || sp.y !== a[1])) sp.moveTo(a[0], a[1], { jump: true }); };
    f.list = function () { return all.filter(function (a) { return gone.indexOf(a[2]) < 0; }); };
    // the first place never empties: another one comes over to it
    f.sync = function (k) { var l = f.list(); while (l.length > Math.max(1, k)) { var q = f.at ? near(f.at).a : l[0]; if (q === l[0]) { f.fresh = (f.fresh || 0) + 1; q = l[l.length - 1]; } gone.push(q[2]); f.at = null; l = f.list(); } while (l.length < k && gone.length) { gone.pop(); l = f.list(); } place(); };
    var live = function () { return !st.locked && X.started() && !X.won() && (!o.on || o.on()); }, at = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; };
    var grab = function (p, first) { var q = near(p), sp = st.sprites[id]; if (!q || q.d > (first ? R : R * 0.8)) { if (first) nope(st, p[0], p[1]); return; } f.at = [q.a[0], q.a[1]]; if (sp && !sp.el.classList.contains('sk-hidden')) sp.el.click(); };
    el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:calc(' + box[0] + '*1cqw);top:calc(' + box[1] + '*1cqw);width:calc(' + box[2] + '*1cqw);height:calc(' + box[3] + '*1cqw);z-index:' + (o.z || 11); st.el.appendChild(el); (X.areas = X.areas || []).push(el);
    el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } down = true; grab(at(e), true); });
    el.addEventListener('pointermove', function (e) { if (down && live()) grab(at(e), false); }); ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { down = false; }); });
    var tick = 0, look = function () { if (tick && !el.isConnected) { clearInterval(tick); return; } el.style.pointerEvents = live() ? 'auto' : 'none'; }; tick = wake(X.stage.el, look); return f;
  }
  S.shell.kit = { deal: deal, sister: sister, nope: nope, flock: flock, loupe: loupe, fail: fail, str: str, isNum: isNum, nice: nice, mix: mix, chip: chip, tile: tile, subset: subset, clock: clock, hm: hm, toMin: toMin, sound: sound, streak: streak, cheer: cheer, themed: themed, speak: speak, ear: ear, build: build, txt: txt, flow: flow, INK: INK, EDGE: '#c9a27c', LINE: '#7d5535', watch: watch, dial: dial, dialSteps: dialSteps, padNote: padNote, touch: touch, tape: tape, view: view, hot: hot, sign: sign, readout: readout, D: D,
    // look(name, o): this world's own look. See KIT.md, "The look". A sleek world also sets the theme that txt and D use.
    look: function (name, o) { THEME = S.shell.look.add(name, o) || null; S.shell.kit.T = THEME; return THEME; } };
})();
