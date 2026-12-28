/* Sidekick game shell: deli. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound;

  /* ------------------------------------------------------------------ deli
     The sub shop. A long sub lies on the cutting board above a ruler, and a hungry customer orders a length.
     The child slides the knife along the ruler to where the cut should go, then cuts. The sub does not always
     start at 0, so the number under the knife is not always the length. A miss measures the child's own piece
     out loud. A right cut slices the sub and the piece goes to the customer.
     There are two jobs. Most rounds are a cut. A round with `measure: true` turns it around: a customer hands back
     a piece and the child says how long it is, picking from a few lengths.
     A guided miss numbers the inches of the child's own piece so they can count them. It does not do the sum.
     The toppings at the bottom are real: tap lettuce, tomato, cheese or bacon to put it on or take it off, and
     the sub changes. Each customer has a favorite and says so when it is on. That is the child's own choice.

     Round keys: length (how long the piece must be), from (where the sub starts on the ruler, default 0),
                 trap (the knife position of the known slip: default `length` when the sub starts after 0),
                 max (end of the ruler, default 12), end (where the sub ends, default max - 1),
                 step (1, 0.5, 0.25 or 0.1), unit ('inch', 'centimeter', 'meter'...), teach, measure: true (say how long the piece is; `options` are the lengths offered, never the last round),
                 ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, unit, max, step, decimal: true (write 1.5, not 1½), rounds (3 to 6).

     Teaching fades. `teach: 2` (the default for round 1) measures the child's piece live as the knife is dragged:
     a blue bar with every inch numbered. `teach: 1` (round 2) points an arrow at where the sub starts and keeps the
     bar without the numbers. After that nothing shows until a miss.

     The shell is a number line with an object that need not start at 0, so it is not only whole inches: halves and
     quarters (reading a ruler, fractions on a number line), tenths with `decimal`, centimeters, and any
     "from here, this much further" subtraction.
     The last round is the solo order and may be { alt: [...] }. */
  function deli(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('deli', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], tops = [true, true, true, false];
    var EATERS = ['🐻', '🐰', '🦊', '🐼', '🐸', '🐨'];
    var TOPS = [['🥬', 'Lettuce'], ['🍅', 'Tomato'], ['🧀', 'Cheese'], ['🥓', 'Bacon']];
    var ASKS = ['One {n} sub, please!', 'I am SO hungry. A {n} sub, please!', 'Just a {n} one for me.', 'My tummy wants a {n} sub!', 'A {n} sub, and not a crumb more!', 'Could I have a {n} sub?'];
    var fmt = function (n) { if (spec.decimal) return String(Math.round(n * 10) / 10); var w = Math.floor(n + 1e-9), f = Math.round((n - w) * 4), part = ['', '¼', '½', '¾'][f]; return (w || !part ? String(w) : '') + part; };
    var units = function (n, unit) { return fmt(n) + ' ' + unit + (n === 1 ? '' : unit === 'inch' ? 'es' : 's'); };

    function read(o, name) {
      var max = +(o.max != null ? o.max : spec.max != null ? spec.max : 12), step = +(o.step != null ? o.step : spec.step != null ? spec.step : 1), from = o.from == null ? 0 : +o.from, len = +o.length, end = o.end == null ? max - 1 : +o.end;
      var onStep = function (v) { return Math.abs(v / step - Math.round(v / step)) < 1e-6; };
      if ([1, 0.5, 0.25, 0.1].indexOf(step) < 0 || !(max / step >= 6 && max / step <= 24)) fail('deli', name + ' needs `step` 1, 0.5, 0.25 or 0.1 and a ruler of 6 to 24 steps');
      if (o.measure) end = from + len;
      if (!(len > 0) || !(from >= 0) || !onStep(len) || !onStep(from) || !onStep(end) || (!o.measure && from + len >= end) || end > max || (o.measure && !(from > 0))) fail('deli', name + ' needs `from` + `length` to land before the end of the sub');
      var trap = o.trap == null ? (o.measure ? from + len : from > 0 ? len : len + step) : +o.trap;
      if (o.measure ? (trap === len || !(trap > 0)) : (!onStep(trap) || trap <= from || trap > end || trap === from + len)) fail('deli', name + ' needs a `trap` knife spot inside the sub that is not the answer (got ' + trap + ')');
      return { max: max, step: step, from: from, len: len, end: end, cut: from + len, trap: trap };
    }
    // the sub, drawn `w` stage units long. Only its real ends are rounded, a cut end is flat.
    function sub(w, on, capL, capR) {
      var l = capL ? 5 : 0.3, r = capR ? 5 : 0.3, i, out = '', a = capL ? 1.4 : 0, b = Math.max(0, w - (capL ? 1.4 : 0) - (capR ? 1.4 : 0));
      var bun = function (y, h, p, q, col) { return '<path d="M' + p + ' ' + y + 'H' + (w - q) + 'A' + q + ' ' + (h / 2) + ' 0 0 1 ' + (w - q) + ' ' + (y + h) + 'H' + p + 'A' + p + ' ' + (h / 2) + ' 0 0 1 ' + p + ' ' + y + 'Z" fill="' + col + '" stroke="#a9692c" stroke-width=".35"/>'; };
      out += bun(7.2, 4.4, Math.min(l, w / 2), Math.min(r, w / 2), '#e2a95c');
      if (on[3]) for (i = a + 0.4; i < a + b - 1; i += 3.2) out += '<path d="M' + i.toFixed(1) + ' 7.1q.8-.9 1.6 0t1.6 0" fill="none" stroke="#b5483a" stroke-width="1.1" stroke-linecap="round"/>';
      if (on[2]) out += '<rect x="' + a + '" y="5.9" width="' + b + '" height="1.1" fill="#ffd45c"/>' + (b > 6 ? '<path d="M' + (a + b * 0.3).toFixed(1) + ' 7l1.6 1.5 1.6-1.5Z" fill="#ffd45c"/>' : '');
      if (on[1]) for (i = a + 1.6; i < a + b - 0.6; i += 3.6) out += '<ellipse cx="' + i.toFixed(1) + '" cy="5.4" rx="1.7" ry=".75" fill="#e2543f"/>';
      if (on[0]) for (i = a + 0.8; i < a + b; i += 2.2) out += '<circle cx="' + i.toFixed(1) + '" cy="4.7" r="1.2" fill="#7cc05a"/>';
      out += bun(0.4, 4.4, Math.min(l, w / 2), Math.min(r, w / 2), '#eebd72');
      for (i = 3; i < w - 2; i += 4.4) out += '<ellipse cx="' + i.toFixed(1) + '" cy="' + (i % 3 > 1.5 ? 1.7 : 2.4) + '" rx=".55" ry=".3" fill="#fff6dc"/>';
      return '<svg viewBox="0 0 ' + w.toFixed(2) + ' 12" preserveAspectRatio="none">' + out + '</svg>';
    }
    var KNIFE = '<svg viewBox="0 0 10 28"><rect x="3.1" y=".5" width="3.8" height="9.5" rx="1.7" fill="#6b4226" stroke="#3d2412" stroke-width=".4"/><circle cx="5" cy="3.4" r=".55" fill="#e8d3b0"/><circle cx="5" cy="7" r=".55" fill="#e8d3b0"/><path d="M3.6 10H6.4V24L5 27.4 3.6 24Z" fill="#dfe6ec" stroke="#7d8a96" stroke-width=".4"/><line x1="5" y1="10.6" x2="5" y2="26" stroke="#aab6c1" stroke-width=".35"/></svg>';

    function build(o, index, solo, name, demo) {
      var r = read(o, name), unit = str(o.unit || spec.unit || 'inch'), eater = EATERS[index % EATERS.length], measure = !!o.measure, fav = index % TOPS.length, teach = solo || measure ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      if (measure && solo) fail('deli', 'the last round cannot be a `measure` round');
      var opts = measure ? S.shuffle((Array.isArray(o.options) ? o.options : [r.len, r.trap, r.len + 1 === r.trap ? r.len - 1 : r.len + 1]).slice()) : [];
      if (measure && (opts.indexOf(r.len) < 0 || opts.indexOf(r.trap) < 0)) fail('deli', name + ' needs `options` that include the length and the trap');
      var askText = str(o.ask || (measure ? 'Is my piece big enough? How long is it?' : ASKS[index % ASKS.length].replace('{n}', fmt(r.len) + '-' + unit)));
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('deli', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onCut = null, onMissed = null;
      var made = function (stage) { var k = stage.get(measure ? 'sub' : 'knife'); return k ? (measure ? k.data.pick : k.value) : null; };
      var why = measure ? 'The piece ends at the ' + fmt(r.cut) + ', but it starts at the ' + fmt(r.from) + ', not at 0. Count the spaces in between.'
        : r.from > 0 ? 'The sub starts at the ' + fmt(r.from) + ', not at 0. From ' + fmt(r.from) + ' to ' + fmt(r.trap) + ' is only ' + units(r.trap - r.from, unit) + '.'
        : 'That piece is ' + units(r.trap, unit) + '. Each space on the ruler is one ' + (r.step === 1 ? unit : 'step') + '.';
      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      var list = function (n) { for (var l = [], i = 1; i <= n; i++) l.push(i); return l.join(', '); }, w = Math.floor(r.len + 1e-6), rest = Math.round((r.len - w) / r.step), whole = 'inch' === unit, start = r.from > 0 ? 'The sub starts at the ' + fmt(r.from) + ', not at 0!' : 'This sub starts at 0.';
      var stops = [r.from].concat(rest && w ? [r.from + w] : [], [r.cut]), at2 = stops.length - 1, how = measure ? ['Look where the piece starts and where it ends.', { at: 1, say: 'Then tap how long it is.' }] : ['Put the knife where the sub starts.', { at: 1, say: 'Now slide it along the sub. Every space counts.' }, { at: 3, say: 'That is ' + (whole ? units(r.len, unit) : 4 * w + rest + ' small steps: ' + (4 * w + rest) + '/4') + '. Chop!' }];
      var lines = measure ? [(r.from > 0 ? 'It starts at the ' + fmt(r.from) + ', not at 0. ' : '') + 'Count the spaces: ' + list(w) + (rest ? ' and a half' : '') + '.', { at: 1, say: 'The ' + fmt(r.cut) + ' is just where it ends. It is ' + units(r.len, unit) + ' long.' }]
        : !whole ? ['Every small step is one fourth of a ' + unit + '.', { at: 1, say: '4 steps make 1 whole. So ' + w + (w > 1 ? ' wholes are ' : ' whole is ') + 4 * w + '/4.' }, { at: at2, say: 'Do not stop! ' + (4 * w + rest) + '/4 is ' + rest + ' more ' + (rest > 1 ? 'steps' : 'step') + '.' }]
        : rest ? [start + ' The knife goes there first.', { at: 1, say: 'Whole inches first: ' + list(w) + '.' }, { at: at2, say: 'Then one small mark more. That is the half!' }]
        : [start + ' The knife goes there first.', { at: 1, say: 'Count the spaces, not the lines: ' + list(w) + '.' }, { at: 2, say: w + ' spaces, so ' + units(r.len, unit) + '. It ends at the ' + fmt(r.cut) + '.' }];
      return {
        how: how, lines: lines, askNow: function () { return askText; }, comeBack: function () { if (!measure) teach = solo ? 1 : 2; this.back = true; },   // after a lesson the help stays on
        id: 'order' + (index + 1), phase: solo ? 'solo' : 'guided', scene: 'paper', height: 118,
        action: measure ? 'That long!' : 'Cut!',
        say: o.say || (solo ? 'Last order, all by yourself. Line up the knife, then cut.'
          : measure ? 'This customer wants a piece checked. How long is it? Look where it starts.'
          : teach === 2 ? 'Drag the knife along the ruler. The blue bar measures your piece as you go. When it is the right length, cut.'
          : teach === 1 ? 'The arrow shows where this sub starts. The bar is still there, but you do the counting.'
          : r.from > 0 ? 'Look where this sub starts. Line up the knife, then cut.' : 'Next order. Line up the knife, then cut.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || (measure ? 'Yes! From ' + fmt(r.from) + ' to ' + fmt(r.cut) + ' is ' + units(r.len, unit) + '.' : 'Perfect cut! From ' + fmt(r.from) + ' to ' + fmt(r.cut) + ' is ' + units(r.len, unit) + '.')),
        setup: function (stage, sk) {
          var won = false, wave = 0, k, TX = 8, TW = 84, TY = 90, SY = TY - 9.4, X = function (v) { return TX + (v / r.max) * TW; }, W = function (a, b) { return ((b - a) / r.max) * TW; };
          stage.block({ x: 0, y: 0, w: 100, h: 118, color: 'linear-gradient(#fff3d9 0%, #ffe9c2 50%, #e9f2e4 50%)', round: 0, z: 1 });
          stage.block({ x: 0, y: 19.5, w: 100, h: 1.6, color: '#f79256', round: 0, z: 2 });
          // the line of hungry customers. Each one fed gets a sandwich.
          var qx = function (i) { return 12 + i * (62 / Math.max(1, total - 1)); }, line = [];
          for (k = 0; k < total; k++) { line.push(stage.sprite({ emoji: EATERS[k % EATERS.length], size: k === index ? 9 : 7, x: qx(k), y: 11.5, z: 3, float: k === index })); if (k < index) stage.sprite({ emoji: '🥪', size: 4.4, x: qx(k) + 4.4, y: 14.4, z: 4 }); }
          stage.block({ x: 3, y: 24, w: 94, h: 17, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 4 });
          stage.sprite({ emoji: eater, size: 9.4, x: 11.5, y: 32.5, z: 6, label: 'The customer' });
          var mood = stage.sprite({ emoji: '💭', size: 4.4, x: 18.4, y: 26.6, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 58, y: 32.5, w: 72, size: 4.4, z: 5 });
          // the cutting board, the ruler lying on it, and the sub above the ruler
          stage.block({ x: 2, y: 56, w: 96, h: 50, color: 'linear-gradient(#d9a066, #c98d52)', border: '#a9692c', round: 4, z: 2 });
          stage.block({ x: 4.5, y: TY - 3.4, w: 91, h: 12.6, color: '#ffe38a', border: '#d8b23c', round: 1.6, z: 3 });
          stage.track({ id: 'ruler', x: TX, y: TY, w: TW, min: 0, max: r.max, step: r.step, labelEvery: Math.round(1 / r.step) });
          var whole = stage.sprite({ id: 'sub', html: sub(W(r.from, r.end), tops, true, true), w: W(r.from, r.end), h: 12, x: X((r.from + r.end) / 2), y: SY, z: 5, label: measure ? 'The piece' : 'The sub', data: { pick: null } });
          var knife = measure ? null : stage.marker({ id: 'knife', track: 'ruler', value: r.max, emoji: '🔪', size: 10, dy: -15.4, label: 'The knife' });
          if (knife) { knife.set({ html: KNIFE, w: 10, h: 28 }); knife.data.moved = false; }
          // numbered pips, one over each inch of a piece, so the inches can be counted
          var pips = [], clearPips = function () { pips.forEach(function (q) { q.remove(); }); pips = []; };
          var showPips = function (a, b, numbered) { clearPips(); if (r.step !== 1 || b - a > 11) return; for (var i = 1; i <= b - a; i++) pips.push(stage.sprite({ html: '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#3f93d2;border-radius:50%;color:#fff;font:600 3.2cqw/1 Fredoka,sans-serif">' + (numbered ? i : '') + '</div>', w: numbered ? 5 : 2.4, h: numbered ? 5 : 2.4, x: X(a + i - 0.5), y: SY - 9.4, z: 21 })); };
          // a measure round offers lengths to pick from instead of a knife
          var chips = [], chosen = function () { chips.forEach(function (c, i) { c.set({ html: tile(units(opts[i], unit), whole.data.pick === opts[i], opts.length > 3 ? 3 : 3.8), w: Math.min(27, 88 / opts.length - 1.4), h: 10.6 }); }); };
          if (measure) { opts.forEach(function (v, i) { chips.push(stage.sprite({ id: 'len' + i, html: '', w: Math.min(27, 88 / opts.length - 1.4), h: 10.6, x: 50 + (i - (opts.length - 1) / 2) * Math.min(31, 92 / opts.length), y: 63.5, z: 9, label: 'It is ' + units(v, unit), tap: function () { if (won) return; whole.data.pick = v; wave += 1; clearPips(); feel('👀'); ask.set(askText); chosen(); sound('tick'); } })); }); chosen(); }
          var span = stage.block({ x: X(r.from), y: SY - 9.6, w: 1, h: 2, color: '#3f93d2', round: 1, z: 6 }), spanText = stage.sprite({ html: '', w: 26, h: 6, x: 50, y: SY - 14.2, z: 22 }), tell = function (t, x) { spanText.set({ html: t ? '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#fff;border:.4cqw solid #3f93d2;border-radius:99px;color:#054a29;font:600 3.4cqw/1 Fredoka,sans-serif;white-space:nowrap">' + t + '</div>' : '', w: 26, h: 6 }); if (t) spanText.moveTo(x, SY - 14.2); };
          spanText.el.style.pointerEvents = 'none';
          span.set({ w: 0 });
          var lastCut = r.max;
          var live = function () { var p = knife.value; span.set({ w: 0 }); tell(''); clearPips(); if (!teach || p <= r.from || p > r.end) return; span.set({ x: X(r.from), w: W(r.from, p) }); if (teach === 2) { if (r.step === 1) showPips(r.from, p, true); else tell(units(p - r.from, unit), Math.max(16, X((r.from + p) / 2))); } };
          if (teach) stage.sprite({ emoji: '⬇️', size: 5, x: X(r.from), y: SY - 15.5, z: 7, float: true, label: 'The sub starts here' });
          stage.on('change', function () { if (won || !knife || knife.value === lastCut) return; lastCut = knife.value; knife.data.moved = true; wave += 1; live(); feel('👀'); ask.set(askText); sound('tick'); });
          // the toppings are real: tap one to put it on the sub or take it off
          TOPS.forEach(function (t, i) {
            var b = stage.sprite({ id: 'top' + i, emoji: t[0], size: 9.6, x: 14 + i * 24, y: 111.6, z: 4, label: t[1] + '. Tap to put it on or take it off.',
              tap: function (sp) { if (won) return; tops[i] = !tops[i]; sp.el.style.opacity = tops[i] ? '1' : '.35'; sp.pop(); whole.set({ html: sub(W(r.from, r.end), tops, true, true), w: W(r.from, r.end), h: 12 }); sound('pop'); } });
            b.el.style.opacity = tops[i] ? '1' : '.35';
          });
          mood.set({ emoji: TOPS[fav][0] });   // what this customer is dreaming of
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🍽️' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Order ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🍽️' }).pop(); };
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), p = measure ? r.cut : knife.value, got = p - r.from;
            mark(false); feel('🤔'); (knife || whole).shake(); sound('no');
            if (got <= 0) ask.set('The knife is not on the sub yet.');
            else {
              // the miss lays a bar over the child's own piece. In guided rounds each inch gets a number to count.
              span.set({ x: X(r.from), w: W(r.from, p) }); showPips(r.from, p, !solo); if (!solo && r.step !== 1) tell(units(got, unit), Math.max(16, X((r.from + p) / 2)));
              ask.set(solo ? (measure ? 'Hmm. Look again.' : 'Hmm. That piece is not ' + units(r.len, unit) + '.') : measure ? 'Count the ' + unit + (unit === 'inch' ? 'es' : 's') + ' in the piece.' : 'Count the ' + unit + (unit === 'inch' ? 'es' : 's') + ' in your piece. I asked for ' + fmt(r.len) + '.');
            }
            sk.after(4200, function () { if (mine !== wave || won) return; if (knife && teach) live(); else { span.set({ w: 0 }); tell(''); clearPips(); } ask.set(askText); });
          };
          onCut = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('😋'); span.set({ w: 0 }); tell(''); clearPips();
            var yum = tops[fav] ? 'Yum, ' + TOPS[fav][1].toLowerCase() + '! My favorite. ' : 'Yum! ';
            ask.set(index === total - 1 ? yum + 'Everyone in line got lunch.' : yum + 'Exactly ' + units(r.len, unit) + '.');
            if (measure) {
              // a measured piece just goes back to its happy owner
              sound('yes'); showPips(r.from, r.cut, true); sk.after(900, function () { clearPips(); whole.set({ z: 8 }); whole.moveTo(50, 49); });
              sk.after(1500, function () { whole.pop(); stage.burst(50, 46, ['⭐', '✨']); line[index].pop(); stage.sprite({ emoji: '🥪', size: 4.4, x: qx(index) + 4.4, y: 14.4, z: 4 }).pop(); });
              return;
            }
            sound('chop'); sk.after(900, function () { sound('yes'); });
            // the wow moment: the knife chops, the sub splits in two and the piece goes to the customer
            knife.moveTo(X(r.cut), TY - 12); stage.burst(X(r.cut), SY, ['✨', '🍞']);
            sk.after(350, function () {
              knife.moveTo(X(r.cut), TY - 15.4); whole.hide();
              stage.sprite({ html: sub(W(r.cut, r.end) - 0.8, tops, false, true), w: W(r.cut, r.end) - 0.8, h: 12, x: X((r.cut + r.end) / 2) + 0.9, y: SY, z: 5 });
              var piece = stage.sprite({ html: sub(W(r.from, r.cut), tops, true, false), w: W(r.from, r.cut), h: 12, x: X((r.from + r.cut) / 2), y: SY, z: 8 });
              sk.after(500, function () { piece.moveTo(50, 49); });
              sk.after(1150, function () { piece.pop(); stage.burst(50, 46, ['⭐', '✨']); line[index].pop(); stage.sprite({ emoji: '🥪', size: 4.4, x: qx(index) + 4.4, y: 14.4, z: 4 }).pop(); });
            });
            if (index === total - 1) sk.after(2100, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              line.forEach(function (c, i) { sk.after(110 * i, function () { c.pop(); }); });
              ask.set('Lunch rush done! ' + first + ' of ' + total + ' cut right the first time.'); stage.burst(45, 12, ['🎉', '⭐', '🥪']); sk.confetti();
            });
          };
        },
        check: function (stage) { return made(stage) === (measure ? r.len : r.cut); },
        solution: function () { return measure ? [{ tap: 'len' + opts.indexOf(r.len) }] : stops.map(function (v) { return { slide: 'knife', value: v }; }); },   // from where the sub starts, whole pieces first
        mistakes: [{ tag: tag, when: function (stage) { return made(stage) === r.trap; }, say: str(o.why || why), steps: function () { return measure ? [{ tap: 'len' + opts.indexOf(r.trap) }] : [{ slide: 'knife', value: r.trap }]; } }],
        onWin: function () { if (onCut) onCut(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { if (measure) { var w = stage.get('sub'); return !!(w && w.data.pick != null); } var kn = stage.get('knife'); return !!(kn && kn.data.moved); }
      };
    }
    // a sister round for the opening example and for "Let's do one together": the same kind of order with other numbers, full help, and nothing in it is counted.
    // A "how long is it" round has no twin in the games, so one is made from an order that does not start at 0.
    var used = [], sort = function (x) { return (x.from > 0 ? 'late' : 'zero') + (x.length % 1 > 0); }, sister = function (i, easy) {
      var me = used[i], list = rounds.slice(0, last), back = list.slice(0, i).reverse(), on = list.slice(i + 1), pool = (easy ? on.concat(back) : back.concat((rounds[last].alt || []).filter(function (x) { return x !== me; }), on)).filter(function (x) { return !x.measure; });
      var best = pool.filter(function (x) { return me.measure ? x.from > 0 : sort(x) === sort(me); })[0] || pool[0], o = me.measure ? Object.assign({}, best, { measure: true, trap: null, ask: null, why: null, end: null }) : best;
      return build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true);
    };
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🥪', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('deli', deli);
})();
