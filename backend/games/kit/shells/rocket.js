/* Sidekick game shell: rocket. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, mix = K.mix, sound = K.sound, fx = K.fx, INK = '#054a29';

  /* ------------------------------------------------------------------ rocket
     The launch pad. A rocket has one fuel tank for each place: ones, tens and hundreds. Every tank holds ten
     cells at most. The moment a tank gets its tenth cell it drains into ONE cell of the tank to its left, the
     way a car's odometer rolls over, so the child watches 9 turn into 0 and the next digit tick up.

       fill:  pump fuel in with +1, +10 and +100 (and take it out again) until the tanks hold the mission number.
              The number can be given in digits, in words or in expanded form (400 + 6).
       boost: the tanks hold a number and mission control adds or takes out 10 or 100. The pumps are locked: the
              child turns the gauge under each tank to what it will read, and then the pump runs so they see it.
              A gauge is a plain dial (9 turns to 0 and nothing carries), so the child has to do the carrying.
       read:  the tanks are filled and the gauges are dark. The child turns each gauge to the number the tanks hold.

     Teaching fades. `teach: 2` (the default for round 1): every tank is named and a gauge under it shows its
     digit. `teach: 1` (round 2): gauges only. After that the gauges are dark until a miss or a launch.
     Tapping the astronaut swaps the crew and tapping the rocket swaps the ship. Those are the child's own choices.
     Every round flies somewhere new (the Moon, Saturn, a comet...), a countdown runs before lift-off, and a run of
     first-try launches gets a cheer.

     Round keys: fill: n (the mission number), from (what is already in the tanks, default 0),
                       show ('digits', 'words' or 'expanded'), trap (default: the zeros left out, 406 -> 46,
                       or the last two digits swapped).
                 boost: [from, change] with change one of +-10, +-100, +-1 (or a multiple up to 9 of them),
                       trap (default: the change made one place too far right, 296 + 10 -> 297).
                 read: n, trap (default: the zeros left out).
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, places (2 or 3 tanks; default 3 when any
                 number reaches 100), rounds (3 to 6).
                 To re-theme: crew ['🧑‍🚀', ...], ships ['🚀', ...], stops [['🌙', 'the Moon'], ...].
     The last round is the solo launch and may be { alt: [...] }. */
  function rocket(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('rocket', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], crew = 0, ship = 0;
    var CREW = K.themed(spec.crew, ['🧑‍🚀', '👩‍🚀', '👨‍🚀', '🐶', '🐱', '🤖']), SHIPS = K.themed(spec.ships, ['🚀', '🛸', '🚁']);
    var STOPS = K.themed(spec.stops, [['🌙', 'the Moon'], ['🪐', 'Saturn'], ['☄️', 'a comet'], ['🌟', 'a new star'], ['🛰️', 'the space station'], ['🌍', 'home again']], function (v) { return Array.isArray(v) && v.length === 2 && v[0] && v[1]; });
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var all = []; rounds.forEach(function (o) { (Array.isArray(o.alt) ? o.alt : [o]).forEach(function (v) { all.push(v.fill != null ? v.fill : v.read != null ? v.read : Array.isArray(v.boost) ? Math.max(v.boost[0], v.boost[0] + v.boost[1]) : 0, +v.from || 0); }); });
    var P = spec.places === 2 || spec.places === 3 ? spec.places : Math.max.apply(null, all) >= 100 ? 3 : 2, MAX = Math.pow(10, P) - 1;
    var split = function (n) { var out = [], i; for (i = 0; i < P; i++) { out.unshift(n % 10); n = Math.floor(n / 10); } return out; };
    var NAMES = P === 3 ? ['Hundreds', 'Tens', 'Ones'] : ['Tens', 'Ones'], LET = P === 3 ? ['H', 'T', 'O'] : ['T', 'O'], COLORS = P === 3 ? ['#b08cff', '#3fd0c0', '#ffa94d'] : ['#3fd0c0', '#ffa94d'];
    var unit = function (p) { return Math.pow(10, P - 1 - p); };
    var SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    var words = function (n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(SMALL[h] + ' hundred'); if (r || !h) out.push(r < 20 ? SMALL[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + SMALL[r % 10] : '')); return out.join(' '); };
    var expanded = function (n) { var d = split(n), out = []; d.forEach(function (v, p) { if (v) out.push(v * unit(p)); }); return out.join(' + ') || '0'; };
    var noZeros = function (n) { return +String(n).replace(/0/g, '') || 0; };

    function read(o, name) {
      var job, ans, from = 0, change = 0, trap, show = 'digits';
      if (o.fill != null) {
        job = 'fill'; ans = o.fill; from = o.from == null ? 0 : o.from; show = ['words', 'expanded'].indexOf(o.show) >= 0 ? o.show : 'digits';
        if (!whole(ans) || !whole(from) || ans < 1 || ans > MAX || from < 0 || from > MAX || ans === from) fail('rocket', name + ' needs `fill`: a number from 1 to ' + MAX + ' that is not what the tanks already hold');
        var d = split(ans); trap = o.trap != null ? +o.trap : noZeros(ans) !== ans ? noZeros(ans) : (function () { var t = d.slice(); var x = t[P - 1]; t[P - 1] = t[P - 2]; t[P - 2] = x; return +t.join(''); })();
      } else if (Array.isArray(o.boost)) {
        job = 'boost'; from = o.boost[0]; change = o.boost[1]; ans = from + change;
        var mag = Math.abs(change), base = mag >= 100 ? 100 : mag >= 10 ? 10 : 1;
        if (!whole(from) || !whole(change) || !change || mag % base || mag / base > 9 || from < 0 || from > MAX || ans < 0 || ans > MAX) fail('rocket', name + ' needs `boost`: [from, change] with change like 10, -10, 100 or -100, staying between 0 and ' + MAX);
        trap = o.trap != null ? +o.trap : base > 1 ? from + change / 10 : from + change * 10;
      } else if (o.read != null) {
        job = 'read'; ans = from = o.read;
        if (!whole(ans) || ans < 1 || ans > MAX) fail('rocket', name + ' needs `read`: a number from 1 to ' + MAX);
        trap = o.trap != null ? +o.trap : noZeros(ans);
      } else fail('rocket', name + ' needs `fill`, `boost` or `read`');
      if (!whole(trap) || trap < 0 || trap > MAX || trap === ans || (job === 'fill' && trap === from)) fail('rocket', name + ' needs a `trap` number that is not the answer (got ' + trap + ')');
      return { job: job, ans: ans, from: from, change: change, trap: trap, show: show };
    }
    // turns of the gauge dials from one reading to another. A dial wraps and never carries, so each digit is its own job.
    function dials(from, to) {
      var a = split(from), b = split(to), out = [];
      a.forEach(function (v, p) { var k = (b[p] - v + 10) % 10; if (k) out.push(k <= 5 ? { tap: 'more' + LET[p], times: k } : { tap: 'less' + LET[p], times: 10 - k }); });
      return out;
    }
    // pump presses that take the tanks from one number to another, biggest tank first, adding before taking out
    function pumps(from, to) {
      var a = split(from), b = split(to), up = [], down = [];
      a.forEach(function (v, p) { var k = b[p] - v; if (k > 0) up.push({ tap: 'more' + LET[p], times: k }); if (k < 0) down.push({ tap: 'less' + LET[p], times: -k }); });
      return up.concat(down);
    }
    // the lesson: what the hand presses, in the order a person would explain it, and the words that go with it.
    // plan: the presses    how: what to DO (the example that opens the game)    lines: WHY it works, tank by tank
    function teachIt(r, shown) {
      var a = split(r.from), b = split(r.ans), low = function (p) { return NAMES[p].toLowerCase(); }, one = function (p) { return low(p).slice(0, -1); }, plan, how, lines = [], at = 0, p, size = function (l) { return l.reduce(function (n, s) { return n + s.times; }, 0); };
      if (r.job === 'boost') {
        var mag = Math.abs(r.change), base = mag >= 100 ? 100 : mag >= 10 ? 10 : 1, m = mag / base, q = P - 1 - Math.round(Math.log(base) / Math.LN10), up = r.change > 0, over = up ? a[q] + m > 9 : a[q] < m, sum = r.from + (up ? ' + ' : ' − ') + mag + ' = ' + r.ans + '.', part = dials(r.from, r.ans).filter(function (s) { return s.tap.slice(-1) === LET[q]; }), rest = dials(r.from, r.ans).filter(function (s) { return s.tap.slice(-1) !== LET[q]; });
        plan = up || !over ? part.concat(rest) : rest.concat(part);   // going up, a full tank spills to the left. Going down, the left tank has to open first
        how = ['The pumps are locked. Turn a gauge with its arrows.', { at: size(plan), say: 'Now every gauge shows what its tank WILL hold.' }];
        if (!over) lines = [mag + (up ? ' more' : ' less') + ' is ' + m + (up ? ' more' : ' less') + ' in the ' + low(q) + ' tank: ' + a[q] + ' becomes ' + b[q] + '.', { at: size(plan), say: 'The other tanks stay the same. ' + sum }];
        else if (up) lines = [a[q] + ' ' + low(q) + ' and ' + m + ' more is ' + (a[q] + m) + '. A gauge stops at 9!', { at: size(part), say: 'Ten ' + low(q) + ' make one ' + one(q - 1) + '. So that tank goes up 1.' }, { at: size(plan), say: sum }];
        else lines = [(a[q] ? 'Only ' + a[q] + ' ' : 'No ') + low(q) + ' to take from. So open one ' + one(a[q - 1] ? q - 1 : 0) + '.', { at: size(rest), say: 'That is ten ' + low(q) + '. Take ' + m + ' out: ' + b[q] + ' left.' }, { at: size(plan), say: sum }];
        return { plan: plan, how: how, lines: lines };
      }
      plan = r.job === 'fill' ? pumps(r.from, r.ans) : dials(0, r.ans);
      if (r.job === 'fill' && r.from) {
        var k = plan[0], t = LET.indexOf(k.tap.slice(-1));
        return { plan: plan, how: ['The tanks hold ' + r.from + '. We need ' + r.ans + '.', { at: 1, say: 'Each pump works on its own tank.' }], lines: [r.from + ' has ' + a[t] + ' ' + low(t) + '. ' + r.ans + ' has ' + b[t] + '. Only that tank changes.', { at: size(plan), say: 'One cell there is worth ' + unit(t) + '. The other tanks stay the same.' }] };
      }
      for (p = 0; p < P; p++) {
        var cost = plan.filter(function (s) { return s.tap.slice(-1) === LET[p]; }), w = unit(p);
        if (r.job === 'read') lines.push({ at: at, say: b[p] ? 'The ' + low(p) + ' tank: ' + b[p] + (b[p] === 1 ? ' cell' : ' cells') + (w > 1 ? ', each worth ' + w + '. That is ' + b[p] * w + '.' : '. That is ' + b[p] + '.') : 'The ' + low(p) + ' tank is empty. It still gets a 0.' });
        else if (!b[p] && b.slice(p + 1).some(Boolean)) { var z = p; while (!b[p + 1]) p += 1; p += 1; w = unit(p); cost = plan.filter(function (s) { return s.tap.slice(-1) === LET[p]; }); lines.push({ at: at, say: 'No ' + low(z) + ', so that tank stays empty: 0. Then ' + b[p] + ' ' + (b[p] === 1 ? one(p) : low(p)) + '.' }); }
        else lines.push({ at: at, say: !b[p] ? 'No ' + low(p) + ' in this number. That tank stays empty: 0.' : r.show !== 'digits' ? (p ? '' : 'Look for the ' + low(p) + ': ') + b[p] * w + ' is ' + b[p] + ' ' + (b[p] === 1 ? one(p) : low(p)) + '.' : 'The ' + b[p] + ' sits in the ' + low(p) + ' place. It is worth ' + (w === 1 ? 'just ' : '') + b[p] * w + '.' });
        at += size(cost);
      }
      how = r.job === 'read' ? ['Count the cells in a tank. Push its gauge up to match.', { at: size(plan), say: 'An empty tank reads 0.' }] : ['Each digit has its own tank. Pull its fuel up to that number.', { at: b[0] || 1, say: 'Next digit, next tank.' }];
      return { plan: plan, how: how, lines: lines };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson. Full help, and nothing in it is counted
      var r = read(o, name), fill = r.job === 'fill', onDone = null, onMissed = null;
      var teach = demo ? 2 : solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('rocket', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var start = r.job === 'boost' ? r.from : 0, stop = STOPS[index % STOPS.length];   // start: what the gauge dials show before the child turns them
      var shown = r.show === 'words' ? words(r.ans) : r.show === 'expanded' ? expanded(r.ans) : String(r.ans);
      var mag = Math.abs(r.change), verb = r.change > 0 ? 'adds ' + mag + ' more' : 'takes out ' + mag;
      var askFor = function () { return str(o.ask || (fill ? 'Mission control: load exactly ' + shown + ' fuel cells' + (r.from ? '. The tanks hold ' + r.from + ' now.' : '.')
        : r.job === 'boost' ? 'The tanks hold ' + r.from + '. Mission control ' + verb + '. Turn the gauges to what they will read.' : 'The gauges went dark. Turn each one to show how many fuel cells are in the tanks.')); };
      var L = teachIt(r);
      return {
        demo: !!demo, how: L.how, lines: L.lines,
        askNow: function () { return fill ? (r.from ? 'The tanks hold ' + r.from + '. We need ' + r.ans + '.' : 'Load ' + shown + ' fuel cells.') : r.job === 'boost' ? 'The tanks hold ' + r.from + '. ' + mag + (r.change > 0 ? ' more go in.' : ' go out.') + ' What will they read?' : 'How many fuel cells are in the tanks?'; },
        id: 'launch' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Launch!', scene: 'paper', height: 117,
        say: o.say || (solo ? 'Last launch, all by yourself. Get it exactly right and lift off.'
          : fill ? (teach === 2 ? 'Pull the fuel up in a tank with your finger. Load the mission number, one digit in each tank.'
            : teach === 1 ? 'Load the mission number. The tank names are gone now.'
            : 'Load the mission number. The gauges are dark, so count the cells.')
          : r.job === 'boost' ? 'Turn each gauge to what it WILL read. The pumps are locked until you launch. Then watch them run!'
          : 'The tanks have fuel but the gauges are dark. Read each tank and turn its gauge to match.'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (fill ? 'Lift off! ' + r.ans + ' is ' + split(r.ans).map(function (v, p) { return v + ' ' + NAMES[p].toLowerCase().slice(0, v === 1 ? -1 : 9); }).join(', ') + '.'
          : r.job === 'boost' ? 'Lift off! ' + r.from + (r.change > 0 ? ' + ' : ' − ') + mag + ' = ' + r.ans + '.' : 'Lift off! The tanks hold ' + r.ans + '.')),
        setup: function (stage, sk) {
          var v = r.from, guess = fill ? null : split(start), won = false, wave = 0, lit = fill ? teach >= 1 : false, named = teach === 2, askText = askFor(), k;
          stage.block({ x: 0, y: 0, w: 100, h: 117, color: 'linear-gradient(#0b1630 0%, #1d2f5e 55%, #32406a 73%, #4a5568 73%)', round: 0, z: 1 });
          var sky = '', pts = [[6, 7], [19, 13], [30, 5], [44, 11], [69, 50], [71, 66], [70, 8], [78, 41], [91, 16], [96, 46], [3, 44], [69, 60], [97, 66]];
          pts.forEach(function (s, i) { sky += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + (i % 3 ? 0.35 : 0.6) + '" fill="#fff" opacity="' + (i % 2 ? 0.9 : 0.6) + '"/>'; });
          var stars = stage.sprite({ html: '<svg viewBox="0 0 100 104" preserveAspectRatio="none" style="width:100%;height:100%;display:block">' + sky + '</svg>', w: 100, h: 104, x: 50, y: 52, z: 1 }); stars.el.style.pointerEvents = 'none';
          var planet = stage.sprite({ emoji: stop[0], size: 7, x: 62, y: 9.8, z: 2, float: true, label: 'Where this rocket is going: ' + stop[1] });
          // the mission card: the written number, in front from the first round
          var mTxt = fill ? shown : r.job === 'boost' ? r.from + (r.change > 0 ? ' + ' : ' − ') + mag : '? ? ?', mLong = mTxt.length > 9;
          var mission = stage.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#ffd45c;border:.4cqw solid ' + K.EDGE + ';border-radius:2.6cqw;box-shadow:0 .8cqw 0 ' + K.EDGE + ';font:700 ' + (mLong ? Math.max(3, Math.min(4.4, 76 / mTxt.length)).toFixed(2) : 6) + 'cqw/1.05 Fredoka,sans-serif;color:' + INK + ';text-align:center;padding:0 1cqw"><span style="font:600 2.3cqw/1.4 Fredoka,sans-serif;letter-spacing:.2cqw">MISSION</span>' + mTxt + '</div>', w: mLong ? 52 : 30, h: 12, x: mLong ? 29 : 18, y: 10.2, z: 4, label: 'The mission: ' + mTxt });
          mission.el.style.pointerEvents = 'none';
          stage.block({ x: 3, y: 19, w: 94, h: 16.4, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var pilot = stage.sprite({ id: 'pilot', emoji: CREW[crew], size: 9.6, x: 11, y: 27.2, z: 6, float: true, label: 'The astronaut. Tap to swap the crew.', tap: function (s) { if (won) return; crew = (crew + 1) % CREW.length; s.set({ emoji: CREW[crew] }).pop(); sound('pop'); } });
          var ask = stage.label({ id: 'ask', text: askText, x: 57, y: 27.2, w: 76, size: 4, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 3600, function () { if (mine !== wave || won) return; ask.set(askText); }); };

          // the tanks: ten slots each, filled from the bottom
          var TX = P === 3 ? [13, 35, 57] : [20, 46], TY = 61.5, TH = 47, RX = P === 3 ? 84 : 78;
          var gauge = stage.sprite({ id: 'gauge', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { v: v, guess: guess ? +guess.join('') : null } }); gauge.el.style.pointerEvents = 'none';
          var tankHtml = function (p, cells, digit, glow) {
            var out = '', i;
            for (i = 0; i < 10; i++) out += '<span style="flex:1;border-radius:.8cqw;background:' + (i < cells ? (glow ? '#ffd45c' : COLORS[p]) : 'rgba(255,255,255,.08)') + (i < cells ? ';box-shadow:inset 0 .5cqw 0 rgba(255,255,255,.35)' : '') + '"></span>';
            return '<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;gap:.6cqw">'
              + '<div style="height:3.8cqw;font:700 3.5cqw/3.8cqw Fredoka,sans-serif;color:#ffffff;white-space:nowrap">' + (named ? NAMES[p] : '') + '</div>'
              + '<div style="flex:1;width:11.4cqw;box-sizing:border-box;border:.6cqw solid ' + (glow ? '#ffd45c' : '#cfe2ff') + ';border-radius:2.6cqw;background:rgba(255,255,255,.07);display:flex;flex-direction:column-reverse;gap:.35cqw;padding:.55cqw' + (glow ? ';box-shadow:0 0 0 1.1cqw rgba(255,212,92,.45)' : '') + '">' + out + '</div>'
              + (guess && !won ? '<div style="width:9.6cqw;height:6.2cqw;box-sizing:border-box;border-radius:1.6cqw;background:#e9fbff;border:.6cqw solid #3fd0c0;color:' + INK + ';font:700 4.6cqw/1 Fredoka,sans-serif;display:grid;place-items:center">' + guess[p] + '</div></div>'
                : '<div style="width:9.6cqw;height:6.2cqw;box-sizing:border-box;border-radius:1.6cqw;background:#081022;border:.5cqw solid ' + (lit ? '#ffd45c' : '#56617d') + ';color:#ffd45c;font:700 4.6cqw/1 Fredoka,sans-serif;display:grid;place-items:center">' + (lit ? digit : '') + '</div></div>');
          };
          var tanks = TX.map(function (x, p) { var sp = stage.sprite({ html: '', w: 15, h: TH, x: x, y: TY, z: 4, label: 'The ' + NAMES[p].toLowerCase() + ' tank' }); sp.el.style.pointerEvents = 'none'; return sp; });
          var draw = function (view, glowAt) { var d = split(v); tanks.forEach(function (sp, p) { sp.set({ html: tankHtml(p, view ? view[p] : d[p], d[p], glowAt === p), w: 15, h: TH }); }); gauge.data.v = v; gauge.data.guess = guess ? +guess.join('') : null; };
          // going from one number to another, a tank that passes nine is seen full for a moment and then drains into the next one
          var roll = function (oldV, p, done) {
            var a = split(oldV), b = split(v), mine = wave, chain = [], q = p, frames;
            if (v > oldV && b[p] < a[p]) { chain.push(q); while (q > 0 && a[q - 1] === 9) { q -= 1; chain.push(q); } }
            frames = chain.map(function (c) { return b.map(function (nv, i) { return i > c ? nv : i === c ? 10 : a[i]; }); });
            if (!frames.length) { draw(); tanks[p].pop(); if (done) done(); return; }
            frames.forEach(function (f, i) { sk.after(i * 420, function () { if (mine !== wave && !won) return; draw(f, chain[i]); sound('pop'); }); });
            sk.after(frames.length * 420, function () { if (mine !== wave && !won) return; draw(); var top = chain[chain.length - 1] - 1; if (top >= 0) { tanks[top].pop(); stage.burst(TX[top], TY, ['✨']); } sound('ding'); if (done) done(); });
          };
          var pump = function (p, d) {
            if (won) return;
            var nv = v + d * unit(p), old = v;
            if (nv < 0 || nv > MAX) { tanks[p].shake(); sound('no'); tell(nv < 0 ? 'There is not that much fuel to take out.' : 'The tanks cannot hold that much.'); return; }
            v = nv; wave += 1; ask.set(askText); sound('tick'); roll(old, p);
          };
          var dial = function (p, d) { if (won) return; guess[p] = (guess[p] + d + 10) % 10; wave += 1; ask.set(askText); draw(); tanks[p].pop(); sound('tick'); };
          var KW = P === 3 ? 20 : 23;
          TX.forEach(function (x, p) {
            var amt = unit(p);
            stage.sprite({ id: 'less' + LET[p], html: tile(fill ? '−' + amt : '▼', false, fill ? 5 : 4.8), w: KW, h: 11, x: x, y: 109.6, z: 9, label: fill ? 'Take out ' + amt : 'Turn the ' + NAMES[p].toLowerCase() + ' gauge down', tap: function () { if (fill) pump(p, -1); else dial(p, -1); } });
            stage.sprite({ id: 'more' + LET[p], html: tile(fill ? '+' + amt : '▲', true, fill ? 5 : 4.8), w: KW, h: 11, x: x, y: 97, z: 9, label: fill ? 'Pump in ' + amt : 'Turn the ' + NAMES[p].toLowerCase() + ' gauge up', tap: function () { if (fill) pump(p, 1); else dial(p, 1); } });
          });
          // the finger is the pump: pull the fuel up or down in a tank and it stays where the finger is. (The tenth cell needs a tap: that is the one that spills over.)
          // A gauge is a wheel: push it up or down, one number at a time
          var TOP = 42.6, LOW = 78.4, cell = (LOW - TOP) / 10;
          TX.forEach(function (tx, p) {
            var o = { x: tx - 7.5, y: 41, w: 15, h: 45, z: 9, on: function () { return !won; } };
            if (fill) { o.dir = 'v'; o.value = function () { return split(v)[p]; }; o.want = function (x, y) { return Math.max(0, Math.min(9, Math.round((LOW - y) / cell + 0.35))); }; o.inc = 'more' + LET[p]; o.dec = 'less' + LET[p]; o.at = function () { return named || !demo ? [tx, Math.min(LOW - 2.6, LOW - split(v)[p] * cell)] : null; }; }
            else { o.scrub = { y: ['less' + LET[p], 'more' + LET[p]] }; o.per = 6; o.up = 'more' + LET[p]; o.down = 'less' + LET[p]; o.tap = function () { return 'more' + LET[p]; }; }
            K.touch(stage, o);
          });
          // the rocket on its pad
          stage.block({ x: RX - 11, y: 84.4, w: 22, h: 2.4, color: '#8d99ae', round: 1, z: 3 });
          var craft = stage.sprite({ id: 'ship', emoji: SHIPS[ship], size: 17, x: RX, y: 74.6, z: 5, turn: SHIPS[ship] === '🚀' ? -45 : 0, label: 'The rocket. Tap to swap the ship.', tap: function (sp) { if (won) return; ship = (ship + 1) % SHIPS.length; sp.set({ emoji: SHIPS[ship] }); if (typeof sp.turn === 'function') sp.turn(SHIPS[ship] === '🚀' ? -45 : 0); sp.pop(); sound('pop'); } });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🛰️' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.6, z: 6, label: 'Launch ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🛰️' }).pop(); };
          draw(); if (stage.main && !demo) stage.main(P === 3 ? [83.500, 103.400, 28, 21] : [79.500, 103.400, 36, 21], 'Launch!');   // the big button stands under the rocket
          var place = P - 1 - Math.round(Math.log(mag >= 100 ? 100 : mag >= 10 ? 10 : 1) / Math.LN10);   // the tank a boost goes into
          var cough = function () { var y0 = 74.6; craft.shake(); if (!fx) return; sound('toot'); fx.boom(stage, 'smoke', RX, 84, { n: 16, colors: ['#ffffff', '#cfd6e6', '#8d99ae'] }); if (fx.calm) return; craft.moveTo(RX, y0 - 7); sk.after(420, function () { if (won) return; craft.moveTo(RX, y0); fx.boom(stage, 'dust', RX, 84, { n: 14, colors: ['#8d99ae', '#cfd6e6'] }); fx.note(stage, RX, 58, 'Pfff!', '#ffd45c'); }); };
          onMissed = function () {
            if (won) return;
            mark(false); sound('no'); cough();
            if (solo) { tell(fill ? 'Hmm. That is not what mission control asked for.' : 'Hmm. That is not what the gauges should read.', 4200); return; }
            if (fill) {
              // the gauges light up so the child's own number can be read against the mission
              lit = true; draw();
              tell('The tanks hold ' + v + ' now. Mission control asked for ' + shown + '. Which tank is off?', 5200);
            } else if (r.job === 'boost') {
              // the pump runs, so the tanks themselves show what adding or taking out really does
              named = true;
              tell('Watch the tanks. The fuel ' + (r.change > 0 ? 'went into' : 'came out of') + ' the ' + NAMES[place].toLowerCase() + ' tank. Now turn each gauge to match its tank.', 5600);
              if (v === r.from) { var old = v; v = r.ans; roll(old, place); } else draw();   // after the message, so the message does not cancel the pump
            } else {
              named = true; draw();
              tell('One tank at a time, from the left. Count its cells and turn its gauge. An empty tank gets a 0.', 5600);
            }
          };
          onDone = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); lit = true; named = true;
            // the wow moment: the pump runs if it has not yet, the gauges light, a countdown, and the rocket lifts off
            var go = function () {
              draw(); ask.set('3... 2... 1...');
              ['3', '2', '1'].forEach(function (n, i) { sk.after(i * 330, function () { var c = stage.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;font:700 13cqw/1 Fredoka,sans-serif;color:#ffd45c;text-shadow:0 .6cqw 0 #0b1630">' + n + '</div>', w: 16, h: 16, x: RX, y: 52, z: 40 }); c.el.style.pointerEvents = 'none'; c.pop(); sound('tick'); sk.after(300, function () { c.remove(); }); }); });
              sk.after(1000, function () {
                sound('toot'); ask.set(index === total - 1 ? 'The last rocket is away!' : 'Lift off! Next stop: ' + stop[1] + '.');
                stage.burst(RX, 82, ['🔥', '💨']); if (fx) { fx.boom(stage, 'ember', RX, 84, { n: 30 }); fx.boom(stage, 'smoke', RX, 86, { n: 18, size: 1.2 }); } craft.moveTo(62, demo ? 14 : 9.8); pilot.pop();
                sk.after(700, function () { planet.pop(); stage.burst(62, 10, ['✨', '⭐']); craft.hide(); });
                if (!demo) K.cheer(stage, sk, K.streak(tally, index), 24, 10.4);
                if (index === total - 1) sk.after(1900, function () {
                  var first = tally.filter(function (x) { return x === true; }).length;
                  ask.set('Every rocket is in space! ' + first + ' of ' + total + ' launched right the first time.'); stage.burst(50, 56, ['🎉', '⭐', '🚀']); sk.confetti();
                });
              });
            };
            if (r.job === 'boost' && v === r.from) { var old = v; v = r.ans; roll(old, place, go); } else go();
          };
        },
        check: function (stage) { var g = stage.get('gauge'); return !!g && (fill ? g.data.v === r.ans : g.data.guess === r.ans); },
        solution: function () { return demo ? L.plan : fill ? pumps(r.from, r.ans) : dials(start, r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var g = stage.get('gauge'); return !!g && (fill ? g.data.v === r.trap : g.data.guess === r.trap); },
          say: str(o.why || (fill ? 'Every digit has its own tank. A 0 means that tank stays empty, but it still holds its place.' : r.job === 'boost' ? 'Adding ' + (mag >= 100 ? 'a hundred changes the hundreds' : mag >= 10 ? 'ten changes the tens' : 'one changes the ones') + ', not the place next to it.' : 'An empty tank is a 0 in the number. Leaving it out makes a different number.')),
          steps: function () { return fill ? pumps(r.from, r.trap) : dials(start, r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var g = stage.get('gauge'); return !!g && (fill ? g.data.v !== r.from : g.data.guess !== start); }
      };
    }
    var used = [], last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for a lesson: the same job with other digits. A zero stays a zero and a full tank stays full, because that is the thing to learn
    var demo = function (i) {
      var o = used[i], r = read(o, 'a lesson'), n = { hints: ['Look at one tank at a time.'], show: o.show }, k, f, best = null, other = function (v) { return +split(v).map(function (d) { return d ? (d + 1) % 9 + 1 : 0; }).join(''); };
      var taken = function (v) { return used.concat(rounds, rounds[last].alt || []).some(function (q) { return (q.fill != null ? q.fill : q.read != null ? q.read : (q.boost || [])[0]) === v; }); }, trapFor = function (a, b) { return [a + 1, a - 1, a + 2].filter(function (t) { return t >= 0 && t <= MAX && t !== b; })[0]; };
      if (r.job === 'boost') { for (k = 0; k < 8 && best == null; k++) { f = r.from % unit(0) + (1 + (i * 3 + 2 + k) % 8) * unit(0); if (!taken(f) && f + r.change >= unit(0) && f + r.change <= MAX) best = f; } if (best != null) { n.boost = [best, r.change]; n.trap = trapFor(best + r.change, best); } }
      else if (r.job === 'read') { best = other(r.ans); for (k = 0; k < 6 && taken(best); k++) best = other(best); n.read = best; n.trap = trapFor(best, best); }
      else if (r.from) { best = r.from + 110; if (best + r.ans - r.from <= MAX) { n.from = best; n.fill = r.ans + 110; n.trap = trapFor(n.fill, best); } else best = null; }
      else { best = other(r.ans); for (k = 0; k < 6 && taken(best); k++) best = other(best); n.fill = best; n.trap = trapFor(best, 0); }
      var D = build(best == null ? Object.assign({}, o, { say: '' }) : n, Math.min(i, last - 1), false, 'a lesson', true); D.same = best == null; return D;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🚀', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('rocket', rocket);
})();
