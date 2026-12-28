/* Sidekick game shell: munch. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ munch
     A picky muncher, for naming shapes whatever their size, turn or color. The muncher wears a bib with the one
     shape it eats. Six to eight shapes sit on plates. The child taps every plate the muncher will eat, then feeds it.

       eat:  'tri'                                   what it eats: tri, sq, rect, circ or hex; a solid: cube, cone,
                                                     cyl or ball; or a whole family: 'flat' or 'solid'
       menu: ['tri', 'sq', 'tri small', 'circ', 'tri turn', 'rect']
                                                     each plate: a shape, then any of small, turn, thin
                                                     other shapes for a plate: open (three sides that do not close)
                                                     and curvy (three corners, curved sides)
       name: true                                    the bib shows "?" and the muncher asks by name only ("Feed me
                                                     every square!"), in print and read aloud. Tapping the bib peeks.

     There is no single right tap: every plate that matches must be picked and no other. A miss plays out: plates the
     muncher does not eat are spat back, and a plate that was left is pointed out ("A turned triangle is still a
     triangle!"). The game starts with play: pick a muncher and tickle it three times (`play: false` skips it).
     Something to keep: the muncher goes on the row at the top for every round, and it grows a little with every
     meal it gets first try. The ask is read aloud where the device has a voice, and a speaker button repeats it.

     Teaching fades. `teach: 2` (round 1): a hand points at the next plate to pick. `teach: 1` (round 2): the hand
     shows where to start. After that nothing until a miss.

     Round keys: eat, menu (6 to 8 plates, at least 2 to eat and 2 to leave), name,
                 trap (the plates picked in the known slip, counted from 1, like [1] or [1, 3, 6]),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6).
                 To re-theme: munchers ['🦖', ...] (six).
     The last round is the solo one and may be { alt: [...] }. */
  var WORD = { tri: 'triangle', sq: 'square', rect: 'rectangle', circ: 'circle', hex: 'hexagon', cube: 'cube', cone: 'cone', cyl: 'cylinder', ball: 'ball', flat: 'flat shape', solid: 'solid shape' }, SOLID = { cube: 1, cone: 1, cyl: 1, ball: 1 }, FLAT = { tri: 1, sq: 1, rect: 1, circ: 1, hex: 1 }, TINT = ['#ff8fb1', '#6ec6ff', '#ffc83d', '#58d6c9', '#b48cf2', '#ffa25c', '#8fd16a', '#ff7b6b'];
  var KINDS = { tri: 1, sq: 1, rect: 1, circ: 1, hex: 1, open: 1, curvy: 1, cube: 1, cone: 1, cyl: 1, ball: 1 };
  var fitsEat = function (eat, kind) { return eat === 'flat' ? !!FLAT[kind] : eat === 'solid' ? !!SOLID[kind] : kind === eat; };
  function shape(kind, mods, tint, box) {
    var small = mods.indexOf('small') >= 0, turn = mods.indexOf('turn') >= 0, thin = mods.indexOf('thin') >= 0, k = small ? 0.5 : 1, body, i, pts = [], st = 'fill="' + tint + '" stroke="' + K.LINE + '" stroke-width="' + (2.4 / k).toFixed(1) + '" stroke-linejoin="round"';
    if (kind === 'tri') body = '<polygon points="' + (thin ? '50,8 66,90 34,90' : '50,12 90,84 10,84') + '" ' + st + '/>';
    else if (kind === 'sq') body = '<rect x="18" y="18" width="64" height="64" ' + st + '/>';
    else if (kind === 'rect') body = thin ? '<rect x="6" y="38" width="88" height="24" ' + st + '/>' : '<rect x="8" y="26" width="84" height="48" ' + st + '/>';
    else if (kind === 'circ') body = '<circle cx="50" cy="50" r="38" ' + st + '/>';
    else if (kind === 'hex') { for (i = 0; i < 6; i++) pts.push((50 + 40 * Math.cos(Math.PI / 3 * i)).toFixed(1) + ',' + (50 + 40 * Math.sin(Math.PI / 3 * i)).toFixed(1)); body = '<polygon points="' + pts.join(' ') + '" ' + st + '/>'; }
    else if (kind === 'open') body = '<polyline points="50,12 10,84 90,84 72,52" fill="none" stroke="' + tint + '" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><polyline points="50,12 10,84 90,84 72,52" fill="none" stroke="' + K.LINE + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
    else if (kind === 'cube') body = '<polygon points="50,10 86,28 50,46 14,28" ' + st + '/><polygon points="14,28 50,46 50,90 14,72" ' + st + '/><polygon points="14,28 50,46 50,90 14,72" fill="#000" opacity=".14"/><polygon points="86,28 50,46 50,90 86,72" ' + st + '/><polygon points="86,28 50,46 50,90 86,72" fill="#000" opacity=".3"/>';
    else if (kind === 'cone') body = '<path d="M50 8 L86 76 A36 11 0 0 1 14 76 Z" ' + st + '/><path d="M50 8 L86 76 A36 11 0 0 1 50 87 Z" fill="#000" opacity=".22"/><path d="M14 76 A36 11 0 0 1 86 76" fill="none" stroke="' + K.LINE + '" stroke-width="1.4" stroke-dasharray="4 3" opacity=".6"/>';
    else if (kind === 'cyl') body = '<path d="M18 24 V76 A32 11 0 0 0 82 76 V24 Z" ' + st + '/><path d="M50 35 V87 A32 11 0 0 0 82 76 V24 Z" fill="#000" opacity=".2"/><ellipse cx="50" cy="24" rx="32" ry="11" ' + st + '/><ellipse cx="50" cy="24" rx="32" ry="11" fill="#fff" opacity=".35"/>';
    else if (kind === 'ball') body = '<circle cx="50" cy="50" r="38" ' + st + '/><path d="M82 30 A38 38 0 0 1 24 78 A44 44 0 0 0 82 30Z" fill="#000" opacity=".22"/><ellipse cx="37" cy="34" rx="11" ry="7" fill="#fff" opacity=".7" transform="rotate(-35 37 34)"/>';
    else body = '<path d="M50 12 Q98 40 90 84 Q50 100 10 84 Q2 40 50 12Z" ' + st + '/>';
    var rot = turn ? (kind === 'sq' ? 45 : kind === 'tri' ? 180 : kind === 'rect' ? 90 : 30) : 0;
    return '<svg viewBox="0 0 100 100" style="width:' + box + ';height:' + box + '"><g transform="translate(50 50) rotate(' + rot + ') scale(' + k + ') translate(-50 -50)">' + body + '</g></svg>';
  }
  // the words of the lesson: what makes the shape, what may change about it, and why a look-alike stays on its plate
  var IDEA = { tri: 'A triangle has 3 straight sides and 3 corners.', sq: 'A square has 4 sides, all the same length.', rect: 'A rectangle has 4 sides and 4 square corners.', circ: 'A circle is round. It has no corners at all.', hex: 'A hexagon has 6 straight sides.',
    cube: 'A cube is solid, like a box. You can hold it.', ball: 'A ball is solid and round. You can roll it.', cone: 'A cone is solid. It has one point, like a party hat.', cyl: 'A cylinder is solid, like a can.', flat: 'Flat shapes lie down, like paper.', solid: 'Solid shapes are not flat. You could hold them.' };
  function tell(r) {
    var w = WORD[r.eat], an = (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w, good = r.items.filter(function (it, i) { return r.good[i]; }), rest = r.items.filter(function (it, i) { return !r.good[i]; }), has = function (k) { return rest.some(function (it) { return it.kind === k; }); }, l = [IDEA[r.eat]], i, m, twin = { cube: 'sq', ball: 'circ', cone: 'tri', cyl: 'rect' }[r.eat];
    for (i = 1; i < good.length && l.length < 2; i++) {
      m = good[i].mods; if (!m.length || r.eat === 'flat' || r.eat === 'solid') continue;
      l.push({ at: i, say: m.length > 1 ? (m.indexOf('thin') >= 0 ? 'Skinny' : 'Tiny') + ' and turned? Still ' + an + '!' : m[0] === 'turn' ? 'Tip your head! A turned ' + w + ' is still ' + an + '.' : m[0] === 'small' ? 'A tiny ' + w + ' is still ' + an + '.' : 'A skinny ' + w + ' is still ' + an + '.' });
    }
    if (r.eat === 'flat' || r.eat === 'solid') l.push({ at: 1, say: r.eat === 'flat' ? 'It has just one color. No dark side!' : 'See the darker side? That shows it is solid.' });
    m = has('open') ? (has('curvy') ? 'One is open. One has curvy sides. They stay.' : 'One has an open side, so it stays.') : has('curvy') ? 'The curvy one stays. Its sides are not straight.' : twin && has(twin) ? 'The ' + WORD[twin] + ' is flat like paper, so it stays.' : r.eat === 'flat' ? 'The ' + WORD[rest[0].kind] + ' is solid, so it stays.' : r.eat === 'solid' ? 'The ' + WORD[rest[0].kind] + ' is flat, so it stays.'
      : r.eat === 'sq' && has('rect') ? 'The rectangle has 2 long sides, so it stays.' : r.eat === 'circ' ? 'The others have corners, so they stay.' : r.eat === 'hex' ? 'The circle has no sides, so it stays.' : r.eat === 'tri' ? 'The others do not have 3 sides, so they stay.' : 'No 4 square corners? Then it stays on the plate.';
    return l.concat([{ at: good.length, say: m }]);
  }
  function munch(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('munch', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], kind = 0, fed = 0, PETS = K.themed(spec.munchers, ['🦖', '🐸', '🐻', '🦊', '🐷', '🤖']);

    function read(o, name) {
      if (!WORD[o.eat]) fail('munch', name + ' needs `eat`: tri, sq, rect, circ, hex, cube, cone, cyl, ball, flat or solid');
      if (!Array.isArray(o.menu) || o.menu.length < 6 || o.menu.length > 8) fail('munch', name + ' needs a `menu` of 6 to 8 plates');
      var items = o.menu.map(function (t) { var w = String(t).split(/\s+/); if (!KINDS[w[0]]) fail('munch', name + ' has a plate it cannot draw: ' + t); if (o.eat === 'rect' && w[0] === 'sq') fail('munch', name + ': leave squares off a rectangle menu, a square is a rectangle too'); return { kind: w[0], mods: w.slice(1) }; });
      var good = items.map(function (it) { return fitsEat(o.eat, it.kind); }), n = good.filter(Boolean).length;
      if (n < 2 || items.length - n < 2) fail('munch', name + ' needs at least 2 plates to eat and 2 to leave');
      var trap = Array.isArray(o.trap) ? o.trap.slice().sort(function (a, b) { return a - b; }) : [];
      if (!trap.length || trap.some(function (v) { return v % 1 || v < 1 || v > items.length; }) || String(trap) === String(good.map(function (g, i) { return g ? i + 1 : 0; }).filter(Boolean))) fail('munch', name + ' needs a `trap`: the plates picked in the known slip (from 1), and not the right set');
      return { eat: o.eat, items: items, good: good, trap: trap, name: !!o.name };
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false, me = null; if (!demo) used[index] = o;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = !demo && index === 0 && !solo && spec.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('munch', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), word = WORD[r.eat];
      var askFor = function () { return str(o.ask || 'Feed me every ' + word + '!'); };
      var steps = function (slip) { var out = gate0 && !again ? [{ tap: 'pick1' }, { tap: 'play', times: 3 }] : []; r.items.forEach(function (it, i) { if (slip ? r.trap.indexOf(i + 1) >= 0 : r.good[i]) out.push({ tap: 'f' + (i + 1) }); }); return out; };
      me = {
        gated: gate0, askNow: askFor, comeBack: function () { again = true; this.back = true; },
        how: [r.name ? 'The muncher asks for a shape by name.' : r.eat === 'flat' || r.eat === 'solid' ? 'Today the muncher eats only ' + r.eat + ' shapes.' : 'The muncher eats only the shape on its bib.', { at: 1, say: 'Tap every ' + word + '. Leave the others!' }], lines: tell(r),
        id: 'munch' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Feed!', scene: 'paper', height: 108,
        say: o.say || (solo ? 'Last meal. You can do it!' : (gate0 ? 'Pick a muncher. Tickle it! Then tap' : 'Tap') + (r.name ? ' every shape the muncher asks for.' : ' every shape that matches its bib.')),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.eat === 'flat' || r.eat === 'solid' ? 'Yes! Every ' + word + '.' : 'Yes! Every ' + word + ', big or small, any way up.')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, step = gate ? 0 : 2, tickles = 0, peek = !r.name || again || !!demo, on = r.items.map(function () { return false; }), moved = false, won = false, wave = 0, k, n = r.items.length, cols = 4, rows = Math.ceil(n / cols);
          var started = function () { return step === 2; };
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#fff6d8 0%, #ffe9b0 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🧑‍🍳', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The cook' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick a muncher!', 'Tickle it! Tap 3 times.'];
          var ask = stage.label({ id: 'ask', text: started() ? askFor() : LINES[step], x: 53, y: 15.5, w: 62, size: 4.4, z: 5 });
          K.ear(stage, function () { return started() ? askFor() : LINES[step]; }); if (started()) K.speak(askFor());
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { key: '', moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : PETS[kind], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Meal ' + (k + 1) });
          var mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
          var px = function (i) { var inRow = Math.min(cols, n - Math.floor(i / cols) * cols); return 50 + ((i % cols) - (inRow - 1) / 2) * 23; }, py = function (i) { return 38 + Math.floor(i / cols) * 23; };
          var plate = function (i) { return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:' + (on[i] ? '#d8f5c8' : '#ffffff') + ';border:' + (on[i] ? '1cqw solid #2f9e44' : '.5cqw solid #c9b98a') + ';display:flex;align-items:center;justify-content:center;cursor:pointer">' + shape(r.items[i].kind, r.items[i].mods, TINT[(i * 3 + index) % TINT.length], '78%') + '</div>'; };
          var plates = r.items.map(function (it, i) { return stage.sprite({ id: 'f' + (i + 1), html: plate(i), w: 21, h: 21, x: px(i), y: py(i), z: 6, hidden: gate, label: 'Plate ' + (i + 1), tap: function (sp) {
            if (won || !started()) return; on[i] = !on[i]; moved = true; wave += 1; ask.set(askFor()); sound(on[i] ? 'pop' : 'tick'); draw(); sp.pop();
          } }); });
          var petY = 38 + rows * 23 + 6;
          var pet = stage.sprite({ id: 'play', emoji: PETS[kind], size: Math.min(19, 13 + fed * 1.5), x: 38, y: petY, z: 7, hidden: gate, label: 'Your muncher', tap: function (sp) {
            if (step !== 1) { if (!won) sp.pop(); return; }
            tickles += 1; sp.shake(); sound('pop'); stage.burst(38, petY - 9, ['😋']);
            if (tickles >= 3) { step = 2; pet.el.classList.remove('lk-big'); sound('ding'); feel('😍'); plates.forEach(function (q) { q.show(); }); bib.show(); ask.set(askFor()); K.speak(askFor()); if (me.started) me.started(); } draw();
          } });
          var bibHtml = function () { return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:3cqw;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .7cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font:700 9cqw/1 Fredoka,sans-serif;color:' + INK + (peek ? '' : ';cursor:pointer') + '">' + (peek ? shape(r.eat === 'flat' ? 'sq' : r.eat === 'solid' ? 'cube' : r.eat, [], '#ffd45c', '82%') : '?') + '</div>'; };
          var bib = stage.sprite({ id: 'bib', html: bibHtml(), w: 17, h: 17, x: 62, y: petY, z: 7, hidden: gate, label: peek ? 'The bib shows a ' + word : 'The bib is hidden. Tap to peek.', tap: function (sp) { if (peek || won || !started()) return; peek = true; sp.set({ html: bibHtml(), w: 17, h: 17 }); sp.pop(); sound('pop'); } });
          if (gate) pet.el.classList.add('lk-big');   // big until it has been tickled
          var dots = [];
          if (gate) PETS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 60, z: 12, label: 'Pick this muncher', tap: function () {
              if (step !== 0) return; kind = i; step = 1; dots.forEach(function (dd) { dd.hide(); }); pet.set({ emoji: PETS[kind] }); pet.show(); pet.pop(); sound('ding'); ask.set(LINES[1]); draw();
            } }));
          });
          var draw = function () {
            plates.forEach(function (sp, i) { sp.set({ html: plate(i), w: 21, h: 21 }); });
            state.data.key = on.map(function (v, i) { return v ? i + 1 : 0; }).filter(Boolean).join(','); state.data.moved = on.some(Boolean); state.data.started = started();
            var at = null, i, next = -1;
            if (!solo && !won) {
              for (i = 0; i < n && next < 0; i++) if (on[i] !== r.good[i]) next = i;
              if (step === 0) at = [15, 68]; else if (step === 1) at = [43, petY + 8];
              else if (teach >= 2) { if (next >= 0) at = [px(next) + 4, py(next) + 8]; }
              else if (teach >= 1 && !moved) at = [px(0) + 4, py(0) + 8];
            }
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            wave += 1; mark(false); sound('no'); feel('🤔'); host.shake();
            var bad = [], left = [], i, it, why;
            for (i = 0; i < n; i++) { if (on[i] && !r.good[i]) bad.push(i); if (!on[i] && r.good[i]) left.push(i); }
            bad.forEach(function (j) { on[j] = false; }); if (!peek) { peek = true; bib.set({ html: bibHtml(), w: 17, h: 17 }); bib.pop(); } draw(); bad.forEach(function (j) { plates[j].shake(); }); left.forEach(function (j) { plates[j].pop(); });
            if (bad.length) { pet.shake(); stage.burst(38, petY - 9, ['🥵']); it = r.items[bad[0]]; why = it.kind === 'open' ? 'That one is not closed.' : it.kind === 'curvy' ? 'Those sides are curved.' : r.eat === 'flat' ? 'A ' + WORD[it.kind] + ' is solid.' : r.eat === 'solid' ? 'A ' + WORD[it.kind] + ' is flat.' : 'That is a ' + WORD[it.kind] + '.'; ask.set(solo ? 'Yuck! Not that one!' : 'Yuck! ' + why); }
            else { it = r.items[left[0]]; hand.show(); hand.moveTo(px(left[0]) + 4, py(left[0]) + 8); ask.set(solo ? 'Still hungry! Look again.' : r.eat === 'flat' || r.eat === 'solid' ? 'Still hungry! A ' + WORD[it.kind] + ' is ' + r.eat + ' too!' : 'Still hungry! A ' + (it.mods.indexOf('turn') >= 0 ? 'turned ' : it.mods.indexOf('small') >= 0 ? 'tiny ' : it.mods.indexOf('thin') >= 0 ? 'skinny ' : '') + word + ' is still a ' + word + '!'); }
            state.data.moved = on.some(Boolean);
          };
          onDone = function () {
            won = true; wave += 1; if (!demo) { mark(sk.round.attempts <= 1); if (sk.round.attempts <= 1) fed += 1; } feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker && !demo) sticker.set({ emoji: PETS[kind] }).pop();
            plates.forEach(function (sp, i) { if (r.good[i]) { sp.el.style.transition = 'left .6s ease-in, top .6s ease-in, opacity .6s'; sp.moveTo(38, petY); sp.el.style.opacity = '0'; } });
            sk.after(650, function () { pet.set({ size: Math.min(19, 13 + fed * 1.5) + 1.5 }); pet.spin(); stage.burst(38, petY - 8, ['😋', '✨']); var burp = stage.label({ text: 'BURP!', x: 20, y: petY - 9, w: 24, size: 5.4, z: 20 }); sound('pop'); sk.after(1300, function () { burp.set(''); }); });
            ask.set('Yum! Every ' + word + '!'); if (demo) return; K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1900, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('All full! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', PETS[kind], '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.key === r.good.map(function (g, i) { return g ? i + 1 : 0; }).filter(Boolean).join(',')); },
        solution: function () { return steps(false); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.key === r.trap.join(',')); },
          say: str(o.why || (SOLID[r.eat] || r.eat === 'flat' || r.eat === 'solid') && 'Flat shapes are like paper. Solid shapes you could hold in your hand.' || 'Count the sides and corners. Size, color and which way up do not change the shape.'),
          steps: function () { return steps(true); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
      return me;
    }
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { read(x, 'the last round, variant ' + (j + 1)); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for the lesson: the same shape to eat, or else the round itself
    var sister = function (i, easy) {
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }).map(function (o) { return Object.assign({}, o, { name: mine.name }); }).sort(function (a, b) { var w = function (o) { return o.menu.length; }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return o.eat + !!o.name; }) || by(function (o) { return easy ? !!o.name : o.eat; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🦖', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🦖', rounds: made };
  }
  S.shell.add('munch', munch);
})();
