/* Sidekick game shell: train. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, nice = K.nice, chip = K.chip, subset = K.subset;

  /* ------------------------------------------------------------------ train
     A train trip. Each round is one stop on the way to the big city. The station master asks for something,
     the child gets it done and the train chugs on to the next town. The child picks the train: steam, bullet
     or mountain. That changes the land outside and the words, never the math.

     Stations, each a different way to make an answer:
       line   slide the train along a number line.      Round keys: min, max, step, from (where it starts), ans, trap.
       load   drag crates into the wagon to a total.    Round keys: crates [numbers], ans, trap, unit.
       order  drag the cars onto the track in order.    Round keys: cars [labels], ans [the right order], trap [a wrong order].
     Every round also takes: station, ask (the problem, in words), why, win, say, hint or hints, tag.
     Game keys: title, emoji, premise, outro, hint or hints, tag, trains (which of 'steam', 'bullet', 'mountain'), rounds (3 to 6).
     The last round is the solo stop and may be { alt: [...] }. */
  function train(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('train', 'needs 3 to 6 rounds, got ' + rounds.length);
    var ALL = ['steam', 'bullet', 'mountain'];
    var menu = ALL.filter(function (t) { return !Array.isArray(spec.trains) || spec.trains.indexOf(t) >= 0; });
    if (!menu.length) fail('train', '`trains` must name steam, bullet or mountain');
    var total = rounds.length, tally = [], ride = menu.length === 1 ? menu[0] : null, lent = false;
    var INK = '#054a29';
    var LINE = {
      steam: { icon: '🚂', name: 'Steam train', stop: '🏡', end: '🏰', pal: '🐄', land: 'linear-gradient(#bfe6ff 0%, #e9f7ff 36%, #8fd28f 36%, #7cc47d 100%)',
        far: '<path d="M0 30Q14 8 30 24T58 20T84 22T100 16V40H0Z" fill="#6fbf73"/><path d="M0 34Q20 20 40 30T80 28T100 30V40H0Z" fill="#8fd28f"/>' },
      bullet: { icon: '🚄', name: 'Bullet train', stop: '🏢', end: '🏙️', pal: '🤖', bed: '#e9e6f6', land: 'linear-gradient(#2b2a5a 0%, #6a5aa0 36%, #3b3b55 36%, #34344c 100%)',
        far: '<path d="M0 40V24h6v-8h5v12h6V10h7v18h5v-9h6v14h6V14h8v16h5v-8h7v10h6V8h7v22h6v-7h7v17Z" fill="#4a4380"/><g fill="#ffe066"><rect x="19" y="14" width="1.4" height="1.4"/><rect x="44" y="18" width="1.4" height="1.4"/><rect x="72" y="12" width="1.4" height="1.4"/><rect x="86" y="26" width="1.4" height="1.4"/></g>' },
      mountain: { icon: '🚞', name: 'Mountain train', stop: '🛖', end: '🏔️', pal: '🐐', land: 'linear-gradient(#cfe9ff 0%, #f4fbff 36%, #e3eef5 36%, #d6e6ef 100%)',
        far: '<path d="M0 40L16 12l10 14 12-20 14 22 10-12 14 18 10-10 14 16Z" fill="#9db7cc"/><path d="M38 6l-5 8 5-2 4 3 3-2Z M16 12l-4 7 4-2 3 2 2-1Z M62 16l-4 6 4-2 4 2Z" fill="#ffffff"/>' }
    };
    var card = '<div style="width:100%;height:100%;box-sizing:border-box;background:#ffffff;border:.5cqw solid ' + K.EDGE + ';border-radius:4.5cqw;box-shadow:0 1.1cqw 0 ' + K.EDGE + ';cursor:pointer"></div>';
    var rails = '<svg viewBox="0 0 100 4" preserveAspectRatio="none"><g fill="#8a6a4a">' + Array.apply(null, Array(25)).map(function (_, i) { return '<rect x="' + (i * 4 + 1) + '" y="1" width="1.4" height="3"/>'; }).join('') + '</g><rect x="0" y="1.4" width="100" height=".8" fill="#4a4a55"/><rect x="0" y="3" width="100" height=".8" fill="#4a4a55"/></svg>';
    var cloud = '<svg viewBox="0 0 20 9"><path d="M4 8.5a3.6 3.6 0 0 1 .6-7.1 4.6 4.6 0 0 1 8.6-.2 3.7 3.7 0 0 1 2.6 7.3Z" fill="rgba(255,255,255,.85)"/></svg>';

    function shape(o, name, solo) {
      var num = function (v) { return typeof v === 'number' && isFinite(v); };
      if (['line', 'load', 'order'].indexOf(o.station) < 0) fail('train', name + ' needs a `station`: line, load or order');
      if (o.ask == null) fail('train', name + ' needs an `ask`');
      if (o.station === 'line') {
        var n = (o.max - o.min) / o.step, on = function (v) { var k = (v - o.min) / o.step; return num(v) && Math.abs(k - Math.round(k)) < 1e-9 && k >= 0 && k <= n; };
        if (!num(o.min) || !num(o.max) || !num(o.step) || o.step <= 0 || Math.abs(n - Math.round(n)) > 1e-9 || n < 5 || n > 24) fail('train', name + ' needs `min`, `max` and `step` that make 5 to 24 steps');
        if (!on(o.from) || !on(o.ans) || !on(o.trap) || o.ans === o.trap || o.ans === o.from || o.trap === o.from) fail('train', name + ' needs `from`, `ans` and `trap` on the line, all different');
      } else if (o.station === 'load') {
        if (!Array.isArray(o.crates) || o.crates.length < 3 || o.crates.length > 6 || !o.crates.every(function (v) { return num(v) && v > 0; })) fail('train', name + ' needs 3 to 6 `crates`');
        if (!num(o.ans) || !num(o.trap) || o.ans === o.trap || !subset(o.crates, o.ans) || !subset(o.crates, o.trap)) fail('train', name + ' needs crates that can add up to `ans`, and to a different `trap`');
        if (solo && o.crates.indexOf(o.ans) >= 0) fail('train', name + ' can be won with one lucky move: no single crate may equal the answer');
      } else {
        var same = function (a) { return Array.isArray(a) && a.length === o.cars.length && a.map(str).sort().join('|') === o.cars.map(str).sort().join('|'); };
        if (!Array.isArray(o.cars) || o.cars.length < 3 || o.cars.length > 5) fail('train', name + ' needs 3 to 5 `cars`');
        if (!same(o.ans) || !same(o.trap) || o.ans.map(str).join('|') === o.trap.map(str).join('|')) fail('train', name + ' needs `ans` and `trap` that are two different orders of the cars');
      }
    }

    function build(o, index, solo, name, example) {
      shape(o, name, solo);
      var st = o.station, unit = o.unit ? str(o.unit) : '', askText = str(o.ask);
      var key = function (v) { return st === 'order' ? (Array.isArray(v) ? v.map(str).join('|') : str(v)) : v; };
      var ans = key(o.ans), trap = key(o.trap);
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('train', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onGo = null, onMissed = null;
      var made = function (stage) { var b = stage.get('boss'); return b ? b.data.made : null; };
      // one way to make `value`. Each stop is worked with the next train on the list, so the robot rides them all.
      var path = function (value) {
        var want = menu[index % menu.length], steps = [], used = {};
        if (!example && ride !== want) steps.push({ tap: 'tab-' + want });
        if (st === 'line') steps.push({ slide: 'cart', value: value });
        else if (st === 'load') subset(o.crates, value).forEach(function (i) { steps.push({ drag: 'c' + i, to: 'wagon' }); });
        else value.forEach(function (v) { for (var i = 0; i < o.cars.length; i++) if (!used[i] && str(o.cars[i]) === str(v)) { used[i] = true; steps.push({ drag: 'c' + i, to: 'wagon' }); break; } });
        return steps;
      };

      // what the hand says while it plays: `easy` is the example that opens the game (what to do), else the lesson (why it works)
      var talk = function (easy) {
        var go = path(o.ans), out = [], jumps, dir, list = [], v, i, n = 0, sum = 0;
        if (st === 'line') {
          jumps = Math.round(Math.abs(o.ans - o.from) / o.step); dir = o.ans > o.from ? 1 : -1; for (i = 2; i <= jumps; i++) list.push(nice(o.from + dir * i * o.step));
          go.forEach(function (s) { if (s.slide) out.push({ wait: 200, say: easy ? 'One stop is one jump, from a tick to the next tick.' : 'The train stands on ' + nice(o.from) + '. That is no jump yet.' }); out.push(s.slide ? Object.assign({ say: easy ? 'Drag the train and count the jumps.' : 'The first jump ' + (dir > 0 ? 'lands' : 'back lands') + ' on ' + nice(o.from + dir * o.step) + '. Then ' + list.join(', ') + '.' }, s) : s); });
          return out.concat([{ wait: 200, say: easy ? 'There it is. All aboard!' : jumps + (dir > 0 ? ' jumps' : ' jumps back') + ' from ' + nice(o.from) + ' is ' + nice(o.ans) + unit + '.' }]);
        }
        go.forEach(function (s) {
          if (!s.drag) { out.push(s); return; } v = st === 'load' ? o.crates[+s.drag.slice(1)] : 0; list = []; for (i = 1; i <= v && v <= 9; i++) list.push(nice(sum + i));
          out.push(Object.assign({ say: st === 'order' ? (n ? '' : 'Bring them onto the track, one by one.') : easy ? (n ? 'Then another, until it is enough.' : 'Drag a crate into the wagon.') : n === 0 ? 'First a crate of ' + nice(v) + unit + '.' : list.length ? 'Count on ' + nice(v) + ' from ' + nice(sum) + ': ' + list.join(', ') + '.' : 'Then ' + nice(v) + unit + ' more.' }, s)); sum += v; n += 1;
        });
        return out.concat([{ wait: 200, say: st === 'order' ? 'All the cars are in order.' : easy ? 'That is enough. All aboard!' : 'Start counting after the ' + nice(o.crates[+go.filter(function (s) { return s.drag; })[0].drag.slice(1)]) + '. All in all: ' + nice(o.ans) + unit + '.' }]);
      };

      // what a miss looks like. A train that rolls back goes too far when its number is too small
      var off = function (v) { return st === 'load' ? (v > o.ans ? 'That is too heavy.' : 'That is too light.') : (o.ans < o.from ? v < o.ans : v > o.ans) ? 'That is too far.' : 'That is not far enough.'; };
      return {
        id: 'stop' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'All aboard!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last stop before the city, all by yourself. Then press All aboard.'
          : index === 0 ? (menu.length > 1 ? 'Pick your train. Then do the job and press All aboard.' : 'Do the job, then press All aboard.')
          : st === 'line' ? 'Slide the train to where it stops.' : st === 'load' ? 'Drag crates into the wagon.' : 'Bring the cars onto the track in order.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'Off we go!'),

        talk: talk, askNow: function () { return askText; }, comeBack: function () { if (lent) { ride = null; lent = false; return; } this.back = true; },   // the example only borrowed a train: the child still picks one
        setup: function (stage, sk) {
          if (example && !ride) { ride = menu[0]; lent = true; } var opener = [], tabs = {}, parts = [], won = false, wave = 0, guide = null, cart = null, wagon = null, track = null, engine = null, k;
          var L = function () { return LINE[ride || menu[0]]; };
          var drop = function (sp) { if (sp) sp.remove(); };
          var value = function () { return st === 'line' ? (cart ? cart.value : null) : st === 'load' ? (wagon ? wagon.sum() : 0) : (wagon && wagon.count === o.cars.length ? wagon.values().map(str).join('|') : null); };
          var RY = st === 'line' ? 90 : 98;   // where the rails run

          // far layer: the land and the sky. Middle: the railway, which is also the number line. Near: the animal by the track.
          var land = stage.block({ x: 0, y: 0, w: 100, h: 124, color: L().land.replace(/36%/g, '62%'), round: 0, z: 1 });
          var far = stage.sprite({ html: '<svg viewBox="0 0 100 40" preserveAspectRatio="none">' + L().far + '</svg>', w: 100, h: 34, x: 50, y: 60, z: 1 });
          // the railway is the number line, so at night it runs over a light platform: dark numbers on dark ground can not be read
          var bed = st === 'line' ? stage.block({ x: 3, y: RY - 3.8, w: 94, h: 10.6, color: L().bed || 'transparent', round: 2.4, z: 2 }) : null;
          stage.sprite({ html: rails, w: 100, h: 4.4, x: 50, y: RY + 1.6, z: 2 });
          var clouds = [stage.sprite({ html: cloud, w: 18, h: 8, x: 24, y: 42, z: 1 }), stage.sprite({ html: cloud, w: 13, h: 5.8, x: 74, y: 47, z: 1 })], drift = 1;
          sk.every(3000, function () { drift = -drift; clouds[0].moveTo(24 + drift * 6, 42); clouds[1].moveTo(74 - drift * 5, 47); });
          var pal = stage.sprite({ emoji: L().pal, size: 6.4, x: 86, y: RY + 10, z: 3 }), graze = 1;
          sk.every(2600, function () { graze = -graze; pal.turn(graze * 6); });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🎫' : '⚪', size: 4.2, x: 96.4 - (total - 1 - k) * 5.6, y: 6.6, z: 6, label: 'Stop ' + (k + 1) });
          // the station master, on the platform sign
          stage.block({ x: 3, y: 14, w: 94, h: 21, color: 'rgba(255,255,255,.95)', border: 'border', round: 3.6, z: 2 });
          var boss = stage.sprite({ id: 'boss', emoji: '🧑‍✈️', size: 9, x: 11, y: 25, z: 5, float: true, label: 'The station master', data: { made: null } });
          var mood = stage.sprite({ emoji: '💭', size: 4.6, x: 17, y: 18.6, z: 6 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: '', x: 58, y: 24.5, w: 74, size: 3.8, z: 3 });
          var live = stage.label({ id: 'live', text: '', x: 50, y: 116.5, size: 3.9, card: true, z: 3 });
          var trip = stage.label({ text: 'Stop ' + (index + 1) + ' of ' + total, x: 14, y: 116.5, size: 3, card: true, z: 3 });

          var clearGuide = function () { drop(guide); guide = null; };
          var touched = function () {
            var v = value();
            wave += 1; clearGuide(); boss.data.made = v; if (wagon && st === 'order') wagon.setLabel('The track');
            if (!ride) return;
            feel(st === 'line' ? (v !== o.from ? '👀' : '💭') : (wagon && wagon.count ? '👀' : '💭'));
            ask.set(askText);
            live.set(st === 'line' ? 'The train is at ' + nice(v) + unit : st === 'load' ? 'In the wagon: ' + nice(v) + unit : wagon.count + ' of ' + o.cars.length + ' cars on the track');
          };
          var paintTabs = function () { menu.forEach(function (t) { if (tabs[t]) tabs[t].set({ html: chip(t === ride), w: 13, h: 10.6 }); }); };

          // the station is built once. Changing the train changes the land around it.
          var towns = [];
          if (st === 'line') {
            var n = Math.round((o.max - o.min) / o.step), every = o.labelEvery || (n > 12 ? 5 : 1);
            // the number line is the railway: towns stand on the numbered ticks and the child drives the real train
            track = stage.track({ id: 'line', x: 8, y: RY, w: 84, min: o.min, max: o.max, step: o.step, labelEvery: every });
            for (k = 0; k <= n; k += every) towns.push(stage.sprite({ emoji: k + every > n ? L().end : L().stop, size: k + every > n ? 8 : 5, x: track.at(o.min + k * o.step), y: RY - (k + every > n ? 13 : 11.5), z: 2 }));
            parts.push(stage.sprite({ emoji: '🚩', size: 4.4, x: track.at(o.from), y: RY + 9.5, z: 5 }));
            cart = engine = stage.marker({ id: 'cart', track: 'line', value: o.from, emoji: L().icon, size: 12, dy: -6.5, label: 'The train' });
            parts.push(cart);
          } else {
            var list = st === 'load' ? o.crates : o.cars;
            stage.zone({ id: 'yard', x: 5, y: 58, w: 90, h: 15.5, look: 'box', layout: 'flow', label: st === 'load' ? 'The platform' : 'The yard', labelAt: 'top' });
            wagon = stage.zone({ id: 'wagon', x: 23, y: 82.5, w: 73, h: 15, look: 'tray', layout: 'row', label: st === 'load' ? 'The wagon' : 'The track', labelAt: 'top', capacity: st === 'order' ? o.cars.length : undefined, onDrop: function (sp) { sp.pop(); } });
            engine = stage.sprite({ id: 'engine', emoji: L().icon, size: 14, x: 11.5, y: 90, z: 6, float: true, label: 'The train' });
            parts.push(engine);
            list.forEach(function (v, i) { parts.push(stage.sprite({ id: 'c' + i, text: st === 'load' ? nice(v) + unit : str(v), size: 4.2, color: st === 'load' ? 'orange' : 'forest', drag: true, zone: 'yard', kind: 'part', value: v, label: (st === 'load' ? 'Crate ' : 'Car ') + str(v) })); });
          }
          stage.on('change', function () { if (!won) touched(); });

          var choose = function (t) {
            if (won || ride === t) return;
            ride = t; opener.forEach(drop); opener = [];
            land.set({ color: L().land.replace(/36%/g, '62%') }); if (bed) bed.set({ color: L().bed || 'transparent' }); far.set({ html: '<svg viewBox="0 0 100 40" preserveAspectRatio="none">' + L().far + '</svg>', w: 100, h: 34 });
            towns.forEach(function (s, i) { s.set({ emoji: i === towns.length - 1 ? L().end : L().stop }); }); pal.set({ emoji: L().pal });
            engine.set({ emoji: L().icon });
            parts.forEach(function (p) { p.show(); }); mood.show(); engine.pop();
            paintTabs(); touched();
          };
          if (menu.length > 1) menu.forEach(function (t, i) {
            tabs[t] = stage.sprite({ id: 'tab-' + t, html: chip(false), w: 13, h: 10.6, x: 9 + i * 14.6, y: 6.6, z: 6, label: 'Take the ' + LINE[t].name.toLowerCase(), tap: function () { choose(t); } });
            stage.sprite({ emoji: LINE[t].icon, size: 6.6, x: 9 + i * 14.6, y: 6.4, z: 7 });
          });
          if (ride) { paintTabs(); touched(); }
          else {
            parts.forEach(function (p) { p.hide(); }); mood.hide();
            ask.set('Welcome aboard! Which train are we taking?'); live.set('Pick a train to start.');
            opener.push(stage.sprite({ html: '<div style="width:100%;height:100%;background:rgba(255,255,255,.96);border-radius:3.6cqw"></div>', w: 94, h: 70, x: 50, y: 75, z: 39 }));
            menu.forEach(function (t, i) {
              var x = menu.length === 3 ? 19 + i * 31 : 33 + i * 34;
              opener.push(stage.sprite({ id: 'pick-' + t, html: card, w: 28, h: 32, x: x, y: 72, z: 40, label: 'Take the ' + LINE[t].name.toLowerCase(), tap: function () { choose(t); } }));
              opener.push(stage.sprite({ emoji: LINE[t].icon, size: 13, x: x, y: 67, z: 41 }));
              opener.push(stage.sprite({ text: LINE[t].name, plain: true, size: 3.2, x: x, y: 82.5, z: 41 }));
            });
          }

          var mark = function (good) {
            if (example) return; if (tally[index] === undefined) tally[index] = good;
            var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🎫' }).pop();
          };
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), v = value();
            clearGuide(); mark(false); feel('🤔');
            parts.forEach(function (p) { if (p.kind === 'part' || p === engine) p.shake(); });
            if (!ride) return;
            ask.set(solo ? 'Not ready to go yet.' : st === 'order' ? 'Hmm, the cars are not in order yet.' : off(v));
            if (!solo) {
              // the miss shows on the child's own work: a signal where the train should stop, or a note on the wagon
              if (st === 'line') guide = stage.sprite({ html: '<svg viewBox="0 0 6 20"><line x1="3" x2="3" y1="5" y2="20" stroke="' + K.LINE + '" stroke-width="1.2" stroke-dasharray="2.4 1.6"/><circle cx="3" cy="3" r="2.6" fill="#ffd45c" stroke="' + K.LINE + '" stroke-width=".8"/></svg>', w: 6, h: 20, x: track.at(o.ans), y: RY - 9, z: 30 });
              else wagon.setLabel(st === 'order' ? 'Check the order' : v > o.ans ? 'Too heavy' : 'Too light');
            }
            sk.after(2400, function () { if (mine !== wave || won) return; clearGuide(); if (wagon) wagon.setLabel(st === 'load' ? 'The wagon' : 'The track'); ask.set(askText); });
          };

          onGo = function () {
            won = true; wave += 1; clearGuide(); mark(sk.round.attempts <= 1); feel('🎉');
            var last = index === total - 1, ex = engine.x, ey = engine.y;
            ask.set(last ? 'All aboard! Next stop, the big city.' : 'All aboard! On to the next town.');
            // the wow moment: the whistle blows and the train steams right off the edge of the picture
            engine.float(false); engine.pop(); pal.pop();
            [0, 1, 2, 3].forEach(function (i) { sk.after(150 * i, function () { var puff = stage.sprite({ emoji: '💨', size: 6, x: ex - 2 + i * 9, y: ey - 9, z: 21 }); puff.moveTo(ex - 9 + i * 9, ey - 17); sk.after(560, function () { puff.remove(); }); }); });
            if (!example) sk.after(520, function () { engine.moveTo(118, ey); });
            parts.forEach(function (p, i) { if (p.kind === 'part') sk.after(55 * i, function () { p.pop(); }); });
            stage.burst(ex, ey - 4, ['⭐', '✨', '💨']);
            if (last) sk.after(1500, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              var city = stage.sprite({ emoji: L().end, size: 22, x: 50, y: 66, z: 22 }).pop();
              [0, 1, 2].forEach(function (i) { sk.after(260 * i, function () { stage.burst(28 + i * 22, 46 + (i % 2) * 8, ['🎆', '✨', '⭐']); }); });
              ask.set('You made it to the city! ' + first + ' of ' + total + ' stops right the first time.'); trip.set('The city!'); sk.confetti();
            });
          };
        },

        check: function (stage) { return made(stage) === ans; },
        solution: function () { return path(o.ans); },
        mistakes: [{
          tag: tag,
          when: function (stage) { return made(stage) === trap; },
          say: (st === 'order' ? '' : off(o.trap) + ' ') + str(o.why || 'Read the job again.'),
          steps: function () { return path(o.trap); }
        }],
        onWin: function () { if (onGo) onGo(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var v = made(stage); return st === 'line' ? v != null && v !== o.from : st === 'load' ? v > 0 : v != null; }
      };
    }

    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { shape(v, 'the last round, variant ' + (k + 1), true); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && x.station === used[i].station; })[0] || used[i], P = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🚂', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('train', train);
})();
