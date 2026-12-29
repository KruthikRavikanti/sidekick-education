/* Sidekick game shell: news. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, D = K.D, P = K.P, fx = K.fx;

  /* ------------------------------------------------------------------ news
     Headline Desk, for the main idea and the details that back it. The child makes the front page of a kid newspaper by hand.
     HEADLINE: scissors follow the finger along a dashed line and cut the headline OUT of the story: first who or what it is about,
     then (only then) what it tells about that. The page is printed with the photo that headline asks for. A headline that fits
     one line only prints a silly photo: "Legs" is just a pair of legs in sunglasses, and the lines that were left out go gray.
     A headline that tells one small bit prints a photo that is far too close. Then that headline is thrown away. A tap on it takes it off, too.
     FACTS: the headline is there. One fact at a time comes out of the machine: it is laid on the page (THUMP, a stamp) or thrown
     into the basket (a paper ball). A fact that is true but not about the headline jumps in front of the camera: a photo bomb.

       story: ['Frogs start as tiny eggs.', 'Then they swim with a tail.', 'Last, they grow legs and hop.']
       topic: ['Frogs', 'Ponds', 'Legs']                                   who or what? A word that is in the story is cut out of it, others hang below it
       about: ['how they grow', 'they can hop', 'they are wet']            what about it? three strips
       main:  [1, 1]                                                       the pair that fits (each counted from 1)
       facts: ['...', '...', '...', '...'], fits: [1, 3]                   optional: four facts and which back it up (short: 34 letters)
       trap:  { head: [1, 2] }  or  { head: [1, 1], pins: [1, 2, 3] }      the known slip
     Optional, for better pictures: pics (three, one for each topic), see (one for each line of the story), more: [['eggs', '🥚'], ...] (other words of
     the story that can be cut out), snaps (four, one for each fact), half: true (the second half of the headline is printed already: one cut),
     given: true (with facts: the whole headline is printed already).

     Round keys: story (2 to 4 sentences), topic (3), about (3), main, facts (4), fits, trap, pics, see, more, snaps, half, given, teach, ask, why,
                 win, say, hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), mascots (six emoji).
     Keep chips short (about 18 letters). Write `about` chips so they read well after any topic and a colon. */
  var INK = '#2b2622', PAPER = '#fffdf3', LINE = 'stroke="' + INK + '" stroke-width=".4"', NAMES = ['The Owl News', 'The Fox News', 'The Bear News', 'The Frog News', 'The Cat News', 'The Dog News'];
  var WIDE = { i: 0.26, l: 0.26, j: 0.28, t: 0.36, f: 0.36, r: 0.38, ' ': 0.24, '.': 0.24, ',': 0.24, "'": 0.2, m: 0.86, w: 0.78, M: 0.86, W: 0.95, I: 0.3, k: 0.52, s: 0.47, c: 0.49 };
  var tw = function (t, z) { var n = 0, i; for (i = 0; i < t.length; i++) n += WIDE[t[i]] || (/[A-Z]/.test(t[i]) ? 0.66 : 0.555); return n * z; };
  var put = function (t, x, y, z, c, w) { var lead = t.length - t.replace(/^ +/, '').length; if (lead) { x += lead * WIDE[' '] * z; t = t.slice(lead); } t = t.replace(/ +$/, ''); if (!t) return ''; return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" font-weight="600" fill="' + (c || INK) + '" font-family="Fredoka,sans-serif" textLength="' + (w || tw(t, z)).toFixed(2) + '" lengthAdjust="spacingAndGlyphs">' + t + '</text>'; };
  var fit = function (t, max, z) { return Math.min(z, max / tw(t, 1)); };
  // the bare word, as it may stand in a sentence: "A dentist" -> dentist, "Fire trucks" -> fire truck
  var stem = function (t) { return t.toLowerCase().replace(/^(the|a|an) /, '').replace(/s$/, ''); };
  var GUESS = [['camel', '🐪'], ['bee', '🐝'], ['honey', '🍯'], ['bear', '🐻'], ['owl', '🦉'], ['fish', '🐟'], ['frog', '🐸'], ['sun', '🌞'], ['rain', '🌧'], ['snow', '❄'], ['moon', '🌙'], ['book', '📖'], ['tree', '🌳'], ['water', '💧'], ['dog', '🐶'], ['cat', '🐱'], ['bird', '🐦'], ['car', '🚗'], ['truck', '🚛'], ['food', '🍎']], guess = function (t) { t = ' ' + t.toLowerCase(); for (var i = 0; i < GUESS.length; i++) if (t.indexOf(' ' + GUESS[i][0]) >= 0) return GUESS[i][1]; return '📰'; };
  // a scrap of paper, cut a little crooked
  var scrap = function (x, y, w, h, c, more) { return D.poly([[x + 0.5, y + 0.700], [x + w + 0.700, y + 0.400], [x + w + 0.300, y + h + 0.900], [x + 0.200, y + h + 1]], 'rgba(43,38,34,.25)') + D.poly([[x, y + 0.300], [x + w * 0.4, y - 0.200], [x + w, y + 0.200], [x + w - 0.400, y + h], [x + w * 0.550, y + h - 0.400], [x + 0.300, y + h + 0.200]], c || '#ffffff', LINE + ' ' + (more || '')); };
  var gray = function (x, y, w, n) { for (var i = 0, s = ''; i < n; i++) s += D.rect(x, y + i * 1.700, i === n - 1 ? w * 0.600 : w, 0.700, '#cfc6b2', 0.300); return s; };
  var shears = function (x, y, open, z) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (z || 1) + ')">' + ['rotate(' + -open + ')', 'rotate(' + open + ') scale(1 -1)'].map(function (r) { return '<g transform="' + r + '">' + D.path('M0 -.1L8.500 -.9Q9 .5 7.800 .7L-1 .9z', '#dfe7f2', 'stroke="' + INK + '" stroke-width=".45"') + D.path('M-1 .6l-3 1.600', 'none', 'stroke="#e4473c" stroke-width="1.700"') + '<ellipse cx="-6" cy="3" rx="2.600" ry="1.900" fill="none" stroke="#e4473c" stroke-width="1.500" transform="rotate(-24 -6 3)"/></g>'; }).join('') + D.circ(0, 0, 0.700, '#8f9bb8', 'stroke="' + INK + '" stroke-width=".3"') + '</g>'; };
  var STAR = '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%"><path d="M0 -4l1.200 2.700 2.900 .3 -2.200 2 .6 2.900 -2.500 -1.500 -2.500 1.500 .6 -2.900 -2.200 -2 2.900 -.3z" fill="#d6322b"/></svg>';
  var BALL = '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%">' + D.path('M-4.500 -1.500L-2.500 -4.500 1 -4.800 4.300 -2.500 4.800 1.500 2.500 4.600 -1.500 4.800 -4.500 2.500z', '#fffdf3', 'stroke="' + INK + '" stroke-width=".5"') + D.path('M-2.500 -4.500l1.500 3.500 -3.500 -.5M4.300 -2.500l-3.500 1.500 1.700 2.500 2.300 0M-1 -1l1.800 0 -.8 3 -3 .5M0 2l2.500 2.600', 'none', 'stroke="#a79c86" stroke-width=".5"') + '</svg>';

  // where every word that can be cut out lies: in a line of the story, or on a scrap below it
  function places(r) {
    var row = r.story.length > 3 ? 8.400 : 10.200, y0 = r.story.length > 3 ? 33.400 : 34.600, size = r.story.reduce(function (z, t) { return Math.min(z, fit(t, 76, 5.100)); }, 9), hang = [], spots = {};
    r.words.forEach(function (w, i) { var k = stem(w.t), n, at, end; for (n = 0; n < r.story.length; n++) { at = r.story[n].toLowerCase().search(new RegExp('\\b' + k.replace(/[^a-z ]/g, '.'))); if (at < 0) continue; end = at + k.length; if (r.story[n][end] === 's') end += 1; spots[i + 1] = { row: n, x: 17.500 + tw(r.story[n].slice(0, at), size), w: tw(r.story[n].slice(at, end), size), y: y0 + n * row - size * 0.360, h: size * 1.500, t: r.story[n].slice(at, end), at: at, end: end }; break; } if (!spots[i + 1] && i < 3) hang.push(i + 1); });
    hang.forEach(function (v, i) { spots[v] = { hang: true, x: 50 + (i - (hang.length - 1) / 2) * 32 - 14.500, w: 29, y: 64.200, h: 8.200 }; });
    return { row: row, y0: y0, size: size, hang: hang, spots: spots, strips: [0, 1, 2].map(function (i) { return { x: 3.500 + i * 31.500, w: 30, y: 64, h: 9 }; }) };
  }

  K.look('news', { world: 'wall:#2f6b7a|none|0||pluck|-3', host: '🧑‍🎤', fx: 'thud', art: function (p) {
    var a = P.grad(['#2b7f8c', '#1d5566']), b = P.grad(['#c98a4e', '#9c5f2f']), sk = P.grad(['#ffd9a0', '#ff9f7a']), i, s = a.def + b.def + sk.def + D.rect(0, 0, 100, p.T, a.url), B = p.top + 20;
    s += D.rect(2, 9, 96, 21, '#f5ead2', 1.200) + D.rect(3.400, 10.400, 93.200, 18.200, sk.url, 0.600) + D.circ(78, 18, 3.600, '#fff3c9'); for (i = 0; i < 16; i++) { var h = 5 + (i * 7) % 9; s += D.rect(3.600 + i * 5.800, 28.600 - h, 5, h, i % 2 ? '#5a4a78' : '#6b5a8c') + [0, 1].map(function (q) { return D.rect(4.800 + i * 5.800 + q * 1.700, 30 - h, 0.900, 1.200, (i + q) % 3 ? '#ffe27a' : '#8a7ab0'); }).join(''); }
    s += D.rect(0, B, 100, p.T - B, b.url) + D.rect(0, B, 100, 1.200, '#e8b27a'); for (i = 0; i < 12; i++) s += D.path('M0 ' + (B + 8 + i * 9) + 'q25 ' + (i % 2 ? 2.600 : -2.600) + ' 50 0t50 0', 'none', 'stroke="#855026" stroke-width=".5" opacity=".5"');
    return s + p.pic('☕', 6, p.T - 5, 9);
  } });

  S.shell.add('news', function (spec) {
    return K.build('news', spec, {
      picks: ['🦉', '🦊', '🐻', '🐸', '🐱', '🐶'], pickKey: 'mascots', pickLabel: 'Pick this mascot', lines: ['Who runs your newspaper?', 'Ring the news bell! Tap 3 times.'], intro: 'Pick a mascot. Ring the bell!',
      host: '🧑‍🎤', hostLabel: 'The news chief', emoji: '📰', done: 'The paper is printed!', last: 'Last page. You can do it!', height: 130, cheerAt: [50, 60], finale: 3400,
      like: function (r) { return r.facts ? 'facts' : r.half ? 'half' : 'head'; },
      read: function (o, name) {
        var ok = function (l, a, b) { return Array.isArray(l) && l.length >= a && l.length <= b && l.every(function (t) { return typeof t === 'string' && t; }); };
        if (!ok(o.story, 2, 4)) fail('news', name + ' needs `story`: 2 to 4 sentences');
        var pair = function (m) { return Array.isArray(m) && m.length === 2 && m.every(function (v) { return v >= 1 && v <= 3 && v % 1 === 0; }); };
        if (!ok(o.topic, 3, 3) || !ok(o.about, 3, 3) || !pair(o.main)) fail('news', name + ' needs three `topic` chips, three `about` chips and `main`: [topic, about]');
        var facts = o.facts || null, fits = (o.fits || []).slice().sort(), t = o.trap || {}, pins = (t.pins || []).slice().sort(), text = o.story.join(' ').toLowerCase();
        if (facts && (!ok(facts, 4, 4) || fits.length < 1 || fits.length > 3 || fits.some(function (v) { return !(v >= 1 && v <= 4); }))) fail('news', name + ' with `facts` needs four of them and `fits` (1 to 3 of them)');
        if (!pair(t.head) || (String(t.head) === String(o.main) && (!facts || String(pins) === String(fits)))) fail('news', name + ' needs a `trap` that is not the right page');
        if (o.half && t.head[1] !== o.main[1]) fail('news', name + ' has `half`, so the trap may differ only in the first number');
        var words = o.topic.map(function (w, i) { return { t: w, e: (o.pics || [])[i] || guess(w) }; }).concat((o.more || []).filter(function (m) { return text.indexOf(stem(m[0])) >= 0; }).map(function (m) { return { t: m[0].charAt(0).toUpperCase() + m[0].slice(1), e: m[1] }; }));
        return { story: o.story, topic: o.topic, about: o.about, main: o.main.join(''), mt: o.main[0], ma: o.main[1], head: o.topic[o.main[0] - 1] + ': ' + o.about[o.main[1] - 1], words: words, see: o.see || o.story.map(guess), half: !!o.half, given: !!(facts && o.given), facts: facts, snaps: o.snaps || (facts || []).map(guess), fits: fits, trapHead: t.head.join(''), tt: t.head[0], ta: t.head[1], trapPins: facts ? pins : [] };
      },
      data: function (G) { var r = G.r; return { t: r.given ? r.mt : 0, a: r.given || r.half ? r.ma : 0, head: '00', pins: '', left: r.facts ? 4 : 0 }; },
      say: function (G) { return G.r.given ? 'Does it tell about the headline? On the page! If not, in the basket.' : 'Read the story. Slide the scissors to cut out its headline!'; },
      ask: function (G) { return G.r.given ? 'Which facts are about my headline?' : 'What are ALL the lines about? Cut it out!'; }, action: 'Print it!',
      win: function (G) { return G.r.facts ? 'Yes! Those facts all tell about: ' + G.r.head + '.' : 'Yes! “' + G.r.head + '” covers every line.'; },
      why: function (G) { return G.r.facts ? 'It can be true and still not be about the headline. Then it does not go on the page.' : 'A headline has to fit every line, not just one of them.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { return G.r.given ? ['Read the headline. Then read the fact.', { at: 1, say: 'About the headline? Page! If not, basket.' }] : ['Read each line. What are they ALL about?', { at: 1, say: G.r.half ? 'Cut it out. Now the page has a headline!' : 'Then cut out what they tell about it.' }]; },
      lesson: function (G) {
        var r = G.r, q = function (t) { return '“' + t.replace(/\.$/, '') + '”'; }, all = 'all ' + r.story.length, top = r.topic[r.mt - 1], ab = r.about[r.ma - 1], no = r.facts && [1, 2, 3, 4].filter(function (v) { return r.fits.indexOf(v) < 0; })[0];
        if (r.given) return ['The headline says: ' + q(r.head) + '.', { at: r.fits[0] - 1, say: q(r.facts[r.fits[0] - 1]) + ' Yes, that is why! Page.' }, { at: no - 1, say: q(r.facts[no - 1]) + ' True, but not about that. Basket!' }].sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
        return [r.tt !== r.mt ? q(r.topic[r.tt - 1]) + ' fits one line. ' + q(top) + ' fits ' + all + '.' : 'Check each line. Yes, ' + all + ' are about ' + q(top) + '.'].concat(r.half ? [{ at: 1, say: 'A headline has to fit every line, not just one.' }] : [{ at: 1, say: r.ta !== r.ma ? q(r.about[r.ta - 1]) + ' is one bit. ' + q(ab) + ' covers it all.' : 'And ' + all + ' tell the same thing: ' + q(ab) + '.' }]);
      },
      steps: function (G, slip) { var r = G.r, Q = places(r), swipe = function (id, b) { return { tap: id, show: [b.x, b.y + b.h / 2, b.x + b.w, b.y + b.h / 2] }; }, t = slip ? r.tt : r.mt, a = slip ? r.ta : r.ma, out = r.given ? [] : [swipe('w' + t, Q.spots[t])].concat(r.half ? [] : [swipe('a' + a, Q.strips[a - 1])]), pins = slip ? r.trapPins : r.fits; if (r.facts) [1, 2, 3, 4].forEach(function (v) { out.push({ drag: 'f' + v, to: pins.indexOf(v) >= 0 ? 'page' : 'bin' }); }); return out; },
      check: function (r, d) { return d.head === r.main && d.pins === r.fits.join(','); },
      trap: function (r, d) { return d.head === r.trapHead && d.pins === r.trapPins.join(','); },
      ready: function (r, d) { return d.t > 0 && d.a > 0 && d.left === 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 106, 3), TOP = K.view(X, 0, 24, 100, 106, 27), photo = null, cut = null, spots = {}, state = { 1: '', 2: '', 3: '', 4: '' }, page = [], bin = [], facts = [], stamp = -1, hand = false, done = false, bang = 0;
        var free = function () { return X.started() && !X.won() && !X.busy; }, facing = function () { return !!r.facts && d.t > 0 && d.a > 0; }, talk = function () { X.wave += 1; photo = null; X.say(X.askFor()); };
        X.play({ emoji: '🔔', size: 16, x: 50, y: 62, label: 'The news bell', onTap: function (n) { fx.boom(st, 'ring', 50, 60, { n: 1 }); for (var i = 0; i < n + 1; i++) fx.fly(st, '📰', [50, 60], [10 + i * 26, 128], { size: 10, high: 34, ms: 640, spin: i % 2 ? 260 : -260 }); } });
        // ---- the story: each word gets its place, so scissors can go around it
        var Q = places(r), ROW = Q.row, Y0 = Q.y0, size = Q.size, hang = Q.hang; spots = Q.spots; var strips = Q.strips;
        // ---- keys, for keyboards, the robot and the lesson's hand. The finger uses the scissors
        var snip = function (id, b) { sound('chop'); if (!hand) fx.fly(st, '', [b.x, b.y + b.h / 2], [b.x + b.w, b.y + b.h / 2], { html: '<svg viewBox="-10 -7 20 14" style="width:100%;height:100%">' + shears(0, 0, 16, 1) + '</svg>', size: 17, high: 0, ms: 380 }); hand = false; fx.boom(st, 'dust', b.x + b.w / 2, b.y + 3, { n: 10, size: 0.700, colors: ['#ffffff', '#fff3c9'] }); };
        r.words.forEach(function (w, i) { var b = spots[i + 1]; if (!b || r.given) return; hot(X, 'w' + (i + 1), b.x + b.w / 2, b.y, b.w, 9.600, 'Cut out: ' + w.t, function () { talk(); d.t = i + 1; if (!r.half) { d.a = 0; X.say('What do ALL the lines tell about ' + low(w.t) + '?'); } d.moved = true; snip('w', b); fx.fly(st, '', [b.x + b.w / 2, b.y], [30, 81], { html: '<div style="padding:.6cqw 1.6cqw;background:#fff;border:.4cqw solid ' + INK + ';font:700 5.400cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + w.t + '</div>', size: 20, high: 10, ms: 420 }); }); });
        var keysA = r.given || r.half ? [] : r.about.map(function (t, i) { var b = strips[i]; return hot(X, 'a' + (i + 1), b.x + b.w / 2, b.y, b.w, 9.600, 'Cut out: ' + t, function () { talk(); d.a = i + 1; d.moved = true; snip('a', b); fx.fly(st, '', [b.x + b.w / 2, b.y], [40, 89], { html: '<div style="padding:.6cqw 1.6cqw;background:#ffe27a;border:.4cqw solid ' + INK + ';font:700 4.400cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + t + '</div>', size: 20, high: 10, ms: 420 }); }); });
        // a headline that is on the page can be taken off again with a tap
        var undo = r.given ? null : hot(X, 'off', 32, 89, 56, 16, 'Take the headline off again', function () { talk(); d.t = 0; if (!r.half) d.a = 0; d.moved = true; sound('tick'); });
        function hot(Z, id, x, y, w, h, label, fn) { return K.hot(Z, id, x, y, w, h, label, fn, 7); }
        // the scissors: start on a dashed box and slide along it. A tap makes them run by themselves
        var lines = function () { var l = [], i; if (r.given || facing()) return l; for (i = 1; i <= r.words.length; i++) if (spots[i] && !(spots[i].hang && d.t && !r.half)) l.push({ id: 'w' + i, b: spots[i] }); if (d.t && !r.half) strips.forEach(function (b, j) { l.push({ id: 'a' + (j + 1), b: b }); }); return l; };
        var near = function (p) { var best = null, m = 1e9; lines().forEach(function (q) { var dx = Math.max(q.b.x - p[0], 0, p[0] - q.b.x - q.b.w), dy = Math.abs(p[1] - q.b.y), e = dx + Math.max(0, dy - q.b.h / 2); if (e < m) { m = e; best = q; } }); return m < 4 ? best : null; }, go = function () { if (!cut) return; var id = cut.id; hand = cut.k > 0.500; cut = null; var sp = st.sprites[id]; if (sp && !sp.el.classList.contains('sk-hidden')) sp.el.click(); else X.draw(); };
        // They always follow the finger, and lie on the paper where they were let go. Over a dashed box they bite.
        var REST = [91, 61.500], rest = REST, pad = r.given ? null : K.touch(st, { x: 2, y: 26, w: 96, h: 43.500, z: 12, on: function () { return free() && !facing(); }, value: function () { return -1; }, want: function (px, py) { rest = [Math.max(6, Math.min(95, px)), Math.max(30, Math.min(68, py))]; return 1; },
          start: function (p) { var q = near(p); rest = [p[0], p[1]]; cut = q ? { id: q.id, b: q.b, from: p[0], x: p[0], k: 0 } : null; if (!q) { K.nope(st, p[0], p[1]); paint(); } },
          set: function () { if (!cut) { var q = near(rest); if (q) cut = { id: q.id, b: q.b, from: rest[0], x: rest[0], k: 0.120 }; else { paint(); return; } } cut.x = rest[0]; var k = Math.max(cut.k, Math.abs(cut.x - cut.from) / Math.max(7, cut.b.w * 0.700)); if (Math.floor(k * 5) > Math.floor(cut.k * 5)) sound('tick'); if (rest[1] < cut.b.y - 9 || rest[1] > cut.b.y + 9) { cut = null; paint(); return; } cut.k = k; if (cut.k >= 1) go(); else paint(); } });
        if (pad) ['pointerup', 'pointercancel'].forEach(function (t) { pad.addEventListener(t, function () { if (!cut) return; if (cut.k < 0.110 || cut.k > 0.550) { go(); st.changed(); } else { cut = null; paint(); } }); });
        // ---- the facts: one strip of paper after the other. A strip can be taken off the page, or out of the basket, again
        var SL = function (k) { return [73, 49.200 + k * 11.700]; }, BN = function (k) { return [[84, 108], [93, 109], [88.500, 103.500], [79.500, 103.500]][k % 4]; }, now = function () { for (var v = 1; v <= 4; v++) if (!state[v]) return v; return 0; };
        if (r.facts) {
          var lay = function (v, to) { talk(); page = page.filter(function (q) { return q !== v; }); bin = bin.filter(function (q) { return q !== v; }); state[v] = to; (to === 'page' ? page : bin).push(v); d.moved = true; };
          var za = st.zone({ id: 'page', x: 3, y: 26, w: 94, h: 67, look: 'ghost', showLabel: false, label: 'The front page', layout: 'free', accepts: 'fact', onDrop: function (sp) { sp.home(); if (!free() || !facing()) return; var v = sp.value; if (state[v] === 'page') { X.draw(); return; } lay(v, 'page'); stamp = v; var p = SL(page.length - 1); sound('toot'); fx.shake(st, 0.900); fx.boom(st, 'dust', p[0], p[1] + 4, { n: 14, size: 0.900, colors: ['#ffffff', '#ffd9d4'] }); X.draw(); } });
          var zb = st.zone({ id: 'bin', x: 77, y: 97, w: 21, h: 31, look: 'ghost', showLabel: false, label: 'The paper basket', layout: 'free', accepts: 'fact', onDrop: function (sp) { sp.home(); if (!free() || !facing()) return; if (state[sp.value] === 'bin') { X.draw(); return; } lay(sp.value, 'bin'); sound('chop'); fx.boom(st, 'smoke', 88, 102, { n: 5, size: 0.500 }); X.draw(); } });
          [za, zb].forEach(function (z) { z.el.style.boxShadow = 'none'; z.el.style.borderColor = 'transparent'; });
          r.facts.forEach(function (t, i) { facts.push(X.g(st.sprite({ id: 'f' + (i + 1), html: '', w: 70, h: 14, x: 39, y: 107, z: 14, drag: true, kind: 'fact', value: i + 1, label: 'Fact: ' + t }))); });
        }
        // ---- the photo that the headline asks for
        var shot = function (x, y, w, h) {
          var id = 'nw' + (bang += 1), cx = x + w / 2, cy = y + h / 2, s = '<clipPath id="' + id + '">' + D.rect(x, y, w, h, '#000', 0.600) + '</clipPath>', a = P.grad(photo.kind === 'yes' ? ['#ffe9a8', '#ffc46b'] : photo.kind === 'close' ? ['#cfe6f5', '#9cc7e6'] : ['#e7dcff', '#b9a4f0']), i, z = Math.min(w * 0.420, h * 0.560); s += a.def + '<g clip-path="url(#' + id + ')">' + D.rect(x, y, w, h, a.url);
          for (i = 0; i < 9; i++) { var g = i / 9 * Math.PI * 2; s += D.poly([[cx, cy], [cx + Math.cos(g) * 60, cy + Math.sin(g) * 60], [cx + Math.cos(g + 0.330) * 60, cy + Math.sin(g + 0.330) * 60]], '#ffffff', 'opacity=".3"'); }
          if (photo.kind === 'yes') { var n = photo.side.length, sz = Math.min(h * 0.330, w / (n + 0.600)); s += '<g class="k-pop">' + D.pic(photo.e, cx, y + h * 0.360, z * 1.080) + '</g>' + photo.side.map(function (e, j) { return '<g class="k-pop" style="animation-delay:' + (0.250 + j * 0.180) + 's">' + D.pic(e, cx + (j - (n - 1) / 2) * (w / (n + 0.250)), y + h - sz * 0.620, sz) + '</g>'; }).join(''); }
          else if (photo.kind === 'close') s += '<g class="k-grow">' + D.pic(photo.e, cx - w * 0.120, cy + h * 0.300, h * 2.300) + '</g>';
          else if (photo.kind === 'plain') s += D.pic(photo.e, cx, cy, z * 1.300);
          else { if (photo.back) s += D.pic(photo.back, x + w * 0.240, y + h * 0.300, z * 0.750, 'opacity=".9"'); var big = photo.back ? h * 0.860 : h * 0.780, bx = photo.back ? cx + w * 0.080 : cx, by = photo.back ? y + h * 0.590 : cy; s += '<g class="k-grow" style="transform-origin:50% 100%"><g transform="rotate(' + (photo.back ? -9 : 5) + ' ' + bx + ' ' + by + ')">' + D.pic(photo.e, bx, by, big) + D.pic('🕶', bx, by - big * 0.120, big * 0.500) + '</g></g>' + (photo.back ? '<g class="k-pop" style="animation-delay:.350s"><g transform="rotate(8 ' + (x + w * 0.700) + ' ' + (y + 5) + ')">' + D.rect(x + w * 0.700 - 13.500, y + 1.700, 27, 6.200, '#ffe14d', 1.200, LINE) + K.txt(x + w * 0.700, y + 6.200, 'photo bomb!', 4.200, '#d6322b') + '</g></g>' : ''); }
          return s + '</g>' + D.rect(x, y, w, h, 'none', 0.600, 'stroke="' + INK + '" stroke-width=".8"');
        };
        var frame = function (x, y, w, h) { return D.rect(x, y, w, h, '#eee6d2', 0.600, 'stroke="#b8ac92" stroke-width=".7" stroke-dasharray="2 1.500"') + (photo ? '' : D.pic('📸', x + w / 2, y + h / 2, 11, 'opacity=".45"')); };
        var masthead = function (y) { var k = X.memo.kind % 6; return D.line(4, y + 6.700, 96, y + 6.700, INK, 0.700) + D.line(4, y + 7.700, 96, y + 7.700, INK, 0.300) + D.pic(X.pick(), 8, y + 3.200, 6) + K.txt(52, y + 5, r.mascot || NAMES[k].replace(/^The \w+/, spec.mascots ? 'The Daily' : NAMES[k].replace(' News', '')), 5, INK) + K.txt(93, y + 4.500, 'No. ' + (X.index + 1), 3, '#8a8069'); };
        var paint = function () {
          if (!X.started()) { V.set(''); TOP.set(''); return; } var s = '', i, t, b, f = facing(), y, w, cov = photo && photo.cover;
          if (!f) {
            // the story, three lines with a picture each
            s += scrap(2, 26, 96, 43.500, PAPER);
            r.story.forEach(function (line, n) { y = Y0 + n * ROW; var out = cov && !cov[n]; if (cov && cov[n]) s += D.rect(16, y - size * 1.050, tw(line, size) + 3, size * 1.450, '#fff08a', 1); s += '<g opacity="' + (out ? 0.350 : 1) + '">' + D.pic(r.see[n] || '📄', 9.500, y - 1.700, Math.min(8.800, ROW - 0.800)); var x = 17.500, k = 0, cuts = []; for (i in spots) if (spots[i].row === n && !spots[i].hang) cuts.push([spots[i], +i]); cuts.sort(function (p, q) { return p[0].at - q[0].at; }); cuts.forEach(function (c) { if (c[0].at < k) return; s += put(line.slice(k, c[0].at), x, y, size); k = c[0].end; x = c[0].x + c[0].w; var gone = d.t === c[1] && !r.given; s += gone ? D.rect(c[0].x - 0.500, c[0].y - c[0].h / 2, c[0].w + 1, c[0].h, '#b98a5a', 0.400, 'stroke="' + INK + '" stroke-width=".35"') : put(c[0].t, c[0].x, y, size, '#b3261e'); }); s += put(line.slice(k), x, y, size) + '</g>'; if (out) s += '<g class="k-pop">' + K.txt(91, y, '?', 7, '#d6322b') + '</g>'; });
            // what hangs below: other words first, then the strips with what it tells
            if (d.t && !r.half) strips.forEach(function (q, j) { if (d.a === j + 1) return; t = r.about[j]; var z = fit(t, 23, 4.300), two = z < 3.900 && t.indexOf(' ') > 0; s += '<g class="k-pop">' + scrap(q.x, q.y - 4.500, q.w, 9, '#ffe27a'); if (two) { var ws = t.split(' '), a1 = '', a2 = ''; ws.forEach(function (v2) { if (!a2 && tw(a1 + ' ' + v2, 1) < tw(t, 1) * 0.620) a1 += (a1 ? ' ' : '') + v2; else a2 += (a2 ? ' ' : '') + v2; }); z = Math.min(fit(a1, 23, 4), fit(a2, 23, 4)); s += K.txt(q.x + q.w / 2, q.y - 0.700, a1, z, INK) + K.txt(q.x + q.w / 2, q.y + 3.300, a2, z, INK); } else s += K.txt(q.x + q.w / 2, q.y + 1.500, t, z, INK); s += '</g>'; });
            else hang.forEach(function (v) { if (d.t === v) return; b = spots[v]; s += scrap(b.x, b.y - 4.500, b.w, 9, '#fff6df') + D.pic(r.words[v - 1].e, b.x + 5, b.y, 7) ; var wt = r.words[v - 1].t, cutAt = fit(wt, 18, 4.400) < 3.600 ? wt.lastIndexOf(' ') : -1, wz = cutAt > 0 ? Math.min(fit(wt.slice(0, cutAt), 18, 3.900), fit(wt.slice(cutAt + 1), 18, 3.900)) : fit(wt, 18, 4.400); s += cutAt > 0 ? put(wt.slice(0, cutAt), b.x + 9.500, b.y - 0.400, wz, '#b3261e') + put(wt.slice(cutAt + 1), b.x + 9.500, b.y + 3.500, wz, '#b3261e') : put(wt, b.x + 9.500, b.y + 1.500, wz, '#b3261e'); });
            // dashed lines with a tiny pair of scissors: here it can be cut
            lines().forEach(function (q) { if (q.id === 'w' + d.t || q.id === 'a' + d.a) return; b = q.b; var pale = d.t && !r.half && q.id[0] === 'w'; var m = 0.900; s += D.rect(b.x - m, b.y - b.h / 2 - (b.hang || q.id[0] === 'a' ? 0.700 : 0), b.w + m * 2, b.h + (b.hang || q.id[0] === 'a' ? 1.400 : 0), 'none', 0.500, 'stroke="#d6322b" stroke-width=".55" stroke-dasharray="1.500 1.100" opacity="' + (pale ? 0.300 : 1) + '"'); if (!pale) s += '<g transform="rotate(0)">' + shears(b.x + 0.300, b.y + b.h / 2 + (b.hang || q.id[0] === 'a' ? 0.700 : 0), 16, 0.300) + '</g>'; });
            // the front page
            s += scrap(2, 71.500, 96, 57.500, PAPER) + masthead(72);
            var h1 = d.t ? r.words[d.t - 1].t : '', h2 = d.a ? r.about[d.a - 1] : ''; if (h1) { var z1 = fit(h1, 70, 7), w1 = tw(h1 + ':', z1) + 4; s += '<g transform="rotate(-1.200 30 84)">' + scrap(6, 81, w1, 8.600, '#ffffff') + put(h1 + ':', 8, 81 + 6.500, z1) + '</g>'; } else s += D.rect(6, 81, 50, 8.600, '#f3ecd9', 0.600, 'stroke="#b8ac92" stroke-width=".6" stroke-dasharray="2 1.500"') + put('who or what?', 10, 87, 5, '#b8ac92');
            if (h2) { var z2 = fit(h2, 80, 5.600), w2 = tw(h2, z2) + 4; s += r.half ? put(h2, 8, 96, z2) : '<g transform="rotate(.8 40 94)">' + scrap(6, 90.800, w2, 7, '#ffe27a') + put(h2, 8, 96, z2) + '</g>'; } else if (d.t) s += D.rect(6, 90.800, 60, 7, '#fbf3d2', 0.600, 'stroke="#c9b25a" stroke-width=".6" stroke-dasharray="2 1.500"') + put('what about it?', 10, 96, 4.600, '#c2ad5c');
            s += frame(6, 100, 56, 26.500) + (photo ? shot(6, 100, 56, 26.500) : '') + (photo ? '' : gray(65, 101, 12, 7));
          } else {
            // the front page with its headline, a photo, and room for the facts
            s += scrap(2, 25.500, 96, 69, PAPER) + masthead(26); var hd = r.words[d.t - 1].t + ': ' + r.about[d.a - 1], zh = fit(hd, 88, 6.400); s += put(hd, 6, 41, zh); if (!photo) { photo = { kind: 'plain', e: r.words[d.t - 1].e }; s += shot(5, 44, 41, 40); photo = null; } else s += shot(5, 44, 41, 40); s += gray(5, 86.500, 41, 4);
            for (i = 0; i < 4; i++) if (i >= page.length) s += D.rect(49.500, SL(i)[1] - 5.200, 47, 10.400, '#f3ecd9', 0.800, 'stroke="#cbbfa5" stroke-width=".5" stroke-dasharray="2 1.500"') + gray(53, SL(i)[1] - 1.900, 38, 3);
            // the machine the facts come from, and the basket
            s += D.rect(3, 113.500, 72, 14.500, '#c0392b', 3, LINE) + D.rect(6, 111.500, 66, 4, '#5a1f18', 1.600) + D.rect(6, 118, 40, 7, '#8e271c', 1.500); for (i = 0; i < 9; i++) s += D.circ(9.500 + i * 4.100, 121.500, 1.500, '#fff3dc', 'stroke="' + INK + '" stroke-width=".3"'); for (i = 1; i <= 4; i++) s += D.circ(50 + i * 4.600, 121.500, 1.600, state[i] ? '#ffe14d' : '#5a1f18', 'stroke="' + INK + '" stroke-width=".3"');
            s += D.path('M79 106h19l-2.500 21.500h-14z', '#7f93a8', LINE) + D.oval(88.500, 106, 9.500, 2.200, '#4a5968', LINE);
          }
          // the mascot sells the paper; the pages that are printed already lie in a pile
          if (!f) { for (i = 0; i < X.index; i++) s += D.rect(66 + (i % 2), 125.500 - i * 1.900, 15, 1.700, i % 2 ? '#efe6cf' : '#ffffff', 0.300, 'stroke="' + INK + '" stroke-width=".25"'); s += '<g class="k-bob"' + (done ? ' style="animation-duration:.5s"' : '') + '>' + D.pic(X.pick(), 85, 117, 16) + D.path('M78.500 110.500q0 -5.500 6.500 -5.500t6.500 5.500z', '#7a5a3a', LINE) + D.path('M77.500 110.500q7.500 -2 15.500 .3', 'none', 'stroke="' + INK + '" stroke-width="1.100"') + '</g>'; }
          V.set(s); s = ''; if (f) s += D.path('M79 106q9.500 4 19 0l-2.500 21.500h-14z', '#9fb2c6', LINE) + [83.500, 88.500, 93.500].map(function (x) { return D.line(x, 109, x + (88.500 - x) * 0.250, 126, '#6d8196', 0.600); }).join('');
          if (cut) s += D.line(cut.b.x - 0.900, cut.b.y + cut.b.h / 2, Math.max(cut.b.x, Math.min(cut.b.x + cut.b.w, cut.x)), cut.b.y + cut.b.h / 2, INK, 0.900) + shears(Math.max(cut.b.x - 2, Math.min(cut.b.x + cut.b.w + 2, cut.x)), cut.b.y + cut.b.h / 2, Math.round(cut.x) % 3 * 11 + 4, 1.050); else if (!f && !r.given && !X.won() && !photo && !(d.t && d.a && r.half)) { var lie = rest === REST && d.t && !r.half ? [91, 57] : rest; s += '<g transform="rotate(-24 ' + lie.join(' ') + ')">' + shears(lie[0], lie[1], Math.round(lie[0]) % 3 * 9 + 6, 1.050) + '</g>'; } TOP.set(s);
        };
        return {
          draw: function () {
            var f = facing(), cur = now(); d.head = d.t + '' + d.a; d.pins = page.slice().sort().join(','); d.left = r.facts ? (f ? [1, 2, 3, 4].filter(function (v) { return !state[v]; }).length : 4) : 0;
            keysA.forEach(function (k) { if (X.started()) { if (d.t && !f) k.show(); else k.hide(); } }); r.words.forEach(function (w, i) { var k = st.sprites['w' + (i + 1)]; if (k && X.started()) { if (f || (spots[i + 1].hang && d.t && !r.half)) k.hide(); else k.show(); } });
            if (undo && X.started()) { if (d.t) undo.show(); else undo.hide(); undo.moveTo(32, f ? 39 : 89, { jump: true }); }
            facts.forEach(function (sp, i) {
              if (!X.started()) return; var v = i + 1, where = state[v], t = r.facts[i], p, w, h, html; if (!f || (!where && v !== cur)) { sp.hide(); return; } sp.show();
              if (where === 'page') { p = SL(page.indexOf(v)); w = 47; h = 10.600; html = '<div style="position:relative;width:100%;height:100%;box-sizing:border-box;background:#fff;border:.4cqw solid ' + INK + ';display:grid;place-items:center;text-align:center;padding:0 4cqw 0 1.5cqw;font:600 3.900cqw/1.08 Fredoka,sans-serif;color:' + INK + '">' + t + '<i style="position:absolute;right:-1.4cqw;top:-2cqw;width:6cqw;height:6cqw;border:.6cqw solid #d6322b;border-radius:50%;color:#d6322b;font:700 4cqw/4.900cqw Fredoka,sans-serif;text-align:center;transform:rotate(14deg);background:rgba(255,255,255,.75)' + (stamp === v ? ';animation:sk-pop .3s' : '') + '">' + STAR + '</i></div>'; }
              else if (where === 'bin') { p = BN(bin.indexOf(v)); w = h = 10.500; html = BALL; }
              else { p = [39, 104.500]; w = 71; h = 15; html = '<div class="k-pop" style="width:100%;height:100%;box-sizing:border-box;background:#fff;border:.5cqw solid ' + INK + ';border-bottom:1cqw dashed #cfc6b2;display:grid;place-items:center;text-align:center;padding:0 2cqw;font:600 5.200cqw/1.1 Fredoka,sans-serif;color:' + INK + ';box-shadow:0 1cqw 1.600cqw rgba(60,30,10,.35)">' + t + '</div>'; }
              var sg = where + '|' + p + stamp; if (sp.sg !== sg) { sp.sg = sg; sp.set({ html: html, w: w, h: h }); } sp.setHome(p[0], p[1]); if (st.picked !== sp) sp.moveTo(p[0], p[1]);
            }); stamp = -1;
            var full = d.t > 0 && d.a > 0 && d.left === 0; paint(); if (!full || photo) st.mainAt = '';   // the kit keeps the last place of the big button in mind, even after it was put back
            X.go(X.won() || !full || photo ? null : f ? [39, 105, 70, 14.500] : [34, 113.300, 50, 15], X.won() ? null : 'Print it!');
          },
          point: function () {
            if (photo || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var b;
            if (!facing()) { b = d.t !== r.mt ? spots[r.mt] : d.a !== r.ma && !r.half ? strips[r.ma - 1] : null; return b ? [b.x + b.w * 0.800, b.y + 5.500] : null; }
            var v = now(); if (v) return r.fits.indexOf(v) >= 0 ? [62, 109] : [68, 110]; return null;
          },
          miss: function () {
            var w = r.words[d.t - 1], i; fx.flash(st); sound('toot');
            if (d.t !== r.mt) {
              var k = stem(w.t), cover = r.story.map(function (l) { return l.toLowerCase().indexOf(k) >= 0; }), n = cover.filter(Boolean).length; photo = { kind: 'bad', e: w.e, cover: cover }; fx.shake(st, 0.800);
              X.say(X.solo ? 'Click! That is a funny photo. Does it fit every line?' : 'Click! Only ' + low(w.t) + '? ' + (n ? n === 1 ? 'One line tells about that.' : n + ' lines tell about that.' : 'No line tells about that.'));
            } else if (d.a !== r.ma) { photo = { kind: 'close', e: w.e }; X.say(X.solo ? 'Too close! That is one small bit.' : 'Too close! “' + r.about[d.a - 1] + '” is one small bit.'); }
            else {
              var bad = page.filter(function (v) { return r.fits.indexOf(v) < 0; }), lost = bin.filter(function (v) { return r.fits.indexOf(v) >= 0; });
              if (bad.length) { photo = { kind: 'bomb', e: r.snaps[bad[0] - 1], back: w.e }; bad.forEach(function (v) { facts[v - 1].shake(); }); fx.shake(st, 1); X.say(X.solo ? 'Photo bomb! One fact does not belong.' : '“' + r.facts[bad[0] - 1] + '” True! But is it about the headline?'); }
              else { lost.forEach(function (v) { facts[v - 1].shake(); fx.boom(st, 'smoke', 88, 102, { n: 6, size: 0.600 }); }); photo = { kind: 'close', e: w.e }; X.say(X.solo ? 'The page looks thin. Look in the basket!' : 'So thin! A good fact is in the basket.'); }
            }
            X.sk.after(fx.calm ? 60 : 4600, (function (mine) { return function () { if (mine !== X.wave || X.won()) return; if (!r.given && (d.t !== r.mt || d.a !== r.ma)) { fx.fly(st, '', [30, 88], [108, 120], { html: BALL, size: 11, high: 26, ms: 620, spin: 400 }); sound('chop'); photo = null; if (d.t !== r.mt) { d.t = 0; if (!r.half) d.a = 0; X.say(X.askFor()); } else { d.a = 0; X.say('What do ALL the lines tell about ' + low(w.t) + '?'); } X.draw(); st.changed(); } else X.say(X.askFor()); }; })(X.wave));   // that headline is thrown away, and the story is whole again
          },
          win: function () {
            done = true; var w = r.words[r.mt - 1], side = r.facts ? r.fits.map(function (v) { return r.snaps[v - 1]; }) : r.see.slice(0, 4); fx.flash(st); sound('ding'); photo = { kind: 'yes', e: w.e, side: side, cover: r.facts ? null : r.story.map(function () { return true; }) }; var at = r.facts ? [25, 64] : [34, 113];
            X.sk.after(350, function () { fx.boom(st, 'star', at[0], at[1], { n: 18 }); }); X.sk.after(700, function () { for (var i = 0; i < 5; i++) fx.fly(st, '📰', at, [-6 + i * 28, i % 2 ? 26 : 128], { size: 12, high: 30, ms: 1100 + i * 60, spin: i % 2 ? 420 : -420 }); }); X.say('Extra! Extra! Read all about it!'); if (X.index === X.total - 1 && !X.demo) fx.finale(X, ['#ffe14d', '#d6322b', '#2b7f8c', '#ffffff']);
          }
        };
      }
    });
  });
  function low(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
})();
