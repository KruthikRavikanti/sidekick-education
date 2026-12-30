/* Sidekick game shell: rocket. It sits on core.js and the kit's public API. See KIT.md, "Game shells".
   Two ways to play: the pumps and gauges (`rocket`, right below) and the fuel yard, where the child moves bars of ten by hand (`yard`, further down).
   The yard opens by itself when every round of a game is `tens: 14` or a `boost` of whole tens. */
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
    var last = rounds.length - 1; (rounds[last].alt || []).forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
    var used = K.deal(spec, [function (o) { var r = read(o, 'a lesson'); return r.job + (r.from ? 'more' : '') + str(o.show); }, function (o) { return read(o, 'a lesson').job; }]).rounds, made = used.map(function (o, i) { return build(o, i, i === last, i === last ? 'the last round' : 'round ' + (i + 1)); });
    // a sister round for a lesson: the same job with other digits. A zero stays a zero and a full tank stays full, because that is the thing to learn
    var demo = function (i, easy) {
      var o = used[i], r = read(o, 'a lesson'), n = { hints: ['Look at one tank at a time.'], show: o.show }, k, f, best = null, other = function (v) { return +split(v).map(function (d) { return d ? (d + 1) % 9 + 1 : 0; }).join(''); };
      var taken = function (v) { return used.concat(rounds, rounds[last].alt || []).some(function (q) { return (q.fill != null ? q.fill : q.read != null ? q.read : (q.boost || [])[0]) === v; }); }, trapFor = function (a, b) { return [a + 1, a - 1, a + 2].filter(function (t) { return t >= 0 && t <= MAX && t !== b; })[0]; };
      if (r.job === 'boost') { for (k = 0; k < 8 && best == null; k++) { f = r.from % unit(0) + (1 + (i * 3 + 2 + k) % 8) * unit(0); if (!taken(f) && f + r.change >= unit(0) && f + r.change <= MAX) best = f; } if (best != null) { n.boost = [best, r.change]; n.trap = trapFor(best + r.change, best); } }
      else if (r.job === 'read') { best = other(r.ans); for (k = 0; k < 6 && taken(best); k++) best = other(best); n.read = best; n.trap = trapFor(best, best); }
      else if (r.from) { best = r.from + 110; if (best + r.ans - r.from <= MAX) { n.from = best; n.fill = r.ans + 110; n.trap = trapFor(n.fill, best); } else best = null; }
      else { best = other(r.ans); for (k = 0; k < 6 && taken(best); k++) best = other(best); n.fill = best; n.trap = trapFor(best, 0); }
      if (best == null && easy) return null; var D = build(best == null ? Object.assign({}, o, { say: '' }) : n, Math.min(i, last - 1), false, 'a lesson', true); D.same = best == null; D.from = best == null ? o : n; return D;
    };
    return { used: used, demo: demo, title: spec.title, emoji: spec.emoji || '🚀', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  /* ------------------------------------------------------------------ the fuel yard
     When every round is about whole tens (`tens: 14`, or a `boost` of 10 to 90 either way), there are no pumps and no arrows. The rocket stands at a
     gas station on the moon and the child moves the fuel by hand. A ten is a bar of ten little squares. Ten bars lie on each other as one big square,
     and that square is just as big as a hundred, because it IS a hundred.
       more       bars lie on the moon buggy. Pull them up into the tens tank: the further the finger goes, the more bars come along. The tank holds ten.
                  Ten bars go over together: push the pile to the hundreds tank and it closes up into 1 hundred. With nine it springs back.
       less       Gulp, the moon worm, wants one bar for his lamp. No tens left? Pull a hundred over: it opens into ten bars. Then he gets one.
     The slips are things that happen: ten bars left in the tens tank (a window has room for one digit, so the rocket gets the hiccups), a ten laid on
     the ones (it is much too long and slides off), a whole hundred for Gulp (he blows up like a balloon).
     The rocket grows: after every launch it comes back with one more window and somebody new looks out of it.
     Round keys here: tens: 14 (10 to 19 loose bars, empty tanks) or boost: [from, change]; ask, why, win, say, hint or hints, teach, tag. */
  var D = K.D, P = K.P, fx = K.fx, U = 2.3, SQ = 23, HX = 17, TX = 48.5, OX = 71, RX = 89, FLOOR = 82.5, TOP = 34, BY = 109, PER = 2.6, SLACK = 14;
  var TEAL = ['#8ff5e4', '#2fcdbb', '#118a80'], PLUM = ['#d9c8ff', '#a585ff', '#6a48c9'], GOLD = ['#ffe0a3', '#ffb13d', '#c97a0c'], BERRY = '#ff5f7e', NIGHT = '#1a1445';
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, GUEST = [['👽', 'Somebody green'], ['🐮', 'A moon cow'], ['🐙', 'An octopus'], ['🐔', 'A brave chicken'], ['🐧', 'A penguin']];
  function plain(o) {   // can this round be played by hand in the yard?
    if (!o || typeof o !== 'object') return false; if (o.tens != null) return o.tens % 1 === 0 && o.tens >= 10 && o.tens <= 19;
    var b = o.boost; if (!Array.isArray(b) || !(b[0] % 1 === 0) || !(b[1] % 10 === 0) || !b[1] || Math.abs(b[1]) > 90) return false;
    var t = Math.floor(b[0] / 10) % 10, m = Math.abs(b[1]) / 10, z = b[0] + b[1]; return b[0] >= 10 && b[0] <= 999 && z > 0 && z <= 999 && (b[1] > 0 ? m <= 10 : b[0] >= 100 && (t >= m || t === 0));
  }
  function inYard(spec) { var l = []; (Array.isArray(spec.rounds) ? spec.rounds : []).forEach(function (o) { l = l.concat(o && Array.isArray(o.alt) ? o.alt : [o]); }); return l.length > 0 && l.every(plain); }

  /* ---------- painted things. Everything is to scale: a one is a square of U, a ten is ten of them, a hundred is ten tens */
  var bar = function (cx, y, c, more) { var x = cx - SQ / 2, s = '', i; c = c || TEAL; for (i = 1; i < 10; i++) s += 'M' + (x + i * U).toFixed(2) + ' ' + (y - U + 0.35).toFixed(2) + 'v' + (U - 0.7); return '<g ' + (more || '') + '>' + D.rect(x, y - U, SQ, U, c[1], 0.7, 'stroke="' + c[2] + '" stroke-width=".32"') + D.rect(x + 0.5, y - U + 0.3, SQ - 1, 0.6, c[0], 0.3, 'opacity=".9"') + '<path d="' + s + '" stroke="' + c[2] + '" stroke-width=".28" opacity=".75"/></g>'; };
  var pile = function (cx, y, n, c, gone) { var s = '', i; for (i = 0; i < n; i++) s += bar(cx, y - i * U, c); return s; };
  var flat = function (cx, y, c, whole, more) { var x = cx - SQ / 2, t = y - SQ, s = '', i, h = whole ? SQ : 4; c = c || PLUM; for (i = 1; i < 10; i++) { s += 'M' + (x + i * U).toFixed(2) + ' ' + (t + 0.4).toFixed(2) + 'v' + (h - 0.8); if (whole) s += 'M' + (x + 0.4).toFixed(2) + ' ' + (t + i * U).toFixed(2) + 'h' + (SQ - 0.8); } return '<g ' + (more || '') + '>' + D.rect(x, t, SQ, SQ, c[1], 1.4, 'stroke="' + c[2] + '" stroke-width=".6"') + D.rect(x + 0.7, t + 0.5, SQ - 1.4, 0.9, c[0], 0.4, 'opacity=".95"') + '<path d="' + s + '" stroke="' + c[2] + '" stroke-width=".26" opacity=".6"/></g>'; };
  var one = function (cx, y) { return D.rect(cx - U / 2, y - U, U, U, GOLD[1], 0.5, 'stroke="' + GOLD[2] + '" stroke-width=".32"') + D.rect(cx - U / 2 + 0.35, y - U + 0.3, U - 0.7, 0.55, GOLD[0], 0.2); };
  var glass = function (cx, w, top, c) { return D.rect(cx - w / 2, top, w, FLOOR + 1 - top, 'rgba(255,255,255,.10)', 2.6, 'stroke="' + c + '" stroke-width=".9"') + D.rect(cx - w / 2 + 1, top + 1.5, 1.1, FLOOR - top - 4, '#ffffff', 0.5, 'opacity=".28"') + D.rect(cx - w / 2 - 1, FLOOR + 0.4, w + 2, 2, '#4a3d86', 1); };
  // the rocket is alive. o: mood (sleep, idle, hic, yay), seats (emoji, from the top), fire
  var ship = function (x, y, o) {
    var n = o.seats.length, wh = 7.2, h = 14.5 + n * wh, t = y - 3 - h, g = P.grad(['#ffffff', '#e8ecfb', '#aab4dc'], 'flat'), r = P.grad(['#ff8fa3', BERRY, '#c4304f'], 'flat'), s = g.def + r.def, i, m = o.mood || 'idle', fy = t + 7.2;
    if (o.fire) s += '<g class="k-glow">' + D.path('M' + (x - 5) + ' ' + (y - 2) + 'q5 ' + (o.fire * 17) + ' 5 ' + (o.fire * 17) + 't5 ' + -(o.fire * 17) + 'z', '#ffb02e') + D.path('M' + (x - 2.6) + ' ' + (y - 2) + 'q2.600 ' + (o.fire * 10) + ' 2.600 ' + (o.fire * 10) + 't2.600 ' + -(o.fire * 10) + 'z', '#fff3b0') + '</g>';
    s += D.path('M' + (x - 7) + ' ' + (y - 13) + 'q-5.500 4 -4.500 13l5.500 -3.500zM' + (x + 7) + ' ' + (y - 13) + 'q5.500 4 4.500 13l-5.500 -3.500z', r.url) + D.rect(x - 4.5, y - 3.4, 9, 2.6, '#5d5590', 0.9);
    s += D.path('M' + (x - 8) + ' ' + (y - 3) + 'V' + (t + 3) + 'q0 -4 3 -7.500h10q3 3.500 3 7.500V' + (y - 3) + 'z', g.url) + D.path('M' + (x - 5.2) + ' ' + (t - 4) + 'Q' + (x - 3.4) + ' ' + (t - 9) + ' ' + x + ' ' + (t - 12) + 'Q' + (x + 3.4) + ' ' + (t - 9) + ' ' + (x + 5.2) + ' ' + (t - 4) + 'z', r.url) + D.circ(x, t - 12.4, 1.1, '#ffd84d');
    // the face
    if (m === 'sleep') s += D.path('M' + (x - 5) + ' ' + fy + 'q1.700 1.500 3.400 0M' + (x + 1.6) + ' ' + fy + 'q1.700 1.500 3.400 0', 'none', 'stroke="' + NIGHT + '" stroke-width=".8"') + D.oval(x, fy + 4, 1, 0.7, '#a63a55');
    else if (m === 'yay') s += D.path('M' + (x - 5) + ' ' + (fy + 0.6) + 'q1.700 -2.200 3.400 0M' + (x + 1.6) + ' ' + (fy + 0.6) + 'q1.700 -2.200 3.400 0', 'none', 'stroke="' + NIGHT + '" stroke-width=".9"') + D.path('M' + (x - 2.8) + ' ' + (fy + 2.6) + 'h5.600q-.3 3 -2.800 3t-2.800 -3z', '#8d2140');
    else s += [-3.3, 3.3].map(function (q) { return D.circ(x + q, fy, m === 'hic' ? 2.3 : 1.9, '#ffffff', 'stroke="' + NIGHT + '" stroke-width=".35"') + D.circ(x + q + (m === 'hic' ? 0 : -0.5), fy + 0.2, m === 'hic' ? 0.7 : 1, NIGHT); }).join('') + (m === 'hic' ? D.oval(x, fy + 4.3, 1.3, 1.6, '#8d2140') : D.path('M' + (x - 2) + ' ' + (fy + 3.4) + 'q2 1.700 4 0', 'none', 'stroke="' + NIGHT + '" stroke-width=".7"'));
    s += D.circ(x - 6, fy + 2.6, 1.1, '#ff9fb4', 'opacity=".7"') + D.circ(x + 6, fy + 2.6, 1.1, '#ff9fb4', 'opacity=".7"');
    for (i = 0; i < n; i++) { var wy = t + 14.4 + i * wh; s += D.circ(x, wy + 1.4, 3.5, '#ffcf4a') + D.circ(x, wy + 1.4, 2.9, '#2b2a6e') + D.pic(o.seats[i], x, wy + 1.4, 5.2, i === n - 1 && o.pop && !fx.calm ? 'class="k-pop"' : ''); } return s;
  };
  // Gulp, the moon worm, half out of his hole. mood: open, chew, full, balloon
  var gulp = function (x, y, mood, want) {
    var c = '#ff8fc7', g = P.grad(['#ffc4e3', c, '#c94f93'], 'ball'), s = g.def, hole = D.oval(x, y + 8.5, 17, 3.6, '#4b3f86') + D.oval(x, y + 8.2, 13.5, 2.6, '#1d1747');
    if (mood === 'balloon') return g.def + hole + '<g class="k-bob" transform="translate(' + x + ' ' + (y + 8) + ') scale(.74) translate(' + -x + ' ' + -(y + 8) + ')">' + D.circ(x, y - 9, 17, g.url, 'stroke="#c94f93" stroke-width=".6"') + D.oval(x - 7, y - 17, 3.4, 2, '#ffffff', 'opacity=".55"') + [-5, 5].map(function (q) { return D.circ(x + q, y - 14, 3, '#ffffff', 'stroke="' + NIGHT + '" stroke-width=".4"') + D.circ(x + q, y - 14, 0.9, NIGHT); }).join('') + D.oval(x, y - 6.500, 2, 2.4, '#8d2140') + D.path('M' + (x - 3) + ' ' + (y + 7) + 'l3 2.500 3 -2.500z', '#c94f93') + D.text(x, y + 3.500, '100', 6.600, '#ffffff', 'middle', '#8a2f63') + '</g>';
    s += hole + D.path('M' + (x - 9) + ' ' + (y + 8.400) + 'q-2.500 -9 0 -13 3 -5 9 -5t9 5q2.500 4 0 13 -9 3 -18 0z', g.url) + D.path('M' + (x - 9) + ' ' + (y + 5) + 'q9 3.500 18 0', 'none', 'stroke="#c94f93" stroke-width=".6" opacity=".6"');
    s += [-4, 4].map(function (q) { return D.line(x + q, y - 8, x + q * 1.3, y - 12, '#c94f93', 1.2) + D.circ(x + q * 1.35, y - 13, 2.2, '#ffffff', 'stroke="' + NIGHT + '" stroke-width=".35"') + (mood === 'full' ? D.path('M' + (x + q * 1.35 - 1.400) + ' ' + (y - 12.800) + 'q1.400 -1.600 2.800 0', 'none', 'stroke="' + NIGHT + '" stroke-width=".7"') : D.circ(x + q * 1.35, y - 12.500, 1, NIGHT)); }).join('');
    s += mood === 'open' ? D.oval(x, y - 1.500, 7, 5, '#8d2140') + D.oval(x, y + 1.600, 4.2, 1.7, '#ff6f91') + D.path('M' + (x - 3) + ' ' + (y - 6) + 'l1.200 1.900 1.200 -1.900zM' + (x + 0.6) + ' ' + (y - 6) + 'l1.200 1.900 1.200 -1.900z', '#ffffff') : mood === 'full' ? D.path('M' + (x - 4) + ' ' + (y - 2.500) + 'q4 3.600 8 0', 'none', 'stroke="#8d2140" stroke-width="1"') : D.oval(x, y - 1, 2.6, 1.6, '#8d2140');
    if (mood === 'full') s += P.glow(x, y + 1, 12, '#fff2a8', 0.75);
    if (mood !== 'balloon') s += D.line(x - 20, y + 8.500, x - 20, y - 5, '#4a3d86', 1.300) + (mood === 'full' ? P.glow(x - 20, y - 8, 13, '#fff2a8', 0.95) : '') + D.path('M' + (x - 23) + ' ' + (y - 5) + 'h6l-1 -6.500h-4z', mood === 'full' ? '#fff2a8' : '#6c62a8', 'stroke="#4a3d86" stroke-width=".7"') + D.rect(x - 22.500, y - 12.700, 5, 1.600, '#4a3d86', 0.600);
    if (want) s += D.path('M' + (x + 13) + ' ' + (y - 9) + 'h25q2 0 2 2v8q0 2 -2 2h-25q-2 0 -2 -2v-2.500l-3 -1.500 3 -1.500v-2.500q0 -2 2 -2z', '#ffffff') + K.txt(x + 25.5, y - 1.400, want, 4.6, NIGHT);
    return s;
  };
  // the moon buggy with its load, `cols` piles side by side
  var buggy = function (n, per, cols, held) {
    var w = Math.max(30, cols * (SQ + 1.4) + 4), x0 = colX(0, 1, cols) - w / 2, i, k, left = n - (held || 0), s = D.oval(x0 + w / 2, 121.4, w / 2 + 3, 1.6, 'rgba(20,14,60,.35)');
    for (i = 0; i < cols; i++) for (k = 0; k < per; k++) if (i * per + k < left) s += bar(colX(i, cols), 112.4 - k * U);
    s += D.rect(x0, 112.6, w, 4.4, '#ffb13d', 1.6, 'stroke="#c97a0c" stroke-width=".5"') + D.rect(x0 + 1, 113.2, w - 2, 0.9, '#ffe0a3', 0.4); s += D.path('M' + (x0 + w - 0.5) + ' 117v-9q4.500 -1 6.500 4l1.500 5z', BERRY, 'stroke="#c4304f" stroke-width=".5"') + D.path('M' + (x0 + w + 0.8) + ' 112.500v-3q2.800 0 4 3z', '#bfeaff');
    [x0 + 5, x0 + w - 6].concat(cols > 1 ? [x0 + w / 2] : []).forEach(function (q) { s += D.circ(q, 118.6, 3.3, '#3a3270') + D.circ(q, 118.6, 1.4, '#d8d3f5'); }); return s;
  };
  var colX = function (i, cols, all) { return ((all || cols) > 1 ? 41 : TX - 3.5) + (i - (cols - 1) / 2) * (SQ + 1.4); };

  function yard(spec) {
    var word = function (n, a) { return n + ' ' + (n === 1 ? a : a + 's'); }, digits = function (v) { return [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10]; };
    // no pack of its own on the shelf: this look goes on only when the yard is played, the older rocket games keep theirs
    K.look('rocket', { world: 'space|none|0||chip|-3', host: '🧑‍🚀', fx: 'whoosh', art: function (p) {
      var T = p.T, o = p.top, g = P.grad(['#120d3d', '#2c2172', '#5b3a9c', '#a45fb4']), m = P.grad(['#cfc4f2', '#a99ade', '#8172c4']), s = g.def + m.def + D.rect(0, 0, 100, T, g.url), i, x, y;
      for (i = 0; i < 80; i++) { x = p.rnd() * 100; y = p.rnd() * (o + 74); s += D.circ(x, y, 0.15 + p.rnd() * 0.42, i % 6 ? '#ffffff' : '#ffe59a', 'opacity="' + (0.35 + p.rnd() * 0.6).toFixed(2) + '"'); }
      // a planet with a ring looks over the edge of the moon
      var q = P.grad(['#ffd9a0', '#ff9f6b', '#c9567a'], 'ball'); s += q.def + D.circ(13, 13, 8.5, q.url) + D.path('M1 17q13 1 25 -9', 'none', 'stroke="#ffe7b8" stroke-width="1.500" opacity=".85"');
      s += D.path('M0 ' + (o + 78) + 'Q18 ' + (o + 71) + ' 40 ' + (o + 76) + 'T100 ' + (o + 73) + 'V' + T + 'H0z', '#7a6cc0') + D.path('M0 ' + (o + 83) + 'Q30 ' + (o + 78) + ' 60 ' + (o + 82) + 'T100 ' + (o + 80) + 'V' + T + 'H0z', m.url);
      [[8, 98, 5], [90, 100, 6], [30, 121, 6], [82, 118, 4], [97, 112, 3], [4, 113, 3.4]].forEach(function (c) { s += D.oval(c[0], o + c[1], c[2], c[2] * 0.34, '#8676c8') + D.oval(c[0], o + c[1] + 0.5, c[2] * 0.82, c[2] * 0.24, '#7365b4'); });
      // the station: a striped roof on two posts, and the launch pad
      s += D.rect(1.6, o + 28, 1.6, 56, '#5d5590') + D.rect(76.2, o + 28, 1.6, 56, '#5d5590'); for (i = 0; i < 11; i++) s += D.path('M' + (0.5 + i * 7.1) + ' ' + (o + 25.4) + 'h7.100v4.200q-3.550 3.200 -7.100 0z', i % 2 ? '#fff3dc' : BERRY); s += D.rect(0, o + 24.4, 79.2, 1.6, '#c4304f', 0.8);
      return s + D.rect(77.5, o + 88, 21, 3, '#4a3d86', 1.2) + D.rect(77.5, o + 88, 21, 1, '#ffcf4a', 0.5);
    } });
    return K.build('rocket', spec, {
      picks: ['🐹', '🦊', '🐸', '🐱', '🐼', '🐷'], pickKey: 'crew', pickLabel: 'This one flies the rocket', lines: ['Who flies the rocket?', 'He is asleep! Tap him 3 times.'], intro: 'Pick who flies the rocket. Then wake him up!',
      host: '🧑‍🚀', hostLabel: 'The astronaut', emoji: '🚀', done: 'Everybody is on the way!', last: 'Last launch. You can do it!', askSize: 4.2, cheerAt: [48, 40], pickY: 111, height: 128,
      like: function (r) { return r.kind; },
      read: function (o, name) {
        if (!plain(o)) fail('rocket', name + ' needs `tens` from 10 to 19, or `boost`: [from, change] with a change of 10 to 90');
        if (o.tens != null) return { kind: 'tens', from: 0, h: 0, t: 0, o: 0, n: o.tens, up: true, ans: o.tens * 10, cross: true };
        var f = digits(o.boost[0]), m = Math.abs(o.boost[1]) / 10, up = o.boost[1] > 0, cross = up ? f[1] + m >= 10 : f[1] < m; return { kind: (up ? 'more' : 'less') + (cross ? '2' : ''), from: o.boost[0], h: f[0], t: f[1], o: f[2], n: m, up: up, ans: o.boost[0] + o.boost[1], cross: cross };
      },
      data: function (G) { var r = G.r; return { h: r.h, t: r.t, o: r.o, load: r.up ? r.n : 0, onO: 0, onH: 0, ate: 0, ate100: 0 }; },
      say: function (G) { var r = G.r; return r.up ? (r.cross ? 'Pull the tens into the tank. Ten tens? Push them over!' : 'Pull the ten up into its tank.') : r.cross ? 'No tens left? Pull a hundred over. It opens!' : 'Pull a ten out of the tank for Gulp.'; },
      ask: function (G) { var r = G.r; return r.kind === 'tens' ? 'Here come ' + r.n + ' tens of fuel. Load them all!' : r.up ? 'The tanks hold ' + r.from + '. Here is ' + r.n * 10 + ' more. Load it!' : 'The tanks hold ' + r.from + '. Gulp wants ' + r.n * 10 + ' for his lamp.'; },
      action: 'Launch!',
      win: function (G) { var r = G.r, a = digits(r.ans); return r.kind === 'tens' ? r.n + ' tens are ' + word(a[0], 'hundred') + ' and ' + word(a[1], 'ten') + ': ' + r.ans + '.' : r.from + (r.up ? ' + ' : ' − ') + r.n * 10 + ' = ' + r.ans + '. ' + (!r.cross ? 'Only the tens changed.' : r.up ? 'Ten tens made 1 hundred.' : 'One hundred opened into ten tens.'); },
      why: function (G) { var r = G.r; return !r.up ? 'A hundred is ten tens. Gulp wants only ' + (r.n === 1 ? 'one ten' : r.n + ' tens') + '.' : r.cross ? 'Ten tens are 1 hundred. Push the full pile over.' : 'A ten goes with the tens. The ones stay the same.'; },
      how: function (G) { var r = G.r; return r.up ? (r.cross ? ['Each bar is a ten. Pull it up into the tens tank.', { at: 1, say: 'Ten tens! Push the pile over. It turns into 1 hundred.' }] : ['This bar is a ten. Pull it up to the other tens.']) : r.cross ? ['There are no tens. Pull a hundred over.', { at: 1, say: 'It opens into ten tens! Now Gulp gets one.' }] : ['Gulp wants a ten. Pull one out of the tens tank.']; },
      lesson: function (G) {
        var r = G.r, a = digits(r.ans), s = r.up ? ' + ' : ' − ';
        if (r.kind === 'tens') return ['The tens tank has room for ten.', { at: 1, say: 'Ten tens are just as big as 1 hundred. Look!' }, { at: 2, say: '10 tens make 1 hundred. ' + (a[1] ? word(a[1], 'ten') + (a[1] === 1 ? ' is' : ' are') + ' left: ' + r.ans + '.' : 'That is 100.') }];
        if (r.up) return r.cross ? [word(r.t, 'ten') + ' and ' + r.n + ' more make ' + (r.t + r.n) + ' tens.', { at: 1, say: '10 tens are just as big as 1 hundred. Push them over!' }, { at: 2, say: 'Now it says ' + a[0] + ' hundreds, ' + word(a[1], 'ten') + ': ' + r.ans + '.' }] : [r.n * 10 + ' more is ' + r.n + ' more in the tens tank.', { at: 1, say: word(r.t, 'ten') + ' became ' + a[1] + '. The rest stays: ' + r.ans + '.' }];
        return r.cross ? [r.from + ' has 0 loose tens. So open a hundred.', { at: 1, say: 'Now there are ten tens. Give ' + r.n + ' away.' }, { at: 1 + r.n, say: '10 − ' + r.n + ' = ' + a[1] + ' tens stay: ' + r.ans + '.' }] : ['Take ' + r.n + ' out of the tens tank, nothing else.', { at: r.n, say: word(r.t, 'ten') + ' became ' + a[1] + '. The rest stays: ' + r.ans + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], t = r.t, n = r.n, k, pull = function (q) { return { drag: 'load', toXY: [TX, BY - SLACK - (q - 0.5) * PER] }; }, over = { drag: 'tens', toXY: [HX, 68] }, feed = { drag: 'tens', toXY: [TX, 104] };
        if (!r.up) { if (slip) return [{ drag: 'hundreds', toXY: [TX, 104] }]; if (r.cross) out.push({ drag: 'hundreds', toXY: [TX, 70] }); for (k = 0; k < n; k++) out.push(feed); return out; }
        if (slip) return [r.cross ? pull(10 - t) : { drag: 'load', toXY: [OX, BY - SLACK - (n - 0.5) * PER] }];
        while (n) { k = Math.min(n, 10 - t); out.push(pull(k)); n -= k; t += k; if (t === 10) { out.push(over); t = 0; } } return out;
      },
      check: function (r, d) { return !d.load && !d.onO && !d.onH && !d.ate100 && d.t < 10 && d.h * 100 + d.t * 10 + d.o === r.ans; },
      trap: function (r, d) { return r.up ? (r.cross ? d.t === 10 : d.onO > 0) : d.ate100 > 0; }, ready: function (r, d) { return d.moved; },
      scene: function (X) { return yardScene(X); }
    });
  }

  function yardScene(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, -1, 100, 130, 3, true), O = K.view(X, 0, -1, 100, 130, 20), per = Math.max(5, Math.ceil(r.n / 3)), cols = r.up ? Math.ceil(r.n / per) : 1;
    var hist = [], held = null, token = 0, vis = { h: d.h, t: d.t }, mood = 'idle', lit = false, rise = 0, tilt = '', naps = 0, hop = '', gm = 'open', gone = false, fell = false;
    var seats = [X.pick()]; for (var q0 = 0; q0 < X.index; q0++) seats.push(GUEST[q0 % 5][0]);
    var help = function () { return X.teach >= 2 || X.help; }, ease = function (k) { return k * k * (3 - 2 * k); };
    var tween = function (ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var me = token, t0 = null, f = function (t) { if (me !== token || !st.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };
    var settle = function () { token += 1; vis = { h: d.h, t: d.t }; O.set(''); }, show = function () { V.set(draw()); };
    var put = function (o) { hist.push({ h: d.h, t: d.t, load: d.load, onO: d.onO, onH: d.onH, ate: d.ate, ate100: d.ate100 }); Object.keys(o).forEach(function (k) { d[k] = o[k]; }); d.moved = true; mood = 'idle'; lit = false; fell = false; X.wave += 1; X.say(X.askFor()); };
    var flatY = function (i) { return FLOOR - i * 3.1; };   // the hundreds stand one after the other, the newest at the back
    var after = function () { X.draw(); st.changed(); };

    /* ---------- what the fuel does */
    var glide = function (n, x, y, tx, ty, then) { tween(170, function (k) { var e = ease(k); O.set(pile(x + (tx - x) * e, y + (ty - y) * e, n)); }, then); };
    var load = function (n, x, y) { put({ t: d.t + n, load: d.load - n }); var from = vis.t; token += 1; O.set(''); glide(n, x, y, TX, FLOOR - from * U, function () { settle(); sound('pop'); if (d.t === 10) { sound('ding'); fx.boom(st, 'ring', TX, 70, { size: 1.3, colors: [TEAL[0]] }); fx.note(st, TX, 53, '10 tens!', TEAL[0]); } show(); }); after(); };
    var join = function (x, y) {   // ten bars close up and are one hundred
      put({ h: d.h + 1, t: 0 }); token += 1; vis.t = 0; vis.h = d.h - 1; sound('chop'); show();
      tween(520, function (k) { var e = ease(k), cx = x + (HX - x) * e, b = y + (flatY(d.h - 1) - y) * e - Math.sin(e * Math.PI) * 5, c = k < 0.5 ? TEAL : [P.mix(TEAL[0], PLUM[0], (k - 0.5) * 2), P.mix(TEAL[1], PLUM[1], (k - 0.5) * 2), P.mix(TEAL[2], PLUM[2], (k - 0.5) * 2)]; O.set(P.glow(cx, b - SQ / 2, 20, '#fff6c9', 0.75 * Math.sin(k * Math.PI)) + flat(cx, b, c, true)); }, function () { settle(); sound('ding'); fx.boom(st, 'star', HX, flatY(d.h - 1) - 12, { n: 20, colors: [PLUM[1], '#ffffff', '#ffe27a'] }); fx.note(st, 34, 52, '10 tens = 1 hundred', '#ffffff'); show(); }); after();
    };
    var open = function (x, y) {   // one hundred opens into ten bars
      put({ h: d.h - 1, t: 10 }); token += 1; vis.h = d.h; vis.t = 0; show();
      tween(260, function (k) { var e = ease(k); O.set(flat(x + (TX - x) * e, y + (FLOOR - y) * e, PLUM, true)); }, function () { sound('chop'); fx.boom(st, 'star', TX, 70, { n: 18, colors: [TEAL[1], '#ffffff'] }); tween(420, function (k) { var s = '', i, gap = Math.sin(k * Math.PI) * 1.7; for (i = 0; i < 10; i++) s += bar(TX + Math.sin(i * 2.1) * gap, FLOOR - i * (U + gap)); O.set(s); }, function () { settle(); sound('ding'); fx.note(st, TX, 53, '10 tens!', TEAL[0]); show(); }); }); after();
    };
    var feed = function (x, y) { put({ t: d.t - 1, ate: d.ate + 1 }); token += 1; vis.t = d.t; tween(200, function (k) { O.set('<g transform="translate(' + (x + (TX - 4 - x) * k) + ' ' + (y + (BY - 1 - y) * k) + ') scale(' + (1 - k * 0.72) + ')">' + bar(0, 1) + '</g>'); }, function () { settle(); sound('chop'); gm = d.ate >= r.n ? 'full' : 'chew'; fx.boom(st, 'spark', TX, BY - 4, { n: 10, colors: ['#fff2a8', TEAL[1]] }); if (d.ate > r.n) X.say('Mmmf. That is ' + word2(d.ate) + ' for Gulp.'); show(); if (gm === 'chew') X.later(420, function () { gm = 'open'; }); }); after(); };
    var feed100 = function (x, y) { put({ h: d.h - 1, ate100: d.ate100 + 1 }); token += 1; vis.h = d.h; tween(260, function (k) { O.set('<g transform="translate(' + (x + (TX - 4 - x) * k) + ' ' + (y + (BY - 1 - y) * k) + ') scale(' + (1 - k * 0.7) + ')">' + flat(0, SQ / 2, PLUM, true) + '</g>'); }, function () { settle(); sound('toot'); gm = 'balloon'; fx.shake(st, 0.8); X.say('Burp! That was a whole hundred!'); show(); }); after(); };
    var word2 = function (n) { return n === 1 ? '1 ten' : n + ' tens'; };
    var nope = function (t) { sound('no'); X.say(t); X.later(3200, function () { X.say(X.askFor()); }); };

    /* ---------- the finger */
    var where = function (x, y) { return y > 96 ? 'ground' : x < 33 ? 'h' : x < 64 ? 't' : x < 78 ? 'o' : 'ship'; };
    var MOVE = {
      load: {
        aim: function (h) { var room = Math.max(1, 10 - d.t); h.n = clip(1 + Math.floor((h.y0 - h.y - SLACK) / PER), 1, Math.min(room, d.load)); },
        art: function (h) { return ghost(where(h.x, h.y), h.n) + pile(h.x, h.y + 2, h.n) + tag(h.x, h.y + 3 - h.n * U, word2(h.n)); },
        drop: function (h) {
          var w = where(h.x, h.y); if (w === 'ground') { sound('tick'); return; } if (w === 'ship') { nope('The rocket drinks from the tanks. Fill those first!'); return; }
          if (w === 't') { if (d.t >= 10) { nope('The tank is full. Ten tens! Push them over.'); return; } load(h.n, h.x, h.y + 2); return; }
          if (d.onO || d.onH) { nope('One is lying there already.'); return; } var o = { load: d.load - h.n }; o[w === 'o' ? 'onO' : 'onH'] = h.n; put(o); settle(); sound('tick'); after();
        },
        tap: function () { if (d.t < 10) load(1, TX, 100); else nope('The tank is full. Ten tens! Push them over.'); }, hint: 'Hold it and pull it up!'
      },
      tens: {
        aim: function (h) { if (h.mode) return; var dx = h.x - h.x0, dy = h.y - h.y0; if (Math.abs(dx) + Math.abs(dy) < 3) return; h.mode = dx < 0 && Math.abs(dx) >= Math.abs(dy) ? 'all' : 'one'; sound('tick'); if (h.mode === 'all' && d.t < 10) sound('no'); },
        gone: function (h) { return !h.mode ? 0 : h.mode === 'one' ? 1 : d.t; },
        art: function (h) { if (!h.mode) return ''; if (h.mode === 'one') return (r.up ? '' : ghost('ground', 1)) + bar(h.x, h.y + 1) + tag(h.x, h.y - 2, '1 ten'); var x = TX + (h.x - h.x0), y = FLOOR + (h.y - h.y0) * 0.5; if (d.t < 10) return pile(TX + clip(h.x - h.x0, -9, 0), FLOOR, d.t) + tag(TX, FLOOR - d.t * U - 2, 'only ' + word2(d.t)); return ghost('h', 0) + pile(x, y, 10) + tag(x, y - SQ - 1, '10 tens'); },
        drop: function (h) {
          var w = where(h.x, h.y); if (!h.mode) return; if (h.mode === 'all') { if (d.t < 10) { nope('Only ' + word2(d.t) + '. A hundred needs ten of them.'); return; } if (h.x < TX - 11) join(TX + (h.x - h.x0), FLOOR + (h.y - h.y0) * 0.5); return; }
          if (w === 'ground') { if (r.up) { put({ t: d.t - 1, load: d.load + 1 }); settle(); sound('tick'); after(); } else if (d.ate100) nope('No, thank you. Gulp is much too full.'); else feed(h.x, h.y + 1); return; } sound('tick');
        },
        tap: function () { if (d.t === 10 && r.up) join(TX, FLOOR); else if (!r.up && d.t && !d.ate100) feed(TX, 94); else if (d.t) nope('Only ' + word2(d.t) + '. A hundred needs ten of them.'); else nope('No tens in here.'); }, hint: r.up ? 'Hold the pile and push it over!' : 'Hold it and pull a ten out!'
      },
      hundreds: {
        aim: function (h) { if (!h.mode && Math.abs(h.x - h.x0) + Math.abs(h.y - h.y0) > 3) { h.mode = 'one'; sound('tick'); } }, gone: function (h) { return h.mode ? 1 : 0; },
        art: function (h) { if (!h.mode) return ''; return (d.t ? '' : ghost('t', 10)) + flat(HX + (h.x - h.x0), clip(FLOOR + (h.y - h.y0), 40, 122), PLUM, true) + tag(HX + (h.x - h.x0), clip(FLOOR + (h.y - h.y0), 40, 122) - SQ - 1, '1 hundred'); },
        drop: function (h) { var w = where(h.x, h.y); if (!h.mode) return; if (w === 't') { if (d.t) { nope('There are still tens in there. Use those first.'); return; } open(HX + (h.x - h.x0), FLOOR + (h.y - h.y0)); return; } if (w === 'ground' && !r.up && h.x > 30) { if (d.ate100) nope('No, thank you. Gulp is much too full.'); else feed100(h.x, h.y); return; } sound('tick'); },
        tap: function () { if (!d.t && d.h) open(HX, FLOOR); else nope('There are still tens in there. Use those first.'); }, hint: 'Hold it and pull it over!'
      },
      stray: { aim: function (h) { h.mode = 'one'; }, art: function (h) { var n = d.onO || d.onH; return pile(h.x, h.y + 2, n) + tag(h.x, h.y + 3 - n * U, word2(n)); }, drop: function (h) { var n = d.onO || d.onH, w = where(h.x, h.y), o = { onO: 0, onH: 0 }; if (w === 't' && d.t + n <= 10) o.t = d.t + n; else o.load = d.load + n; put(o); settle(); sound('pop'); after(); }, tap: function () { put({ onO: 0, onH: 0, load: d.load + (d.onO || d.onH) }); settle(); sound('tick'); }, hint: 'Hold it and pull it away!' }
    };
    var live = function () { return !st.locked && X.started() && !X.won() && !X.busy; };
    var grab = function (id, x, y, w, h, label) {
      var finger = false, M = MOVE[id], sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot" style="touch-action:none;cursor:grab"></div>', w: w, h: h, x: x, y: y, z: 11, label: label, tap: function () { if (finger) { finger = false; return; } if (live()) { settle(); M.tap(); X.draw(); st.changed(); } } })), el = sp.el;   // a key press on a keyboard makes the move; a finger has to do it
      el.style.touchAction = 'none'; var at = function (e) { return st.toUnits(e.clientX, e.clientY); }, mine = function () { return held && held.id === id; };
      el.addEventListener('pointerdown', function (e) { if (!live() || (id === 'tens' && !d.t) || (id === 'hundreds' && !d.h)) return; var q = at(e); finger = true; settle(); hop = ''; try { el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } held = { id: id, x0: q.x, y0: q.y, x: q.x, y: q.y, n: 1, mode: '' }; X.draw(); });
      el.addEventListener('pointermove', function (e) { if (!mine()) return; var q = at(e), was = held.n + held.mode + held.go; held.x = clip(q.x, 4, 96); held.y = clip(q.y, 26, 122); if (Math.abs(q.x - held.x0) + Math.abs(q.y - held.y0) > 3) held.go = 1; M.aim(held); if (was !== held.n + held.mode + held.go) { if (id === 'load') sound('tick'); show(); } if (held.go) O.set(M.art(held)); });
      var end = function () { if (!mine()) return; var h = held; held = null; O.set(''); if (h.go) M.drop(h); else { hop = id; sound('tick'); X.say(M.hint); X.later(2600, function () { hop = ''; X.say(X.askFor()); }); } X.draw(); };   // a tap only picks it up
      ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, end); }); return sp;
    };
    var Z = { hundreds: grab('hundreds', HX, 59.5, 29, 48, 'The hundreds tank. Pull a hundred over to the tens to open it'), tens: grab('tens', TX, 68, 29, 32, 'The tens tank. Push ten tens over to the hundreds, or pull one ten out'), load: grab('load', colX(0, 1, cols), BY, Math.max(34, cols * 24.4 + 6), 19, 'Tens of fuel on the moon buggy. Pull them up into the tens tank'), stray: grab('stray', OX, 53, 26, 10, 'A ten that is not in its tank. Pull it away') };
    var undo = X.key('undo', '↩', 93.5, 10.4, false, 'Take the last move back', function () { settle(); if (!hist.length) { sound('no'); return; } var h = hist.pop(); Object.keys(h).forEach(function (k) { d[k] = h[k]; }); d.moved = hist.length > 0; settle(); mood = 'idle'; lit = false; fell = false; gm = d.ate >= r.n && d.ate ? 'full' : 'open'; sound('tick'); }, 5.4, 118, 11);
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 54, h: 66, x: 50, y: 66, label: 'The rocket is asleep. Tap him', hand: [60, 84], onTap: function (n) { naps = n; sound(n === 3 ? 'toot' : 'tick'); fx.boom(st, n === 3 ? 'star' : 'smoke', 50, n === 3 ? 48 : 96, { n: 14 }); fx.punch(st, 50, 70, 1.04); if (n < 3) X.say(['Hmmpf... five more minutes.', 'One eye is open!'][n - 1]); } });

    /* ---------- the picture */
    var tag = function (x, y, t) { var w = t.length * 2.5 + 4; x = clip(x, w / 2 + 1, 99 - w / 2); y = Math.max(29, y); return D.rect(x - w / 2, y - 6, w, 6.6, '#fffaf0', 2.4, 'stroke="' + NIGHT + '" stroke-width=".5"') + K.txt(x, y - 1.2, t, 4.4, NIGHT); };
    var ghost = function (w, n) { var s = '', i; if (w === 't') for (i = 0; i < n && d.t + i < 10; i++) s += D.rect(TX - SQ / 2, FLOOR - (d.t + i + 1) * U, SQ, U, TEAL[0], 0.6, 'opacity=".5"'); if (w === 'h') s += D.rect(HX - SQ / 2, flatY(d.h) - SQ, SQ, SQ, PLUM[0], 1.4, 'opacity=".45"'); if (w === 'ground') s += D.oval(TX - 4, BY + 1, 9, 7, '#fff2a8', 'opacity=".45"'); return s; };
    var gauge = function (x, w, v, c, name) {   // a window with room for one digit
      var dark = !(lit || X.teach >= 1 || X.help || X.won()), wide = v > 9, s = D.rect(x - w / 2, 84.8, w, 8.2, wide && !dark ? '#ffd9df' : dark ? '#2b2460' : '#fffaf0', 1.8, 'stroke="' + (wide && !dark ? BERRY : c) + '" stroke-width=".9"'); return s + (dark ? K.txt(x, 91.2, '?', 6, '#8f86c9') : wide ? '<g class="k-shake" style="animation-iteration-count:infinite;animation-duration:1.1s">' + K.txt(x, 91.8, v, 8.4, '#c4304f') + '</g>' : K.txt(x, 91.6, v, 7.6, NIGHT)) + D.text(x, 97.2, name, 3.6, '#ffffff', 'middle', '#4a3d86');
    };
    var draw = function () {
      var s = '', i, won = X.won(), t = vis.t, h = vis.h, H = held && held.go ? held : null, done = won || (r.up ? !d.load && !d.onO && !d.onH : d.ate >= r.n);
      if (H && H.id === 'tens') t -= MOVE.tens.gone(H); if (H && H.id === 'hundreds') h -= MOVE.hundreds.gone(H);
      // the board: what this round is about
      var board = r.kind === 'tens' ? r.n + ' tens' : r.from + (r.up ? ' + ' : ' − ') + r.n * 10; s += D.rect(TX - 14, 34.4, 28, 11.6, NIGHT, 2.2, 'stroke="#ffcf4a" stroke-width=".9"') + K.txt(TX, 42.6, won ? r.ans : board, won ? 8 : 6.4, won ? '#8ff5e4' : '#ffe59a');
      s += glass(HX, 28, TOP, PLUM[1]) + glass(TX, 28, FLOOR - SQ - 3.4, TEAL[1]) + glass(OX, 9, FLOOR - SQ - 3.4, GOLD[1]);
      for (i = 0; i < 10; i++) s += D.rect(TX - SQ / 2, FLOOR - (i + 1) * U + 0.25, SQ, U - 0.5, 'none', 0.5, 'stroke="' + TEAL[0] + '" stroke-width=".22" opacity=".38"');
      for (i = h - 1; i >= 0; i--) s += flat(HX, flatY(i), PLUM, i === 0); s += pile(TX, FLOOR, t); for (i = 0; i < d.o; i++) s += one(OX, FLOOR - i * U);
      if (d.onO && !(H && H.id === 'stray')) s += '<g transform="rotate(' + (fell ? 24 : -4) + ' ' + OX + ' 55)">' + pile(OX, 56, d.onO) + '</g>'; if (d.onH && !(H && H.id === 'stray')) s += '<g transform="rotate(' + (fell ? -20 : 3) + ' ' + HX + ' 33)">' + pile(HX, 34, d.onH) + '</g>';
      s += gauge(HX, 11, vis.h + (d.onH || 0), PLUM[1], 'hundreds') + gauge(TX, 11, vis.t, TEAL[1], 'tens') + gauge(OX, 9, d.o + (d.onO || 0), GOLD[1], 'ones');
      s += D.path('M' + (OX + 4.500) + ' ' + (FLOOR - 1) + 'q4 2 5 -1t4 -2', 'none', 'stroke="#5d5590" stroke-width="1.600"');
      if (!gone) s += '<g transform="translate(0 ' + (-rise).toFixed(2) + ')">' + ship(RX, 88, { mood: mood, seats: seats, fire: rise > 1 ? 1 : 0, pop: !d.moved && X.index > 0 && !X.demo }) + '</g>';
      if (!won && r.up && d.load) s += buggy(d.load, per, cols, H && H.id === 'load' ? H.n : 0); if (!r.up) s += '<g transform="translate(' + (TX - 4) + ' ' + (BY + 3) + ') scale(.86)">' + gulp(0, 0, gm, gm === 'open' ? r.n * 10 + ', please!' : '') + '</g>';
      if (hop === 'load' || (help() && !H && r.up && d.load && d.t < 10 && !d.onO && !d.onH)) s += '<g class="k-glow">' + D.arrow(TX + 9, 104, TX + 9, 88, '#ffe27a', 1.3) + '</g>';
      if (help() && !H && !won) { if (r.up && d.t === 10) s += '<g class="k-glow">' + D.arrow(TX - 8, 71, HX + 10, 71, '#ffe27a', 1.6) + '</g>'; if (!r.up && d.ate < r.n && !d.ate100) s += '<g class="k-glow">' + (d.t ? D.arrow(TX + 9, 80, TX + 3, 100, '#ffe27a', 1.4) : D.arrow(HX + 9, 70, TX - 6, 70, '#ffe27a', 1.6)) + '</g>'; }
      X.go(r.up && X.started() && done && !X.busy ? [TX - 3, 111, 56, 12.500] : null, 'Launch!'); return s;
    };
    var places = function () { var on = X.started() && !X.won(); [['hundreds', d.h > 0], ['tens', d.t > 0], ['load', d.load > 0], ['stray', d.onO || d.onH]].forEach(function (q) { if (on && q[1]) Z[q[0]].show(); else if (!(held && held.id === q[0])) Z[q[0]].hide(); }); if (d.onO || d.onH) Z.stray.moveTo(d.onO ? OX : HX, d.onO ? 54 : 32); if (on) undo.show(); else undo.hide(); };
    return {
      begin: function () { settle(); }, picked: function () { seats[0] = X.pick(); },
      draw: function () {
        seats[0] = X.pick();
        if (!X.started()) { X.go(null); V.set(P.glow(50, 70, 44, '#ffd6f2', 0.4) + '<g transform="translate(50 100) scale(1.75)">' + ship(0, 0, { mood: naps ? (naps > 1 ? 'idle' : 'hic') : 'sleep', seats: [X.step() > 0 ? X.pick() : '💤'] }) + '</g>'); places(); return; }
        places(); show();
      },
      point: function () {
        if (held || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || (X.help && !d.moved))) return null; if (d.onO) return [OX + 4, 58]; if (d.onH) return [HX + 4, 36];
        if (r.up) return d.t === 10 ? [TX + 5, 76] : d.load ? [colX(0, cols) + 4, 114] : null; return d.ate100 ? [97, 122] : d.ate < r.n ? (d.t ? [TX + 5, 76] : [HX + 5, 76]) : null;
      },
      miss: function () {
        settle(); lit = true; var t; X.busy = false;
        if (d.ate100) { t = 'Burp! That was a whole hundred! He wanted ' + r.n * 10 + '.'; gm = 'balloon'; mood = 'hic'; }
        else if (d.onO || d.onH) { fell = true; mood = 'hic'; t = d.onO ? 'Clonk! A ten is much too long for the ones.' : 'Clonk! A ten is not a hundred.'; fx.shake(st, 0.8); }
        else if (d.t === 10) { mood = 'hic'; t = 'Hic! A window has room for one digit, not for 10.'; }
        else if (d.load) { mood = 'idle'; t = 'Honk! ' + word2(d.load) + (d.load === 1 ? ' is' : ' are') + ' still on the buggy.'; }
        else if (!r.up && d.ate < r.n) { mood = 'idle'; t = 'Gulp is still hungry. He wants ' + word2(r.n) + '.'; }
        else { mood = 'hic'; t = 'Oh! Now the tanks hold ' + (d.h * 100 + d.t * 10 + d.o) + '.'; }
        sound('toot'); X.say(t);
        if (mood === 'hic') { fx.boom(st, 'smoke', RX, 90, { n: 14 }); [0, 700, 1400].forEach(function (ms) { X.sk.after(ms, function () { if (X.won() || held) return; tween(300, function (k) { rise = Math.sin(k * Math.PI) * 7; show(); }, function () { rise = 0; show(); }); }); }); }
        X.later(5600, function () { mood = 'idle'; lit = false; X.say(X.askFor()); });
      },
      win: function () {
        settle(); lit = true; mood = 'yay'; var a = [Math.floor(r.ans / 100), Math.floor(r.ans / 10) % 10, r.ans % 10], end = X.index === X.total - 1; X.say(a[0] + (a[0] === 1 ? ' hundred, ' : ' hundreds, ') + word2(a[1]) + (a[2] ? ', ' + a[2] + (a[2] === 1 ? ' one' : ' ones') : '') + '. That is ' + r.ans + '!');
        X.sk.after(fx.calm ? 10 : 900, function () { sound('toot'); fx.boom(st, 'smoke', RX, 92, { n: 26, size: 1.3 }); fx.shake(st, 0.7); tween(1250, function (k) { rise = 120 * k * k; show(); }, function () { gone = !fx.calm; rise = 0; show(); fx.boom(st, 'firework', RX - 6, 36, { size: 0.8 }); X.say(end ? 'There they go, all of them!' : 'Off he goes! ' + GUEST[X.index % 5][1] + ' wants a ride back.'); if (end && !X.demo) fx.finale(X, ['#ffcf4a', BERRY, TEAL[1], PLUM[1]]); }); });
      }
    };
  }
  S.shell.add('rocket', function (spec) { return inYard(spec) ? yard(spec) : rocket(spec); });
})();
