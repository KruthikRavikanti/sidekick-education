/* Sidekick game shell: recycle. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str;

  /* ------------------------------------------------------------------ recycle
     Clean-up crew. A place is covered in litter. Each round a batch of pieces rolls in on the belt, and every
     piece has something written on it. The child drags each one into the bin it belongs in. When the whole
     batch is sorted right, the truck hauls it away and the place gets a little cleaner: one piece of litter
     goes and a plant or an animal comes back. After the last batch the place is spotless.
     A miss does not end the batch. In a guided round the bins spit back only the pieces that did not belong, so the child fixes those and keeps the rest.
     Tapping the sign changes the place: park, beach or pond. That is the child's own choice.

     Round keys: bins [2 or 3 labels], items [[label, bin number], ...] (4 to 8 pieces, bins count from 0),
                 trap [label, bin number]: the known slip, one piece in another bin while the rest are right.
                 ask, why, win, say, hint or hints, tag.
     peek: 'pie' (on a round or on the game) adds a Look closer box beside the ranger. It is help the child can reach
     for: drop a fraction piece in and it is drawn on a circle with a red line at half. Not shown in the last round.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, rounds (3 to 6).
     The last round is the solo batch and may be { alt: [...] }. */
  function recycle(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('recycle', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], spot = 0, INK = '#054a29';
    var SPOTS = [
      { name: 'Park', icon: '🌳', land: 'linear-gradient(#bfe6ff 0%, #e6f6ff 17%, #8fd28f 17%, #7cc47d 33%, #f3efe2 33%)', friends: ['🦆', '🌷', '🐿️', '🦋', '🐇', '🐞'] },
      { name: 'Beach', icon: '🏖️', land: 'linear-gradient(#aee3ff 0%, #6fc8f2 14%, #3f93d2 20%, #f6e2a8 20%, #f1d792 33%, #f3efe2 33%)', friends: ['🦀', '🐚', '🐢', '🦩', '🐬', '⭐'] },
      { name: 'Pond', icon: '🪷', land: 'linear-gradient(#cfeede 0%, #e6f7ee 12%, #6ec3f4 12%, #58b0e6 26%, #8fd28f 26%, #7cc47d 33%, #f3efe2 33%)', friends: ['🐸', '🪷', '🐟', '🦢', '🐌', '🦆'] }
    ];
    var LITTER = ['🥤', '🥫', '📰', '🧃', '👟', '🛞'], TINT = ['sun', 'sky', 'mint', 'coral', 'sand', 'lime', 'berry', 'orange'];
    var belt = '<svg viewBox="0 0 100 16" preserveAspectRatio="none"><rect x="0" y="1" width="100" height="14" rx="7" fill="#4a4a55"/><rect x="2" y="3" width="96" height="10" rx="5" fill="#6b6b78"/>'
      + Array.apply(null, Array(12)).map(function (_, i) { return '<rect x="' + (4 + i * 8) + '" y="3" width="1" height="10" fill="#585864"/>'; }).join('') + '</svg>';

    function shape(o, name) {
      if (!Array.isArray(o.bins) || o.bins.length < 2 || o.bins.length > 3) fail('recycle', name + ' needs 2 or 3 `bins`');
      if (!Array.isArray(o.items) || o.items.length < 4 || o.items.length > 8) fail('recycle', name + ' needs 4 to 8 `items`');
      var labels = o.items.map(function (it) { if (!Array.isArray(it) || it.length !== 2 || typeof it[1] !== 'number' || it[1] % 1 || it[1] < 0 || it[1] >= o.bins.length) fail('recycle', name + ' has an item that is not [label, bin number]'); return str(it[0]); });
      if (labels.some(function (l, i) { return labels.indexOf(l) !== i; })) fail('recycle', name + ' has two items with the same label');
      o.bins.forEach(function (b, k) { if (!o.items.some(function (it) { return it[1] === k; })) fail('recycle', name + ' has an empty bin: "' + b + '"'); });
      var t = o.trap, i = Array.isArray(t) ? labels.indexOf(str(t[0])) : -1;
      if (i < 0 || typeof t[1] !== 'number' || t[1] % 1 || t[1] < 0 || t[1] >= o.bins.length || t[1] === o.items[i][1]) fail('recycle', name + ' needs a `trap`: [an item label, a bin it does not belong in]');
    }

    function build(o, index, solo, name, demo) {
      shape(o, name);
      var n = o.items.length, bins = o.bins.length, slipAt = o.items.map(function (it) { return str(it[0]); }).indexOf(str(o.trap[0]));
      var right = o.items.map(function (it) { return it[1]; }), slipped = right.map(function (b, i) { return i === slipAt ? o.trap[1] : b; });
      var ans = right.join(''), trap = slipped.join(''), askText = str(o.ask || 'Sort every piece into the right bin.');
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('recycle', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onHaul = null, onMissed = null;
      var made = function (stage) { var r = stage.get('ranger'); return r ? r.data.made : null; };
      var path = function (where) { return where.map(function (b, i) { return { drag: 'i' + i, to: 'bin' + b }; }); };

      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      // when the bins are "less" and "more than one half" and there is a Look closer box, the hand first drops a piece in there
      var look = (o.peek || spec.peek) === 'pie', two = [0, 1].map(function (i) { var m = /^\{(\d+)\/(\d+)\}$/.exec(str(o.items[i][0])); return m ? [+m[1], +m[2], m[0]] : null; }), halves = bins === 2 && o.bins.every(function (b) { return /\{1\/2\}/.test(b); }) && two[0] && two[1] && look;
      var tell2 = function (f) { return 'Half of ' + f[1] + ' is ' + Math.floor(f[1] / 2) + (f[1] % 2 ? ' and a half' : '') + '. ' + f[0] + ' is ' + (2 * f[0] < f[1] ? 'less.' : 'more!'); };
      var how = halves ? ['Not sure? Drop a piece in the Look closer box.', { at: 1, say: two[0][2] + ' is ' + (2 * two[0][0] < two[0][1] ? 'less than half. It goes left.' : 'more than half. It goes right.') }, { at: 2, say: two[1][2] + ' is ' + (2 * two[1][0] < two[1][1] ? 'less than half. It goes left.' : 'more than half. It goes right.') }] : null;
      var lines = halves ? ['Is ' + two[0][2] + ' less or more than half? Let us look closer.', { at: 1, say: 'The red line is half. ' + tell2(two[0]) }, { at: 2, say: 'Now ' + two[1][2] + '. ' + tell2(two[1]) }, { at: 3, say: 'Same trick for all: halve the bottom, check the top.' }] : null;
      return {
        how: how, lines: lines, askNow: function () { return askText; },
        id: 'batch' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Haul it away!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last batch, all by yourself. Sort every piece, then press Haul it away.'
          : index === 0 ? 'Drag each piece into the bin where it belongs. Then press Haul it away.'
          : 'A new batch! Sort every piece, then press Haul it away.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'All sorted!'),

        setup: function (stage, sk) {
          var P = function () { return SPOTS[spot]; }, zones = [], pieces = [], litter = [], friends = [], won = false, wave = 0, k;
          var where = function () { return pieces.map(function (p) { var z = p.zone; return z && z.indexOf('bin') === 0 ? z.slice(3) : '-'; }).join(''); };
          // the place being cleaned. What is left to pick up lies on the ground, and what has come back lives here.
          var land = stage.block({ x: 0, y: 0, w: 100, h: 124, color: P().land, round: 0, z: 1 });
          var sx = function (i) { return 30 + i * (62 / Math.max(1, total - 1)); };
          for (k = 0; k < total; k++) {
            if (k < index) friends.push(stage.sprite({ emoji: P().friends[k % P().friends.length], size: 6.4, x: sx(k), y: 30 + (k % 2) * 4, z: 3, float: true }));
            else litter.push(stage.sprite({ emoji: LITTER[k % LITTER.length], size: 5.4, x: sx(k), y: 31 + (k % 2) * 4, z: 3, turn: (k % 2 ? 24 : -18) }));
          }
          var sun = stage.sprite({ html: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.4" fill="#ffe066"/></svg>', w: 8, h: 8, x: 88, y: 7, z: 1, float: true });
          var sign = stage.sprite({ id: 'sign', html: '', w: 22, h: 10.4, x: 13, y: 8, z: 6, label: 'Change the place', tap: function (s) { spot = (spot + 1) % SPOTS.length; land.set({ color: P().land }); friends.forEach(function (f, i) { f.set({ emoji: P().friends[i % P().friends.length] }); }); paintSign(); s.pop(); } });
          var paintSign = function () { sign.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;font-family:Fredoka,sans-serif;font-weight:600;font-size:3.6cqw;color:' + INK + ';background:#fff;border:.4cqw solid ' + K.EDGE + ';border-radius:2.6cqw;box-shadow:0 .8cqw 0 ' + K.EDGE + ';cursor:pointer">' + P().name + ' ⟳</div>', w: 22, h: 10.4 }); };
          paintSign();
          // the ranger, the belt and the bins
          var peek = !solo && (o.peek || spec.peek) === 'pie';
          stage.block({ x: 3, y: 41.5, w: peek ? 63 : 94, h: 15, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 2 });
          var ranger = stage.sprite({ id: 'ranger', emoji: '🦝', size: 8.5, x: 11, y: 49, z: 5, float: true, label: 'The ranger', data: { made: null } });
          var mood = stage.sprite({ emoji: '💭', size: 4.4, x: 17, y: 43.6, z: 6 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: peek ? 41.5 : 57, y: 49, w: peek ? 44 : 74, size: peek ? 3.5 : 3.8, z: 3 });
          stage.sprite({ html: belt, w: 96, h: 15.5, x: 50, y: 66, z: 2 });
          stage.zone({ id: 'belt', x: 5, y: 59.4, w: 90, h: 13.2, look: 'ghost', layout: 'row', showLabel: false });
          var bw = bins === 2 ? 44 : 29.4;
          o.bins.forEach(function (label, b) {
            zones.push(stage.zone({ id: 'bin' + b, x: 4 + b * (bw + (bins === 2 ? 4 : 1.9)), y: 81, w: bw, h: 30, look: 'basket', layout: 'flow', label: str(label), labelAt: 'top', color: ['mint', 'sky', 'sun'][b], onDrop: function (sp) { sp.pop(); } }));
          });
          sk.shuffle(o.items.map(function (it, i) { return i; })).forEach(function (i) { /* belt order is mixed up, ids stay with the piece */
            pieces[i] = stage.sprite({ id: 'i' + i, shape: 'rect', w: 10.4, h: 10.4, color: TINT[i % TINT.length], caption: str(o.items[i][0]), size: 3.7, drag: true, zone: 'belt', kind: 'piece', label: 'A piece marked ' + str(o.items[i][0]) });
          });
          // the look-closer box: help the child can reach for. Drop a piece in and it is drawn on a circle, with half marked.
          var pieOf = function (text) {
            var m = /^\{(\d+)\/(\d+)\}$/.exec(str(text)), a = m ? +m[1] : 0, b = m ? +m[2] : 0, R = 9, out = '', i, pt = function (k) { var t = k * 2 * Math.PI / b; return (Math.sin(t) * R).toFixed(2) + ' ' + (-Math.cos(t) * R).toFixed(2); };
            if (!m || b < 2 || b > 16 || a > b) return '<svg viewBox="-10 -10 20 20"><circle r="9" fill="#fff" stroke="#9db8e8" stroke-width=".7" stroke-dasharray="1.6 1.4"/><text y="2.6" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="7" fill="#9db8e8">?</text></svg>';
            out += '<circle r="' + R + '" fill="#fff"/>';
            for (i = 0; i < a; i++) out += '<path d="M0 0L' + pt(i) + 'A' + R + ' ' + R + ' 0 0 1 ' + pt(i + 1) + 'Z" fill="#7cc47d"/>';
            for (i = 0; i < b; i++) out += '<line x1="0" y1="0" x2="' + pt(i).split(' ')[0] + '" y2="' + pt(i).split(' ')[1] + '" stroke="' + K.LINE + '" stroke-width=".35"/>';
            out += '<circle r="' + R + '" fill="none" stroke="' + K.LINE + '" stroke-width=".7"/><line x1="0" y1="-10" x2="0" y2="10" stroke="#d6453c" stroke-width=".8" stroke-dasharray="1.5 1.1"/>';
            return '<svg viewBox="-10 -10 20 20">' + out + '</svg>';
          };
          var pie = null;
          if (peek) {
            stage.block({ x: 67.5, y: 37.6, w: 29.5, h: 18.9, color: '#eef6ff', border: '#3f93d2', round: 3.6, z: 2 });
            stage.label({ text: 'Look closer', x: 82.2, y: 35.8, size: 2.7, card: true, z: 6 });
            stage.sprite({ html: '<svg viewBox="0 0 12 12"><rect x=".6" y=".6" width="10.8" height="10.8" rx="2" fill="#fff" stroke="#3f93d2" stroke-width=".5" stroke-dasharray="1.4 1.1"/><text x="6" y="7.4" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="2.3" fill="#3f93d2">drop here</text></svg>', w: 11, h: 11, x: 73.7, y: 49, z: 3 }).el.style.pointerEvents = 'none';
            stage.zone({ id: 'peek', x: 67.9, y: 42.9, w: 11.6, h: 12.2, look: 'ghost', layout: 'row', showLabel: false, capacity: 1, swap: true, onDrop: function (sp) { sp.pop(); } });
            pie = stage.sprite({ html: pieOf(''), w: 16.6, h: 16.6, x: 88, y: 47.2, z: 4, label: 'The piece drawn on a circle. The red line is half.' }); pie.el.style.pointerEvents = 'none';
          }
          var shown = null, lookAt = function () { if (!pie) return; var p = pieces.filter(function (q) { return q.zone === 'peek'; })[0], i = p ? pieces.indexOf(p) : -1; if (i === shown) return; shown = i; pie.set({ html: pieOf(i < 0 ? '' : o.items[i][0]), w: 16.6, h: 16.6 }); if (i >= 0) pie.pop(); };
          var live = stage.label({ id: 'live', text: '', x: 50, y: 119, size: 3.6, card: true, z: 3 });
          var touched = function () {
            var w = where(), done = w.replace(/-/g, '').length;
            wave += 1; ranger.data.made = w; ranger.data.done = done === n;
            feel(done ? '👀' : '💭'); ask.set(askText); live.set(done + ' of ' + n + ' sorted');
          };
          stage.on('change', function () { lookAt(); if (!won) touched(); });
          touched(); feel('💭');

          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), w = where(), off = pieces.filter(function (p, i) { return w.charAt(i) !== String(right[i]); });
            mark(false); feel('🤔'); ranger.shake();
            if (solo) { ask.set('Hmm. Something is not in its own bin yet.'); pieces.forEach(function (p) { p.shake(); }); }
            else {
              // the bins spit back only what does not belong, so the miss lands on those pieces and nothing else
              off.forEach(function (p, i) { sk.after(120 * i, function () { p.place('belt'); p.shake(); }); });
              ask.set(off.length === 1 ? 'One piece came back. Where does it really go?' : off.length + ' pieces came back. Where do they really go?');
              sk.after(140 * off.length + 80, function () { if (!won) { ranger.data.made = where(); ranger.data.done = false; live.set((n - off.length) + ' of ' + n + ' sorted'); } });
            }
            sk.after(2800, function () { if (mine !== wave || won) return; ask.set(askText); });
          };
          onHaul = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('🎉');
            var last = index === total - 1, gone = litter[0], lx = sx(index);
            ask.set(last ? 'Sorted! That was the very last batch.' : 'Sorted! The truck is on its way.');
            // the wow moment: the truck rolls through, the litter is gone and something living comes back
            pieces.forEach(function (p, i) { sk.after(50 * i, function () { p.pop(); }); });
            if (demo) { ask.set('Sorted! Every piece is in its bin.'); return; }   // in an example the truck stays home
            var truck = stage.sprite({ emoji: '🚛', size: 16, x: -14, y: 96, z: 30 }); sk.after(120, function () { truck.moveTo(50, 96); });
            sk.after(760, function () { pieces.forEach(function (p) { p.hide(); }); truck.moveTo(120, 96); stage.burst(50, 94, ['♻️', '✨', '⭐']); });
            sk.after(900, function () {
              if (gone) { gone.spin(); sk.after(300, function () { gone.remove(); friends.push(stage.sprite({ emoji: P().friends[index % P().friends.length], size: 6.4, x: lx, y: 30 + (index % 2) * 4, z: 3, float: true }).pop()); stage.burst(lx, 30, ['✨', '🌱']); }); }
            });
            if (last) sk.after(2100, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              stage.sprite({ emoji: '🌈', size: 26, x: 60, y: 16, z: 2 }).pop(); sun.pop(); friends.forEach(function (f, i) { sk.after(100 * i, function () { f.pop(); }); });
              ask.set('The ' + P().name.toLowerCase() + ' is spotless! ' + first + ' of ' + total + ' batches right the first time.'); stage.burst(50, 24, ['🎉', '⭐', '♻️']); sk.confetti();
            });
          };
        },

        check: function (stage) { return made(stage) === ans; },
        solution: function () { return (demo && halves ? [{ drag: 'i0', to: 'peek' }] : []).concat(path(right)); },
        mistakes: [{
          tag: tag,
          when: function (stage) { return made(stage) === trap; },
          say: str(o.why || 'One piece is in a bin where it does not belong. Look at it again.'),
          steps: function () { return path(slipped); }
        }],
        onWin: function () { if (onHaul) onHaul(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var r = stage.get('ranger'); return !!(r && r.data.done); }
      };
    }

    // a sister round for the opening example and for "Let's do one together": the same kind of problem with other numbers, full help, and nothing in it is counted
    var used = [], sort = function (x) { return x.bins.join(); }, sister = function (i, easy) {
      var me = used[i], list = rounds.slice(0, last), back = list.slice(0, i).reverse(), on = list.slice(i + 1), pool = easy ? on.concat(back) : back.concat((rounds[last].alt || []).filter(function (x) { return x !== me; }), on);
      var best = pool.filter(function (x) { return sort(x) === sort(me); })[0], D = build(Object.assign({}, best || me, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = !best; return D;
    };
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { shape(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    return { demo: sister, title: spec.title, emoji: spec.emoji || '♻️', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('recycle', recycle);
})();
