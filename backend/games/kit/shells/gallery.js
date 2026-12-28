/* Sidekick game shell: gallery. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, nice = K.nice, chip = K.chip, tile = K.tile, subset = K.subset;

  /* ------------------------------------------------------------------ gallery
     The child runs an art gallery. Each round a visitor asks for a painting. The child makes it at the easel,
     and if it is right the painting is sold and hangs on the gallery wall. After the last one the show is
     sold out. The child picks the paint: sunset, ocean or garden. That changes the colours, never the math.

     Stations, each a different way to make an answer:
       canvas  paint squares on a grid, by tapping or sliding.   Round keys: cols, rows, ans, trap (how many squares).
       mirror  paint the mirror picture of a pattern.            Round keys: cols (even), rows, pattern [[col, row], ...] on the left half.
       till    tap coins to make the price.                      Round keys: coins [numbers], ans, trap, unit.
     Every round also takes: station, ask (the problem, in words), why, win, say, hint or hints, tag, and
     block [wide, tall] when it is about a block of squares: then the hand paints it row by row and the lessons can say why.
     Game keys: title, emoji, premise, outro, hint or hints, tag, paints (which of 'sunset', 'ocean', 'garden'), rounds (3 to 6).
     The last round is the solo painting and may be { alt: [...] }. */
  function gallery(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('gallery', 'needs 3 to 6 rounds, got ' + rounds.length);
    var ALL = ['sunset', 'ocean', 'garden'];
    var menu = ALL.filter(function (p) { return !Array.isArray(spec.paints) || spec.paints.indexOf(p) >= 0; });
    if (!menu.length) fail('gallery', '`paints` must name sunset, ocean or garden');
    var total = rounds.length, tally = [], sold = [], paint = menu.length === 1 ? menu[0] : null;
    var INK = '#054a29', fx = function (v) { return Number(v).toFixed(2); };
    var PAINT = {
      sunset: { icon: '🌅', name: 'Sunset', ink: '#f79256', two: '#ffd45c', room: 'linear-gradient(#5b3a4a 0%, #5b3a4a 27%, #fff1e0 27%, #ffe6cc 84%, #caa27a 84%)' },
      ocean: { icon: '🌊', name: 'Ocean', ink: '#3f93d2', two: '#7fd8b5', room: 'linear-gradient(#27405e 0%, #27405e 27%, #e8f6ff 27%, #d5ecfb 84%, #9fb6c8 84%)' },
      garden: { icon: '🌷', name: 'Garden', ink: '#58b368', two: '#ff9cc2', room: 'linear-gradient(#2f4d3a 0%, #2f4d3a 27%, #f1fbe9 27%, #e2f4d4 84%, #b9c79a 84%)' }
    };
    var guests = ['🦊', '🐼', '🦁', '🐨', '🐯', '🐸'];
    var card = '<div style="width:100%;height:100%;box-sizing:border-box;background:#ffffff;border:.5cqw solid ' + K.EDGE + ';border-radius:4.5cqw;box-shadow:0 1.1cqw 0 ' + K.EDGE + ';cursor:pointer"></div>';
    // a little painting: the squares the child painted, or a made-up one in this paint's colours
    var mini = function (cols, rows, cells, c) {
      var out = '<rect x="0" y="0" width="' + cols + '" height="' + rows + '" fill="#fffdf7"/>';
      cells.forEach(function (p) { out += '<rect x="' + p[0] + '" y="' + p[1] + '" width="1.02" height="1.02" fill="' + c + '"/>'; });
      return '<svg viewBox="0 0 ' + cols + ' ' + rows + '" preserveAspectRatio="none">' + out + '</svg>';
    };
    var scene = function (c) {
      return '<svg viewBox="0 0 34 26"><rect width="34" height="26" fill="#fffdf7"/><rect y="15" width="34" height="11" fill="' + c.ink + '" opacity=".85"/><circle cx="23" cy="11" r="6" fill="' + c.two + '"/><path d="M0 19q6-5 12 0t12 0 10-1v8H0Z" fill="' + c.ink + '"/></svg>';
    };
    // the same painting with its squares drawn on it, `cols` wide and `rows` tall, so "3 squares wide and 5 tall" can be seen and counted
    var tiled = function (c, cols, rows) {
      var out = '', i; for (i = 1; i < cols; i++) out += '<path d="M' + i + ' 0V' + rows + '"/>'; for (i = 1; i < rows; i++) out += '<path d="M0 ' + i + 'H' + cols + '"/>';
      return '<svg viewBox="0 0 ' + cols + ' ' + rows + '" preserveAspectRatio="none">' + scene(c).replace('<svg ', '<svg width="' + cols + '" height="' + rows + '" preserveAspectRatio="xMidYMid slice" ') + '<g stroke="#3b2a33" stroke-width=".07" opacity=".75">' + out + '</g></svg>';
    };
    var frame = function (inner) {
      return '<div style="width:100%;height:100%;box-sizing:border-box;border:.9cqw solid #d9a441;border-radius:.8cqw;background:#3b2a33;box-shadow:0 .6cqw 0 rgba(0,0,0,.25);overflow:hidden;display:grid">' + (inner || '') + '</div>';
    };
    var easel = '<svg viewBox="0 0 60 64"><path d="M14 62L24 6M46 62L36 6M30 6V64" stroke="#a9744a" stroke-width="2.4" stroke-linecap="round" fill="none"/><rect x="6" y="50" width="48" height="3.4" rx="1.6" fill="#8a5a36"/></svg>';

    function shape(o, name, solo) {
      var num = function (v) { return typeof v === 'number' && isFinite(v); }, whole = function (v) { return num(v) && v % 1 === 0; };
      if (['canvas', 'mirror', 'till'].indexOf(o.station) < 0) fail('gallery', name + ' needs a `station`: canvas, mirror or till');
      if (o.ask == null) fail('gallery', name + ' needs an `ask`');
      if (o.station !== 'till' && (!whole(o.cols) || o.cols < 2 || o.cols > 8 || !whole(o.rows) || o.rows < 2 || o.rows > 6)) fail('gallery', name + ' needs `cols` from 2 to 8 and `rows` from 2 to 6');
      if (o.station === 'canvas') {
        if (!whole(o.ans) || !whole(o.trap) || o.ans === o.trap || o.ans < 1 || o.trap < 1 || o.ans > o.cols * o.rows || o.trap > o.cols * o.rows) fail('gallery', name + ' needs `ans` and a different `trap` that fit on the canvas');
        if (solo && o.ans < 7) fail('gallery', name + ' is too easy to guess: use an answer of 7 squares or more');
      } else if (o.station === 'mirror') {
        if (o.cols % 2) fail('gallery', name + ' needs an even number of `cols`, so there is a middle line');
        if (!Array.isArray(o.pattern) || o.pattern.length < 2 || !o.pattern.every(function (p) { return Array.isArray(p) && whole(p[0]) && whole(p[1]) && p[0] >= 0 && p[0] < o.cols / 2 && p[1] >= 0 && p[1] < o.rows; })) fail('gallery', name + ' needs a `pattern` of 2 or more squares on the left half');
        if (o.pattern.every(function (p) { return o.pattern.some(function (q) { return q[1] === p[1] && q[0] === o.cols / 2 - 1 - p[0]; }); })) fail('gallery', name + ' has a pattern whose mirror picture is the same as sliding it over: use a lopsided one');
      } else {
        if (!Array.isArray(o.coins) || o.coins.length < 3 || o.coins.length > 6 || !o.coins.every(function (v) { return num(v) && v > 0; })) fail('gallery', name + ' needs 3 to 6 `coins`');
        if (!num(o.ans) || !num(o.trap) || o.ans === o.trap || !subset(o.coins, o.ans) || !subset(o.coins, o.trap)) fail('gallery', name + ' needs coins that can add up to `ans`, and to a different `trap`');
        if (solo && o.coins.indexOf(o.ans) >= 0) fail('gallery', name + ' can be won with one lucky tap: no single coin may equal the answer');
      }
    }

    function build(o, index, solo, name, demo) {
      shape(o, name, solo);
      var st = o.station, unit = o.unit != null ? str(o.unit) : (st === 'till' ? '¢' : ''), askText = str(o.ask), half = st === 'mirror' ? o.cols / 2 : 0;
      var keyOf = function (cells) { return cells.map(function (p) { return p[0] + ',' + p[1]; }).sort().join(';'); };
      // the mirror picture, and the slip: sliding the pattern across without flipping it
      var flipped = st === 'mirror' ? o.pattern.map(function (p) { return [o.cols - 1 - p[0], p[1]]; }) : null;
      var slid = st === 'mirror' ? o.pattern.map(function (p) { return [p[0] + half, p[1]]; }) : null;
      var ans = st === 'mirror' ? keyOf(flipped) : o.ans, trap = st === 'mirror' ? keyOf(slid) : o.trap;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('gallery', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onSold = null, onMissed = null;
      var made = function (stage) { var b = stage.get('buyer'); return b ? b.data.made : null; };
      var path = function (right) {
        var want = menu[index % menu.length], steps = [], cells = [], k;
        if (!demo && paint !== want) steps.push({ tap: 'tab-' + want });
        if (st === 'till') subset(o.coins, right ? o.ans : o.trap).forEach(function (i) { steps.push({ tap: 'k' + i }); });
        else {
          if (st === 'canvas' && right && o.block) { for (k = 0; k < o.block[1]; k++) steps.push({ paint: 'canvas', cells: new Array(o.block[0]).join('.').split('.').map(function (_, c) { return [c, k]; }) }); return steps; }
          if (st === 'mirror') cells = right ? flipped : slid;
          else for (k = 0; k < (right ? o.ans : o.trap); k++) cells.push([k % o.cols, Math.floor(k / o.cols)]);
          steps.push({ paint: 'canvas', cells: cells });
        }
        return steps;
      };

      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      var b = o.block, how = null, lines = null, count = [], n = st === 'till' ? subset(o.coins, o.ans).length : 0; for (var i = 1; b && i <= b[1]; i++) count.push(i * b[0]);
      if (b) {
        how = st === 'canvas' ? ['Tap squares to paint them. First one row: ' + b[0] + ' wide.', { at: 1, say: 'Then more rows, until it is ' + b[1] + ' tall.' }] : ['Every square in the painting costs 1' + unit + '.', { at: 1, say: 'Tap coins until they make the price.' }];
        lines = st === 'canvas' ? [b[0] + ' wide means one row has ' + b[0] + ' squares.', { at: 1, say: b[1] + ' tall means ' + b[1] + ' rows like that. Count by ' + b[0] + '!' }, { at: b[1], say: count.join(', ') + '. ' + b[1] + ' rows of ' + b[0] + ' is ' + o.ans + ', not ' + b[1] + ' + ' + b[0] + '!' }]
          : [b[1] + ' tall means ' + b[1] + ' rows. Every row has ' + b[0] + ' squares.', { at: 1, say: 'Count by ' + b[0] + ': ' + count.join(', ') + '.' }, { at: n, say: 'Every square is 1' + unit + '. So ' + o.ans + ' squares cost ' + o.ans + unit + '.' }];
      }
      return {
        how: how, lines: lines, askNow: function () { return askText; }, comeBack: function () { this.back = true; if (before !== undefined) paint = before; before = undefined; },   // the child still picks the paint after the opening example
        id: 'art' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Show it!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last painting, all by yourself. Then press Show it.'
          : index === 0 ? (menu.length > 1 ? 'Pick your paint. Then make what the visitor asks for and press Show it.' : 'Make what the visitor asks for, then press Show it.')
          : 'A new visitor! Make what they ask for, then press Show it.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'Sold!'),

        setup: function (stage, sk) {
          if (demo) { before = paint; paint = paint || menu[0]; }
          var opener = [], tabs = {}, parts = [], picked = [], frames = [], won = false, wave = 0, grid = null, k;
          var P = function () { return PAINT[paint || menu[0]]; };
          var drop = function (sp) { if (sp) sp.remove(); };
          var mine = function () { return grid ? grid.cells().filter(function (p) { return p[0] >= half; }) : []; };   // the squares the child painted
          var value = function () { return st === 'till' ? picked.reduce(function (t, on, i) { return t + (on ? o.coins[i] : 0); }, 0) : st === 'mirror' ? keyOf(mine()) : mine().length; };

          // far layer: the gallery wall with its frames. Middle: the easel. Near: the floor, the cat and the palette.
          var room = stage.block({ x: 0, y: 0, w: 100, h: 124, color: P().room, round: 0, z: 1 });
          for (k = 0; k < total; k++) frames.push(stage.sprite({ html: frame(sold[k] || ''), w: 12.5, h: 11, x: 50 + (k - (total - 1) / 2) * 15.4, y: 23.6, z: 2, label: 'Frame ' + (k + 1) }));
          stage.sprite({ html: '<svg viewBox="0 0 100 3"><rect width="100" height="1" fill="#d9a441"/></svg>', w: 100, h: 3, x: 50, y: 15.5, z: 2 });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🎨' : '⚪', size: 4.2, x: 96.4 - (total - 1 - k) * 5.6, y: 6.6, z: 6, label: 'Painting ' + (k + 1) });
          var cat = stage.sprite({ emoji: '🐈', size: 6.4, x: 10, y: 110, z: 3 }), stroll = 1;
          sk.every(3600, function () { stroll = -stroll; cat.moveTo(stroll > 0 ? 10 : 24, 110); });
          var pal = stage.sprite({ emoji: '🎨', size: 8, x: 90, y: 106, z: 3, float: true });
          // the visitor and what they ask for
          stage.block({ x: 3, y: 35.5, w: 94, h: 18.5, color: 'rgba(255,255,255,.95)', border: 'border', round: 3.6, z: 2 });
          var buyer = stage.sprite({ id: 'buyer', emoji: guests[index % guests.length], size: 9.5, x: 11, y: 45, z: 5, float: true, label: 'The visitor', data: { made: null } });
          var mood = stage.sprite({ emoji: '💭', size: 4.6, x: 17.5, y: 38.6, z: 6 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: '', x: 58, y: 44.8, w: 74, size: 3.7, z: 3 });
          var live = stage.label({ id: 'live', text: '', x: 50, y: 117.2, size: 3.9, card: true, z: 3 });
          var stand = stage.sprite({ html: easel, w: 60, h: 64, x: 50, y: 84, z: 2 });

          var touched = function () {
            var v = value();
            wave += 1; buyer.data.made = v;
            if (!paint) return;
            feel((st === 'till' ? v > 0 : mine().length > 0) ? '👀' : '💭');
            ask.set(askText);
            live.set(st === 'till' ? 'On the counter: ' + nice(v) + unit : mine().length + (mine().length === 1 ? ' square painted' : ' squares painted'));
          };
          var paintTabs = function () { menu.forEach(function (p) { if (tabs[p]) tabs[p].set({ html: chip(p === paint), w: 13, h: 10.6 }); }); };
          var picture = null, squares = st === 'till' && !solo && o.block, side = squares ? Math.min(34 / squares[0], 28 / squares[1]) : 0, PW = squares ? side * squares[0] + 1.8 : 36, PH = squares ? side * squares[1] + 1.8 : 28, art = function () { return frame(squares ? tiled(P(), squares[0], squares[1]) : scene(P())); };

          // the station is built once. Changing the paint changes the colours around it.
          if (st === 'till') {
            picture = stage.sprite({ html: art(), w: PW, h: PH, x: 50, y: 76, z: 4, kind: 'part', label: 'The painting' }); parts.push(picture);
            o.coins.forEach(function (c, i) {
              picked.push(false);
              parts.push(stage.sprite({ id: 'k' + i, html: tile(nice(c) + unit, false, 3.8), w: 13.4, h: 11, x: 50 + (i - (o.coins.length - 1) / 2) * 15.2, y: 104, z: 9, kind: 'part', label: 'Coin ' + nice(c) + unit,
                tap: function (s) { picked[i] = !picked[i]; s.set({ html: tile(nice(c) + unit, picked[i], 3.8), w: 13.4, h: 11 }).pop(); touched(); } }));
            });
          } else {
            var cell = Math.min(8.4, 56 / o.cols, 40 / o.rows);
            grid = stage.grid({ id: 'canvas', x: 50, y: 82, cols: o.cols, rows: o.rows, cell: cell, color: P().ink, filled: st === 'mirror' ? o.pattern : undefined, locked: st === 'mirror' ? o.pattern : undefined });
            if (st === 'mirror') parts.push(stage.sprite({ html: '<svg viewBox="0 0 2 50" preserveAspectRatio="none"><line x1="1" x2="1" y1="0" y2="50" stroke="#d6453c" stroke-width="1" stroke-dasharray="3 2"/></svg>', w: 2, h: o.rows * (cell + 0.5) + 6, x: 50, y: 82, z: 12 }));
            stage.on('change', function () { if (!won) touched(); });
          }
          var choose = function (p) {
            if (won || paint === p) return;
            paint = p; opener.forEach(drop); opener = [];
            room.set({ color: P().room }); if (grid) grid.el.style.setProperty('--c', P().ink); if (picture) picture.set({ html: art(), w: PW, h: PH });
            parts.forEach(function (t) { t.show(); }); mood.show(); if (grid) grid.el.style.visibility = ''; buyer.pop();
            paintTabs(); touched();
          };
          if (menu.length > 1) menu.forEach(function (p, i) {
            tabs[p] = stage.sprite({ id: 'tab-' + p, html: chip(false), w: 13, h: 10.6, x: 9 + i * 14.6, y: 6.6, z: 6, label: 'Use the ' + PAINT[p].name.toLowerCase() + ' paints', tap: function () { choose(p); } });
            stage.sprite({ emoji: PAINT[p].icon, size: 6.6, x: 9 + i * 14.6, y: 6.4, z: 7 });
          });
          if (paint) { paintTabs(); touched(); }
          else {
            parts.forEach(function (t) { t.hide(); }); mood.hide(); if (grid) grid.el.style.visibility = 'hidden';
            ask.set('Welcome to your gallery! Which paints will you use today?'); live.set('Pick your paints to start.');
            menu.forEach(function (p, i) {
              var x = menu.length === 3 ? 19 + i * 31 : 33 + i * 34;
              opener.push(stage.sprite({ id: 'pick-' + p, html: card, w: 28, h: 32, x: x, y: 82, z: 40, label: 'Use the ' + PAINT[p].name.toLowerCase() + ' paints', tap: function () { choose(p); } }));
              opener.push(stage.sprite({ emoji: PAINT[p].icon, size: 13, x: x, y: 77, z: 41 }));
              opener.push(stage.sprite({ text: PAINT[p].name, plain: true, size: 3.6, x: x, y: 92.5, z: 41 }));
            });
          }

          var mark = function (good) {
            if (demo) return; if (tally[index] === undefined) tally[index] = good;
            var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🎨' }).pop();
          };
          onMissed = function () {
            if (won) return;
            var me = (wave += 1), v = value();
            mark(false); feel('🤔'); buyer.shake(); stand.shake();
            parts.forEach(function (t) { if (t.kind === 'part') t.shake(); });
            if (!paint) return;
            ask.set(solo ? 'Hmm. That is not quite what I asked for.' : st === 'mirror' ? 'Hmm. Fold it on the red line. Would the two sides match?' : v > o.ans ? 'Oh! That is more than I asked for.' : 'Hmm. That is less than I asked for.');
            sk.after(2600, function () { if (me !== wave || won) return; ask.set(askText); });
          };

          onSold = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('😍');
            var last = index === total - 1, fxm = 50 + (index - (total - 1) / 2) * 15.4;
            if (demo) { ask.set('I love it! Sold!'); cat.pop(); return; }   // an example is not hung on the wall
            sold[index] = st === 'till' ? scene(P()) : mini(o.cols, o.rows, grid.cells(), P().ink);
            ask.set(last ? 'I love it! Sold! That was your last painting.' : 'I love it! Sold!');
            // the wow moment: a SOLD stamp, coins from the visitor, and the painting flies up to hang on the wall
            var stamp = stage.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;font-family:Fredoka,sans-serif;font-weight:700;font-size:8.6cqw;color:#d6453c;border:1cqw solid #d6453c;border-radius:2.4cqw;background:rgba(255,255,255,.88)">SOLD!</div>', w: 40, h: 15, x: 50, y: 80, z: 30, turn: -10, label: 'Sold!' }).pop();
            [0, 1, 2, 3].forEach(function (i) { sk.after(110 * i, function () { var coin = stage.sprite({ emoji: '🪙', size: 5, x: 14, y: 46, z: 31 }); coin.moveTo(40 + i * 7, 104); sk.after(420, function () { coin.remove(); }); }); });
            stage.burst(50, 80, ['⭐', '✨', '🪙']); cat.pop(); pal.spin();
            sk.after(900, function () {
              var fly = stage.sprite({ html: frame(sold[index]), w: 30, h: 26, x: 50, y: 80, z: 32 });
              stamp.moveTo(50, 62); fly.moveTo(fxm, 23.6);
              sk.after(360, function () { fly.remove(); frames[index].set({ html: frame(sold[index]), w: 12.5, h: 11 }).pop(); stage.burst(fxm, 23.6, ['✨', '⭐']); });
            });
            if (last) sk.after(2100, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              frames.forEach(function (f, i) { sk.after(110 * i, function () { f.pop(); }); });
              ask.set('A sold out show! ' + first + ' of ' + total + ' paintings right the first time.'); stage.burst(50, 24, ['🎉', '⭐', '🪙']); sk.confetti();
            });
          };
        },

        check: function (stage) { return made(stage) === ans; },
        solution: function () { return path(true); },
        mistakes: [{
          tag: tag,
          when: function (stage) { return made(stage) === trap; },
          say: (st === 'mirror' ? '' : o.trap > o.ans ? 'That is too many. ' : 'That is not enough. ') + str(o.why || (st === 'mirror' ? 'That slid the picture over. A mirror flips it.' : 'Read what the visitor asked for again.')),
          steps: function () { return path(false); }
        }],
        onWin: function () { if (onSold) onSold(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var v = made(stage); return st === 'mirror' ? v !== '' && v != null : v > 0; }
      };
    }

    // a sister round for the opening example and for "Let's do one together": the same kind of problem with other numbers, full help, and nothing in it is counted
    var used = [], sort = function (x) { return x.station; }, sister = function (i, easy) {
      var me = used[i], list = rounds.slice(0, last), back = list.slice(0, i).reverse(), on = list.slice(i + 1), pool = easy ? on.concat(back) : back.concat((rounds[last].alt || []).filter(function (x) { return x !== me; }), on);
      var best = pool.filter(function (x) { return sort(x) === sort(me); })[0], D = build(Object.assign({}, best || me, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = !best; return D;
    };
    var last = rounds.length - 1, before, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { shape(v, 'the last round, variant ' + (k + 1), true); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🖼️', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('gallery', gallery);
})();
