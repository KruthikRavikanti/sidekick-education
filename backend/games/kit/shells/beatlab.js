/* Sidekick game shell: beatlab. Beat Lab, a drum machine that plays ratios (grade 6). It sits on core.js, look.js, pieces.js.
   Everything the child builds plays right away, and every round that is right adds a layer (bass, chords, lead) until the last one is a whole track.
     kind: 'make', a: 3, b: 2, first: 'kick', times: 1     program the pads: 3 kicks for every 2 snares. Hits fall into groups; a leftover sits out.
                                             first: 'snare' asks for snares to kicks. times: 2 wants it twice.       trap: the order swapped
     kind: 'label', kicks: 5, snares: 3, first: 'snare', chips: [3, 5, 8, 2]   a beat is playing. Drag numbers onto its label.   trap: [5, 3]
     kind: 'disc', a: 3, b: 5, of: 'kick', hats: false     cut a record. Every hit is one equal slice, so the whole disc is ALL hits.
                                             kicks to all hits, 3 to 5.                                              trap: 3 kicks and 5 snares
     kind: 'spin', kicks: 4, snares: 7, first: 'kick', to: 'all', chips: [4, 7, 11, 3]   a record is spinning. Label kicks to all, or kicks to snares.
     kind: 'tape', a: 2, b: 3                two tapes made of boxes. Set how many boxes and how long a box is. Boxes must be the same size.
                                             trap: same total length, but boxes of different sizes
     kind: 'fill', a: 3, b: 2, total: 12, chips: [8, 11, 6, 2]   3 boxes hold 12 kicks. Fill the boxes, then drag the number of snares.   trap: 11
     kind: 'line', a: 3, b: 2, to: 12, chips: [8, 11, 6, 9]   a double number line. Stretch the snare line until 2 sits under 3. Then read it at 12 kicks.
                                             trap: both lines with the same spacing
   Round keys: kind and the keys above, trap (a pair or a number, for the rounds with chips); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, leads (six emoji), play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis, S = root.Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, doc = root.document;
  var KICK = '#e6ff3a', SNARE = '#ff5a3c', HAT = '#3fd0ff', DARK = '#121212', COL = { kick: KICK, snare: SNARE, hat: HAT }, MANY = { kick: 'kicks', snare: 'snares', hat: 'hats', all: 'all hits' };
  var T = K.look('beatlab', { sound: 'pluck|-5', fx: 'thud', host: '🎧', sleek: { bg: ['#141414', '#262322'], acc: KICK, acc2: SNARE, pattern: 'none', crew: { style: 'braids', gear: 'phones', skin: '#8d5a3b', hair: '#1d1a22', top: SNARE } }, art: function (p) {
    // a wall of torn gig posters: huge cropped letters, one loud stripe, print dots
    var s = '', i, j, y = p.top, big = function (t, x, yy, size, c, a, r) { return '<text x="' + x + '" y="' + yy + '" font-size="' + size + '" font-weight="700" font-family="Lexend,Fredoka,sans-serif" fill="' + c + '" opacity="' + a + '" transform="rotate(' + r + ' ' + x + ' ' + yy + ')">' + t + '</text>'; };
    s += D.poly([[-4, y + 38], [104, y + 12], [104, y + 30], [-4, y + 56]], SNARE, 'opacity=".13"') + D.poly([[-4, y + 96], [104, y + 70], [104, y + 82], [-4, y + 108]], KICK, 'opacity=".09"');
    s += big('LOUD', -6, y + 34, 46, '#ffffff', 0.05, -13.5) + big('LOOP', 10, y + 84, 46, '#ffffff', 0.045, -13.5) + big('KICK', -8, y + 130, 46, '#ffffff', 0.04, -13.5);
    for (i = 0; i < 12; i++) for (j = 0; j < 9; j++) s += D.circ(100 - i * 3.4 - (j % 2) * 1.7, 3 + j * 3.2, Math.max(0, 1.25 - i * 0.1), SNARE, 'opacity=".5"');
    for (i = 0; i < 24; i++) s += '<g class="k-glow" style="animation-duration:' + (0.7 + (i * 7 % 5) * 0.16).toFixed(2) + 's;animation-delay:-' + (i * 0.13).toFixed(2) + 's">' + D.rect(1 + i * 4.15, p.T - 3 - (i * 13 % 7) * 1.1, 3, 14, i % 3 ? '#ffffff' : KICK, 0.6, 'opacity=".12"') + '</g>'; return s;
  } });

  // ---- the machine: kick, snare, hat, bass, chords and a lead, all made here. The studio's sound button turns them off too
  var ac = null, out = null, hush = false, STEP = 0.17;
  if (doc) doc.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.lk-mute')) { hush = !hush; if (out) out.gain.value = hush ? 0 : 0.62; } }, true);
  var on = function () { try { var A = root.AudioContext || root.webkitAudioContext; if (!A || hush) return null; if (!ac) { ac = new A(); out = ac.createGain(); out.gain.value = 0.62; var c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  var osc = function (type, f, t, len, vol, to, cut) { var o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut || 5000; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(q); q.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.03); };
  var hiss = function (t, len, vol, f) { var n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0), i, s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); for (i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; s.buffer = b; q.type = 'highpass'; q.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(q); q.connect(g); g.connect(out); s.start(t); };
  var DRUM = { kick: function (t) { osc('sine', 160, t, 0.3, 0.95, 42); osc('triangle', 900, t, 0.02, 0.2); }, snare: function (t) { hiss(t, 0.17, 0.42, 1500); osc('triangle', 210, t, 0.11, 0.4, 150); }, hat: function (t) { hiss(t, 0.05, 0.2, 7500); }, off: function (t) { osc('sawtooth', 98, t, 0.22, 0.2, 70, 900); } };
  var hit = function (v, t) { try { if (on()) DRUM[v]((t || ac.currentTime) + 0.012); } catch (e) { /* quiet device */ } };
  var scratch = function (up) { try { if (on()) { var t = ac.currentTime + 0.005; hiss(t, 0.07, 0.16, up ? 2600 : 1400); osc('sawtooth', up ? 220 : 420, t, 0.07, 0.07, up ? 520 : 160, 2400); } } catch (e) { /* quiet device */ } };
  // the track so far. level 1 to 5 adds hats, bass, chords, lead. beat(i) names the drums of step i
  var song = function (level, bars, lead, beat) {
    try {
      if (!on()) return; var t0 = ac.currentTime + 0.08, i, root0 = [55, 55, 43.65, 49], third = [1.189, 1.189, 1.26, 1.26], tune = [12, 0, 15, 0, 17, 15, 12, 0, 10, 0, 12, 0, 15, 12, 10, 0], shape = ['square', 'triangle', 'sawtooth', 'square', 'sawtooth', 'triangle'][lead];
      for (i = 0; i < bars * 16; i++) { var t = t0 + i * STEP, q = Math.floor(i / 8) % 4, f = root0[q]; (beat(i % 8) || []).forEach(function (v) { DRUM[v](t); }); if (level > 0 && i % 2) DRUM.hat(t); if (level > 1 && [0, 3, 6].indexOf(i % 8) >= 0) { osc('sawtooth', f * 2, t, 0.26, 0.34, null, 480); osc('sine', f, t, 0.26, 0.4); } if (level > 2 && i % 8 === 0) [1, third[q], 1.5].forEach(function (r) { osc('sawtooth', f * 4 * r, t, STEP * 7, 0.055, null, 1500); }); if (level > 3 && tune[i % 16]) osc(shape, 220 * Math.pow(2, tune[i % 16] / 12), t, 0.24, 0.12, null, 2600); }
      hiss(t0 + bars * 16 * STEP, 1.2, 0.18, 4000); osc('sine', 110, t0 + bars * 16 * STEP, 0.8, 0.5, 40);
    } catch (e) { /* quiet device */ }
  };
  var some = function (n, v) { return n + ' ' + (n === 1 ? v : v + 's'); }, to = function (a, b) { return a + '\u00a0to\u00a0' + b; };
  var frac = function (a, b) { var x0 = Math.cos(a), y0 = Math.sin(a), x1 = Math.cos(b), y1 = Math.sin(b); return [x0, y0, x1, y1, b - a > Math.PI ? 1 : 0]; };

  S.shell.add('beatlab', function (spec) {
    var other = function (v) { return v === 'kick' ? 'snare' : 'kick'; };
    return K.build('beatlab', spec, {
      picks: ['🎹', '🎸', '🎷', '🎺', '🎻', '🎤'], pickKey: 'leads', pickLabel: 'Use this lead sound', lines: ['Pick your lead.', 'Sound check. Hit the pad 3 times.'], intro: 'Pick your lead. Then do a sound check.',
      host: '🎧', hostLabel: 'The producer', emoji: '🥁', done: 'Track finished.', last: 'Last take. No help on this one.', askSize: 4, cheerAt: [50, 30],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, bad = function (t) { fail('beatlab', name + ' ' + t); }, k = o.kind, r = { kind: k, a: o.a, b: o.b, first: o.first || o.of || 'kick', times: o.times || 1, chips: o.chips, to: o.to, trap: o.trap };
        if (['make', 'label', 'disc', 'spin', 'tape', 'fill', 'line'].indexOf(k) < 0) bad('needs `kind`: make, label, disc, spin, tape, fill or line');
        if (k !== 'label' && k !== 'spin' && (!int(o.a, 1, 6) || !int(o.b, 1, 8))) bad('needs `a` and `b`');
        if (k === 'make') { r.kicks = (r.first === 'kick' ? o.a : o.b) * r.times; r.snares = (r.first === 'kick' ? o.b : o.a) * r.times; if (r.kicks > 8 || r.snares > 8 || o.a === o.b) bad(': at most 8 of each, and `a` is not `b`'); }
        if (k === 'label' || k === 'spin') { if (!int(o.kicks, 1, 8) || !int(o.snares, 1, 8)) bad('needs `kicks` and `snares` (1 to 8)'); r.kicks = o.kicks; r.snares = o.snares; r.second = k === 'spin' && o.to === 'all' ? 'all' : other(r.first); var n = function (v) { return v === 'all' ? o.kicks + o.snares : o[v + 's']; }; r.ans = [n(r.first), n(r.second)]; if (!Array.isArray(o.trap) || o.trap[0] * r.ans[1] === o.trap[1] * r.ans[0]) bad('needs a `trap` pair that is not the answer'); }
        if (k === 'disc') { r.hats = !!o.hats; if (o.a >= o.b || o.b > 8) bad(': `a` out of `b` hits, `b` up to 8'); }
        if (k === 'tape' && (o.a > 5 || o.b > 5 || o.a === o.b || o.a * o.b > 20)) bad(': up to 5 boxes, and `a` is not `b`');
        if (k === 'fill') { r.each = o.total / o.a; r.total = o.total; r.ans = r.each * o.b; if (!int(r.each, 1, 9) || o.a > 5 || o.b > 5) bad('needs a `total` that fills `a` boxes'); }
        if (k === 'line') { r.q = 2 * o.a / o.b; r.ans = o.to * o.b / o.a; if (!int(r.q, 1, 6) || r.q === 2 || !int(r.ans, 1, 24) || o.to > 12) bad(': 2 × a ÷ b must be a whole number, and `to` (up to 12) must land on a pair'); }
        if (/label|spin|fill|line/.test(k)) { if (!Array.isArray(o.chips) || o.chips.length !== 4) bad('needs four `chips`'); var need = [].concat(r.ans, k === 'line' ? [] : o.trap); if (need.some(function (v) { return o.chips.indexOf(v) < 0; })) bad(': every number of the answer and the `trap` must be on a chip'); if (k === 'fill' && o.trap === r.ans) bad('needs a `trap` that is not the answer'); }
        return r;
      },
      data: function (G) { var r = G.r, k = r.kind; return k === 'make' ? { kick: [], snare: [] } : k === 'disc' ? { hits: [] } : k === 'tape' ? { n1: 1, n2: 1, s1: 1, s2: 4 } : { slot: ['', ''], each: k === 'fill' ? 1 : 0, q: 1 }; },
      say: function (G) { return { make: 'Tap the pads. The beat plays as you build it.', label: 'Listen, then count. Drag two numbers onto the label.', disc: 'Every hit is one slice. Add slices until the record fits.', spin: 'Spin the record and count. Drag two numbers onto the label.', tape: 'Set the number of boxes. Then make every box the same length.', fill: 'Every box holds the same amount. Fill them, then drag the total.', line: 'Stretch the snare line until the pair lines up. Then read it.' }[G.r.kind]; },
      ask: function (G) { var r = G.r, f = MANY[r.first], s = MANY[r.second || other(r.first)]; return { make: r.times > 1 ? some(r.a, r.first) + ' for every ' + some(r.b, other(r.first)) + '. Do it ' + (r.times === 2 ? 'twice.' : r.times + ' times.') : 'Make the ratio of ' + f + ' to ' + s + ' ' + to(r.a, r.b) + '.', label: 'What is the ratio of ' + f + ' to ' + s + ' in this beat?', disc: 'Make the ratio of ' + f + ' to all hits ' + to(r.a, r.b) + '.', spin: 'What is the ratio of ' + f + ' to ' + s + ' on this record?', tape: 'Chart ' + r.a + ' to ' + r.b + ' for the drummer: ' + r.a + (r.a > 1 ? ' boxes' : ' box') + ' of kicks, ' + r.b + ' of snares.', fill: 'Kicks to snares is ' + r.a + ' to ' + r.b + '. There are ' + r.total + ' kicks. How many snares?', line: some(r.a, 'kick') + ' for every ' + some(r.b, 'snare') + '. How many snares at ' + r.to + ' kicks?' }[r.kind]; },
      action: 'Play it',
      win: function (G) { var r = G.r, f = MANY[r.first], s = MANY[r.second || other(r.first)], g; return { make: 'In time. ' + some(r.a, r.first) + ' for every ' + some(r.b, other(r.first)) + (r.times > 1 ? ', ' + r.times + ' times over.' : ': ' + r.a + ' to ' + r.b + '.'), label: r.ans ? 'Right. ' + f.charAt(0).toUpperCase() + f.slice(1) + ' to ' + s + ' is ' + r.ans[0] + ' to ' + r.ans[1] + '.' : '', disc: r.a + ' of every ' + r.b + ' hits are ' + f + '. The other ' + (r.b - r.a) + ' are not.', spin: r.ans ? (r.second === 'all' ? 'Part to whole: ' : 'Part to part: ') + r.ans[0] + ' to ' + r.ans[1] + '.' : '', tape: 'Same size boxes, ' + r.a + ' and ' + r.b + '. That is ' + r.a + ' to ' + r.b + '.', fill: 'Each box holds ' + r.each + '. ' + r.b + ' × ' + r.each + ' = ' + r.ans + ' snares.', line: r.to + ' is ' + r.to / r.a + ' groups of ' + r.a + '. So ' + r.to / r.a + ' groups of ' + r.b + ': ' + r.ans + '.' }[r.kind]; },
      why: function (G) { var r = G.r, f = MANY[r.first]; return { make: 'That is the other way round. The first word goes with the first number: ' + f + '.', label: 'The order matters. ' + f.charAt(0).toUpperCase() + f.slice(1) + ' come first in the question.', disc: 'That is ' + r.a + ' to ' + r.b + ' part to part. All hits means the whole record.', spin: r.second === 'all' ? 'That compares two parts. All hits counts every slice.' : 'You used the whole record. The question compares two parts.', tape: 'The tapes end together, but the boxes do not match. One box must mean the same.', fill: 'A ratio does not add the same amount. Every box holds ' + r.each + '.', line: 'Both lines have the same spacing now, so ' + r.a + ' does not sit over ' + r.b + '.' }[r.kind]; },
      how: function (G) {
        var r = G.r; return { make: ['The top row is kicks. The bottom row is snares.', { at: r.kicks, say: 'Tap in the snares too. The beat plays by itself.' }], label: ['Count one row at a time.', { at: 1, say: 'Drag each number to the name it belongs to.' }], disc: ['Every tap adds one slice to the record.', { at: r.a, say: 'The white ring is all hits. Stop at ' + r.b + ' slices.' }], spin: ['The names on the seats say what to count.', { at: 1, say: 'The white ring means all hits, every slice.' }],
          tape: ['A tape is made of boxes. First set how many.', { at: r.a + r.b - 2, say: 'Now make every box the same length.' }], fill: ['Put the same number in every box.', { at: r.each - 1, say: 'Then drag the snare total into its place.' }], line: ['Stretch the snare line until the white lines stand straight.', { at: r.q - 1, say: 'Read the snare number at the end. Drag it there.' }] }[r.kind];
      },
      lesson: function (G) {
        var r = G.r, f = MANY[r.first], s = MANY[r.second || other(r.first)], k = r.kind;
        if (k === 'make') return [r.a + ' to ' + r.b + ': the first number is for ' + f + '. The second is for ' + s + '.', { at: 0, say: 'So we need ' + some(r.kicks, 'kick') + '.' }, { at: r.kicks, say: 'And ' + some(r.snares, 'snare') + '.' }, { at: r.kicks + r.snares, say: 'For every ' + some(r.a, r.first) + ' there ' + (r.b === 1 ? 'is ' : 'are ') + some(r.b, other(r.first)) + '.' }];
        if (k === 'label') return ['Say it in the order of the question: ' + f + ' first.', 'I count ' + r.ans[0] + ' ' + f + '.', { at: 1, say: 'And ' + r.ans[1] + ' ' + s + '. So ' + r.ans[0] + ' to ' + r.ans[1] + '.' }];
        if (k === 'disc') return ['All hits is the whole record: ' + r.b + ' slices.', r.a + ' of them are ' + f + '.', { at: r.a, say: 'So the other ' + r.b + ' − ' + r.a + ' = ' + (r.b - r.a) + ' are something else.' }];
        if (k === 'spin') return ['First the ' + f + ': ' + r.ans[0] + ' slices.', { at: 1, say: r.second === 'all' ? 'All hits: ' + r.kicks + ' + ' + r.snares + ' = ' + r.ans[1] + ' slices.' : 'Only the ' + s + ' now, not the whole record: ' + r.ans[1] + '.' }];
        if (k === 'tape') return ['The kick tape gets ' + r.a + ' boxes.', { at: r.a - 1, say: 'The snare tape gets ' + r.b + ' boxes.' }, { at: r.a + r.b - 2, say: 'One box means the same amount, so make them the same length.' }];
        if (k === 'fill') return [r.a + ' boxes hold ' + r.total + ' kicks. ' + r.total + ' ÷ ' + r.a + ' = ' + r.each + ' in each box.', { at: r.each - 1, say: 'A snare box holds ' + r.each + ' too. ' + r.b + ' × ' + r.each + ' = ' + r.ans + '.' }];
        return ['Every ' + some(r.a, 'kick') + (r.a === 1 ? ' comes' : ' come') + ' with ' + some(r.b, 'snare') + '. Put ' + r.b + ' under ' + r.a + '.', { at: Math.max(1, r.q - 1), say: 'Now every pair lines up. Look under ' + r.to + ': ' + r.ans + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], i, k = r.kind, seat = function (v, z) { out.push({ drag: 'chip' + r.chips.indexOf(v), to: z }); }, tap = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); };
        if (k === 'make') { var a = slip ? r.snares : r.kicks, b = slip ? r.kicks : r.snares; for (i = 0; i < a; i++) out.push({ tap: 'kick' + (a <= 4 ? i * 2 : i) }); for (i = 0; i < b; i++) out.push({ tap: 'snare' + (b <= 4 ? i * 2 + 1 : i) }); }
        else if (k === 'label' || k === 'spin') { var p = slip ? r.trap : r.ans; seat(p[0], 'one'); seat(p[1], 'two'); }
        else if (k === 'disc') { tap('add' + r.first, r.a); tap('add' + other(r.first), slip ? r.b : r.b - r.a - (r.hats ? 1 : 0)); if (r.hats && !slip) tap('addhat', 1); }
        else if (k === 'tape') { tap('more1', r.a - 1); tap('more2', r.b - 1); if (slip) { tap('size1', r.b - 1); tap('size2', (r.a - 4 + 5) % 5); } else { tap('size1', 2); tap('size2', 4); } }
        else if (k === 'fill') { tap('up', r.each - 1); seat(slip ? r.trap : r.ans, 'one'); }
        else { tap('wider', slip ? 1 : r.q - 1); seat(r.ans, 'one'); }
        return out;
      },
      check: function (r, d) {
        var k = r.kind, c = function (v) { return d.hits.filter(function (h) { return h === v; }).length; };
        if (k === 'make') return d.kick.length === r.kicks && d.snare.length === r.snares || (r.times === 1 && d.kick.length > 0 && d.kick.length * r.snares === d.snare.length * r.kicks);
        if (k === 'label' || k === 'spin') return d.slot[0] !== '' && d.slot[1] !== '' && d.slot[0] * r.ans[1] === d.slot[1] * r.ans[0]; if (k === 'disc') return d.hits.length > 0 && c(r.first) * r.b === d.hits.length * r.a && (!r.hats || c('hat') > 0);
        if (k === 'tape') return d.n1 === r.a && d.n2 === r.b && d.s1 === d.s2; if (k === 'fill') return d.each === r.each && d.slot[0] === r.ans; return d.q === r.q && d.slot[0] === r.ans;
      },
      trap: function (r, d) {
        var k = r.kind, c = function (v) { return d.hits.filter(function (h) { return h === v; }).length; };
        if (k === 'make') return d.kick.length === r.snares && d.snare.length === r.kicks; if (k === 'label' || k === 'spin') return d.slot[0] === r.trap[0] && d.slot[1] === r.trap[1]; if (k === 'disc') return c(r.first) === r.a && d.hits.length - c(r.first) === r.b;
        if (k === 'tape') return d.n1 === r.a && d.n2 === r.b && d.s1 !== d.s2; if (k === 'fill') return d.slot[0] === r.trap; return d.q === 2;
      },
      ready: function (r, d) { var k = r.kind; return k === 'make' ? d.kick.length + d.snare.length > 0 : k === 'disc' ? d.hits.length > 0 : k === 'tape' ? d.moved : k === 'fill' || k === 'line' ? d.slot[0] !== '' : d.slot[0] !== '' && d.slot[1] !== ''; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, k = r.kind, V = K.view(X, 0, 24, 100, 100, 3, true), W = K.view(X, 0, 24, 100, 100, 30, true), taps = 0, shown = false, turn = 0, live = function () { return X.started() && !X.won(); }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, help = function () { return X.teach >= 1 || X.help || X.won() || shown; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 56, x: 50, y: 64, label: 'The big pad', hand: [60, 78], onTap: function (n) { taps = n; hit(n === 2 ? 'snare' : 'kick'); if (n === 3) hit('hat'); fx.boom(st, 'ring', 50, 64, { size: 2, colors: [n === 2 ? SNARE : KICK] }); fx.boom(st, 'spark', 50, 64, { n: 20 + n * 8, colors: [KICK, SNARE, '#ffffff'] }); fx.shake(st, 0.5 + n * 0.3); } });
        // ---------- the beat of the thing on screen, and a loop that plays it while the child works
        var PERM = function () { // the hits of a given beat, spread over eight steps
          var a = [], b = [], i; for (i = 0; i < r.kicks; i++) a.push(Math.floor(i * 8 / r.kicks)); for (i = 0; i < r.snares; i++) b.push(Math.floor((i + 0.5) * 8 / r.snares) % 8); return [a, b]; };
        var given = k === 'label' ? PERM() : null, disc = function () { var o = [], i, a = 0, n = r.kicks + r.snares; if (k !== 'spin') return d.hits; for (i = 0; i < n; i++) { if (Math.floor((i + 1) * r.kicks / n) > a) { a += 1; o.push('kick'); } else o.push('snare'); } return o; };
        var beat = function (i) { var o = []; if (k === 'make') { if (d.kick.indexOf(i) >= 0) o.push('kick'); if (d.snare.indexOf(i) >= 0) o.push('snare'); } else if (k === 'label') { if (given[0].indexOf(i) >= 0) o.push('kick'); if (given[1].indexOf(i) >= 0) o.push('snare'); } else if (k === 'disc' || k === 'spin') { var h = disc(); if (h.length) o.push(h[i % h.length]); } else if (i % 4 === 0) o.push('kick'); else if (i % 4 === 2) o.push('snare'); return o; };
        var L = { on: 0, i: 0, left: 0 }, len = function () { return k === 'make' || k === 'label' ? 8 : k === 'disc' || k === 'spin' ? disc().length : k === 'tape' ? Math.max(d.n1 * d.s1, d.n2 * d.s2) : r.to * 2; };
        var now = function (i) { // what sounds at step i, and where the playhead is
          if (k === 'tape') { var o = []; if (i % d.s1 === 0 && i / d.s1 < d.n1) o.push('kick'); if (i % d.s2 === 0 && i / d.s2 < d.n2) o.push('snare'); return o; } if (k === 'line') { var q = []; if (i % 2 === 0) q.push('kick'); if (i % d.q === 0) q.push('snare'); return q; } return beat(i); };
        var pulse = function (mine) { if (mine !== L.on || !X.started() || X.won()) { W.set(''); return; } var n = len(); if (!n) { L.on = 0; W.set(''); return; } if (L.i >= n) { L.i = 0; L.left -= 1; if (L.left <= 0) { L.on = 0; W.set(''); return; } } now(L.i).forEach(function (v) { hit(v); }); W.set(head(L.i)); L.i += 1; X.sk.after(k === 'tape' || k === 'line' ? 130 : 190, function () { pulse(mine); }); };
        var roll = function (bars) { if (fx.calm || X.won() || k === 'fill') return; L.left = bars || 3; if (L.on) return; try { S.shell.look.music(false); } catch (e) { /* fine */ } L.on = Math.random() + 1; L.i = 0; pulse(L.on); };
        var did = function () { d.moved = true; shown = false; };
        // ---------- chips and seats
        var chips = [], seat = function (id, x, y, w, h, label) { var z = st.zone({ id: id, x: x - w / 2, y: y - h / 2, w: w, h: h, capacity: 1, swap: true, showLabel: false, label: label, pad: 0.2 }); z.el.style.cssText += ';background:none;border:0;box-shadow:none'; };
        if (r.chips) {
          r.chips.forEach(function (v, i) { chips.push(X.g(st.sprite({ id: 'chip' + i, html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:2.6cqw;background:#fff;color:' + DARK + ';font:700 7cqw/1 Lexend,Fredoka,sans-serif;box-shadow:0 1cqw 0 #b9b4ac">' + v + '</div>', w: 15, h: 12, x: 20 + i * 20, y: 111, z: 12, drag: true, value: v, label: 'Number ' + v }))); });
          if (k === 'fill') seat('one', 82, 70, 20, 13, 'Snares in all'); else if (k === 'line') seat('one', 88, 88.6, 18, 13.4, 'Snares at ' + r.to + ' kicks'); else { seat('one', 31, k === 'spin' ? 93.6 : 90, 22, 14, MANY[r.first]); seat('two', 69, k === 'spin' ? 93.6 : 90, 22, 14, MANY[r.second]); }
          st.on('change', function () { var g = function (id) { var z = st.zones[id]; return z && z.count ? z.values()[0] : ''; }, s = [g('one'), g('two')]; if (s.join('|') === d.slot.join('|')) return; if (s.filter(String).length > d.slot.filter(String).length) hit('hat'); d.slot = s; did(); if (!X.won()) X.say(X.askFor()); X.draw(); });
        }
        // ---------- the jobs
        var gx = function (i) { return 18.4 + i * 9.9; }, GY = { kick: 43.6, snare: 56.6 };
        if (k === 'make' || k === 'label') {
          ['kick', 'snare'].forEach(function (v) { for (var i = 0; i < 8; i++) (function (n) { K.hot(X, v + n, gx(n) + 4.7, GY[v], 9.6, 11.6, v + ', step ' + (n + 1), function () { hit(v); fx.boom(st, 'ring', gx(n) + 4.7, GY[v], { size: 0.6, colors: [COL[v]] }); if (k === 'label') { roll(2); return; } d[v] = d[v].slice(); var j = d[v].indexOf(n); if (j >= 0) d[v].splice(j, 1); else d[v].push(n); did(); roll(3); }); })(i); });
          if (k === 'make') { X.key('clear', 'Clear', 24, 30, false, 'Take every hit off', function () { d.kick = []; d.snare = []; did(); sound('chop'); }, 4.4, 109, 11); X.key('loop', '▶ Play', 72, 42, false, 'Play the beat', function () { roll(4); }, 4.4, 109, 11); }
        }
        var C = { x: 32, y: k === 'spin' ? 54 : 62, r: k === 'spin' ? 23 : 27 };
        if (k === 'disc') { var set = [r.first, other(r.first)].concat(r.hats ? ['hat'] : []); set.forEach(function (v, i) { var w = r.hats ? 24 : 32, q = X.key('add' + v, '+ ' + v, 5 + w / 2 + i * (w + 2.4), w, false, 'Add one ' + v + ' to the record', function () { if (d.hits.length >= 16) { sound('no'); return; } d.hits = d.hits.concat([v]); did(); hit(v); roll(2); }, 5, 109, 12); q.el.firstChild.style.background = COL[v]; q.el.firstChild.style.color = DARK; }); X.key('back', '↩', 89.5, 14, false, 'Take the last hit off', function () { if (!d.hits.length) { sound('no'); return; } d.hits = d.hits.slice(0, -1); did(); scratch(true); }, 6, 109, 12); }
        if (k === 'disc' || k === 'spin') { // drag the record: it scratches. A tap on a slice takes that hit off
          var a0 = 0, t0 = 0, went = 0, ang = function (x, y) { return Math.atan2(y - C.y, x - C.x) * 180 / Math.PI; }, z0 = K.touch(st, { x: C.x - C.r - 2, y: C.y - C.r - 2, w: C.r * 2 + 4, h: C.r * 2 + 4, z: 8, on: live, relative: true, start: function (p) { a0 = ang(p[0], p[1]); t0 = turn; went = 0; }, value: function () { return Math.round(turn / 7); }, want: function (x, y) { var g = ang(x, y) - a0; while (g > 180) g -= 360; while (g < -180) g += 360; went = Math.max(went, Math.abs(g)); return Math.round((t0 + g) / 7); }, set: function (v) { scratch(v * 7 > turn); turn = v * 7; X.draw(); } });
          if (z0) z0.addEventListener('pointerup', function (e) { if (!live() || went > 6 || k !== 'disc' || !d.hits.length) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, m = Math.hypot(x - C.x, y - C.y); if (m > C.r || m < 6) return; var g = ((ang(x, y) + 90 - turn) % 360 + 720) % 360, i = Math.floor(g / 360 * d.hits.length); d.hits = d.hits.filter(function (h, j) { return j !== i; }); did(); scratch(true); X.say(X.askFor()); X.draw(); st.changed(); });
        }
        var U = 3.9, tx = 19, ty = [47, 70];
        if (k === 'tape') {
          [[1, 'n1', 's1', KICK], [2, 'n2', 's2', SNARE]].forEach(function (t) { var y = 97 + (t[0] - 1) * 13, q = [X.key('more' + t[0], '+ box', 34, 26, false, 'One more box', function () { d[t[1]] = d[t[1]] >= 5 ? 1 : d[t[1]] + 1; did(); hit(t[0] === 1 ? 'kick' : 'snare'); roll(2); }, 4.4, y, 11), X.key('size' + t[0], '↔ longer box', 73, 46, false, 'Make each box longer', function () { d[t[2]] = d[t[2]] >= 5 ? 1 : d[t[2]] + 1; did(); sound('tick'); roll(2); }, 4.4, y, 11)]; q.forEach(function (b) { b.el.firstChild.style.background = t[3]; b.el.firstChild.style.color = DARK; });
            K.touch(st, { x: tx - 2, y: ty[t[0] - 1] - (t[0] === 1 ? 14 : 8), w: 82, h: 22, z: 8, dir: 'h', on: live, at: function () { return [Math.min(97, tx + d[t[2]] * U), ty[t[0] - 1] + (t[0] === 1 ? -9.6 : 9.6)]; }, value: function () { return d[t[2]]; }, want: function (x) { return clip(Math.round((x - tx) / U), 1, 5); }, set: function (v) { d[t[2]] = v; did(); sound('tick'); roll(2); X.say(X.askFor()); X.draw(); st.changed(); } }); });
        }
        if (k === 'fill') {
          X.key('down', '− 1 each', 25, 40, false, 'One less in every box', function () { if (d.each < 2) { sound('no'); return; } d.each -= 1; did(); sound('tick'); }, 4.4, 95, 11); X.key('up', '+ 1 each', 75, 40, true, 'One more in every box', function () { if (d.each >= 9) { sound('no'); return; } d.each += 1; did(); hit('hat'); hit('kick'); }, 4.4, 95, 11);
          K.touch(st, { x: 4, y: 32, w: 66, h: 48, z: 8, on: live, scrub: { x: ['down', 'up'], y: ['down', 'up'] }, per: 7, tap: function (x, y) { var n = Math.abs(y - 46) < 8 ? r.a : Math.abs(y - 70) < 8 ? r.b : 0; return n && x > 3 && x < 7 + n * 11.4 ? 'up' : null; } });
        }
        var lx = 8, lw = 80 / (r.to || 12);
        if (k === 'line') {
          X.key('wider', '↔ stretch the snare line', 38, 68, true, 'Stretch the snare line', function () { d.q = d.q >= 6 ? 1 : d.q + 1; did(); hit('snare'); roll(1); }, 4.2, 97.5, 10.4);
          K.touch(st, { x: 3, y: 62, w: 94, h: 18, z: 8, dir: 'h', on: live, at: function () { return [Math.min(97, lx + r.b * d.q * lw / 2), 70]; }, value: function () { return d.q; }, want: function (x) { return clip(Math.round((x - lx) / (r.b * lw / 2)), 1, 6); }, set: function (v) { d.q = v; did(); hit('snare'); roll(1); X.say(X.askFor()); X.draw(); st.changed(); } });
        }
        // ---------- the drawing
        var panel = function (x, y, w, h) { return D.rect(x, y, w, h, '#0b0b0b', 2.6, 'opacity=".72" stroke="rgba(255,255,255,.16)" stroke-width=".4"'); }, cap = function (x, y, t, size, c, a) { return K.txt(x, y, t, size, c || T.ink, a); };
        var pad = function (x, y, w, h, c, lit) { return D.rect(x, y + 0.8, w, h, lit ? P.dark(c, 0.5) : '#000000', 1.6) + D.rect(x, y, w, h, lit ? c : '#3a3634', 1.6) + (lit ? D.rect(x + 1, y + 1, w - 2, 1.6, '#ffffff', 0.8, 'opacity=".55"') : D.rect(x + 0.4, y + 0.4, w - 0.8, h - 0.8, 'none', 1.4, 'stroke="rgba(255,255,255,.12)" stroke-width=".4"')); };
        var dot = function (x, y, v, q) { return D.circ(x, y, q || 2.5, COL[v]) + K.txt(x, y + (q || 2.5) * 0.48, v.charAt(0).toUpperCase(), (q || 2.5) * 1.3, DARK); };
        var tag = function (x, y, w, name, v, c) { return D.rect(x - w / 2, y - 7, w, 14, 'rgba(255,255,255,.07)', 2.6, 'stroke="' + c + '" stroke-width=".8"' + (v === '' ? ' stroke-dasharray="2 1.4"' : '')) + (v === '' ? K.txt(x, y + 2, '?', 6, 'rgba(255,255,255,.4)') : '') + K.txt(x, y - 8.8, name, 4, c); };
        var head = function (i) { // the playhead, on its own layer
          if (k === 'make' || k === 'label') return D.rect(gx(i) - 0.2, 36.6, 9.9, 27, '#ffffff', 1.8, 'opacity=".2"') + D.poly([[gx(i) + 2.8, 34.4], [gx(i) + 6.6, 34.4], [gx(i) + 4.7, 36.6]], '#ffffff'); if (k === 'tape') return D.rect(tx + i * U, 38, 0.9, 42, '#ffffff', 0.4); if (k === 'line') return D.rect(lx + i * lw / 2 - 0.4, 40, 0.9, 40, '#ffffff', 0.4);
          var h = disc(), n = h.length, a = (i + 0.5) / n * Math.PI * 2 - Math.PI / 2 + turn * Math.PI / 180; return D.circ(C.x + Math.cos(a) * C.r * 0.86, C.y + Math.sin(a) * C.r * 0.86, 2.6, '#ffffff', 'opacity=".95"'); };
        var record = function (h, all) {
          var s = D.circ(C.x, C.y + 1.2, C.r + 1.4, 'rgba(0,0,0,.5)') + D.circ(C.x, C.y, C.r + 1, '#0a0a0a'), n = h.length, i, g; s += '<g transform="rotate(' + turn + ' ' + C.x + ' ' + C.y + ')">'; if (!n) s += D.circ(C.x, C.y, C.r, '#2c2927') + K.txt(C.x, C.y - 12, 'blank', 4.4, 'rgba(255,255,255,.5)');
          for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2 - Math.PI / 2, b = (i + 1) / n * Math.PI * 2 - Math.PI / 2, m = (a + b) / 2, q = frac(a, b); s += n === 1 ? D.circ(C.x, C.y, C.r, COL[h[0]]) : '<path d="M' + C.x + ' ' + C.y + 'L' + (C.x + q[0] * C.r).toFixed(2) + ' ' + (C.y + q[1] * C.r).toFixed(2) + 'A' + C.r + ' ' + C.r + ' 0 ' + q[4] + ' 1 ' + (C.x + q[2] * C.r).toFixed(2) + ' ' + (C.y + q[3] * C.r).toFixed(2) + 'Z" fill="' + COL[h[i]] + '" stroke="#0a0a0a" stroke-width=".8" stroke-linejoin="round"/>'; s += K.txt(C.x + Math.cos(m) * C.r * 0.68, C.y + Math.sin(m) * C.r * 0.68 + 1.8, h[i].charAt(0).toUpperCase(), n > 11 ? 4 : 5, DARK); }
          for (g = 0.5; g < 1; g += 0.12) s += D.circ(C.x, C.y, C.r * g, 'none', 'stroke="rgba(0,0,0,.22)" stroke-width=".35"'); s += D.circ(C.x, C.y, 6.6, '#ffffff') + D.circ(C.x, C.y, 1, '#0a0a0a') + D.circ(C.x, C.y, 5.2, 'none', 'stroke="' + SNARE + '" stroke-width=".8"') + D.line(C.x, C.y - 5.2, C.x, C.y - 2.4, DARK, 0.7) + '</g>';
          return s + (all && n ? D.circ(C.x, C.y, C.r + 2.6, 'none', 'stroke="#ffffff" stroke-width="1.1" stroke-dasharray="3 1.6"') : '') + D.path('M' + (C.x + C.r + 5.4) + ' ' + (C.y - C.r + 1) + 'L' + (C.x + C.r + 4) + ' ' + (C.y - 4) + 'L' + (C.x + C.r * 0.9) + ' ' + (C.y + 2), 'none', 'stroke="#d8d3cb" stroke-width="1.4"') + D.circ(C.x + C.r + 5.4, C.y - C.r + 1, 2.6, '#d8d3cb') + D.rect(C.x + C.r * 0.9 - 2, C.y + 0.6, 3.4, 3.4, '#ffffff', 0.7);
        };
        var stat = function (y, name, n, c) { return D.rect(70, y, 27, 11.4, 'rgba(255,255,255,.07)', 2.2, 'stroke="' + c + '" stroke-width=".7"') + K.txt(72.4, y + 7.6, name, 4, c, 'start') + K.txt(95, y + 8.2, n, 6.4, T.ink, 'end'); };
        var crowd = function () { var n = 4 + X.index * 2 + (X.won() ? 3 : 0); return '<g opacity=".95">' + P.crowd(0, 121.6 - (X.won() ? 1.5 : 0), 100, n, X.won(), 9 + X.index) + '</g>'; };
        var art = {
          make: function () {
            var s = panel(2, 34, 96, 32), v0 = k === 'label' ? { kick: given[0], snare: given[1] } : d; ['kick', 'snare'].forEach(function (v) { s += cap(10, GY[v] + 0.4, v, 4.2, COL[v]) + (help() || k === 'make' ? cap(10, GY[v] + 5, '× ' + v0[v].length, 3.8, T.soft) : ''); for (var i = 0; i < 8; i++) s += pad(gx(i) + 0.2, GY[v] - 5.6, 8.9, 10.6, COL[v], v0[v].indexOf(i) >= 0); });
            if (k === 'label') return s + tag(31, 90, 24, MANY[r.first], d.slot[0], COL[r.first]) + tag(69, 90, 24, MANY[r.second], d.slot[1], COL[r.second]) + K.txt(50, 92.4, 'to', 5.6, T.ink);
            // the hits, packed into groups of a and b
            var a = r.kicks / r.times, b = r.snares / r.times, kn = d.kick.length, sn = d.snare.length, g = help() ? Math.min(Math.floor(kn / a), Math.floor(sn / b)) : 0, x = 6, i, j, w = (a + b) * 5.4 + 4, rest = [], step = 5.4, y = 82; s += panel(2, 69, 96, 28);
            for (i = 0; i < g; i++) { if (x + w > 97) { x = 6; y += 11; } s += '<g class="k-pop">' + D.rect(x, y - 5, w, 9.6, 'rgba(255,255,255,.1)', 3, 'stroke="#ffffff" stroke-width=".7"'); for (j = 0; j < a + b; j++) s += dot(x + 4.7 + j * 5.4, y - 0.2, j < a ? 'kick' : 'snare'); s += '</g>'; x += w + 2; }
            for (i = g * a; i < kn; i++) rest.push('kick'); for (i = g * b; i < sn; i++) rest.push('snare'); if (rest.length * step > 97 - x && g) { x = 6; y += 11; } if (rest.length > 14) step = 5; rest.forEach(function (v, n) { s += '<g opacity="' + (help() ? 0.6 : 1) + '">' + dot(x + 3 + n * step, y - 0.2, v, 2.3) + '</g>'; });
            return s + cap(5, 74.6, !kn && !sn ? 'your hits land here' : help() ? (g ? (g === 1 ? '1 group of ' : g + ' groups of ') + a + ' and ' + b : 'no full group yet') + (rest.length && g ? ', ' + rest.length + ' left over' : '') : 'your hits', 3.9, T.soft, 'start');
          },
          disc: function () { var h = disc(), c = function (v) { return h.filter(function (q) { return q === v; }).length; }, s = record(h, true); s += stat(33, MANY[r.first], c(r.first), COL[r.first]) + stat(47, MANY[other(r.first)], c(other(r.first)), COL[other(r.first)]) + (r.hats ? stat(61, 'hats', c('hat'), HAT) : '') + stat(r.hats ? 75 : 66, 'all hits', h.length, '#ffffff'); if (!r.hats) s += D.path('M83.500 59.600v5', 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1 1"'); return s + (h.length ? K.txt(83.5, r.hats ? 98.6 : 96, MANY[r.first] + ' to all', 3.7, T.soft) + K.txt(83.5, r.hats ? 94 : 91, c(r.first) + ' to ' + h.length, 6, KICK) : ''); },
          spin: function () { var s = record(disc(), help() && r.second === 'all'); s += cap(82, 41, 'drag to', 4, T.soft) + cap(82, 46, 'scratch', 4, T.soft) + D.path('M74 54q8 7 16 0m-3.500 -.500l3.500 .500 -.500 3.500', 'none', 'stroke="' + T.soft + '" stroke-width="1"') + (help() ? dot(74, 68, 'kick') + cap(79, 69.6, 'kick', 4, KICK, 'start') + dot(74, 75, 'snare') + cap(79, 76.6, 'snare', 4, SNARE, 'start') : ''); return s + tag(31, 93.6, 24, MANY[r.first], d.slot[0], COL[r.first]) + tag(69, 93.6, 24, MANY[r.second], d.slot[1], r.second === 'all' ? '#ffffff' : COL[r.second]) + K.txt(50, 96, 'to', 5.6, T.ink); },
          tape: function () {
            var s = panel(2, 33, 96, 50), same = d.s1 === d.s2, i; [[d.n1, d.s1, KICK, 'kicks', ty[0]], [d.n2, d.s2, SNARE, 'snares', ty[1]]].forEach(function (t) { s += cap(10, t[4] + 1.4, t[3], 4.2, t[2]); for (i = 0; i < t[0]; i++) s += D.rect(tx + i * t[1] * U + 0.25, t[4] - 6, t[1] * U - 0.5, 12, t[2], 1.2, 'stroke="#0b0b0b" stroke-width=".5"') + D.path('M' + (tx + i * t[1] * U + t[1] * U / 2) + ' ' + (t[4] - 2.6) + 'v5.200', 'none', 'stroke="#0b0b0b" stroke-width=".9" opacity=".35"'); });
            for (i = 0; i <= 19; i++) s += D.line(tx + i * U, 58, tx + i * U, i % 5 ? 59.4 : 60.4, 'rgba(255,255,255,.35)', 0.3); if (help()) s += D.line(tx, ty[0] + 7, tx + d.s1 * U, ty[0] + 7, '#ffffff', 0.8) + D.line(tx, ty[1] - 7, tx + d.s2 * U, ty[1] - 7, '#ffffff', 0.8) + cap(tx + Math.max(d.s1, d.s2) * U + 3, 59.4, same ? 'same size box' : 'not the same size', 3.9, same ? T.good : T.warn, 'start'); return s;
          },
          fill: function () {
            var s = panel(2, 30, 96, 56), i, w = 10.6, row = function (n, y, v, name) { var o = cap(5, y - 8.4, name, 4.2, COL[v], 'start'); for (i = 0; i < n; i++) o += D.rect(5 + i * (w + 0.8), y - 6, w, 12, COL[v], 1.4) + K.txt(5 + i * (w + 0.8) + w / 2, y + 2.2, d.each, 6, DARK); return o; }; s += row(r.a, 46, 'kick', 'kicks: ' + r.a + (r.a > 1 ? ' boxes' : ' box')) + row(r.b, 70, 'snare', 'snares: ' + r.b + (r.b > 1 ? ' boxes' : ' box'));
            var t = r.a * d.each; s += K.txt(68, 48, '=', 6, T.ink) + K.txt(82, 48.4, t, 8, t === r.total ? T.good : T.ink) + cap(82, 38, 'want ' + r.total, 3.9, t === r.total ? T.good : T.soft) + K.txt(68, 72, '=', 6, T.ink) + tag(82, 70, 21, 'in all', d.slot[0], SNARE); return s;
          },
          line: function () {
            var s = panel(2, 32, 96, 49), i, y1 = 50, y2 = 70, u2 = d.q * lw / 2, good = d.q === r.q, end = lx + 80; for (i = 1; i * r.a <= r.to; i++) { var xk = lx + i * r.a * lw, xs = lx + i * r.b * u2, near = Math.abs(xk - xs) < 0.1; if (xs <= end + 0.1) s += D.line(xk, y1 + 2, xs, y2 - 2, near ? '#ffffff' : 'rgba(255,255,255,.35)', near ? 1 : 0.6, near ? '' : 'stroke-dasharray="1.4 1.2"'); }
            s += cap(4, 38.6, 'kicks', 4.2, KICK, 'start') + cap(4, 65.4, 'snares', 4.2, SNARE, 'start') + D.line(lx, y1, end + 4, y1, KICK, 1.2) + D.line(lx, y2, end + 4, y2, SNARE, 1.2); for (i = 0; i <= r.to; i++) { var big = i % r.a === 0; s += D.line(lx + i * lw, y1 - (big ? 2.4 : 1.4), lx + i * lw, y1 + (big ? 2.4 : 1.4), KICK, big ? 1 : 0.5) + (big ? K.txt(lx + i * lw, y1 - 4.2, i, 4.4, KICK) : ''); }
            for (i = 0; lx + i * u2 <= end + 0.2; i++) { var b2 = i % r.b === 0, last = Math.abs(lx + i * u2 - end) < 0.2; s += D.line(lx + i * u2, y2 - (b2 ? 2.4 : 1.4), lx + i * u2, y2 + (b2 ? 2.4 : 1.4), SNARE, b2 ? 1 : 0.5); if (b2 && !(last && good) && (u2 * r.b > 5 || i / r.b % 2 === 0)) s += K.txt(lx + i * u2, y2 + 6.6, i, 4.4, SNARE); }
            s += D.rect(end - 0.6, y1 - 9.6, 1.2, y2 - y1 + 12, 'rgba(255,255,255,.4)', 0.5); return s + D.path('M88 76.600v3', 'none', 'stroke="#ffffff" stroke-width=".8"') + D.rect(78.6, 81.6, 18.8, 14, 'rgba(255,255,255,.1)', 2.6, 'stroke="' + SNARE + '" stroke-width=".8"' + (d.slot[0] === '' ? ' stroke-dasharray="2 1.4"' : '')) + (d.slot[0] === '' ? K.txt(88, 90.6, '?', 6, 'rgba(255,255,255,.5)') : '');
          }
        }; art.label = art.make;
        return {
          draw: function () {
            var s = '', c; if (!X.started()) { c = taps === 2 ? SNARE : KICK; s += P.glow(50, 62, 44, c, 0.2 + taps * 0.12) + D.rect(24, 40, 52, 52, '#000000', 7) + D.rect(24, 37, 52, 52, taps ? c : '#3a3634', 7, 'stroke="' + KICK + '" stroke-width="' + (taps ? 0 : 1) + '"') + D.rect(27, 39.6, 46, 4, '#ffffff', 2, 'opacity=".3"') + (X.step() === 1 || taps ? D.pic(X.pick(), 50, 60, 24) : K.txt(50, 67, '1, 2, 3', 9, 'rgba(255,255,255,.4)')) + (X.step() === 1 ? K.txt(50, 83, taps ? ['', 'boom', 'clap', 'yes'][taps] : 'hit me', 5.6, taps ? DARK : T.ink) : ''); V.set(crowd() + s); return; }
            V.set(crowd() + art[k]());
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var at = function (id, y) { var q = st.sprites[id]; return q ? [q.x + 3, q.y + (y || 6)] : null; }, i, c, w = function (v, z) { var q = chips[r.chips.indexOf(v)]; return q && q.zone !== z ? [q.x + 3, q.y + 6] : null; };
            if (k === 'make') return d.kick.length < r.kicks ? at('kick' + [0, 2, 4, 6, 1, 3, 5, 7].filter(function (n) { return d.kick.indexOf(n) < 0; })[0]) : d.snare.length < r.snares ? at('snare' + [1, 3, 5, 7, 0, 2, 4, 6].filter(function (n) { return d.snare.indexOf(n) < 0; })[0]) : null; if (k === 'label' || k === 'spin') return w(r.ans[0], 'one') || w(r.ans[1], 'two');
            if (k === 'disc') { c = d.hits.filter(function (h) { return h === r.first; }).length; return c < r.a ? at('add' + r.first) : d.hits.length < r.b ? at('add' + (r.hats && d.hits.indexOf('hat') < 0 ? 'hat' : other(r.first))) : d.hits.length > r.b ? at('back') : null; }
            if (k === 'tape') return d.n1 !== r.a ? at('more1') : d.n2 !== r.b ? at('more2') : d.s1 !== d.s2 ? at(d.s1 < d.s2 ? 'size1' : 'size2') : null; if (k === 'fill') return d.each !== r.each ? at(d.each < r.each ? 'up' : 'down') : w(r.ans, 'one'); return d.q !== r.q ? at('wider') : w(r.ans, 'one');
          },
          begin: function () { if (k === 'label' || k === 'spin') roll(2); },
          miss: function () {
            shown = true; hit('off'); fx.shake(st, 1); roll(2); var seatOff = d.slot && r.ans && d.slot[0] !== r.ans;
            X.say(k === 'make' ? (d.kick.length === r.snares && d.snare.length === r.kicks ? 'Close, but swapped. The order of the words matters.' : 'Some hits are left without a group. Check both counts.') : k === 'label' ? 'The label does not match the beat. Count again, in order.' : k === 'disc' ? 'Listen to it go round. Count all the slices.' : k === 'spin' ? (r.second === 'all' ? 'All hits means the whole record.' : 'Two parts only. Leave the whole out of it.') : k === 'tape' ? (d.s1 !== d.s2 ? 'The drummers drift apart. Boxes need one size.' : 'Same size boxes, good. Now check how many.') : k === 'fill' ? (d.each !== r.each ? 'The kick boxes must hold ' + r.total + ' in all.' : 'The boxes are right. Add up the snare boxes.') : d.q !== r.q ? 'Off beat. The ' + r.b + ' must sit under the ' + r.a + '.' : seatOff ? 'The lines match. Now read below ' + r.to + '.' : 'Not quite. Look again.');
            X.later(5200, function () { shown = false; X.say(X.askFor()); });
          },
          win: function () {
            L.on = 0; W.set(''); var last = X.index === X.total - 1, c = [KICK, SNARE, '#ffffff', HAT], i; if (!X.demo) song(X.index, last ? 2 : 1, X.memo.kind, beat); ['clear', 'loop', 'back', 'addkick', 'addsnare', 'addhat', 'more1', 'more2', 'size1', 'size2', 'up', 'down', 'wider'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); chips.forEach(function (q) { q.lock(); if (!q.zone) q.hide(); });
            fx.flash(st, 'rgba(230,255,58,.8)'); fx.punch(st, 50, 60, 1.08); for (i = 0; i < 6; i++) (function (n) { X.sk.after(60 + n * 340, function () { fx.boom(st, n % 2 ? 'ring' : 'spark', [50, 20, 80, 34, 66, 50][n], [60, 50, 50, 76, 76, 44][n], { n: 22, size: 1.4, colors: c }); }); })(i); fx.boom(st, 'confetti', 50, 100, { n: 60, colors: c });
            X.say(last ? 'That is a whole track. The neighbors have questions.' : ['Drums are in. Bass is next.', 'Bass is in. The floor noticed.', 'Chords are in. Now it is a song.', 'Lead is in. One more take.'][X.index % 4]); if (last) fx.finale(X, c);
          }
        };
      }
    });
  });
})();
