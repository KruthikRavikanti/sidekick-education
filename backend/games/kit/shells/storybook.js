/* Sidekick game shell: storybook. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ storybook
     A picture book the child casts. Three buttons under the picture pick the hero, the friend and the thing
     they take along, and the whole story is rewritten with those picks: the names in every sentence, the
     picture, and any sentence the book gives a different version of for each thing. Each round is one page.
     To turn the page the child does something with the words:
       job 'find' (the default): tap the sentence that answers the question. `answer` and `trap` are line numbers
                                 from 0. Give `answer: [1, 3]` (and `trap: [1, 4]`) to ask for two sentences.
       job 'word':               pick the word that finishes a sentence about the story. Keys: fill ('{hero} feels ____.'),
                                 options [words], answer, trap.
       job 'order':              drag the cards into story order (a list with a numbered place for each card). Keys: events [3 or 4 short events, written in the
                                 RIGHT order; they are shown mixed up], trap [an order, as positions: [1, 0, 2]].
                                 Tapping a numbered event takes it and everything after it back. `lines` may be left
                                 out, so the last page can ask for the whole story from memory.
     A right page changes the picture. The last page closes the book with the child's own cover.
     The speaker button reads the page aloud where the device can.

     Game keys:  level ('early', 'middle' or 'upper': the print size), heroes, buddies, things (three each,
                 as [name, emoji]), title, emoji, premise, outro, hint or hints, tag, rounds (3 to 6 pages).
     Page keys:  lines [a sentence, or { kite: '...', boat: '...' } keyed by the thing's name], ask, job, answer, trap,
                 sky ('day', 'sunset', 'night', 'rain', 'inside'), props [emoji], then [emoji that arrive when the page is right],
                 why, win, say, hint or hints, tag.
     examples: [pages] (game key): little pages of their own for "Watch one first!" and "Let's do one together", so the hand never gives a page of
                 the book away. One for each kind of page in the game (find, find two, word, order), written like any page, plus
                 tell: ['...', '...', '...'], what a tutor says: the last line comes after the tap, the others before it. An order page has a line for each card.
     In any text {hero}, {buddy} and {thing} are swapped for the child's picks.
     cast: false (game key) is for a classic tale with fixed characters, such as a retold fable: the three casting
     buttons are not shown, and `heroes` and `buddies` give the one pair for the picture and the cover. */
  function storybook(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('storybook', 'needs 3 to 6 pages, got ' + rounds.length);
    var LEVEL = { early: [5.2, 30], middle: [4.4, 36], upper: [4, 40] }[spec.level || 'middle'] || [4.4, 36], FONT = LEVEL[0], CPL = LEVEL[1];
    var cast = function (list, fallback) { var l = Array.isArray(list) && list.length >= 1 ? list : fallback; return l.map(function (c) { return [str(c[0]), str(c[1])]; }); };
    var HEROES = cast(spec.heroes, [['Mila', '🦊'], ['Otis', '🐻'], ['Zuri', '🐰']]), BUDDIES = cast(spec.buddies, [['Pip', '🐦'], ['Dot', '🐞'], ['Bo', '🐢']]), THINGS = cast(spec.things, [['kite', '🪁'], ['boat', '⛵'], ['ball', '⚽']]);
    // a friend on a button and on the last page wears the same drawn face as in the picture
    var face = function (e, w, f) { var h = S.shell.look && S.shell.look.helper(e); return h ? '<span style="width:' + w + 'cqw;height:' + w + 'cqw;flex:none;display:inline-block">' + h + '</span>' : '<span style="font-size:' + f + 'cqw">' + e + '</span>'; };
    var total = rounds.length, tally = [], pick = { hero: 0, buddy: 0, thing: 0 }, CAST = spec.cast !== false;   // cast: false is a classic tale with its own fixed characters
    var SKY = { day: 'linear-gradient(#aee0ff, #e3f5ff 70%, #9bd88f 70%)', sunset: 'linear-gradient(#f79a6b, #ffd9a0 70%, #8cc47d 70%)', night: 'linear-gradient(#1b2550, #3a4a8a 70%, #3f6b4f 70%)', rain: 'linear-gradient(#8fa3b8, #c6d3df 70%, #7fae7a 70%)', inside: 'linear-gradient(#f6e3c3, #f1d7ad 70%, #b98a54 70%)' };
    // the picture behind the characters: a sky, a sun or moon, two hills and the path the story walks along
    var scene = function (sky, h) {
      var C = { day: ['#8fd3ff', '#e3f5ff', '#7cc576', '#9bd88f', '#ffd45c'], sunset: ['#f78f5e', '#ffd9a0', '#6aa866', '#8cc47d', '#ffb347'], night: ['#1b2550', '#3a4a8a', '#2f5a45', '#3f6b4f', '#fff6c9'], rain: ['#8fa3b8', '#c6d3df', '#659a6b', '#7fae7a', '#eef2f6'] }[sky], n = function (v) { return (v * h).toFixed(1); }, out;
      if (sky === 'inside') out = '<rect width="94" height="' + h + '" fill="#f6e3c3"/><rect x="62" y="' + n(0.14) + '" width="18" height="' + n(0.36) + '" rx="1.2" fill="#bfe6ff" stroke="#b98a54" stroke-width="1"/><path d="M71 ' + n(0.14) + 'V' + n(0.5) + 'M62 ' + n(0.32) + 'H80" stroke="#b98a54" stroke-width=".7"/><rect y="' + n(0.72) + '" width="94" height="' + n(0.3) + '" fill="#b98a54"/><ellipse cx="46" cy="' + n(0.88) + '" rx="30" ry="' + n(0.09) + '" fill="#e2543f" opacity=".75"/>';
      else {
        C = C || ['#8fd3ff', '#e3f5ff', '#7cc576', '#9bd88f', '#ffd45c'];
        out = '<defs><linearGradient id="skbk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[0] + '"/><stop offset="1" stop-color="' + C[1] + '"/></linearGradient></defs><rect width="94" height="' + h + '" fill="url(#skbk)"/>';
        if (sky === 'night') out += [[8, 0.16], [22, 0.3], [38, 0.12], [52, 0.3], [60, 0.1], [84, 0.4]].map(function (st) { return '<circle cx="' + st[0] + '" cy="' + n(st[1]) + '" r=".55" fill="#fff"/>'; }).join('');
        out += '<circle cx="57" cy="' + n(0.22) + '" r="' + n(0.11) + '" fill="' + C[4] + '"' + (sky === 'rain' ? ' opacity=".45"' : '') + '/>'
          + '<path d="M0 ' + n(0.66) + ' Q22 ' + n(0.4) + ' 46 ' + n(0.62) + ' T94 ' + n(0.56) + ' V' + h + ' H0Z" fill="' + C[2] + '" opacity=".6"/>'
          + '<path d="M0 ' + n(0.76) + ' Q30 ' + n(0.62) + ' 60 ' + n(0.74) + ' T94 ' + n(0.7) + ' V' + h + ' H0Z" fill="' + C[3] + '"/>'
          + '<path d="M-3 ' + n(0.97) + ' Q28 ' + n(0.8) + ' 56 ' + n(0.9) + ' T97 ' + n(0.84) + '" stroke="#f6e7c1" stroke-width="' + n(0.085) + '" fill="none" stroke-linecap="round"/>';
      }
      return '<svg viewBox="0 0 94 ' + h + '" preserveAspectRatio="none" style="width:100%;height:100%;display:block;border-radius:3.2cqw;overflow:hidden">' + out + '</svg>';
    };
    var CLOUD = '<svg viewBox="0 0 20 10" style="width:100%;height:100%;display:block"><ellipse cx="7" cy="6.5" rx="6" ry="3.3" fill="#fff"/><ellipse cx="12" cy="4.8" rx="5" ry="4" fill="#fff"/><ellipse cx="15.4" cy="7" rx="4.2" ry="2.7" fill="#fff"/></svg>';
    var STRIPES = ['#ff8a5c', '#3fb6a8', '#8a5bd6', '#3f93d2', '#e8508b'];
    var longest = function (list) { return list.reduce(function (a, c) { return c[0].length > a.length ? c[0] : a; }, ''); };
    var fillIn = function (text, measure) {
      var h = measure ? longest(HEROES) : HEROES[pick.hero][0], b = measure ? longest(BUDDIES) : BUDDIES[pick.buddy][0], t = measure ? longest(THINGS) : THINGS[pick.thing][0];
      return str(text).replace(/\{hero\}/g, h).replace(/\{buddy\}/g, b).replace(/\{thing\}/g, t);
    };
    // a line may be one sentence, or one sentence per thing
    var lineText = function (line, measure) {
      if (line && typeof line === 'object') { var keys = Object.keys(line), t = THINGS[pick.thing][0]; if (measure) return fillIn(keys.map(function (k) { return str(line[k]); }).reduce(function (a, c) { return c.length > a.length ? c : a; }, ''), true); return fillIn(line[t] != null ? line[t] : line[keys[0]]); }
      return fillIn(line, measure);
    };
    // the helper's bubble, hints and the after-a-miss line sit outside the page and cannot follow the picks, so they name the roles
    var plain = function (text) { return str(text).replace(/\{hero\}/g, 'the hero').replace(/\{buddy\}/g, 'the friend').replace(/\{thing\}/g, 'the thing'); };
    var rowsOf = function (text, cpl) { return Math.max(1, Math.ceil(str(text).length / cpl)); };
    var same = function (a, b) { return a.slice().sort().join(',') === b.slice().sort().join(','); };

    function read(o, name) {
      var job = o.job === 'word' ? 'word' : o.job === 'order' ? 'order' : 'find', nl = Array.isArray(o.lines) ? o.lines.length : 0;
      if (job === 'order') {
        var ne = Array.isArray(o.events) ? o.events.length : 0, tr = o.trap, seq = function (v) { return Array.isArray(v) && v.length === ne && v.slice().sort().join(',') === o.events.map(function (_, i) { return i; }).join(','); };
        if (nl > 4 || ne < 3 || ne > 4 || !str(o.ask) || !seq(tr) || tr.join(',') === o.events.map(function (_, i) { return i; }).join(',')) fail('storybook', name + ' is an order page: it needs 3 or 4 `events` in the right order, an `ask`, and a `trap` order that differs');
        return { job: job, ans: o.events.map(function (_, i) { return i; }), trap: tr.slice(), many: ne };
      }
      if (nl < 2 || nl > 5) fail('storybook', name + ' needs 2 to 5 `lines`');
      if (!str(o.ask)) fail('storybook', name + ' needs an `ask`');
      if (job === 'find') {
        var ans = [].concat(o.answer), trap = [].concat(o.trap), ok = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v < o.lines.length; };
        if (!ans.length || ans.length > 2 || !ans.every(ok) || trap.length !== ans.length || !trap.every(ok) || same(ans, trap)) fail('storybook', name + ' needs `answer` and `trap` as line numbers (one each, or two each) that differ');
        return { job: job, ans: ans, trap: trap, many: ans.length };
      }
      if (!Array.isArray(o.options) || o.options.length < 3 || o.options.length > 4 || o.options.indexOf(o.answer) < 0 || o.options.indexOf(o.trap) < 0 || o.answer === o.trap || str(o.fill).indexOf('____') < 0) fail('storybook', name + ' is a word page: it needs `fill` with ____ in it, 3 or 4 `options`, and an `answer` and `trap` from them');
      return { job: job, ans: [o.answer], trap: [o.trap], many: 1 };
    }
    function build(o, index, solo, name, example) {
      var r = read(o, name), opts = r.job === 'word' ? S.shuffle(o.options.slice()) : [], onTurn = null, onMissed = null, LINES = Array.isArray(o.lines) ? o.lines : [];
      // order pages show their events mixed up, never already in the right order
      var mixed = r.job === 'order' ? S.shuffle(r.ans.slice()) : []; if (r.job === 'order' && mixed.join(',') === r.ans.join(',')) mixed.push(mixed.shift());
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('storybook', name + ' is a guided page with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      // lay the page out from the longest wording any pick could give, so nothing ever spills
      // lay the page out from the longest wording any pick could give. A stage is at most 130 tall, so a long page
      // gets a smaller picture first and then slightly smaller print, and a page that still does not fit is refused.
      var plan = function (pic, font) {
        var cpl = Math.round(CPL * FONT / font), y = pic + (CAST ? 17 : 5.6);
        // the question sits right under the picture, above the sentences, so it is read first
        var askH = Math.max(13, rowsOf(fillIn(o.ask, true), 31) * 5.4 + 4), askY = y + askH / 2; y += askH + 2;
        // the story text sits together on one book page. Only on a find page are its sentences the things to tap.
        if (LINES.length) y += 1.2;
        var at = LINES.map(function (line) { var h = r.job === 'find' ? Math.max(10, rowsOf(lineText(line, true), cpl - 4) * font * 1.3 + 3.2) : rowsOf(lineText(line, true), cpl - 1) * font * 1.3 + 2, a = { y: y + h / 2, h: h }; y += h + (r.job === 'find' ? 0.8 : 0.2); return a; });
        if (LINES.length) y += 2.4;
        var fillH = 0, fillY = 0, chipY = 0;
        if (r.job === 'word') { fillH = Math.max(10, rowsOf(fillIn(o.fill, true) + '      ', cpl) * font * 1.3 + 3.2); fillY = y + fillH / 2; y += fillH + 1.4; chipY = y + 5.5; y += 12.2; }
        // order cards are all one height, so the list has fixed places to drop into
        var evH = r.job === 'order' ? Math.max.apply(null, o.events.map(function (e) { return Math.max(10.4, rowsOf(fillIn(e, true), cpl - 8) * font * 1.3 + 3.2); })) : 0;
        var evAt = r.job === 'order' ? mixed.map(function (e, k) { return { y: y + 1 + k * (evH + 1) + evH / 2, h: evH }; }) : [];
        if (r.job === 'order') y += mixed.length * (evH + 1) + 1 + 1.6;
        return { evAt: evAt, pic: pic, font: font, lineAt: at, askH: askH, askY: askY, fillH: fillH, fillY: fillY, chipY: chipY, height: Math.max(96, Math.ceil(y + 1.6)) };
      };
      var L = null;
      [[29, 0], [25, 0], [22, 0], [22, 0.3], [19, 0.3], [16, 0.3], [16, 0.6], [16, 0.9]].some(function (t) { var p = plan(t[0], FONT - t[1]); if (p.height <= 130) { L = p; return true; } return false; });
      if (!L) fail('storybook', name + ' is too long to fit on one page: use fewer or shorter sentences');
      var evAt = L.evAt, lineAt = L.lineAt, askH = L.askH, askY = L.askY, fillH = L.fillH, fillY = L.fillY, chipY = L.chipY, height = L.height, PIC = L.pic, F = L.font, Z = L.pic / 29;
      var made = function (stage) { var b = stage.get('book'), z = stage.zones && stage.zones.list; if (r.job === 'order') return z ? z.ids.map(function (id) { return id.slice(2); }).join(',') : null; return b ? b.data.sel.slice().sort().join(',') : null; };
      var keyOf = function (list) { var m = list.map(function (v) { return r.job === 'word' ? opts.indexOf(v) : v; }); return (r.job === 'order' ? m : m.sort()).join(','); };
      var path = function (list) { return list.map(function (v, i) { return r.job === 'order' ? { drag: 'ev' + v, toXY: [55, evAt[i].y] } : { tap: r.job === 'word' ? 'word' + opts.indexOf(v) : 'line' + v }; }); };   // order: drop each card on its place, from the top down
      return {
        id: 'page' + (index + 1), phase: solo ? 'solo' : 'guided', action: r.job === 'word' ? 'That word!' : r.job === 'order' ? 'That order!' : r.many > 1 ? 'Those two!' : 'That one!', scene: 'paper', height: height,
        say: o.say ? plain(o.say) : (solo ? 'The last page, all by yourself. Read it, then answer to finish the book.'
          : index === 0 ? (CAST ? 'This is your book. Tap the three buttons to pick who is in it. Then read the page and answer the question to turn it.' : 'This is a very old story. Read the page, then answer the question to turn it.')
          : r.job === 'order' ? 'Drag the cards into story order. What happened first goes on top. What happened last goes at the bottom.'
          : r.job === 'word' ? 'Read the page. Then pick the word that fits, using what the story says.' : 'Read the page. Then tap the sentence that answers the question.'),
        hints: hints.slice(0, 3).map(plain), win: solo ? '' : plain(o.win || 'Yes! The story says so. Turn the page.'),
        setup: function (stage, sk) {
          var sel = [], won = false, wave = 0, k, lines = [], chips = [], evs = [];
          stage.block({ x: 0, y: 0, w: 100, h: height, color: '#fffaf0', round: 0, z: 1 });
          // the picture: it uses the child's picks and changes when the page is right
          stage.block({ x: 3, y: 3, w: 94, h: PIC, color: SKY[o.sky] || SKY.day, border: 'border', round: 3.6, z: 2 });
          var back = stage.sprite({ html: scene(o.sky || 'day', PIC), w: 94, h: PIC, x: 50, y: 3 + PIC / 2, z: 2, label: 'The picture' }); back.el.style.pointerEvents = 'none';
          if (o.sky !== 'inside' && o.sky !== 'night') [[49, 0.15, 12], [7.5, 0.1, 8]].forEach(function (cl) { var sp = stage.sprite({ html: CLOUD, w: cl[2], h: cl[2] / 2, x: cl[0], y: 3 + PIC * cl[1], z: 3, float: true }); sp.el.style.pointerEvents = 'none'; sp.el.style.opacity = '.92'; });
          // the hero walks a little further along the path with every page
          var HX = 34 + (total > 1 ? index / (total - 1) : 0) * 24;
          var SLOTS = [[14, 0.31], [30, 0.21], [82, 0.42], [22, 0.76]], props = (o.props || []).slice(0, 4).map(function (e, i) { return stage.sprite({ emoji: str(e), size: Math.max(4.8, 7 * Z), x: SLOTS[i][0], y: 3 + SLOTS[i][1] * PIC, z: 3 }); });
          /* a classic tale shows its animals whole, a tortoise with its shell, so no float: float draws only a head */
          var hero = stage.sprite({ emoji: HEROES[pick.hero][1], size: 13.5 * Z, x: HX, y: 3 + PIC * 0.6, z: 5, float: CAST, label: 'The hero' }), buddy = stage.sprite({ emoji: BUDDIES[pick.buddy][1], size: Math.max(5.6, (CAST ? 8.6 : 12) * Z), x: HX + 15 * Z, y: 3 + PIC * (CAST ? 0.7 : 0.62), z: 5, float: CAST, label: 'The friend' }), thing = stage.sprite({ emoji: THINGS[pick.thing][1], size: Math.max(5, 6.8 * Z), x: HX + 23.5 * Z, y: 3 + PIC * 0.41, z: 4, label: 'The thing' }); if (!CAST) thing.hide();
          var book = stage.sprite({ id: 'book', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { sel: [] } }); book.el.style.pointerEvents = 'none';
          var card = function (text, on, tappable, stripe) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;padding:.6cqw 2.2cqw;border-radius:2.4cqw;background:' + (on ? '#ffe38a' : '#ffffff') + ';border:' + (on ? '.6cqw solid ' + INK : '.35cqw solid #e3dccb') + (stripe && !on ? ';border-left:1.6cqw solid ' + stripe : '') + ';font:500 ' + F + 'cqw/1.28 Fredoka,sans-serif;color:' + INK + (tappable ? ';cursor:pointer;box-shadow:0 .5cqw 0 #e3dccb' : '') + '"><span>' + text + '</span></div>'; };
          var gap = function () { var w = sel.length ? fillIn(opts[sel[0]]) : null; return w ? '<b style="background:#ffe38a;border-radius:1cqw;padding:0 .5cqw">' + w + '</b>' : '<b style="border-bottom:.5cqw solid ' + INK + '">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</b>'; };
          var fillCard = r.job === 'word' ? stage.sprite({ html: '', w: 94, h: fillH, x: 50, y: fillY, z: 5, label: 'The sentence to finish' }) : null; if (fillCard) fillCard.el.style.pointerEvents = 'none';
          var ask = stage.label({ id: 'ask', text: '', x: 56, y: askY, w: 70, size: 4.1, z: 5 });
          // story text reads as a book page. A sentence that can be tapped has a bubble in front of it.
          var prose = function (text) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;padding:0 2.6cqw 0 3.4cqw;font:500 ' + F + 'cqw/1.3 Fredoka,sans-serif;color:' + INK + '"><span>' + text + '</span></div>'; };
          var choice = function (text, on, stripe) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;gap:1.8cqw;padding:.4cqw 1.6cqw 0.4cqw 2.4cqw;border-radius:2.2cqw;cursor:pointer;background:' + (on ? '#ffe38a' : 'transparent') + ';border:.5cqw solid ' + (on ? INK : 'transparent') + ';font:500 ' + F + 'cqw/1.28 Fredoka,sans-serif;color:' + INK + '"><span style="flex:none;width:4.8cqw;height:4.8cqw;box-sizing:border-box;border-radius:50%;border:.6cqw solid ' + (on ? INK : stripe) + ';background:' + (on ? INK : '#fff') + ';display:grid;place-items:center;font:700 3cqw/1 Fredoka,sans-serif;color:#fff">' + (on ? '✔' : '') + '</span><span>' + text + '</span></div>'; };
          // an order card: it is picked up and dropped, so it looks like something to hold
          var evCard = function (text, good) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;gap:1.4cqw;padding:.5cqw 2.2cqw;border-radius:2.4cqw;background:' + (good ? '#d9f5d6' : '#fff') + ';border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .7cqw 0 ' + K.EDGE + ';font:600 ' + F + 'cqw/1.25 Fredoka,sans-serif;color:' + INK + ';cursor:grab"><span style="flex:1">' + text + '</span><span style="flex:none;font:700 4.6cqw/1 Fredoka,sans-serif;color:' + (good ? '#2f9e44' : '#b8ae96') + '">' + (good ? '✔' : '↕') + '</span></div>'; };
          var list = null, okSet = [];
          var render = function () {
            lines.forEach(function (sp, i) { sp.set({ html: r.job === 'find' ? choice(lineText(LINES[i]), sel.indexOf(i) >= 0, STRIPES[i % 5]) : prose(lineText(LINES[i])), w: 92, h: lineAt[i].h }); });
            evs.forEach(function (sp) { var e = +sp.id.slice(2); sp.set({ html: evCard(fillIn(o.events[e]), okSet.indexOf(e) >= 0), w: 83, h: evAt[0].h }); });
            chips.forEach(function (sp, i) { sp.set({ html: tile(fillIn(opts[i]), sel.indexOf(i) >= 0, str(fillIn(opts[i])).length > 13 ? 3.2 : 3.6), w: Math.min(29, 90 / opts.length - 1.4), h: 10.6 }); });
            if (fillCard) fillCard.set({ html: card(fillIn(o.fill).replace('____', gap()), false, false), w: 94, h: fillH });
            hero.set({ emoji: HEROES[pick.hero][1] }); buddy.set({ emoji: BUDDIES[pick.buddy][1] }); thing.set({ emoji: THINGS[pick.thing][1] });
            book.data.sel = sel.slice(); pickers.forEach(function (p) { p(); });
          };
          var choose = function (i) {
            if (won) return;
            var at = sel.indexOf(i);
            if (r.job === 'order') { if (at >= 0) sel = sel.slice(0, at); else sel.push(i); }   // order: tap to add next, tap a numbered one to take it and the rest back
            else if (r.many === 1) sel = [i];                              // one answer: tapping another simply moves the choice
            else if (at >= 0) sel.splice(at, 1);                            // two answers: tap again to take one back
            else { if (sel.length >= r.many) sel.shift(); sel.push(i); }
            wave += 1; ask.set(fillIn(o.ask)); render(); sound('tick'); hero.pop();
            stage.burst(93, r.job === 'word' ? chipY : r.job === 'order' ? evAt[mixed.indexOf(i)].y : lineAt[i].y, ['✨']);
          };
          // the three casting buttons. Changing one rewrites the story.
          var pickers = (CAST ? [['hero', HEROES, 18], ['buddy', BUDDIES, 50], ['thing', THINGS, 82]] : []).map(function (g) {
            var sp = stage.sprite({ id: g[0], html: '', w: 30, h: 9.8, x: g[2], y: PIC + 9.6, z: 9, label: 'Change the ' + (g[0] === 'buddy' ? 'friend' : g[0]), tap: function (s) { if (won) return; pick[g[0]] = (pick[g[0]] + 1) % g[1].length; s.pop(); ask.set(fillIn(o.ask)); render(); sound('pop'); } });
            return function () { var c = g[1][pick[g[0]]]; sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:1cqw;background:#fff;border:.4cqw solid ' + K.EDGE + ';border-radius:99px;box-shadow:0 .6cqw 0 ' + K.EDGE + ';font:600 3.3cqw/1 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">' + face(c[1], 6.4, 4.6) + c[0] + ' ⟳</div>', w: 30, h: 9.8 }); };
          });
          if (r.job === 'order') {
            // drag and drop: a list with a numbered place for each card. Dropping a card on a place moves the others along.
            var EVH = evAt[0].h, top = evAt[0].y - EVH / 2 - 1;
            list = stage.zone({ id: 'list', x: 12, y: top, w: 85, h: mixed.length * (EVH + 1) + 1, look: 'slot', layout: 'flow', pad: 1, gap: 1, label: 'The story, in order', showLabel: false, capacity: mixed.length, z: 4 });
            mixed.forEach(function (e, i) {
              var num = stage.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:' + STRIPES[i % 5] + ';border:.4cqw solid ' + K.EDGE + ';display:grid;place-items:center;font:700 4cqw/1 Fredoka,sans-serif;color:#fff">' + (i + 1) + '</div>', w: 7, h: 7, x: 7.2, y: evAt[i].y, z: 5 }); num.el.style.pointerEvents = 'none';
              evs.push(stage.sprite({ id: 'ev' + e, html: '', w: 83, h: EVH, drag: true, zone: 'list', z: 9, label: fillIn(o.events[e]) }));
            });
            stage.on('change', function () { if (won || !okSet.length) return; okSet = []; render(); });
          }
          if (LINES.length) {
            var pageTop = lineAt[0].y - lineAt[0].h / 2 - 1.2, pageEnd = lineAt[LINES.length - 1].y + lineAt[LINES.length - 1].h / 2 + 1.2;
            stage.block({ x: 3, y: pageTop, w: 94, h: pageEnd - pageTop, color: '#fffdf5', border: '#e6d9b8', round: 3, z: 3 });
            stage.block({ x: 3, y: pageTop + 1.4, w: 1.6, h: pageEnd - pageTop - 2.8, color: '#f3c969', round: 0.8, z: 4 });
          }
          LINES.forEach(function (line, i) { lines.push(stage.sprite({ id: 'line' + i, html: '', w: 92, h: lineAt[i].h, x: 50.6, y: lineAt[i].y, z: 5, label: 'Sentence ' + (i + 1), tap: r.job === 'find' ? function () { choose(i); } : undefined })); if (r.job !== 'find') lines[i].el.style.pointerEvents = 'none'; });
          stage.block({ x: 3, y: askY - askH / 2, w: 94, h: askH, color: '#fff1b8', border: INK, round: 3.6, z: 4 });
          var badge = stage.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ff8a5c;border:.4cqw solid ' + K.EDGE + ';display:grid;place-items:center;font:700 3.9cqw/1 Fredoka,sans-serif;color:#fff">?</div>', w: 6.2, h: 6.2, x: 94.6, y: askY - askH / 2 + 0.6, z: 7 }); badge.el.style.pointerEvents = 'none';
          var owl = stage.sprite({ emoji: '🦉', size: 9.4, x: 11, y: askY, z: 6, float: true, label: 'The story owl' });
          opts.forEach(function (w, i) { chips.push(stage.sprite({ id: 'word' + i, html: '', w: Math.min(29, 90 / opts.length - 1.4), h: 10.6, x: 50 + (i - (opts.length - 1) / 2) * Math.min(31, 92 / opts.length), y: chipY, z: 9, label: 'The word ' + w, tap: function () { choose(i); } })); });
          stage.sprite({ id: 'listen', emoji: '🔊', size: 9.6, x: 90.5, y: PIC - 3.4, z: 9, label: 'Read this page to me', tap: function (s) {
            s.pop();
            try { var syn = window.speechSynthesis; if (!S.shell.voice || !syn || typeof window.SpeechSynthesisUtterance !== 'function') return; syn.cancel(); var u = new window.SpeechSynthesisUtterance(LINES.map(function (l) { return lineText(l); }).join(' ') + ' ' + fillIn(o.ask)); u.rate = 0.85; syn.speak(u); } catch (e) { /* no voice on this device */ }
          } });
          for (k = 0; k < total; k++) if (!example) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🔖' : '⚪', size: 3.6, x: 93.4 - (total - 1 - k) * 4.6, y: 7, z: 6, label: 'Page ' + (k + 1) });
          var mark = function (good) { if (example) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🔖' }).pop(); };
          ask.set(fillIn(o.ask)); render();
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1);
            // order pages, while still learning: keep what is in the right spot so far, take the rest back, and say so
            var good = 0, dropped = [];
            if (r.job === 'order' && !solo) { var now = list.ids.map(function (id) { return +id.slice(2); }); while (good < now.length && now[good] === r.ans[good]) good += 1; okSet = now.slice(0, good); render(); }
            mark(false); sound('no'); owl.shake(); (r.job === 'word' ? chips : r.job === 'order' ? evs : lines).forEach(function (sp, i) { if (r.job === 'order' ? (solo || okSet.indexOf(+sp.id.slice(2)) < 0) : sel.indexOf(i) >= 0) sp.shake(); });
            ask.set(solo ? 'Hmm. Read the question once more, then read the page again.' : good > 0 ? (good === 1 ? 'Your first one is in the right spot.' : 'Your first ' + good + ' are in the right spot.') + ' What happened next? Drag it up.' : fillIn(o.miss || (r.job === 'order' ? 'Not that order yet. What came first? Drag it to the top.' : r.job === 'word' ? 'That word is not what the story shows. Read the page again and look for a clue.' : 'That is in the story, but it does not answer the question. Read each sentence again.')));
            sk.after(4200, function () { if (mine !== wave || won) return; ask.set(fillIn(o.ask)); });
          };
          onTurn = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); sound('yes'); hero.pop(); buddy.pop();
            // the wow moment: the picture moves on with the story
            (o.then || []).slice(0, 3).forEach(function (e, i) { sk.after(200 * i, function () { stage.sprite({ emoji: str(e), size: Math.max(5.4, 8 * Z), x: 50 + i * 11, y: 3 + PIC * 0.25, z: 4 }).pop(); }); });
            stage.burst(46, 3 + PIC * 0.55, ['✨', '⭐']);
            ask.set(example ? fillIn(o.win || 'Yes! The page says so.') : index === total - 1 ? 'The End.' : 'Yes! Turn the page.');
            if (index === total - 1 && !example) sk.after(1300, function () {
              var first = tally.filter(function (v) { return v === true; }).length, h = HEROES[pick.hero], b = BUDDIES[pick.buddy], star = CAST ? face : function (e) { return '<span style="font-size:15cqw">' + e + '</span>'; };   // a classic tale: the whole animal here too, or the tortoise is a frog
              // the book closes on the child's own cover
              stage.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.6cqw;background:#7a4b9d;border:1cqw solid #ffd45c;border-radius:4cqw;color:#fff;font-family:Fredoka,sans-serif;text-align:center;padding:3cqw;box-shadow:0 1.4cqw 0 ' + K.EDGE + '"><div style="display:flex;gap:2cqw;align-items:center;font-size:11cqw;line-height:1">' + star(h[1], 17, 11) + star(b[1], 14, 11) + '</div><div style="font:700 5cqw/1.15 Fredoka,sans-serif">' + str(spec.title) + '</div><div style="font:500 3.6cqw/1.2 Fredoka,sans-serif">starring ' + h[0] + ' and ' + b[0] + '</div><div style="font:600 3.4cqw/1.2 Fredoka,sans-serif;color:#ffd45c">The End · ' + first + ' of ' + total + ' pages right the first time</div></div>', w: 78, h: 62, x: 50, y: Math.min(height - 34, 62), z: 40 }).pop();
              sk.confetti();
            });
          };
        },
        check: function (stage) { return made(stage) === keyOf(r.ans); },
        solution: function () { return path(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { return made(stage) === keyOf(r.trap); }, say: plain(o.why || 'Look for the words in the story that answer the question.'), steps: function () { return path(r.trap); } }],
        onWin: function () { if (onTurn) onTurn(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var b = stage.get('book'); return r.job === 'order' || !!(b && b.data.sel.length === r.many); }
      };
    }
    var last = rounds.length - 1, made = rounds.map(function (o, i) { return build(o, i, i === last, i === last ? 'the last page' : 'page ' + (i + 1)); });
    // the lesson: a little page of the same kind, with a line said before or after each step of the hand
    var EX = Array.isArray(spec.examples) ? spec.examples : [], kindOf = function (o) { var r = read(o, 'an example'); return r.job + (r.job === 'order' ? '' : r.many); };
    var HOW = { order: ['Read the page. What happened first? Drag it to the top.', 'What came next? That goes under it.', 'And the last thing goes at the bottom.'], word: ['Read the page. Then read the sentence with the hole.', 'Tap the word that the story shows.', 'It jumps into the hole. Read it once more!'], find: ['First read the question in the yellow box.', 'Then tap the sentence that answers it.', 'Yes, that one. The story says so!'] };
    var demo = function (i, easy) {
      var kind = kindOf(rounds[i]), o = EX.filter(function (e) { return kindOf(e) === kind; })[0] || EX.filter(function (e) { return kindOf(e).slice(0, 4) === kind.slice(0, 4); })[0] || EX[0];
      var P = build(Object.assign({ hint: 'Read the page again.' }, o), Math.min(i, last - 1), false, 'an example', true), steps = P.solution(), say = (easy || !o.tell ? HOW[o.job || 'find'] : o.tell).map(fillIn), out = [], n = steps.length;
      if (n === 1) say.slice(0, -2).forEach(function (l) { out.push({ wait: 200, say: l }); });
      steps.forEach(function (s, k) { out.push(Object.assign({ say: n === 1 ? say[say.length - 2] : say[k] }, s)); }); (n === 1 ? say.slice(-1) : say.slice(n)).forEach(function (l) { out.push({ wait: 200, say: l }); });
      P.solution = function () { return out; }; P.askNow = function () { return fillIn(o.ask); }; P.win = o.win ? fillIn(o.win) : 'Yes! That is how you turn a page.'; return P;
    };
    return { demo: EX.length ? demo : undefined, title: spec.title, emoji: spec.emoji || '📖', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('storybook', storybook);
})();
