/* Sidekick game shell: feelings. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, D = K.D, P = K.P, fx = K.fx;

  /* ------------------------------------------------------------------ feelings
     Feelings HQ, for reading how a character feels. Three or four short lines tell what happened. The child of the story stands in the
     big window with a blank face. The finger pulls the brows and the mouth until the face feels what the story says, and the
     whole room takes the color of that feeling. Then the child paints the lines that SHOW it, and the body does what a painted
     line says: the lip shakes, a tear runs, a foot stomps. So the face and the clues are seen together.
     A face that does not fit falls off. A painted line that only tells what happened sends its thing up: "I am just a cake. I feel nothing!"

       who: '👧', name: 'Mia'
       parts: ['Mia dropped her big pink cake.', 'Her lip shook.', 'A tear ran down her cheek.']
       feel: 'sad', clues: [2, 3]              the feeling, and the lines that show it (counted from 1)
       feels: ['happy', 'sad', 'mad', 'sleepy']  feelings this round is about (default: happy, sad, mad, scared). `feel` and `trap.feel` are in it
       trap: { feel: 'sad', clues: [1, 2, 3] }   the known slip. `clues: []` is allowed: right feeling, no proof
       acts: [['🎂', 'a cake'], 'lip', 'tear']   optional, one for each line: what the body does (lip tear shake hold clap jump stomp arms doze yawn gasp tall grin
                                                 hug still slam throw alone stare back rub droop frown wiggle), or the thing a line is only about
     tell: ['...', '...', '...']             what a tutor says about this one: a line for each clue, then one for the feeling

     Round keys: who, name, parts (3 or 4 lines), feel, clues, feels, acts, trap, tell, teach, ask, why, win, say, hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), workers (six emoji).
     Feelings the shell can show: happy, sad, mad, scared, surprised, sleepy. */
  var INK = '#2c2145', FEELS = ['happy', 'sad', 'mad', 'scared', 'surprised', 'sleepy'];
  // the face: brows 1 pulled down, 2 flat, 3 up in the middle, 4 high; mouth 1 wide open, 2 down, 3 flat, 4 smile. What it says:
  var SAYS = { 1: ['', 'mad', 'mad', 'mad', 'sneaky'], 2: ['', 'sleepy', 'sad', '', 'happy'], 3: ['', 'scared', 'sad', 'scared', 'shy'], 4: ['', 'surprised', 'puzzled', 'puzzled', 'happy'] }, MAKE = { happy: [2, 4], sad: [3, 2], mad: [1, 2], scared: [3, 1], surprised: [4, 1], sleepy: [2, 1] };
  var ROOM = { '': ['#8f8aa8', '#5d5878'], happy: ['#ffe27a', '#ffb03a'], sad: ['#8cc8f5', '#3a6fb8'], mad: ['#ff9d6b', '#d3352f'], scared: ['#b79cf0', '#4b2f8f'], surprised: ['#ffc2dd', '#ff6fa8'], sleepy: ['#7c86d8', '#2b2f72'], sneaky: ['#a9d98a', '#4d8f4a'], shy: ['#ffd0c0', '#f08f7e'], puzzled: ['#a8e0d8', '#3f9a93'] };
  var GIFT = { happy: ['🎉', 'Let’s dance!'], sad: ['🧸', 'Here is a hug.'], mad: ['🎈', 'Breathe in. Breathe out.'], scared: ['🔦', 'I am right here.'], surprised: ['🎁', 'What a surprise!'], sleepy: ['🌙', 'Good night.'] };
  var KIDS = [['#f1bd93', '#5a2f1c'], ['#a96b43', '#1f1720'], ['#f6d0ae', '#d98a35'], ['#7d4a30', '#17121a'], ['#e3a77c', '#2b1a16']], TOPS = ['#ff7b6b', '#3fb0c9', '#ffb52e', '#7a6bdc', '#5cbf72'];
  var arc = function (d, c, w, more) { return D.path(d, 'none', 'stroke="' + (c || INK) + '" stroke-width="' + (w || 1) + '" ' + (more || '')); };
  // what a line means when the round does not say it
  var READ = [[/tear|cried|cry/, 'tear'], [/lip/, 'lip'], [/knee|shook|shak|trembl/, 'shake'], [/held|grab|hand/, 'hold'], [/clap/, 'clap'], [/jump|danc/, 'jump'], [/stomp/, 'stomp'], [/arms/, 'arms'], [/yawn/, 'yawn'], [/eyes/, 'doze'], [/gasp|fell open/, 'gasp'], [/tall/, 'tall'], [/grin|smil|laugh/, 'grin'], [/hug/, 'hug'], [/still|froze/, 'still'], [/slam/, 'slam'], [/threw/, 'throw'], [/alone/, 'alone'], [/star/, 'stare'], [/back/, 'back'], [/head/, 'droop'], [/frown/, 'frown']];
  // moves of the body: [group, frames, ms, overlay]. Drawn around the head at (0, 0), feet at (0, 40)
  var ACTS = {
    lip: ['mouth', ['translateX(-.7px)', 'translateX(.7px)'], 140, ''], tear: ['', null, 0, D.path('M-6.500 3q-1.800 3.200 0 4.200 1.800 -1 0 -4.200zM6.500 6q-1.800 3.200 0 4.200 1.800 -1 0 -4.200z', '#5cc4ff', 'stroke="#2a7fc0" stroke-width=".4"') + '<g class="k-fall" style="animation-duration:1.4s;animation-iteration-count:infinite">' + [-6.500, 6.500].map(function (x) { return D.path('M' + x + ' 3.500q-2.200 4 0 5.200 2.200 -1.200 0 -5.200z', '#5cc4ff', 'stroke="#2a7fc0" stroke-width=".4"'); }).join('') + '</g>'],
    shake: ['legs', ['translateX(-.9px)', 'translateX(.9px)'], 110, arc('M-9 33q-1.500 1.500 0 3M9 33q1.500 1.500 0 3', '#ffffff', 0.900)], hold: ['', null, 0, D.rect(12, 21, 15, 5.500, '#5a7bd0', 2.600, 'stroke="' + INK + '" stroke-width=".6"') + D.circ(12, 23.800, 3.400, '#e3a77c', 'stroke="' + INK + '" stroke-width=".6"')], clap: ['clap', ['scale(1)', 'scale(1.250)'], 200, '<g data-n="clap" style="transform-box:fill-box;transform-origin:center">' + D.pic('👏', 0, 24, 10) + '</g>'],
    jump: ['all', ['translateY(0px)', 'translateY(-4px)'], 260, ''], stomp: ['foot', ['translateY(-3.500px)', 'translateY(0px)'], 240, arc('M9 40l3 -1.500M9.500 37l3 -2.500M-9 40l-3 -1.500', '#ffe14d', 1)], arms: ['', null, 0, 'cross'], doze: ['', null, 0, 'shut'], yawn: ['mouth', ['scale(1)', 'scale(1.250)'], 900, '<g class="k-bob">' + K.txt(20, -9, 'Yaaawn', 4.600, '#ffffff') + '</g>'],
    gasp: ['head', ['translateY(0px)', 'translateY(-1.200px)'], 200, arc('M19 -6l4 -2M19.500 0h4.500M-19 -6l-4 -2M-19.500 0h-4.500', '#ffffff', 1.200)], tall: ['all', ['scaleY(1)', 'scaleY(1.050)'], 700, D.pic('🏅', 0, 25, 7)], grin: ['', null, 0, '<g class="k-glow">' + D.pic('✨', 11, 9, 6) + D.pic('✨', -11, 11, 4.500) + '</g>'], hug: ['', null, 0, '<g class="k-bob">' + D.pic('👩', 21, 21, 14) + D.pic('💗', 12, 10, 5) + '</g>'],
    still: ['', null, 0, arc('M-22 -10v38M22 -10v38', '#ffffff', 0.700, 'stroke-dasharray="1.500 2"')], slam: ['door', ['rotate(-3deg)', 'rotate(3deg)'], 120, '<g data-n="door" style="transform-box:fill-box;transform-origin:center">' + D.pic('🚪', 23, 24, 15) + '</g>' + K.txt(23, 14, 'BAM!', 4.600, '#ffe14d')], throw: ['', null, 0, '<g transform="rotate(150 -22 35)">' + D.pic('🎩', -22, 35, 9) + '</g>' + arc('M-15 22q-5 1 -7 7', '#ffffff', 0.800)], alone: ['', null, 0, D.pic('🪑', -22, 33, 9) + D.pic('🪑', 22, 33, 9)],
    stare: ['', null, 0, arc('M9 -1h11', '#ffffff', 0.700, 'stroke-dasharray="1.200 1.200"') + D.pic('🪑', 24, 8, 8)], food: ['', null, 0, D.pic('🍲', 13, 29, 9)], back: ['all', ['translateX(0px)', 'translateX(-3px)'], 700, arc('M17 26h5M17 30h7M17 34h5', '#ffffff', 0.900)], rub: ['fists', ['translateY(-.7px)', 'translateY(.9px)'], 220, 'fists'], droop: ['head', ['rotate(5deg)', 'rotate(13deg)'], 900, ''], frown: ['', null, 0, arc('M-1.500 -8v3M1.500 -8v3', INK, 0.900)], wiggle: ['head', ['rotate(-2deg)', 'rotate(2deg)'], 300, '']
  };
  // the child. o: skin, hair, top, style (0 long, 1 short, 2 curls), b brows, m mouth, on: painted acts, blank (no brows, no mouth)
  function kid(o) {
    var f = SAYS[o.b][o.m], sk = o.skin, hr = o.hair, on = o.on || [], has = function (a) { return on.indexOf(a) >= 0; }, st = 'stroke="' + INK + '" stroke-width=".8"', shut = has('doze') || o.shut, wide = o.b === 4 || f === 'scared', g = function (n, s, org) { return '<g data-n="' + n + '" style="transform-box:fill-box;transform-origin:' + (org || '50% 50%') + '">' + s + '</g>'; }, s = '', h = '';
    var legs = g('legs', D.line(-4, 31, -4, 38, INK, 5) + D.line(-4, 31, -4, 37.500, '#4a63b5', 3.600) + D.oval(-5, 39, 4, 1.900, INK) + g('foot', D.line(4, 31, 4, 38, INK, 5) + D.line(4, 31, 4, 37.500, '#4a63b5', 3.600) + D.oval(5, 39, 4, 1.900, INK)));
    var arms = has('arms') ? D.path('M-8 20q8 7 15 3.500M8 20q-8 7 -15 3.500', 'none', 'stroke="' + INK + '" stroke-width="5.200"') + D.path('M-8 20q8 7 15 3.500', 'none', 'stroke="' + P.dark(o.top, 0.100) + '" stroke-width="3.800"') + D.path('M8 20q-8 7 -15 3.500', 'none', 'stroke="' + P.light(o.top, 0.200) + '" stroke-width="3.800"') : (has('hold') ? [[-1, -12, 27], [1, 11, 23]] : has('jump') || has('tall') ? [[-1, -15, 12], [1, 15, 12]] : [[-1, -12, 27], [1, 12, 27]]).map(function (a) { return D.line(a[0] * 7.500, 20, a[1], a[2], INK, 5) + D.line(a[0] * 7.500, 20, a[1], a[2], o.top, 3.600) + D.circ(a[1], a[2], 2.300, sk, 'stroke="' + INK + '" stroke-width=".7"'); }).join('');
    s += legs + D.path('M-8.500 33q-1.500 -17 8.500 -17t8.500 17z', o.top, st) + arms;
    // the head
    if (o.style === 0) h += D.path('M-17.500 14C-22 -10 -14 -19 0 -19S22 -10 17.500 14Q14 17 11 14h-22Q-14 17 -17.500 14z', hr, st); if (o.style === 2) h += [[-13, -9, 7], [13, -9, 7], [-7, -15, 7.500], [7, -15, 7.500], [0, -17, 7.500], [-16, -1, 5.500], [16, -1, 5.500]].map(function (c) { return D.circ(c[0], c[1], c[2], hr, st); }).join('');
    h += D.circ(-16, 1, 3, sk, st) + D.circ(16, 1, 3, sk, st) + D.oval(0, 0, 16, 15.800, sk, st) + (o.style === 1 ? D.path('M-16 -2q-1.500 -16 16 -16.500t16 16.500q-3 -7 -8 -8.500 -9 3 -15 0 -6 2 -9 8.500z', hr, st) : o.style === 0 ? D.path('M-15.800 -1q0 -14.500 15.800 -14.800t15.800 14.800q-4 -8 -11 -10 -6 6 -20.600 10z', hr) : D.path('M-15 -5q3 -9.500 15 -10t15 10q-7 -5 -15 -5t-15 5z', hr));
    h += D.oval(-10.500, 5.500, 2.800, 1.700, '#ff8f8f', 'opacity=".5"') + D.oval(10.500, 5.500, 2.800, 1.700, '#ff8f8f', 'opacity=".5"') + arc('M-.8 2.600q.8 .9 1.600 0', P.dark(sk, 0.350), 0.700);
    h += [-1, 1].map(function (q) { var x = q * 6.200, r = wide ? 4 : 3.400; if (shut || (f === 'happy' && o.m === 4 && o.joy)) return arc('M' + (x - 3) + ' -.6q3 ' + (shut ? 2.600 : -4) + ' 6 0', INK, 1.200); var lid = f === 'sleepy' ? 0.550 : f === 'mad' || f === 'sneaky' ? 0.250 : 0; return D.circ(x, -0.800, r, '#ffffff', 'stroke="' + INK + '" stroke-width=".7"') + D.circ(x + (has('stare') ? 1.200 : 0), -0.600, wide ? 1.500 : 2, INK) + D.circ(x + 0.700, -1.400, 0.600, '#fff') + (lid ? D.path('M' + (x - r - 0.400) + ' ' + (-0.800) + 'a' + (r + 0.400) + ' ' + (r + 0.400) + ' 0 0 1 ' + (2 * r + 0.800) + ' 0v' + (lid > 0.400 ? 0.600 : -0.800) + 'h' + -(2 * r + 0.800) + 'z', P.dark(sk, 0.080), 'stroke="' + INK + '" stroke-width=".6"') : ''); }).join('');
    if (!o.noBrow) h += [-1, 1].map(function (q) { return o.b === 4 ? arc('M' + q * 2.800 + ' -9.400q' + q * 3.500 + ' -4.200 ' + q * 7 + ' -.4', hr, 2) : D.line(q * 2.700, [0, -4.300, -7, -9.900][o.b], q * 9.700, [0, -8.700, -7, -6.400][o.b], hr, 2.100); }).join('');
    if (o.noBrow && o.holes) h += '<g class="k-glow">' + [-1, 1].map(function (q) { return D.line(q * 2.700, -7.500, q * 9.700, -7.500, '#ffffff', 1.200, 'stroke-dasharray="1.300 1.700"'); }).join('') + '</g>'; if (o.noMouth && o.holes) h += '<g class="k-glow">' + D.oval(0, 9, 5, 3, 'none', 'stroke="#ffffff" stroke-width="1.200" stroke-dasharray="1.300 1.500"') + '</g>';
    if (!o.noMouth) h += g('mouth', o.m === 4 ? D.path('M-6 6.200q6 1.600 12 0q-.8 6.800 -6 6.800t-6 -6.800z', '#9c2740', st) + D.path('M-5.200 6.600q5.200 1.300 10.400 0l-.3 1.500q-5 1 -9.800 0z', '#fff') + D.oval(0, 11.600, 2.800, 1.100, '#ff8fa0') : o.m === 3 ? (o.b === 3 ? arc('M-5 9q1.700 -2 3.300 0t3.300 0 3.300 0', INK, 1.200) : arc('M-4 9h8', INK, 1.200)) : o.m === 2 ? (o.b === 1 ? D.path('M-5.500 11.500q5.500 -6.500 11 0z', '#ffffff', st) + D.line(-2, 9, -2, 11.400, INK, 0.500) + D.line(2, 9, 2, 11.400, INK, 0.500) : arc('M-5 11.200q5 -6 10 0', INK, 1.300)) : D.oval(0, 9.600, f === 'sleepy' ? 4.600 : 3.700, f === 'mad' ? 3.600 : 4.500, '#9c2740', st) + D.oval(0, 12.200, 2.300, 1.300, '#ff8fa0'));
    if (has('rub')) h += g('fists', D.circ(-7, 0, 4, sk, st) + D.circ(7, 0, 4, sk, st));
    return g('all', s + g('head', h, '50% 90%'), '50% 100%');
  }
  // the weather of a feeling, inside the round window
  var WX = { sad: function () { return [-26, -18, -9, 1, 10, 19, 27, -22, 5, 23].map(function (x, i) { return arc('M' + x + ' ' + (-26 + (i * 17) % 44) + 'l-1.500 6', '#e4f4ff', 0.900, 'class="k-fall" style="animation-duration:.9s;animation-iteration-count:infinite;animation-delay:-' + i * 0.130 + 's" opacity=".8"'); }).join(''); }, happy: function () { var s = '', i, a; for (i = 0; i < 12; i++) { a = i / 12 * Math.PI * 2; s += D.poly([[0, 0], [Math.cos(a) * 50, Math.sin(a) * 50], [Math.cos(a + 0.260) * 50, Math.sin(a + 0.260) * 50]], '#fff7c9', 'opacity=".6"'); } return '<g class="k-spin" style="animation-duration:30s">' + s + '</g>'; }, mad: function () { return [-28, -19, -10, 0, 10, 19, 28].map(function (x, i) { return D.path('M' + (x - 6) + ' 36q0 -14 6 -' + (26 + i % 3 * 7) + ' 6 14 6 ' + (26 + i % 3 * 7) + 'z', i % 2 ? '#ffd23f' : '#ff7a2e', 'class="k-bob" style="animation-duration:.5s;animation-delay:-' + i * 0.100 + 's" opacity=".85"'); }).join(''); }, scared: function () { return [-22, -8, 6, 20].map(function (y) { return arc('M-34 ' + y + 'q4.250 -5 8.500 0t8.500 0 8.500 0 8.500 0 8.500 0 8.500 0 8.500 0 8.500 0', '#e6dcff', 0.900, 'opacity=".55" class="k-shake" style="animation-iteration-count:infinite"'); }).join(''); }, surprised: function () { var s = '', i, a; for (i = 0; i < 18; i++) { a = i / 18 * Math.PI * 2; s += D.line(Math.cos(a) * 24, Math.sin(a) * 24, Math.cos(a) * 33, Math.sin(a) * 33, '#ffffff', 1.300); } return '<g class="k-glow">' + s + '</g>'; }, sleepy: function () { return D.circ(21, -18, 5, '#fff3c4') + D.circ(23, -19.500, 4.200, '#6a74c8') + [[-24, -14], [-15, -24], [27, 2], [-28, 6], [8, -28]].map(function (p) { return D.pic('⭐', p[0], p[1], 3.200, 'class="k-glow"'); }).join('') + K.txt(-20, 0, 'z', 4, '#fff') + K.txt(-24, -5, 'z', 5.500, '#fff'); } };

  K.look('feelings', { world: 'wall:#4a3f7a|none|0||bell|4', host: '🧑‍🚀', fx: 'bell', art: function (p) {
    var a = P.grad(['#4b4284', '#2f2a5e']), b = P.grad(['#7a6bb8', '#574a96']), i, s = a.def + b.def + D.rect(0, 0, 100, p.T, a.url), B = p.top + 116;
    for (i = 0; i < 6; i++) s += D.rect(i * 17 + 1, 3, 15, B - 6, '#ffffff', 2, 'opacity=".035"');
    // pipes with the six feelings in them
    ['#ffd23f', '#5cb8f5', '#ff6b5a', '#a98bf0', '#ff8fc0', '#6f7be0'].forEach(function (c, q) { var y = 13 + q * 2.300; s += D.path('M100 ' + y + 'H' + (30 + q * 4) + 'q-5 0 -5 4V24', 'none', 'stroke="' + c + '" stroke-width="1.500" opacity=".85"') + D.path('M100 ' + (y - 0.350) + 'H' + (30 + q * 4), 'none', 'stroke="#ffffff" stroke-width=".3" opacity=".5"'); });
    s += D.rect(0, B, 100, p.T - B, b.url) + D.rect(0, B, 100, 1.200, '#a798e0'); return s;
  } });

  S.shell.add('feelings', function (spec) {
    return K.build('feelings', spec, {
      picks: ['🤖', '🦊', '🐼', '🐸', '🦉', '🐨'], pickKey: 'workers', pickLabel: 'Pick this friend', lines: ['Who works here with you?', 'Press the big button! Tap 3 times.'], intro: 'Pick a friend. Press the button!',
      host: '🧑‍🚀', hostLabel: 'The desk chief', emoji: '💭', done: 'Feelings HQ is closed for the night!', last: 'Last one. You can do it!', height: 130, cheerAt: [50, 62], finale: 3600,
      read: function (o, name) {
        var feels = o.feels || ['happy', 'sad', 'mad', 'scared'], p = o.parts, c = (o.clues || []).slice().sort(), t = o.trap || {}, tc = (t.clues || []).slice().sort(), ok = function (l) { return l.every(function (v) { return v % 1 === 0 && v >= 1 && v <= p.length; }); };
        if (!Array.isArray(p) || p.length < 3 || p.length > 4 || !o.name) fail('feelings', name + ' needs a `name` and 3 or 4 `parts`');
        if (feels.length < 3 || feels.length > 6 || !feels.every(function (f) { return MAKE[f]; }) || feels.indexOf(o.feel) < 0 || feels.indexOf(t.feel) < 0) fail('feelings', name + ' needs `feel` and `trap.feel` from `feels` (3 to 6 of: ' + FEELS.join(', ') + ')');
        if (!c.length || !ok(c) || !ok(tc) || (t.feel === o.feel && String(tc) === String(c))) fail('feelings', name + ' needs `clues` and a `trap` that is not the right desk');
        var acts = p.map(function (l, i) { var a = (o.acts || [])[i]; if (a) return a; if (c.indexOf(i + 1) < 0) return ['💬', 'what happened']; for (var j = 0; j < READ.length; j++) if (READ[j][0].test(l.toLowerCase())) return READ[j][1]; return 'wiggle'; });
        acts.forEach(function (a) { if (typeof a === 'string' && !ACTS[a]) fail('feelings', name + ' has an unknown act: ' + a + '. Use one of: ' + Object.keys(ACTS).join(' ')); });
        return { who: o.who || '🧒', name: o.name, parts: p, feel: o.feel, clues: c, trapFeel: t.feel, trapClues: tc, acts: acts };
      },
      data: function () { return { b: 2, m: 3, feel: '', pins: '' }; },
      say: function (G) { return 'Read what happened. Pull the brows and the mouth: how does ' + G.r.name + ' feel?'; },
      ask: function (G) { return 'How does ' + G.r.name + ' feel? Make the face!'; }, action: 'Send it!',
      win: function (G) { return 'Yes! ' + G.r.name + ' feels ' + G.r.feel + '. The clues show it.'; },
      why: function () { return 'What does the face or the body DO? That shows the feeling.'; },
      how: function (G) { var m = MAKE[G.r.feel], n = Math.abs(m[0] - 2) + Math.abs(m[1] - 3); return ['Read it. Then pull the face.', { at: n, say: 'Now paint the lines that show it.' }]; },
      lesson: function (G) { var r = G.r, k = r.clues.length, t = G.o.tell, m = MAKE[r.feel], n = Math.abs(m[0] - 2) + Math.abs(m[1] - 3); return t ? [{ at: 0, say: t[t.length - 1] }].concat(t.slice(0, k).map(function (l, i) { return { at: n + i, say: l }; })) : ['Who acts like that? Somebody who feels ' + r.feel + '.', { at: n, say: 'What does ' + r.name + ' DO? This line shows it.' }]; },
      steps: function (G, slip) { var r = G.r, m = MAKE[slip ? r.trapFeel : r.feel], out = []; if (m[0] !== 2) out.push({ tap: m[0] > 2 ? 'bu' : 'bd', times: Math.abs(m[0] - 2) }); if (m[1] !== 3) out.push({ tap: m[1] > 3 ? 'mu' : 'md', times: Math.abs(m[1] - 3) }); (slip ? r.trapClues : r.clues).forEach(function (v) { out.push({ tap: 'f' + v }); }); return out; },
      check: function (r, d) { return d.feel === r.feel && d.pins === r.clues.join(','); }, trap: function (r, d) { return d.feel === r.trapFeel && d.pins === r.trapClues.join(','); },
      ready: function (r, d) { return d.feel !== '' && (d.pins !== '' || !r.trapClues.length); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.parts.length, on = r.parts.map(function () { return false; }), V = K.view(X, 0, 24, 100, 106, 3), CX = 50, CY = 86, RH = n === 4 ? 8.700 : 11, LY = function (i) { return 25.500 + (i + 0.500) * RH; }, h = 0, i, stroke = null, off = '', blurt = null, over = null, better = false, gift = '', falling = false, asked = false, sig = '';
        for (i = 0; i < r.name.length; i++) h = h * 31 + r.name.charCodeAt(i); var look = { skin: KIDS[h % 5][0], hair: KIDS[h % 5][1], top: TOPS[(h >> 2) % 5], style: r.who === '👧' ? 0 : r.who === '👦' ? 1 : 2 };
        var free = function () { return X.started() && !X.won() && !X.busy; }, talk = function () { X.wave += 1; blurt = null; falling = false; X.say(asked ? 'How do you know? Paint the lines that show it.' : X.askFor()); };
        X.play({ html: '<svg viewBox="-20 -16 40 32" style="width:100%;height:100%">' + D.oval(0, 8, 17, 6, '#2c2145') + D.oval(0, 6, 17, 6, '#a798e0') + D.path('M-11 5v-5a11 5 0 0 1 22 0v5a11 5 0 0 1 -22 0z', '#d3352f') + D.oval(0, 0, 11, 5, '#ff6b5a') + D.oval(-3, -1.300, 4, 1.300, '#ffb3a6') + '</svg>', w: 50, h: 40, x: 50, y: 66, label: 'The big button', hand: [56, 70], onTap: function (q) { fx.boom(st, 'ring', 50, 64, { n: 1 }); fx.boom(st, 'star', 50, 60, { n: 8 + q * 6, colors: [['#ffd23f', '#5cb8f5', '#ff6b5a'][q % 3], '#ffffff'] }); fx.shake(st, 0.400 * q); } });
        // ---- keys: the brows and the mouth, up and down, and the lines
        var pull = function (k, by, max) { return function () { var was = d[k]; off = off.replace(k, ''); d[k] = Math.max(1, Math.min(4, d[k] + by)); talk(); d.moved = true; if (d[k] !== was) { sound(by > 0 ? 'pop' : 'tick'); } else sound('tick'); }; };
        K.hot(X, 'bu', CX, 72.500, 38, 9.600, 'Brows up', pull('b', 1), 6); K.hot(X, 'bd', CX, 82, 38, 9.600, 'Brows down', pull('b', -1), 6); K.hot(X, 'mu', CX, 91.700, 38, 9.600, 'Mouth up', pull('m', 1), 6); K.hot(X, 'md', CX, 101.300, 38, 9.600, 'Mouth down', pull('m', -1), 6);
        var rows = r.parts.map(function (t, j) { return X.g(st.sprite({ id: 'f' + (j + 1), html: '<div class="lk-hot"></div>', w: 95, h: Math.max(9.600, RH), x: 50, y: LY(j), z: 6, hidden: true, label: 'Line: ' + t, tap: X.act(function () { talk(); on[j] = !on[j]; d.moved = true; stroke = null; sound(on[j] ? 'pop' : 'tick'); if (on[j]) { var a = r.acts[j]; fx.boom(st, 'spark', 84, LY(j), { n: 8 }); if (typeof a !== 'string') { fx.fly(st, a[0], [50, LY(j)], [84, 86], { size: 12, high: 10, ms: 480 }); } else fx.punch(st, CX, CY, 1.020); } }) })); });
        // ---- hands: pull a brow or the mouth, sweep over a line
        [['b', 67.700, 19.200, 'bu', 'bd', 77.300], ['m', 87, 19.200, 'mu', 'md', 96.600]].forEach(function (q) { var y0 = 0, v0 = 0, far = 0, el = K.touch(st, { x: 29, y: q[1], w: 48, h: q[2], z: 9, dir: 'v', on: free, at: function () { return X.demo || blurt || falling ? null : [71.500, q[5] + (q[0] === 'b' ? [0, 5, 2, -1.500, -5][d.b] : [0, 5, 2, -1.500, -5][d.m])]; }, value: function () { return d[q[0]]; }, start: function (p) { y0 = p[1]; v0 = d[q[0]]; far = 0; if (off.indexOf(q[0]) >= 0) { off = off.replace(q[0], ''); talk(); sound('pop'); X.draw(); st.changed(); } }, want: function (px, py) { far = Math.max(far, Math.abs(py - y0)); return Math.max(1, Math.min(4, v0 + Math.round((y0 - py) / 4.500))); }, inc: q[3], dec: q[4] });
          if (el) el.addEventListener('pointerup', function (e) { if (far < 2 && free()) { var b = st.el.getBoundingClientRect(), y = (e.clientY - b.top) / (b.width / 100), sp = st.sprites[y < q[5] ? q[3] : q[4]]; if (sp) { sp.el.click(); st.changed(); } } }); });
        var line = K.touch(st, { x: 2, y: 25.500, w: 96, h: n * RH, z: 9, on: function () { return free() && asked; }, value: function () { return -1; }, start: function (p) { stroke = { i: Math.max(0, Math.min(n - 1, Math.floor((p[1] - 25.500) / RH))), a: p[0], b: p[0] }; }, want: function (px) { if (stroke) stroke.b = px; return 1; }, set: function () { if (!stroke) return; if (Math.abs(stroke.b - stroke.a) > 50) { var id = 'f' + (stroke.i + 1); stroke = null; st.sprites[id].el.click(); } else paint(); } });
        if (line) line.addEventListener('pointerup', function () { if (!stroke) return; var w = Math.abs(stroke.b - stroke.a), id = 'f' + (stroke.i + 1); stroke = null; if (w < 3 || w > 22) { st.sprites[id].el.click(); st.changed(); } else paint(); });
        var paint = function () {
          if (!X.started()) { V.set(''); return; } var s = '', f = over || d.feel, c = ROOM[f] || ROOM[''], w = P.grad(c), j, fz, id = 'fw' + (h % 97) + X.index + (X.demo ? 'd' : ''), acts = r.acts.filter(function (a, q) { return on[q] && typeof a === 'string'; });
          // the round window, in the color of the feeling
          s += w.def + D.circ(CX, 94, 38.500, '#1f1a44') + D.circ(CX, 94, 36.500, '#c8bdf2') + D.circ(CX, 94, 34.500, w.url) + '<clipPath id="' + id + '">' + D.circ(CX, 94, 34.500, '#000') + '</clipPath><g clip-path="url(#' + id + ')"><g transform="translate(' + CX + ' 94)">' + (WX[f] ? WX[f]() : '') + '</g>' + D.oval(CX, 128, 30, 5, 'rgba(20,14,50,.3)') + '</g>';
          s += '<g transform="translate(' + CX + ' ' + CY + ')">' + kid(Object.assign({ b: over ? MAKE[over][0] : d.b, m: over ? MAKE[over][1] : d.m, on: acts, noBrow: off.indexOf('b') >= 0, noMouth: off.indexOf('m') >= 0, holes: !falling, joy: X.won() && over === 'happy' }, look)) + acts.map(function (a) { var o = ACTS[a][3]; return o.length > 8 ? o : ''; }).join('') + (gift ? D.pic(gift, 17, 22, 13) : '') + '</g>';
          // the lines of the story
          for (j = 0; j < n; j++) { var y = LY(j), t = r.parts[j], px = 4, pw = 92; fz = Math.min(5.200, 84 / t.length / 0.520); s += D.rect(px, y - RH / 2 + 0.900, pw, RH - 1.200, 'rgba(20,14,50,.35)', 2.200) + D.rect(px, y - RH / 2 + 0.300, pw, RH - 1.200, '#fffdf6', 2.200) + (on[j] ? D.path('M7 ' + (y - 0.200) + 'q20 -1.300 42 0t44 -.2', 'none', 'stroke="' + (blurt && blurt.i === j ? '#ffb3a6' : '#ffe14d') + '" stroke-width="' + (RH * 0.560) + '"') : stroke && stroke.i === j ? D.line(Math.min(stroke.a, stroke.b), y, Math.max(stroke.a, stroke.b), y, '#ffe14d', RH * 0.560) : '') + '<text x="9" y="' + (y + fz * 0.340 - 0.200) + '" font-size="' + fz + '" font-weight="600" fill="' + INK + '" font-family="Fredoka,sans-serif">' + t + '</text>'; if (asked && !on[j] && !X.won()) s += '<g opacity=".5">' + D.circ(91.500, y, 1.900, '#ffe14d', 'stroke="' + INK + '" stroke-width=".35"') + '</g>'; }
          if (stroke) s += '<g transform="translate(' + stroke.b + ' ' + (LY(stroke.i) + 1) + ') rotate(32)">' + D.rect(-2, 0, 4, 12, '#ffb52e', 1, 'stroke="' + INK + '" stroke-width=".5"') + D.poly([[-1.600, 0], [1.600, 0], [1, -3], [-1, -2]], '#ffe14d', 'stroke="' + INK + '" stroke-width=".4"') + '</g>';
          // the word for this face, the faces of the rounds before, and the friend who works here
          s += D.rect(76, 66, 22, 9.500, d.feel ? '#fffdf6' : '#6a5fa0', 4.700, 'stroke="#1f1a44" stroke-width=".7"') + K.txt(87, 72.500, better ? 'better!' : over || d.feel || '?', (over || d.feel || '?').length > 7 ? 4 : 4.800, d.feel ? INK : '#cfc6f5');
          (X.memo.faces || []).slice(0, X.index).forEach(function (q, k) { s += D.rect(2.500, 63.500 + k * 13, 11.500, 12, '#c8bdf2', 1.500, 'stroke="#1f1a44" stroke-width=".6"') + D.rect(3.600, 64.600 + k * 13, 9.300, 9.800, ROOM[q.f][0], 1) + '<g transform="translate(8.250 ' + (70 + k * 13) + ') scale(.235)">' + '<clipPath id="fc' + k + '"><rect x="-19" y="-22" width="38" height="40"/></clipPath><g clip-path="url(#fc' + k + ')">' + kid(Object.assign({ b: MAKE[q.f][0], m: MAKE[q.f][1] }, q.look)) + '</g></g>'; });
          s += '<g class="k-bob">' + D.pic(X.pick(), 11, 121.500, 13) + '</g>';
          if (blurt) s += '<g class="k-pop">' + D.pic(blurt.e, 81, 94, 20) + D.circ(77.500, 92, 2.300, '#fff', 'stroke="' + INK + '" stroke-width=".5"') + D.circ(84.500, 92, 2.300, '#fff', 'stroke="' + INK + '" stroke-width=".5"') + D.circ(77.500, 92, 0.900, INK) + D.circ(84.500, 92, 0.900, INK) + D.line(78.500, 97.500, 83.500, 97.500, INK, 0.900) + '</g>';
          V.set(s); if (fx.calm) return; acts.forEach(function (a) { var o = ACTS[a]; if (!o[1]) return; [].forEach.call(V.sprite.el.querySelectorAll('[data-n="' + o[0] + '"]'), function (e, q) { if (e.animate && !(o[0] === 'mouth' && q)) e.animate(o[1].map(function (t) { return { transform: t }; }), { duration: o[2], iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); }); });
        };
        return {
          draw: function () {
            d.feel = off ? '' : SAYS[d.b][d.m]; d.pins = on.map(function (v, j) { return v ? j + 1 : 0; }).filter(Boolean).join(','); if (!X.started()) { paint(); return; }
            if (!asked && d.feel) { asked = true; X.say('How do you know? Paint the lines that show it.'); } rows.forEach(function (q) { if (asked) q.show(); else q.hide(); });
            // the kit keeps the last place of the big button in mind, even after it was put back. Forget it, or it comes back without a place
            paint(); if (!d.pins || !d.feel || blurt) st.mainAt = ''; X.go(!X.won() && !blurt && d.feel && d.pins ? [80, 121, 36, 14] : null, X.won() ? null : 'Send it!');
          },
          point: function () {
            if (blurt || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var m = MAKE[r.feel];
            if (SAYS[d.b][d.m] !== r.feel) return d.b !== m[0] ? [56, d.b < m[0] ? 76 : 86] : [56, d.m < m[1] ? 96 : 105]; for (var j = 0; j < n; j++) if (on[j] !== (r.clues.indexOf(j + 1) >= 0)) return [72, LY(j) + 5]; return null;
          },
          miss: function () {
            var m = MAKE[r.feel], q, bad = -1, left = 0, j; for (j = 0; j < n; j++) { var fits = r.clues.indexOf(j + 1) >= 0; if (on[j] && !fits && bad < 0) bad = j; if (!on[j] && fits) left += 1; }
            if (d.feel !== r.feel) {
              var okB = [1, 2, 3, 4].some(function (v) { return SAYS[d.b][v] === r.feel; }), okM = [1, 2, 3, 4].some(function (v) { return SAYS[v][d.m] === r.feel; }), was = d.feel; off = okM && !okB ? 'b' : okB && !okM ? 'm' : 'bm'; falling = true;   // what fell off stays off until a finger puts it back
              if (off.indexOf('b') >= 0) { [-1, 1].forEach(function (s) { fx.fly(st, '', [CX + s * 6, CY - 7], [CX + s * 30, 126], { html: '<svg viewBox="-5 -5 10 10">' + D.line(-3.500, 0, 3.500, 0, look.hair, 2.200) + '</svg>', size: 11, high: 12, ms: 900, spin: s * 420 }); }); d.b = 2; }
              if (off.indexOf('m') >= 0) { fx.fly(st, '👄', [CX, CY + 9], [CX - 24, 127], { size: 11, high: 16, ms: 1000, spin: -500 }); d.m = 3; }
              sound('toot'); fx.shake(st, 0.700); q = r.parts[r.clues[0] - 1]; X.say(X.solo ? 'Oh no, the face fell off! Read it again.' : '“' + q + '” ' + (was ? 'Is that ' + was + '?' : 'Read it again.'));
              X.sk.after(fx.calm ? 60 : 1100, (function (mine) { return function () { if (mine === X.wave && !X.won()) { falling = false; X.draw(); st.changed(); } }; })(X.wave)); return;
            }
            if (bad >= 0) { var a = r.acts[bad]; if (typeof a === 'string') a = ['💬', 'what happened']; blurt = { e: a[0], i: bad }; sound('toot'); fx.boom(st, 'smoke', 81, 96, { n: 10 }); X.say(a[2] || 'I am just ' + a[1] + '. I feel nothing!'); X.sk.after(fx.calm ? 60 : 3000, (function (mine) { return function () { if (mine !== X.wave || X.won()) return; blurt = null; on[bad] = false; X.draw(); st.changed(); }; })(X.wave)); return; }
            X.say(X.solo ? 'Not all the clues are painted yet.' : left + ' more line' + (left === 1 ? ' shows' : 's show') + ' it. What does ' + r.name + ' DO?');
          },
          win: function () {
            over = r.feel; var g = GIFT[r.feel]; X.memo.faces = (X.memo.faces || []).slice(0, X.index).concat([{ f: r.feel, look: look }]); X.say('Message sent! ' + r.name + ' feels ' + r.feel + '.'); fx.boom(st, 'ring', CX, 94, { n: 1, size: 1.600 });
            X.sk.after(1100, function () { sound('ding'); fx.fly(st, g[0], [12, 116], [66, 104], { size: 14, high: 26, ms: 700, then: function () { gift = g[0]; paint(); fx.boom(st, r.feel === 'happy' || r.feel === 'surprised' ? 'confetti' : 'petal', 58, 100, { n: 24 }); } }); X.say(g[1]); });
            if (/sad|mad|scared/.test(r.feel)) X.sk.after(2000, function () { over = 'happy'; better = true; for (i = 0; i < n; i++) on[i] = false; paint(); for (i = 0; i < n; i++) on[i] = r.clues.indexOf(i + 1) >= 0; });
            if (X.index === X.total - 1 && !X.demo) fx.finale(X, ['#ffd23f', '#5cb8f5', '#ff6b5a', '#a98bf0']);
          }
        };
      }
    });
  });
})();
