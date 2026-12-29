/* Sidekick game shell: clinic. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, isNum = K.isNum, nice = K.nice, mix = K.mix, chip = K.chip, tile = K.tile, subset = K.subset;

  /* ------------------------------------------------------------------ clinic
     A friendly clinic with a line of patients. Each round is one patient who needs something measured or
     counted out. Treat them and the next one steps up. After the last one the waiting room is empty.
     The child picks who the patients are: pets, toys or robots. That changes the room, the patients and the
     words, never the math. Everything is pretend: syrups have colours, not names.

     Stations, each a different way to make a number:
       bottle  fill a bottle one part a tap.           Round keys: parts, ans, trap, and order [a, b] to ask for a fraction.
       tray    drag things from the jar into the tray. Round keys: stock (how many are in the jar, up to 10), ans, trap.
       scale   put weights on the scale.               Round keys: weights [numbers], ans, trap, unit.
     Every round also takes: station, ask (the problem, in words), why, win, say, hint or hints, tag, and
     groups [how many, in each, 'day'] when the amount is equal groups: then the lessons can say why.
     Game keys: title, emoji, premise, outro, hint or hints, tag, wards (which of 'pets', 'toys', 'robots'), rounds (3 to 6).
     The last round is the solo patient and may be { alt: [...] }. */
  function clinic(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('clinic', 'needs 3 to 6 rounds, got ' + rounds.length);
    var ALL = ['pets', 'toys', 'robots'];
    var menu = ALL.filter(function (w) { return !Array.isArray(spec.wards) || spec.wards.indexOf(w) >= 0; });
    if (!menu.length) fail('clinic', '`wards` must name pets, toys or robots');
    var total = rounds.length, tally = [], ward = menu.length === 1 ? menu[0] : null;
    var INK = '#054a29', fx = function (v) { return Number(v).toFixed(2); };
    var WARD = {
      pets: { icon: '🐶', name: 'Pet vet', who: ['🐶', '🐱', '🐰', '🐹', '🐢', '🦜'], item: '🦴', items: 'treats', wall: 'linear-gradient(#d8f5ea 0%, #bfeedd 80%, #f3e3c3 80%)', trim: '#7fd8b5', liquid: '#6ec3f4' },
      toys: { icon: '🧸', name: 'Toy hospital', who: ['🧸', '🦄', '🦖', '🐧', '🪆', '🐙'], item: '🧵', items: 'spools', wall: 'linear-gradient(#ffe3ee 0%, #ffd0e2 80%, #f6e7b6 80%)', trim: '#ff9cc2', liquid: '#aa6da3' },
      robots: { icon: '🤖', name: 'Robot repair', who: ['🤖', '👾', '🛸', '🚀', '🦾', '🛰️'], item: '🔩', items: 'bolts', wall: 'linear-gradient(#dfe9f7 0%, #c9d8ee 80%, #b9bfcc 80%)', trim: '#8a6fe8', liquid: '#f79256' }
    };
    var card = '<div style="width:100%;height:100%;box-sizing:border-box;background:#ffffff;border:.5cqw solid ' + K.EDGE + ';border-radius:4.5cqw;box-shadow:0 1.1cqw 0 ' + K.EDGE + ';cursor:pointer"></div>';
    var table = function (trim) {
      return '<svg viewBox="0 0 36 22"><rect x="5" y="9" width="3" height="13" rx="1" fill="#9aa6a0"/><rect x="28" y="9" width="3" height="13" rx="1" fill="#9aa6a0"/><rect x="0" y="2" width="36" height="8" rx="3" fill="' + trim + '" stroke="' + K.LINE + '" stroke-width=".8"/><rect x="2" y="3.4" width="32" height="2" rx="1" fill="rgba(255,255,255,.55)"/></svg>';
    };
    var decor = function (trim) {   // far layer: a window, a clock and a height chart on the wall
      return '<svg viewBox="0 0 46 40"><rect x="2" y="4" width="17" height="15" rx="2" fill="#eaf8ff" stroke="#ffffff" stroke-width="1.6"/><line x1="10.5" x2="10.5" y1="4" y2="19" stroke="#ffffff" stroke-width="1.2"/><line x1="2" x2="19" y1="11.5" y2="11.5" stroke="#ffffff" stroke-width="1.2"/>'
        + '<circle cx="36" cy="10" r="6" fill="#ffffff" stroke="' + trim + '" stroke-width="1.4"/><line x1="36" x2="36" y1="10" y2="6.2" stroke="' + K.LINE + '" stroke-width=".9" stroke-linecap="round"/><line x1="36" x2="38.6" y1="10" y2="11.4" stroke="' + K.LINE + '" stroke-width=".9" stroke-linecap="round"/>'
        + '<rect x="0" y="26" width="46" height="2.4" rx="1.2" fill="' + trim + '" opacity=".55"/></svg>';
    };
    var beam = '<svg viewBox="0 0 44 20"><rect x="2" y="2.4" width="40" height="2.2" rx="1.1" fill="' + INK + '"/><circle cx="22" cy="3.5" r="2.4" fill="#ffd45c" stroke="' + K.LINE + '" stroke-width=".8"/>'
      + '<path d="M3 4.6L0 13h12L9 4.6" fill="none" stroke="' + K.LINE + '" stroke-width=".7"/><path d="M-1 13h14a7 5 0 0 1-14 0Z" fill="#ffffff" stroke="' + K.LINE + '" stroke-width=".8"/>'
      + '<path d="M35 4.6L32 13h12L41 4.6" fill="none" stroke="' + K.LINE + '" stroke-width=".7"/><path d="M31 13h14a7 5 0 0 1-14 0Z" fill="#ffffff" stroke="' + K.LINE + '" stroke-width=".8"/></svg>';

    function shape(o, name, solo) {
      var num = function (v) { return typeof v === 'number' && isFinite(v); }, whole = function (v) { return num(v) && v % 1 === 0; };
      if (['bottle', 'tray', 'scale'].indexOf(o.station) < 0) fail('clinic', name + ' needs a `station`: bottle, tray or scale');
      if (!num(o.ans) || !num(o.trap) || o.ans === o.trap) fail('clinic', name + ' needs `ans` and a different `trap`');
      if (o.station === 'bottle') {
        if (!whole(o.parts) || o.parts < 2 || o.parts > 10) fail('clinic', name + ' needs `parts` from 2 to 10');
        if (!whole(o.ans) || o.ans < 1 || o.ans > o.parts || !whole(o.trap) || o.trap < 1 || o.trap > o.parts) fail('clinic', name + ' needs `ans` and `trap` from 1 to `parts`');
        if (o.order != null && !(Array.isArray(o.order) && o.order[0] * o.parts === o.ans * o.order[1])) fail('clinic', name + ': the `order` is not ' + o.ans + ' of ' + o.parts + ' parts');
        if (o.order == null && o.ask == null) fail('clinic', name + ' needs an `order` or an `ask`');
      } else if (o.station === 'tray') {
        if (!whole(o.stock) || o.stock < 3 || o.stock > 10) fail('clinic', name + ' needs `stock` from 3 to 10');
        if (!whole(o.ans) || o.ans < 1 || o.ans > o.stock || !whole(o.trap) || o.trap < 1 || o.trap > o.stock) fail('clinic', name + ' needs `ans` and `trap` from 1 to `stock`');
        if (o.ask == null) fail('clinic', name + ' needs an `ask`');
      } else {
        if (!Array.isArray(o.weights) || o.weights.length < 3 || o.weights.length > 6 || !o.weights.every(function (v) { return num(v) && v > 0; })) fail('clinic', name + ' needs 3 to 6 `weights`');
        if (!subset(o.weights, o.ans) || !subset(o.weights, o.trap)) fail('clinic', name + ' needs weights that can add up to `ans`, and to `trap`');
        if (o.ask == null) fail('clinic', name + ' needs an `ask`');
        if (solo && o.weights.indexOf(o.ans) >= 0) fail('clinic', name + ' can be won with one lucky tap: no single weight may equal the answer');
      }
      if (solo && o.station !== 'scale' && o.ans < 2) fail('clinic', name + ' can be won with one lucky move');
    }

    function build(o, index, solo, name, demo) {
      shape(o, name, solo);
      var st = o.station, ans = o.ans, trap = o.trap, unit = o.unit ? str(o.unit) : '', frac = function (a, b) { return '{' + a + '/' + b + '}'; };
      var askText = o.ask != null ? str(o.ask) : 'Fill the bottle ' + frac(o.order[0], o.order[1]) + ' full.';
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('clinic', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onWell = null, onMissed = null;
      var made = function (stage) { var p = stage.get('patient'); return p ? p.data.made : null; };
      var show = function (v) { return st === 'bottle' ? frac(v, o.parts) : nice(v) + unit; };
      var path = function (value) {
        var want = menu[index % menu.length], steps = [], k;
        if (!demo && ward !== want) steps.push({ tap: 'tab-' + want });
        if (st === 'bottle') steps.push({ tap: 'up', times: value });
        else if (st === 'tray') for (k = 0; k < value; k++) steps.push({ drag: 'd' + k, to: 'tray' });
        else subset(o.weights, value).forEach(function (i) { steps.push({ tap: 'w' + i }); });
        return steps;
      };

      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      var g = o.groups, sum = g ? new Array(g[0] + 1).join(' + ' + g[1]).slice(3) : '', how = null, lines = null;
      if (g) {
        how = st === 'tray' ? ['Drag them from the jar to the tray. One ' + g[2] + ' needs ' + g[1] + '.', { at: g[1], say: 'That was one ' + g[2] + '. We need ' + g[0] + ' of those.' }] : ['Tap a weight. It goes on the scale.', { at: 1, say: 'We need as much as ' + g[0] + ' of ' + g[1] + unit + '.' }];
        lines = ['Every ' + g[2] + ' ' + (st === 'tray' ? 'needs its own ' + g[1] : 'is ' + g[1] + unit) + '. And there are ' + g[0] + '.', { at: st === 'tray' ? g[1] : 1, say: 'That was one ' + g[2] + '. ' + (g[0] === 2 ? 'Now the same again.' : 'Do it ' + g[0] + ' times.') }, { at: st === 'tray' ? ans : g[0], say: sum + ' = ' + ans + '. That is ' + g[0] + ' × ' + g[1] + ', not ' + g[0] + ' + ' + g[1] + '!' }];
      }
      return {
        how: how, lines: lines, askNow: function () { return askText.split('{items}').join(WARD[ward || menu[0]].items); }, comeBack: function () { this.back = true; if (before !== undefined) ward = before; before = undefined; },   // the child still picks the clinic after the opening example
        id: 'patient' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'All done!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last patient, all by yourself. Get it ready, then press All done.'
          : index === 0 ? (menu.length > 1 ? 'Pick your clinic. Then get it ready and press All done.' : 'Get it ready, then press All done.')
          : 'Next patient! Get it ready, then press All done.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'All better! It was ' + show(ans) + '.'),

        setup: function (stage, sk) {
          if (demo) { before = ward; ward = ward || menu[0]; }
          var things = [], opener = [], tabs = {}, picked = [], pills = [], level = 0, won = false, wave = 0, seen = 0, guide = null, tray = null, k;
          var W = function () { return WARD[ward || menu[0]]; };
          var said = function () { return askText.split('{items}').join(W().items); };   // the problem, in this clinic's own words
          var drop = function (sp) { if (sp) sp.remove(); };
          var value = function () { return st === 'bottle' ? level : st === 'tray' ? (tray ? tray.count : 0) : picked.reduce(function (t, on, i) { return t + (on ? o.weights[i] : 0); }, 0); };

          // far layer: the wall and what hangs on it. Middle: the patient on the table. Near: the waiting line.
          var wall = stage.block({ x: 0, y: 0, w: 100, h: 124, color: W().wall, round: 0, z: 1 });
          var hang = stage.sprite({ html: decor(W().trim), w: 46, h: 40, x: 24, y: 36, z: 1 });
          var bench = stage.sprite({ html: table(W().trim), w: 36, h: 22, x: 24, y: 88, z: 3 });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🩹' : '⚪', size: 4.2, x: 96.4 - (total - 1 - k) * 5.6, y: 6.6, z: 6, label: 'Patient ' + (k + 1) });
          var patient = stage.sprite({ id: 'patient', emoji: W().who[index % W().who.length], size: 17, x: 24, y: 68, z: 5, float: true, label: 'The patient', data: { made: null } });
          var line = [];
          for (k = index + 1; k < total; k++) line.push(stage.sprite({ emoji: W().who[k % W().who.length], size: 6.4, x: 7 + (k - index - 1) * 8, y: 113, z: 6 }));
          var plant = stage.sprite({ emoji: '🪴', size: 8, x: 42, y: 99, z: 4 });
          var mood = stage.sprite({ emoji: '💭', size: 6, x: 36, y: 55, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          if (!ward) mood.hide();
          var fish = stage.sprite({ emoji: '🐠', size: 5, x: 8, y: 38.6, z: 2 }), swim = 1;
          sk.every(3000, function () { swim = -swim; fish.turn(swim > 0 ? 0 : 180).moveTo(swim > 0 ? 8 : 38, 38.6); });
          var blink = 1; sk.every(2600, function () { blink = -blink; line.forEach(function (p, i) { p.moveTo(7 + i * 8, 113 + (i % 2 ? blink : -blink) * 0.8); }); plant.turn(blink * 4); });
          if (!ward) patient.hide();
          // the work panel
          stage.block({ x: 47.5, y: 14, w: 51, h: 104.5, color: 'rgba(255,255,255,.94)', border: 'border', round: 3.6, z: 2 });
          var ask = stage.label({ id: 'ask', text: '', x: 73, y: 25.5, w: 46, size: 3.8, z: 3 });
          var live = stage.label({ id: 'live', text: '', x: 73, y: 112.5, size: 4, card: true, z: 3 });
          var GY = 100, GH = 54, GX = 66;
          var liquid = stage.block({ id: 'liquid', x: 56.6, y: GY, w: 18.8, h: 0, color: W().liquid, round: 1.4, z: 5 });

          var clearGuide = function () { drop(guide); guide = null; };
          var touched = function () {
            wave += 1; clearGuide(); patient.data.made = value(); feel(value() ? '👀' : '💭');
            var rig = stage.get('rig'); if (rig && st === 'scale') rig.turn(0);
            if (tray) tray.setLabel('Tray');
            if (!ward) return;
            ask.set(said());
            live.set(st === 'bottle' ? (level ? frac(level, o.parts) + ' full' : 'Tap the dropper to add some.') : st === 'tray' ? value() + ' ' + W().items + ' in the tray' : 'On the scale: ' + nice(value()) + unit);
          };
          var paintTabs = function () { menu.forEach(function (w) { if (tabs[w]) tabs[w].set({ html: chip(w === ward), w: 13, h: 10.6 }); }); };
          var bottle = function () {
            var out = '<rect x="6" y="-8" width="8" height="5" rx="1.2" fill="' + INK + '"/><rect x="7" y="-4" width="6" height="5" fill="rgba(255,255,255,.3)" stroke="' + K.LINE + '" stroke-width="1"/>', i, y;
            for (i = 1; i < o.parts; i++) { y = fx(GH - GH * i / o.parts); out += '<line x1="0" x2="20" y1="' + y + '" y2="' + y + '" stroke="rgba(5,74,41,.3)" stroke-width=".45"/><line x1="0" x2="5" y1="' + y + '" y2="' + y + '" stroke="' + K.LINE + '" stroke-width=".9"/>'; }
            return '<svg viewBox="-1 -9 22 ' + (GH + 10) + '">' + out + '<rect x="0" y="0" width="20" height="' + GH + '" rx="3" fill="rgba(255,255,255,.2)" stroke="' + K.LINE + '" stroke-width="1"/></svg>';
          };
          var move = function (by) {
            var rig = stage.get('rig');
            if (level + by < 0 || level + by > o.parts) { rig.shake(); return; }
            level += by; liquid.set({ y: GY - GH * level / o.parts, h: GH * level / o.parts });
            if (by > 0) { var d = stage.sprite({ emoji: '💧', size: 5, x: 88, y: 60, z: 20 }); d.moveTo(GX, GY - GH * level / o.parts - 3); sk.after(330, function () { d.remove(); }); }
            touched();
          };
          // the station is built once. Changing the clinic changes the room around it.
          if (st === 'bottle') {
            things.push(stage.sprite({ id: 'rig', html: bottle(), w: 22, h: GH + 10, x: GX, y: GY - GH / 2 - 4, z: 6, kind: 'part', label: 'The bottle', tap: function () { move(1); } }));
            things.push(stage.sprite({ id: 'up', html: chip(true, true), w: 17, h: 17, x: 88, y: 60, z: 9, label: 'Add one part', tap: function () { move(1); } }));
            things.push(stage.sprite({ emoji: '💧', size: 8.5, x: 88, y: 60, z: 10 }));
            things.push(stage.sprite({ id: 'down', html: chip(false, true), w: 12.6, h: 12.6, x: 88, y: 84, z: 9, label: 'Take one part out', tap: function () { move(-1); } }));
            things.push(stage.sprite({ emoji: '⬇️', size: 6, x: 88, y: 84, z: 10 }));
          } else if (st === 'tray') {
            stage.zone({ id: 'jar', x: 49.5, y: 37, w: 47, h: 24, look: 'basket', layout: 'flow', label: 'Jar', labelAt: 'top' });
            tray = stage.zone({ id: 'tray', x: 49.5, y: 66, w: 47, h: 37, look: 'tray', layout: 'flow', label: 'Tray', labelAt: 'top', onDrop: function (sp) { sp.pop(); } });
            for (k = 0; k < o.stock; k++) pills.push(stage.sprite({ id: 'd' + k, emoji: W().item, size: 7.8, drag: true, zone: 'jar', kind: 'part', label: 'One of the ' + W().items }));
            stage.on('change', function () { if (!won) touched(); });
          } else {
            things.push(stage.sprite({ id: 'rig', html: beam, w: 44, h: 20, x: 73, y: 52, z: 6, kind: 'part', label: 'The scale' }));
            o.weights.forEach(function (wt, i) {
              picked.push(false);
              things.push(stage.sprite({ id: 'w' + i, html: tile(nice(wt) + unit, false, 3.9), w: 14, h: 11.4, x: 57.5 + (i % 3) * 15.5, y: 76 + Math.floor(i / 3) * 14.5, z: 9, kind: 'part', label: 'Weight ' + nice(wt) + unit,
                tap: function (s) { picked[i] = !picked[i]; s.set({ html: tile(nice(wt) + unit, picked[i], 3.9), w: 14, h: 11.4 }).pop(); touched(); } }));
            });
          }
          var choose = function (w) {
            if (won || ward === w) return;
            ward = w; opener.forEach(drop); opener = [];
            wall.set({ color: W().wall }); hang.set({ html: decor(W().trim), w: 46, h: 40 }); bench.set({ html: table(W().trim), w: 36, h: 22 }); liquid.set({ color: W().liquid });
            patient.set({ emoji: W().who[index % W().who.length] }).show().pop(); mood.show();
            line.forEach(function (p, i) { p.set({ emoji: W().who[(index + 1 + i) % W().who.length] }); });
            pills.forEach(function (p) { p.set({ emoji: W().item }); });
            things.forEach(function (t) { t.show(); }); pills.forEach(function (p) { p.show(); });
            paintTabs(); touched();
          };

          if (menu.length > 1) menu.forEach(function (w, i) {
            tabs[w] = stage.sprite({ id: 'tab-' + w, html: chip(false), w: 13, h: 10.6, x: 9 + i * 14.6, y: 6.6, z: 6, label: 'Open the ' + WARD[w].name.toLowerCase(), tap: function () { choose(w); } });
            stage.sprite({ emoji: WARD[w].icon, size: 6.6, x: 9 + i * 14.6, y: 6.4, z: 7 });
          });
          if (ward) { paintTabs(); touched(); }
          else {
            // no clinic yet: the child chooses who they are looking after
            things.forEach(function (t) { t.hide(); }); pills.forEach(function (p) { p.hide(); });
            ask.set('Good morning! Which clinic are we opening?'); live.set('Pick one to start.');
            menu.forEach(function (w, i) {
              var y = menu.length === 3 ? 48 + i * 22 : 56 + i * 26;
              opener.push(stage.sprite({ id: 'pick-' + w, html: card, w: 44, h: 19, x: 73, y: y, z: 30, label: 'Open the ' + WARD[w].name.toLowerCase(), tap: function () { choose(w); } }));
              opener.push(stage.sprite({ emoji: WARD[w].icon, size: 10, x: 59, y: y, z: 31 }));
              opener.push(stage.sprite({ text: WARD[w].name, plain: true, size: 3.9, x: 80, y: y, z: 31 }));
            });
          }

          var mark = function (good) {
            if (demo) return; if (tally[index] === undefined) tally[index] = good;
            var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🩹' }).pop();
          };
          var miss = function () {
            var mine = (wave += 1), v = value(), rig = stage.get('rig');
            clearGuide(); mark(false); patient.shake(); feel('❓');
            things.forEach(function (t) { if (t.kind === 'part' && t.id !== 'rig') t.shake(); });
            if (!ward) return;
            ask.set(solo ? 'Hmm, not quite ready yet.' : v > ans ? 'Oops, that is too much.' : 'Hmm, that is not enough.');
            if (!solo) {
              // the miss shows on the child's own work: a line on the bottle, a tipped scale
              if (st === 'bottle') guide = stage.sprite({ html: '<svg viewBox="0 0 30 4"><line x1="0" x2="30" y1="2" y2="2" stroke="' + K.LINE + '" stroke-width="1.2" stroke-dasharray="2.4 1.6"/></svg>', w: 30, h: 4, x: GX, y: GY - GH * ans / o.parts, z: 30 });
              if (st === 'scale' && rig) rig.turn(v > ans ? 9 : -9);
              if (st === 'tray' && tray) tray.setLabel(v > ans ? 'Too many' : 'Too few');
            }
            sk.after(2400, function () { if (mine !== wave || won) return; clearGuide(); if (rig && st === 'scale') rig.turn(0); ask.set(said()); });
          };
          onMissed = function () { if (!won) miss(); };

          onWell = function () {
            won = true; wave += 1; clearGuide(); mark(sk.round.attempts <= 1);
            var rig = stage.get('rig'); if (rig && st === 'scale') rig.turn(0);
            ask.set(index === total - 1 ? 'All better! That was the last patient.' : 'All better! Who is next?');
            // the wow moment: a sticker, a happy spin, and the patient hops down and waves from the door
            patient.spin(); feel('💖'); stage.burst(24, 66, ['💖', '⭐', '✨']); line.forEach(function (p, i) { sk.after(120 * i, function () { p.pop(); }); });
            var sticker = stage.sprite({ emoji: '⭐', size: 7, x: 33, y: 58, z: 7 }).pop();
            things.forEach(function (t, i) { if (t.kind === 'part') sk.after(55 * i, function () { t.pop(); }); });
            sk.after(900, function () { patient.float(false); patient.moveTo(40, 110); sticker.moveTo(45, 104); mood.hide(); if (line[0]) line[0].moveTo(24, 106); });
            if (index === total - 1) sk.after(1900, function () {
              var first = tally.filter(function (v) { return v === true; }).length, i;
              drop(sticker); patient.moveTo(8, 112);
              for (i = 0; i < total - 1; i++) (function (i) { sk.after(120 * i, function () { stage.sprite({ emoji: W().who[i % W().who.length], size: 7.5, x: 15 + i * 6.6, y: 112, z: 6 }).pop(); }); })(i);
              ask.set('The waiting room is empty! ' + first + ' of ' + total + ' right the first time.'); stage.burst(24, 100, ['🎉', '⭐', '💖']); sk.confetti();
            });
          };
        },

        check: function (stage) { return made(stage) === ans; },
        solution: function () { return path(ans); },
        mistakes: [{
          tag: tag,
          when: function (stage) { return made(stage) === trap; },
          say: (trap > ans ? 'That is too much. ' : 'That is not enough. ') + str(o.why || 'Read the problem again.'),
          steps: function () { return path(trap); }
        }],
        onWin: function () { if (onWell) onWell(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { return made(stage) > 0; }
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
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🩺', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('clinic', clinic);
})();
