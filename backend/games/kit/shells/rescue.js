/* Sidekick game shell: rescue. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, isNum = K.isNum, nice = K.nice, mix = K.mix, chip = K.chip, tile = K.tile, subset = K.subset;

  /* ------------------------------------------------------------------ rescue
     Fire rescue. A building is on fire and someone waits at every window. Each round is one floor: the child
     solves the floor's problem at a station, the fire goes out and the firefighter climbs. After the top floor
     everyone comes down safe. The child picks the crew: truck, helicopter or fire boat. The crew changes the
     scene and the words, never the math.

     Stations, each a different way to make a number:
       ladder  raise a ladder along a ruler.  Round keys: min, max, step, ans, trap, unit.
       tank    pump water in, one part a tap.  Round keys: parts, ans, trap, and order [a, b] to ask for a fraction.
       hose    join hose pieces to a length.   Round keys: pieces [numbers], ans, trap, unit.
     Every round also takes: station, ask (the problem, in words), why, win, say, hint or hints, tag.
     Game keys: title, emoji, premise, outro, hint or hints, tag, crews (which of 'truck', 'helicopter', 'boat'), rounds (3 to 6).
     The last round is the solo floor and may be { alt: [...] }. */
  function rescue(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('rescue', 'needs 3 to 6 rounds, got ' + rounds.length);
    var ALL = ['truck', 'helicopter', 'boat'];
    var menu = ALL.filter(function (c) { return !Array.isArray(spec.crews) || spec.crews.indexOf(c) >= 0; });
    if (!menu.length) fail('rescue', '`crews` must name truck, helicopter or boat');
    var total = rounds.length, tally = [], used = [], crew = menu.length === 1 ? menu[0] : null, held = null;
    var INK = '#054a29', fx = function (v) { return Number(v).toFixed(2); };
    var CREW = {
      truck: { icon: '🚒', name: 'Truck', sky: 'linear-gradient(#ffe2b0 0%, #ffb98a 84%, #8d8794 84%)', wall: ['#c96a4a', '#7a3b2a', '#a9543a', '#e58a6a'], front: 'hedge' },
      helicopter: { icon: '🚁', name: 'Helicopter', sky: 'linear-gradient(#5b4b8a 0%, #e08a8f 84%, #5f5a70 84%)', wall: ['#8272b3', '#3f3466', '#6a5a99', '#a394d1'], front: 'hedge' },
      boat: { icon: '🚤', name: 'Fire boat', sky: 'linear-gradient(#c9efff 0%, #9bd9f5 84%, #3f93d2 84%)', wall: ['#5f93ad', '#2f5266', '#4d7b93', '#93bdd2'], front: 'waves' }
    };
    var card = function (name) {
      return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2.2cqw;font-family:Fredoka,sans-serif;font-weight:600;font-size:4cqw;color:' + INK
        + ';background:#ffffff;border:.5cqw solid ' + K.EDGE + ';border-radius:4.5cqw;box-shadow:0 1.1cqw 0 ' + K.EDGE + ';cursor:pointer">' + name + '</div>';
    };
    // the building: one floor for every round, a window on each
    var BX = 5, BW = 36, BTOP = 22, BBASE = 104, FH = (BBASE - BTOP) / total;
    var floorY = function (f) { return BBASE - (f + 0.5) * FH; };
    // floors from `from` up are still burning, so their windows glow; the crew sets the colour of the walls
    function building(from, c) {
      var h = BBASE - BTOP, out = '<rect x="0" y="3" width="' + BW + '" height="' + h + '" rx="1.5" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width=".8"/><rect x="' + (BW - 5) + '" y="3.4" width="4.6" height="' + (h - 0.8) + '" fill="rgba(0,0,0,.1)"/><rect x="-1.5" y="0" width="' + (BW + 3) + '" height="5" rx="1.5" fill="' + c[1] + '"/>', f, y;
      for (f = 0; f < total; f++) {
        y = 3 + h - (f + 0.5) * FH;
        out += '<line x1="0" x2="' + BW + '" y1="' + fx(y + FH / 2) + '" y2="' + fx(y + FH / 2) + '" stroke="' + c[2] + '" stroke-width=".6"/>'
          + '<rect x="' + (BW / 2 - 6.5) + '" y="' + fx(y - Math.min(6.5, FH * 0.36)) + '" width="13" height="' + fx(Math.min(13, FH * 0.72)) + '" rx="1.6" fill="' + (f >= from ? '#ffb24d' : '#d9f1ff') + '" stroke="' + c[1] + '" stroke-width=".8"/>'
          + '<rect x="3" y="' + fx(y - 2) + '" width="5" height="4" rx=".8" fill="' + c[3] + '"/><rect x="' + (BW - 8) + '" y="' + fx(y + 1) + '" width="5" height="4" rx=".8" fill="' + c[3] + '"/>';
      }
      return '<svg viewBox="-2 0 ' + (BW + 4) + ' ' + (h + 4) + '">' + out + '</svg>';
    }
    function climber(toFloor) {   // the crew's ladder up the side of the building, as high as the floors already won
      var h = Math.max(0.01, BBASE - floorY(toFloor) + 2), out = '<line x1="1" x2="1" y1="0" y2="' + fx(h) + '" stroke="#f5f1e6" stroke-width="1"/><line x1="6" x2="6" y1="0" y2="' + fx(h) + '" stroke="#f5f1e6" stroke-width="1"/>', y;
      for (y = 2; y < h; y += 3.2) out += '<line x1="1" x2="6" y1="' + fx(y) + '" y2="' + fx(y) + '" stroke="#f5f1e6" stroke-width=".8"/>';
      return { html: '<svg viewBox="0 0 7 ' + fx(h) + '">' + out + '</svg>', h: h };
    }
    var cloud = '<svg viewBox="0 0 20 9"><path d="M4 8.5a3.6 3.6 0 0 1 .6-7.1 4.6 4.6 0 0 1 8.6-.2 3.7 3.7 0 0 1 2.6 7.3Z" fill="rgba(255,255,255,.8)"/></svg>';
    var FRONT = {
      hedge: '<svg viewBox="0 0 48 8" preserveAspectRatio="none"><path d="M0 8V4q2-4 5-1 3-4 6 0 3-3 6 0 3-4 6 0 3-3 6 0 3-4 6 0 3-3 6 0 3-3 4 1v4Z" fill="#3f8f56"/><path d="M0 8V6q4-2 8 0t8 0 8 0 8 0 8 0 8 0v2Z" fill="#2f7445"/></svg>',
      waves: '<svg viewBox="0 0 48 8" preserveAspectRatio="none"><path d="M0 8V4q3-3 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0v4Z" fill="#7cc4ee"/><path d="M0 8V6q3-2 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0v2Z" fill="#2f7fbf"/></svg>'
    };
    var skyline = '<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 40V22h7v-6h6v10h5V10h8v16h6v-8h7v12h6V14h9v14h5v-9h7v11h6V8h8v20h6v-7h8v19Z" fill="rgba(5,74,41,.14)"/></svg>';

    function shape(o, name, solo) {
      var num = function (v) { return typeof v === 'number' && isFinite(v); }, whole = function (v) { return num(v) && v % 1 === 0; };
      if (['ladder', 'tank', 'hose'].indexOf(o.station) < 0) fail('rescue', name + ' needs a `station`: ladder, tank or hose');
      if (!num(o.ans) || !num(o.trap) || o.ans === o.trap) fail('rescue', name + ' needs `ans` and a different `trap`');
      if (o.station === 'tank') {
        if (!whole(o.parts) || o.parts < 2 || o.parts > 10) fail('rescue', name + ' needs `parts` from 2 to 10');
        if (!whole(o.ans) || o.ans < 1 || o.ans > o.parts || !whole(o.trap) || o.trap < 1 || o.trap > o.parts) fail('rescue', name + ' needs `ans` and `trap` from 1 to `parts`');
        if (o.order != null && !(Array.isArray(o.order) && o.order[0] * o.parts === o.ans * o.order[1])) fail('rescue', name + ': the `order` is not ' + o.ans + ' of ' + o.parts + ' parts');
        if (o.order == null && o.ask == null) fail('rescue', name + ' needs an `order` or an `ask`');
        if (solo && o.ans < 2) fail('rescue', name + ' can be won with one lucky tap');
      } else if (o.station === 'ladder') {
        var n = (o.max - o.min) / o.step, on = function (v) { var k = (v - o.min) / o.step; return Math.abs(k - Math.round(k)) < 1e-9 && k >= 1 && k <= n; };
        if (!num(o.min) || !num(o.max) || !num(o.step) || o.step <= 0 || Math.abs(n - Math.round(n)) > 1e-9 || n < 2 || n > 12) fail('rescue', name + ' needs `min`, `max` and `step` that make 2 to 12 steps');
        if (!on(o.ans) || !on(o.trap)) fail('rescue', name + ' needs `ans` and `trap` on the ruler, above `min`');
        if (o.ask == null) fail('rescue', name + ' needs an `ask`');
        if (solo && (o.ans - o.min) / o.step < 2) fail('rescue', name + ' can be won with one lucky tap');
      } else {
        if (!Array.isArray(o.pieces) || o.pieces.length < 3 || o.pieces.length > 6 || !o.pieces.every(function (v) { return num(v) && v > 0; })) fail('rescue', name + ' needs 3 to 6 `pieces`');
        if (!subset(o.pieces, o.ans) || !subset(o.pieces, o.trap)) fail('rescue', name + ' needs pieces that can add up to `ans`, and to `trap`');
        if (o.ask == null) fail('rescue', name + ' needs an `ask`');
        if (solo && o.pieces.indexOf(o.ans) >= 0) fail('rescue', name + ' can be won with one lucky tap: no single piece may equal the answer');
      }
    }

    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      if (!demo) used[index] = o;
      shape(o, name, solo);
      var st = o.station, ans = o.ans, trap = o.trap, unit = o.unit ? str(o.unit) : '', frac = function (a, b) { return '{' + a + '/' + b + '}'; };
      var askText = o.ask != null ? str(o.ask) : 'Fill the tank ' + frac(o.order[0], o.order[1]) + ' full.';
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('rescue', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onOut = null, onMissed = null;
      var made = function (stage) { var h = stage.get('hero'); return h ? h.data.made : null; };
      var show = function (v) { return st === 'tank' ? frac(v, o.parts) : nice(v) + unit; };
      // one way to make `value`. Each floor is worked with the next crew on the list, so the robot rides with every crew.
      var path = function (value) {
        var want = demo ? crew || menu[0] : menu[index % menu.length], steps = [];
        if (!demo && crew !== want) steps.push({ tap: 'tab-' + want });
        if (st === 'hose') subset(o.pieces, value).forEach(function (i) { steps.push({ tap: 'h' + i }); });
        else steps.push({ tap: 'up', times: Math.round(st === 'tank' ? value : (value - o.min) / o.step) });
        return steps;
      };

      // what a tutor would say: is it getting longer or shorter, the sum, and does the answer make sense
      var tell = function () {
        var q = (askText.match(/\d+/g) || []).map(Number), a = q[0], b = q[1], less = a - b === ans, used = st === 'hose' ? (subset(o.pieces, ans) || []).map(function (i) { return o.pieces[i]; }) : []; if (st === 'tank' || !less && a + b !== ans) return null;
        if (st === 'hose') return [a + unit + ' in all. ' + b + unit + ' is out already. Take it away!', { at: 1, say: a + ' − ' + b + ' = ' + ans + '. We still need ' + ans + unit + '.' }, { at: 99, say: used.length > 1 ? used.join(' + ') + ' = ' + ans + '. It reaches!' : 'This piece is ' + ans + unit + '. It reaches!' }];
        return [less ? b + ' lower means shorter. So take ' + b + ' away.' : b + ' more means longer. So add ' + b + '.', { at: 1, say: a + (less ? ' − ' : ' + ') + b + ' = ' + ans + '. Stop the ladder at ' + ans + '.' }, { at: 99, say: ans + ' is ' + (less ? 'shorter' : 'longer') + ' than ' + a + '. That makes sense!' }];
      };
      return {
        askNow: function () { return askText; }, comeBack: function () { this.back = !!(held ? held.crew : crew); }, lines: tell(),
        how: st === 'hose' ? ['Tap pieces of hose to join them.', { at: 1, say: 'Stop when the hose is as long as the story needs.' }] : st === 'tank' ? ['Each tap on the pump adds one part.', { at: 1, say: 'Fill it as far as the story needs.' }] : ['One tap on the arrow raises the ladder ' + nice(o.step) + unit + '.', { at: 1, say: 'Stop at the number the story needs. Then spray!' }],
        id: 'floor' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Spray!', scene: 'city', height: 124,
        say: o.say || (solo ? 'Top floor, all by yourself. Set it, then press Spray.'
          : index === 0 ? (menu.length > 1 ? 'Pick your crew. Then solve the problem and press Spray.' : 'Solve the problem, then press Spray.')
          : 'Next floor! Solve the problem, then press Spray.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'The fire is out! It was ' + show(ans) + '.'),

        setup: function (stage, sk) {
          // the example rides with the crew that is picked, or the truck, and then gives the choice back to the child
          if (demo) { if (!held) held = { crew: crew }; if (!crew) crew = menu[0]; } else if (held) { crew = held.crew; held = null; }
          var things = [], opener = [], tabs = {}, picked = [], level = 0, won = false, wave = 0, seen = 0, guide = null, k;
          var drop = function (sp) { if (sp) sp.remove(); };
          var value = function () { return st === 'hose' ? picked.reduce(function (t, on, i) { return t + (on ? o.pieces[i] : 0); }, 0) : st === 'tank' ? level : o.min + level * o.step; };
          var steps = st === 'tank' ? o.parts : st === 'ladder' ? Math.round((o.max - o.min) / o.step) : 0;

          // far layer: sky and skyline. They change with the crew.
          var sky = stage.block({ x: 0, y: 0, w: 100, h: 124, color: CREW[crew || menu[0]].sky, round: 0, z: 1 });
          stage.sprite({ html: skyline, w: 100, h: 40, x: 50, y: 84.2, z: 1 });
          stage.sprite({ html: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.6" fill="#fff6c9"/></svg>', w: 9, h: 9, x: 43, y: 17, z: 1, float: true });
          // the scoreboard
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '💧' : '⚪', size: 4.2, x: 96.4 - (total - 1 - k) * 5.6, y: 6.6, z: 6, label: 'Floor ' + (k + 1) });
          // middle layer: the building, the people at the windows and the fires still burning
          var paintTower = function (from) { return { html: building(from, CREW[crew || menu[0]].wall), w: BW + 4, h: BBASE - BTOP + 4 }; };
          var tower = stage.sprite({ html: paintTower(index).html, w: BW + 4, h: BBASE - BTOP + 4, x: BX + BW / 2, y: (BTOP + BBASE) / 2 + 0.5, z: 3 });
          var clouds = [stage.sprite({ html: cloud, w: 20, h: 9, x: 16, y: 17, z: 1 }), stage.sprite({ html: cloud, w: 14, h: 6.3, x: 36, y: 13.5, z: 1 })], drift = 1;
          sk.every(2800, function () { drift = -drift; clouds[0].moveTo(16 + drift * 5, 17); clouds[1].moveTo(36 - drift * 4, 13.5); });
          var folk = [], flames = [];
          for (k = 0; k < total; k++) {
            folk.push(stage.sprite({ emoji: k < index ? '🙌' : '🙋', size: Math.min(7.5, FH * 0.5), x: BX + BW / 2, y: floorY(k) + 0.6, z: 4 }));
            flames.push(k >= index ? stage.sprite({ emoji: '🔥', size: k === index ? Math.min(9, FH * 0.6) : Math.min(5.5, FH * 0.4), x: BX + BW - 6, y: floorY(k) - (k === index ? 1 : 0), z: 5, float: k === index }) : null);
          }
          var lad = climber(index - 1), ladder = stage.sprite({ html: lad.html, w: 7, h: lad.h, x: BX + 5.5, y: BBASE - lad.h / 2, z: 5 });
          if (index === 0) ladder.hide();
          var hero = stage.sprite({ id: 'hero', emoji: '🧑‍🚒', size: 8, x: BX + 5.5, y: index === 0 ? BBASE + 3 : floorY(index - 1), z: 7, float: true, label: 'The firefighter', data: { made: null } });
          // near layer: the crew's vehicle out front
          var ride = stage.sprite({ id: 'ride', emoji: CREW[crew || menu[0]].icon, size: 13, x: 30, y: 113, z: 8, label: 'The crew' });
          if (!crew) ride.hide();
          var cat = stage.sprite({ emoji: '🐈', size: 5.4, x: BX + 8, y: BTOP - 1.6, z: 4 }), prowl = 1;
          sk.every(3400, function () { if (won && index === total - 1) return; prowl = -prowl; cat.moveTo(BX + BW / 2 + prowl * 11, BTOP - 1.6); });
          var bird = stage.sprite({ emoji: '🐦', size: 4, x: -6, y: 12, z: 1 });
          sk.every(6000, function () { bird.moveTo(-6, 12, { jump: true }); sk.after(120, function () { bird.moveTo(52, 9); }); });
          var mood = stage.sprite({ emoji: '💪', size: 4.6, x: BX + 11, y: (index === 0 ? BBASE + 3 : floorY(index - 1)) - 5, z: 8 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var front = stage.sprite({ html: FRONT[CREW[crew || menu[0]].front], w: 48, h: 8, x: 23.5, y: 120.4, z: 9 });
          // small living details: the fire flickers and smoke drifts off the floors still burning
          sk.every(900, function () { if (!won && flames[index]) flames[index].pop(); });
          sk.every(2300, function () {
            if (won || index >= total - 1) return;
            var f = index + 1 + Math.floor(sk.rand() * (total - 1 - index)), puff = stage.sprite({ emoji: '💨', size: 3.6, x: BX + BW - 3, y: floorY(f) - 2, z: 4 });
            puff.moveTo(BX + BW + 1, floorY(f) - 9); sk.after(700, function () { puff.remove(); });
          });
          // the work panel
          stage.block({ x: 47.5, y: 14, w: 51, h: 104.5, color: 'rgba(255,255,255,.93)', border: 'border', round: 3.6, z: 2 });
          var ask = stage.label({ id: 'ask', text: '', x: 73, y: 25.5, w: 46, size: 3.8, z: 3 });
          var live = stage.label({ id: 'live', text: '', x: 73, y: 112.5, size: 4, card: true, z: 3 });
          var water = stage.block({ id: 'water', x: 56, y: 100, w: 20, h: 0, color: '#58b9e8', round: 1.2, z: 5 });
          var hoseBar = stage.block({ id: 'hoseBar', x: 52, y: 46.5, w: 0, h: 5, color: '#f79256', round: 2.5, z: 5 });

          var clearGuide = function () { drop(guide); guide = null; };
          var touched = function () {
            wave += 1; clearGuide(); hero.data.made = value();
            if (crew) { ask.set(askText); live.set(st === 'hose' ? 'Hose: ' + nice(value()) + unit : st === 'tank' ? (level ? frac(level, o.parts) + ' full' : 'Tap the pump to add water.') : 'Ladder: ' + nice(value()) + unit); }
          };
          var paintTabs = function () { menu.forEach(function (c) { if (tabs[c]) tabs[c].set({ html: chip(c === crew), w: 13, h: 10.6 }); }); };

          // the three stations
          var GY = 100, GH = 58, GX = 66;   // the gauge: bottom, height and middle
          var rig = null, drawRig = function () {
            var h = GH * level / steps, out = '', y;
            if (st === 'ladder' && level > 0) { out = '<line x1="6" x2="6" y1="' + fx(GH - h) + '" y2="' + GH + '" stroke="#d6453c" stroke-width="1.6" stroke-linecap="round"/><line x1="14" x2="14" y1="' + fx(GH - h) + '" y2="' + GH + '" stroke="#d6453c" stroke-width="1.6" stroke-linecap="round"/>'; for (y = GH - 1.6; y > GH - h; y -= 3.4) out += '<line x1="6" x2="14" y1="' + fx(y) + '" y2="' + fx(y) + '" stroke="#d6453c" stroke-width="1.2"/>'; }
            for (var i = 0; i <= steps; i++) { y = fx(GH - GH * i / steps); out += '<line x1="0" x2="' + (st === 'tank' ? 20 : 3.4) + '" y1="' + y + '" y2="' + y + '" stroke="' + (st === 'tank' ? 'rgba(5,74,41,.32)' : INK) + '" stroke-width="' + (st === 'tank' ? '.45' : '.8') + '"/>'; }
            if (st === 'tank') out += '<rect x="0" y="0" width="20" height="' + GH + '" rx="2.4" fill="rgba(255,255,255,.2)" stroke="' + K.LINE + '" stroke-width="1"/>';
            else out += '<line x1="0" x2="0" y1="0" y2="' + GH + '" stroke="' + K.LINE + '" stroke-width="1"/>';
            return '<svg viewBox="-1 -1 22 ' + (GH + 2) + '">' + out + '</svg>';
          };
          var move = function (by) {
            if (level + by < 0 || level + by > steps) { rig.shake(); return; }
            level += by;
            if (st === 'tank') { water.set({ y: GY - GH * level / steps, h: GH * level / steps }); if (by > 0) { var d = stage.sprite({ emoji: '💧', size: 5, x: 88, y: 60, z: 20 }); d.moveTo(GX, GY - GH * level / steps); sk.after(330, function () { d.remove(); }); } }
            else rig.set({ html: drawRig(), w: 22, h: GH + 2 }).pop();
            touched();
          };
          var station = function () {
            var i;
            things.forEach(drop); things = []; level = 0; picked = []; water.set({ y: GY, h: 0 }); hoseBar.set({ w: 0 });
            if (st === 'hose') {
              var all = o.pieces.reduce(function (a, b) { return a + b; }, 0), scale = 44 / all;
              things.push(stage.sprite({ html: '<svg viewBox="0 0 46 12"><rect x="1" y="3" width="44" height="6" rx="3" fill="#efe9da" stroke="#d9d2bd" stroke-width=".5"/><circle cx="1.6" cy="6" r="2.6" fill="#d6453c"/></svg>', w: 46, h: 12, x: 74, y: 49, z: 4 }));
              things.push(stage.sprite({ text: '0', plain: true, size: 3, x: 52, y: 57, z: 4 })); things.push(stage.sprite({ text: nice(all) + unit, plain: true, size: 3, x: 94, y: 57, z: 4 }));
              o.pieces.forEach(function (len, i) {
                picked.push(false);
                things.push(stage.sprite({ id: 'h' + i, html: tile(nice(len) + unit, false, 3.9), w: 14, h: 11.4, x: 57.5 + (i % 3) * 15.5, y: 72 + Math.floor(i / 3) * 14.5, z: 9, kind: 'part', label: 'Hose piece ' + nice(len) + unit,
                  tap: function (s) { picked[i] = !picked[i]; s.set({ html: tile(nice(len) + unit, picked[i], 3.9), w: 14, h: 11.4 }).pop(); hoseBar.set({ w: value() * scale }); touched(); } }));
              });
            } else {
              rig = stage.sprite({ id: 'rig', html: drawRig(), w: 22, h: GH + 2, x: GX, y: GY - GH / 2, z: 6, kind: 'part', label: st === 'tank' ? 'The water tank' : 'The ladder', tap: function () { move(1); } });
              things.push(rig);
              if (st === 'ladder') for (i = 0; i <= steps; i += (steps > 8 ? 2 : 1)) things.push(stage.sprite({ text: str(nice(o.min + i * o.step)), plain: true, size: 2.9, x: 52.5, y: GY - GH * i / steps, z: 4 }));
              things.push(stage.sprite({ id: 'up', html: chip(true, true), w: 17, h: 17, x: 88, y: 60, z: 9, label: st === 'tank' ? 'Pump one part in' : 'Raise the ladder', tap: function () { move(1); } }));
              things.push(stage.sprite({ emoji: st === 'tank' ? '💧' : '⬆️', size: 8.5, x: 88, y: 60, z: 10 }));
              things.push(stage.sprite({ id: 'down', html: chip(false, true), w: 12.6, h: 12.6, x: 88, y: 84, z: 9, label: st === 'tank' ? 'Let one part out' : 'Lower the ladder', tap: function () { move(-1); } }));
              things.push(stage.sprite({ emoji: '⬇️', size: 6, x: 88, y: 84, z: 10 }));
            }
            touched();
          };
          var choose = function (c) {
            if (won || (crew === c && things.length)) return;
            var first = !crew; crew = c; opener.forEach(drop); opener = [];
            sky.set({ color: CREW[c].sky }); ride.set({ emoji: CREW[c].icon }).show().pop(); paintTabs();
            tower.set(paintTower(index)); front.set({ html: FRONT[CREW[c].front], w: 48, h: 8 });
            if (first || !things.length) station(); else touched();
          };

          if (menu.length > 1) menu.forEach(function (c, i) {
            tabs[c] = stage.sprite({ id: 'tab-' + c, html: chip(false), w: 13, h: 10.6, x: 9 + i * 14.6, y: 6.6, z: 6, label: 'Call the ' + CREW[c].name.toLowerCase(), tap: function () { choose(c); } });
            stage.sprite({ emoji: CREW[c].icon, size: 6.6, x: 9 + i * 14.6, y: 6.4, z: 7 });
          });
          if (crew) { paintTabs(); station(); }
          else {
            ask.set('Fire! Who is coming to help?'); live.set('Pick a crew to start.');
            menu.forEach(function (c, i) {
              var y = menu.length === 3 ? 48 + i * 22 : 56 + i * 26;
              opener.push(stage.sprite({ id: 'pick-' + c, html: card(''), w: 44, h: 19, x: 73, y: y, z: 10, label: 'Call the ' + CREW[c].name.toLowerCase(), tap: function () { choose(c); } }));
              opener.push(stage.sprite({ emoji: CREW[c].icon, size: 10, x: 60, y: y, z: 11 }));
              opener.push(stage.sprite({ text: CREW[c].name, plain: true, size: 4.2, x: 80, y: y, z: 11 }));
            });
          }

          var mark = function (good) {
            if (demo) return; if (tally[index] === undefined) tally[index] = good;
            var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '💧' }).pop();
          };
          // in a guided round, a spray that misses shows where it needed to be, on the child's own work
          var showGuide = function () {
            var dash = ' stroke="' + K.LINE + '" stroke-width="1.2" stroke-dasharray="2.4 1.6"';
            if (st === 'hose') { var all = o.pieces.reduce(function (a, b) { return a + b; }, 0), gx = 52 + 44 * ans / all; guide = stage.sprite({ html: '<svg viewBox="0 0 4 16"><line x1="2" x2="2" y1="0" y2="16"' + dash + '/></svg>', w: 4, h: 16, x: gx, y: 49, z: 30 }); }
            else { var gy = GY - GH * (st === 'tank' ? ans / o.parts : (ans - o.min) / (o.max - o.min)); guide = stage.sprite({ html: '<svg viewBox="0 0 30 4"><line x1="0" x2="30" y1="2" y2="2"' + dash + '/></svg>', w: 30, h: 4, x: GX, y: gy, z: 30 }); }
          };
          var miss = function () {
            var mine = (wave += 1), v = value();
            clearGuide(); mark(false); feel('🤔');
            things.forEach(function (t) { if (t.kind === 'part') t.shake(); });
            if (flames[index]) flames[index].pop();
            if (!crew) return;
            // the water goes where the child aimed it: short of the fire, or past it
            var w1 = stage.sprite({ emoji: '💧', size: 5, x: 30, y: 108, z: 20 }); w1.moveTo(BX + BW - 6 + (v > ans ? 7 : -9), floorY(index) + (v > ans ? -9 : 8)); sk.after(520, function () { w1.remove(); });
            ask.set(solo ? 'Not there yet. The fire is still burning.' : v > ans ? 'Too far! That is more than we need.' : 'Not enough! That is less than we need.');
            if (!solo) showGuide();
            sk.after(2400, function () { if (mine !== wave || won) return; clearGuide(); ask.set(askText); });
          };
          onMissed = function () { if (!won) miss(); };

          onOut = function () {
            won = true; wave += 1; clearGuide(); mark(sk.round.attempts <= 1);
            var fy = floorY(index), fxm = BX + BW - 6;
            ask.set('The fire is out! ' + (index === total - 1 ? 'That was the last one.' : 'Up we go.'));
            // the wow moment: an arc of water from the crew to the window
            [0, 1, 2, 3].forEach(function (i) {
              sk.after(90 * i, function () { var d = stage.sprite({ emoji: '💧', size: 5.5, x: 30, y: 108, z: 20 }); d.moveTo((30 + fxm) / 2 + 6, fy - 12); sk.after(230, function () { d.moveTo(fxm, fy); sk.after(300, function () { d.remove(); }); }); });
            });
            sk.after(640, function () {
              drop(flames[index]); flames[index] = null;
              var puff = stage.sprite({ emoji: '💨', size: 8, x: fxm, y: fy - 2, z: 6 }).pop(); sk.after(900, function () { puff.remove(); });
              tower.set(paintTower(index + 1)); folk[index].set({ emoji: '🙌' }).pop(); stage.burst(BX + BW / 2, fy, ['⭐', '✨', '💧']);
              var up = climber(index); ladder.set({ html: up.html, w: 7, h: up.h }).show().moveTo(BX + 5.5, BBASE - up.h / 2); hero.moveTo(BX + 5.5, fy); mood.moveTo(BX + 11, fy - 5); feel('👍');
            });
            things.forEach(function (t, i) { if (t.kind === 'part') sk.after(55 * i, function () { t.pop(); }); });
            if (index === total - 1) sk.after(1700, function () {
              // the ending: everyone comes down and stands safe by the crew
              ride.moveTo(41, 109); cat.moveTo(5.5 + (total + 1) * 6.2, 117.5); mood.hide();
              folk.forEach(function (p, i) { sk.after(140 * i, function () { p.moveTo(5.5 + i * 6.2, 117); p.pop(); }); });
              hero.moveTo(5.5 + total * 6.2, 116.5);
              var first = tally.filter(function (v) { return v === true; }).length;
              folk.forEach(function (p) { p.set({ emoji: '🥳' }); }); stage.burst(24, 108, ['🎉', '⭐', '✨']);
              ask.set('Everyone is safe, even the cat! ' + first + ' of ' + total + ' floors right the first time.'); sk.confetti();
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
        onWin: function () { if (onOut) onOut(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var v = made(stage); return v != null && v > (st === 'ladder' ? o.min : 0); }
      };
    }

    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { shape(v, 'the last round, variant ' + (k + 1), true); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for the lesson: the same kind of question, or else the round itself
    var sister = function (i, easy) {
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }).sort(function (a, b) { var w = function (o) { return o.ans; }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return o.station; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🚒', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('rescue', rescue);
})();
