/* Sidekick game shell: clipstudio. Clip Studio, a video editor (grade 6). It sits on core.js, look.js, pieces.js.
   a ÷ b asks: how many clips as long as b fill a space as long as a? Every clip is cut into frames of the same size, so 2/3 ÷ 3/4 is
   8 frames of space for a clip of 9 frames: 8/9 of a clip. Three jobs, picked by the keys of the round:
     space: [2, 3], clip: [3, 4]                    lay clips on the timeline and trim the last one until the space is full.    trap: [1, 1] clips
     div: [2, 3, 3, 4], slip: 'none'                2/3 ÷ 3/4: drag the four numbers over or under the line, then play it.      slip: none, first, both
     story: 'soup', have: [6, 1], each: [3, 4]      soup, trail or wall: act the story out, one serving at a time.              trap: [9, 2] servings
   Round keys: the job, fine (cut every frame smaller, 2 to 4), names [one, many, total unit], trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), stars (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, NIGHT = '#0c0d10', GOLD = '#ffe14d';
  var T = K.look('clipstudio', { sound: 'wood|3', fx: 'snip', host: '🎬', sleek: { bg: ['#17181c', '#2b2d35'], acc: '#26d9f2', acc2: '#ffe14d', pattern: 'none', crew: { style: 'cap', gear: 'glasses', skin: '#5e3a26', top: '#ffe14d' } }, art: function (p) {
    var y = p.top, i, s = p.H < 100 ? [0, 1, 2, 3, 4, 5].map(function (k) { var c = ['#ff5d8f', '#26d9f2', '#ffe14d', '#a78bfa', '#5ee0a0', '#ff9d4d'][k], q = ''; for (i = 0; i < 6; i++) q += D.rect(k * 17 - 0.6 + i * 2.7, 17.4, 1.3, 1.3, '#0c0d10', 0.3, 'opacity=".6"') + D.rect(k * 17 - 0.6 + i * 2.7, 34.300, 1.3, 1.3, '#0c0d10', 0.3, 'opacity=".6"'); return D.rect(k * 17 - 1.5, 16, 16.4, 21, c, 1.6) + D.rect(k * 17 - 0.4, 20.2, 14.2, 12.6, 'rgba(12,13,16,.22)', 1) + q; }).join('') : '<text x="50" y="' + (y - 3.4) + '" font-size="13.2" font-weight="700" letter-spacing="-.5" text-anchor="middle" fill="#ffffff" font-family="Lexend,Fredoka,sans-serif">CLIP STUDIO</text>';
    s += '<rect y="' + (y + 99.4) + '" width="100" height="60" fill="#0c0d10"/><rect y="' + (y + 98) + '" width="100" height="3.2" fill="#ffffff"/>'; for (i = -1; i < 14; i++) s += '<path d="M' + i * 8 + ' ' + (y + 101.2) + 'l3.200 -3.200h4l-3.200 3.200z" fill="#0c0d10"/>';
    for (i = 0; i < 17; i++) s += '<rect x="' + (1.4 + i * 6) + '" y="' + (y + 118.6) + '" width="3" height="3.400" rx=".8" fill="#ffffff" opacity=".14"/>';
    return s;
  } });
  var CLIPS = ['#ff5d8f', '#26d9f2', '#a78bfa', '#5ee0a0', '#ff9d4d', '#ffe14d'], SKY = [['#ff9d6c', '#ffd9a0'], ['#6ec3ff', '#d5f0ff'], ['#a78bfa', '#ffc6e8'], ['#5ee0c0', '#e6ffd9'], ['#ff7a8a', '#ffd3b0'], ['#ffc53d', '#fff2b8']];
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, lcm = function (a, b) { return a / gcd(a, b) * b; }, big = function (x, y, t, size, c, a) { return K.txt(x, y, t, size, c || T.ink, a || 'start', ' letter-spacing="' + (-size * 0.04).toFixed(2) + '"'); };
  var words = function (f) { var w = Math.floor(f[0] / f[1]), a = f[0] % f[1]; return (w || !a ? w : '') + (a ? '{' + a + '/' + f[1] + '}' : ''); };
  // n of c frames as a mixed number, centered on x
  var amount = function (x, y, n, c, size, col) { var w = Math.floor(n / c + 1e-9), a = n - w * c, g = gcd(Math.round(a), c) || 1; a = Math.round(a) / g; if (!a) return big(x, y + size * 0.36, String(w), size, col, 'middle'); return (w ? big(x - size * 0.32, y + size * 0.36, String(w), size, col, 'middle') : '') + D.frac(x + (w ? size * 0.42 : 0), y - size * 0.02, a, c / g, size * (w ? 0.52 : 0.62), col); };
  // one clip: a strip of film. full: frames in a whole clip. on: frames kept
  var film = function (x, y, fw, h, full, on, c, lines) {
    var g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.15)]), w = on * fw, i, s = g.def; if (on < full) s += D.rect(x + w, y, (full - on) * fw, h, 'rgba(255,255,255,.05)', 1, 'stroke="rgba(255,255,255,.4)" stroke-width=".3" stroke-dasharray="1 .9"');
    s += D.rect(x + 0.15, y, w - 0.3, h, g.url, 1); for (i = 0; i < Math.floor(w / 2.6); i++) s += D.rect(x + 0.9 + i * 2.6, y + 0.8, 1.3, 1, NIGHT, 0.3, 'opacity=".55"') + D.rect(x + 0.9 + i * 2.6, y + h - 1.8, 1.3, 1, NIGHT, 0.3, 'opacity=".55"');
    if (lines) for (i = 1; i < on; i++) s += D.line(x + i * fw, y + 2.2, x + i * fw, y + h - 2.2, 'rgba(12,13,16,.55)', 0.35); return s;
  };
  // somebody's thumb, in every single shot
  var thumb = function (x, y, s, up) { return P.at(x, y, s, '<g transform="rotate(' + (up ? 0 : -42) + ')">' + D.rect(-5, -13, 10, 22, '#e2ab82', 5) + D.rect(-3.2, -11.8, 6.4, 6.400, '#f7d9c4', 3) + D.path('M-3 -2.500q3 1.200 6 0M-2.500 0q2.500 1 5 0', 'none', 'stroke="#b87f58" stroke-width=".6"') + '</g>'); };
  var place = function (x, y, w, h, k) { var g = P.grad(SKY[k]), id = 'mon' + Math.round(x * 7 + y * 31 + w); return { def: '<clipPath id="' + id + '">' + D.rect(x, y, w, h, '#fff', 1.6) + '</clipPath>' + g.def, wrap: function (b, rec) { return D.rect(x - 1.2, y - 1.2, w + 2.4, h + 2.4, '#3b3e48', 2.6) + '<g clip-path="url(#' + id + ')">' + D.rect(x, y, w, h, g.url) + b + '</g>' + (rec === false ? '' : D.circ(x + 3.4, y + 3.6, 1.1, '#ff3b3b', 'class="k-glow"') + K.txt(x + 5.6, y + 4.8, 'REC', 3.2, NIGHT, 'start')) + D.path('M' + (x + 2) + ' ' + (y + h - 5) + 'v3h3M' + (x + w - 2) + ' ' + (y + 5) + 'v-3h-3', 'none', 'stroke="#ffffff" stroke-width=".6" opacity=".9"'); } }; };
  // the timeline: the space on top, the clips below. n: frames laid
  var timeline = function (r, y, n, c, show, names) {
    var x0 = 7, M = Math.max(r.max, 1), fw = 86 / M, s = '', i, k = Math.floor(n / r.C + 1e-9), left = n - k * r.C, W = r.T * fw;
    s += K.txt(x0, y - 1.6, names[0], 3.4, GOLD, 'start') + D.rect(x0, y, W, 8, 'rgba(255,225,77,.13)', 1, 'stroke="' + GOLD + '" stroke-width=".6"'); if (show) for (i = 1; i < r.T; i++) s += D.line(x0 + i * fw, y + 1, x0 + i * fw, y + 7, 'rgba(255,225,77,.5)', 0.3);
    s += D.line(x0 + W, y - 1, x0 + W, y + 24, GOLD, 0.5, 'stroke-dasharray="1.300 1"') + D.rect(x0, y + 12, 86, 11, 'rgba(255,255,255,.05)', 1);
    for (i = 0; i < k; i++) s += film(x0 + i * r.C * fw, y + 12, fw, 11, r.C, r.C, i % 2 ? P.dark(c, 0.22) : c, show || r.C < 5) + K.txt(x0 + (i + 0.5) * r.C * fw, y + 19.2, r.b[0] + '/' + r.b[1], Math.min(5, r.C * fw / 3), NIGHT); if (left > 1e-6) s += film(x0 + k * r.C * fw, y + 12, fw, 11, r.C, left, c, show || r.C < 5);
    if (!n) s += film(x0, y + 12, fw, 11, r.C, 0, c, true) + K.txt(x0 + Math.max(9, r.C * fw / 2), y + 18.8, names[1], 3.4, T.soft);
    return { svg: s, x0: x0, fw: fw, end: x0 + n * fw, W: W };
  };
  var JOBS = {
    fit: {
      is: function (o) { return Array.isArray(o.space) && Array.isArray(o.clip); }, read: function (o) { return { a: o.space, b: o.clip, names: o.names || ['clip', 'clips', 'second'] }; },
      say: function (r) { return 'Lay clips on the timeline, then trim the last one.'; }, action: 'Play it', ask: function (r) { return 'How many ' + words(r.b) + '-second clips fill ' + words(r.a) + ' of a second?'; }
    },
    story: {
      is: function (o) { return !!o.story; }, read: function (o) { return { a: o.have, b: o.each, where: o.story, names: o.names || { soup: ['bowl', 'bowls', 'cup'], trail: ['part', 'parts', 'mile'], wall: ['can', 'cans', 'wall'] }[o.story] || ['one', 'many', ''] }; },
      say: function (r) { return { soup: 'Fill bowls until the pot is empty. Drag right, or use the keys.', trail: 'Mark parts until the finish. Drag right, or use the keys.', wall: 'Paint until the wall is done. Drag right, or use the keys.' }[r.where]; }, action: 'That is a wrap', ask: function (r) { return 'How many ' + r.names[1] + '?'; }
    }
  };
  var cut = function (r, o, no) { var f = o.fine || 1; r.L = lcm(r.a[1], r.b[1]) * f; r.T = r.a[0] * r.L / r.a[1]; r.C = r.b[0] * r.L / r.b[1]; r.max = Math.max(Math.ceil(r.T * 1.22), r.C + 1); if (r.max > 90) no('makes too many frames (' + r.max + ')'); return r; };

  // the credits, once the last film is done
  var credits = function (X, star) { var st = X.stage; if (fx.calm || !st.el.animate) return; var u = st.el.getBoundingClientRect().width / 100, box = document.createElement('div'), inn = document.createElement('div'); box.style.cssText = 'left:0;right:0;top:24.500cqw;bottom:0;z-index:36;pointer-events:none;overflow:hidden;background:rgba(12,13,16,.93)'; inn.style.cssText = 'position:absolute;left:0;right:0;top:0;text-align:center;color:#fff;font:700 5.800cqw/1.300 Lexend,sans-serif'; [['STARRING', star], ['ALSO STARRING', 'Someone\u2019s thumb'], ['MATH BY', 'You'], ['FRAMES CUT BY', 'Also you'], ['THE THUMB', 'has an agent now']].forEach(function (l) { var a = document.createElement('div'), b = document.createElement('div'); a.textContent = l[0]; a.style.cssText = 'font-size:3.300cqw;letter-spacing:.18em;color:#ffe14d;margin-top:4.600cqw'; b.textContent = l[1]; inn.appendChild(a); inn.appendChild(b); }); box.appendChild(inn); st.el.appendChild(box); box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); inn.animate([{ transform: 'translateY(' + 100 * u + 'px)' }, { transform: 'translateY(' + 8 * u + 'px)' }], { duration: 3600, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }); };

  S.shell.add('clipstudio', function (spec) {
    var val = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('clipstudio', spec, {
      picks: ['🛹', '🎸', '🏀', '🤖', '🛸', '🌮'], pickKey: 'stars', pickLabel: 'Pick this star', lines: ['Who is the star today?', 'Snap the clapper. Tap 3 times.'], intro: 'Pick your star. Then snap the clapper.', host: '🎬', hostLabel: 'The editor', emoji: '🎬', done: 'That is a wrap.', last: 'Last film. No help this time.', askSize: 4, cheerAt: [50, 28],
      read: function (o, name) {
        var no = function (m) { fail('clipstudio', name + ' ' + m); }, ok = function (f) { return Array.isArray(f) && f[0] % 1 === 0 && f[1] % 1 === 0 && f[0] > 0 && f[1] > 0; }, r;
        if (Array.isArray(o.div)) { r = { kind: 'div', q: o.div, slip: o.slip || 'none', a: [o.div[0], o.div[1]], b: [o.div[2], o.div[3]] }; if (!ok(r.a) || !ok(r.b)) no('needs `div`: four whole numbers'); cut(r, o, no); var q = r.q; r.put = { right: 'tbbt', none: 'tbtb', first: 'bttb', both: 'btbt' }; if (!r.put[r.slip]) no('`slip` is none, first or both'); if (Math.abs(JOBS.value(r, r.put[r.slip]) - q[0] * q[3] / (q[1] * q[2])) < 1e-9) no('that slip gives the right answer'); return r; }
        var k = JOBS.fit.is(o) ? 'fit' : JOBS.story.is(o) ? 'story' : ''; if (!k) no('needs `space` and `clip`, `div`, or `story`'); r = JOBS[k].read(o); r.kind = k; r.job = JOBS[k]; if (!ok(r.a) || !ok(r.b) || !ok(o.trap)) no('needs fractions as [top, bottom], and a `trap`'); cut(r, o, no);
        r.trap = o.trap[0] * r.C / o.trap[1]; if (r.trap % 1 || r.trap === r.T || r.trap < 1) no('`trap` must be whole frames and not the answer (use `fine`)'); r.max = Math.max(r.max, r.trap + 1); return r;
      },
      data: function (G) { return G.r.kind === 'div' ? { at: '----' } : { n: 0 }; },
      say: function (G) { return G.r.job ? val(G.r.job.say, G.r) : 'Drag each number over or under the line.'; }, ask: function (G) { var r = G.r; return r.job ? r.job.ask(r) : words(r.a) + ' ÷ ' + words(r.b) + '. Build the answer.'; }, action: function (G) { return G.r.job ? G.r.job.action : 'Render'; },
      win: function (G) { var r = G.r, g = gcd(r.T, r.C); return words(r.a) + ' ÷ ' + words(r.b) + ' = ' + words([r.T / g, r.C / g]) + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'div' ? { none: 'You multiplied without flipping. Flip the second fraction first.', first: 'You flipped the first fraction. Only the second one flips.', both: 'You flipped both. The first one stays as it is.' }[r.slip] : 'Count how many ' + words(r.b) + 's fit into ' + words(r.a) + '.'; },
      how: function (G) {
        var r = G.r, q = r.q, k = Math.floor(r.T / r.C), m = r.T % r.C;
        if (r.kind === 'div') return ['White stays as it is: ' + q[0] + ' over, ' + q[1] + ' under.', { at: 2, say: 'Blue flips: ' + q[2] + ' goes under, ' + q[3] + ' goes over.' }];
        if (r.kind === 'fit') return ['Yellow is the hole we have to fill.', k ? 'Lay clips in it, one after the other.' : 'One whole clip is too long, so go frame by frame.', m && k ? 'No room for a whole one. Trim it to fit.' : 'Full! Now read how many clips.'];
        return [{ soup: 'Every tap fills one bowl from the pot.', trail: 'Every tap marks one part of the trail.', wall: 'Every tap paints as much as one can covers.' }[r.where], 'Go on until nothing is left.', 'Then count the ' + r.names[1] + '.'];
      },
      lesson: function (G) {
        var r = G.r, q = r.q, k = Math.floor(r.T / r.C), m = r.T % r.C, g = gcd(r.T, r.C), ans = words([r.T / g, r.C / g]);
        if (r.kind === 'div') return ['The first fraction stays. ' + q[0] + ' goes over, ' + q[1] + ' goes under.', { at: 2, say: 'The second one flips. ' + q[2] + ' goes under, ' + q[3] + ' goes over.' }, 'Multiply across: ' + q[0] * q[3] + ' over ' + q[1] * q[2] + '.'];
        if (r.kind === 'fit') return ['The space is ' + r.T + ' frames. One clip is ' + r.C + (r.C > 1 ? ' frames.' : ' frame.'), k ? k + (k > 1 ? ' whole clips fit.' : ' whole clip fits.') + (m ? ' Then ' + m + ' of ' + r.C + ' frames more.' : '') : 'Only ' + r.T + ' of the ' + r.C + ' frames fit.', 'So the answer is ' + ans + '.'];
        return ['We have ' + words(r.a) + '. One ' + r.names[0] + ' takes ' + words(r.b) + '.', k ? 'Take one ' + r.names[0] + ' after another until nothing is left.' : 'There is not enough for a whole one. Use what there is.', words(r.a) + ' ÷ ' + words(r.b) + ' = ' + ans + '.'];
      },
      steps: function (G, slip) { var r = G.r, out = []; if (r.kind === 'div') { r.put[slip ? r.slip : 'right'].split('').forEach(function (c, i) { out.push({ drag: 'n' + i, to: c === 't' ? 'over' : 'under' }); }); return out; } var v = slip ? r.trap : r.T, k = Math.floor(v / r.C); if (k) out.push({ tap: 'clip', times: k }); if (v % r.C) out.push({ tap: 'more', times: v % r.C }); return out; },
      check: function (r, d) { return r.kind === 'div' ? d.at.indexOf('-') < 0 && Math.abs(JOBS.value(r, d.at) - r.q[0] * r.q[3] / (r.q[1] * r.q[2])) < 1e-9 : d.n === r.T; }, trap: function (r, d) { return r.kind === 'div' ? d.at === r.put[r.slip] : d.n === r.trap; }, ready: function (r, d) { return r.kind === 'div' ? d.at.indexOf('-') < 0 : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 72, 3, true), claps = 0, live = function () { return X.started() && !X.won(); }, i, played = false;
        var tag = st.sprite({ html: '', w: 56, h: 5, x: 37, y: 3.4, z: 6, label: 'Views so far' }); tag.el.style.pointerEvents = 'none'; var views = function () { tag.set({ html: '<div style="font:700 3.500cqw/1 Lexend,sans-serif;color:' + T.soft + ';display:flex;align-items:center;height:100%"><span style="color:#26d9f2;margin-right:1.200cqw">▶</span>' + ['12', '340', '8.1K', '96K', '1.2M', '7M'][X.index + (X.won() ? 1 : 0)] + ' views</div>', w: 56, h: 5 }); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 44, x: 50, y: 60, label: 'The clapper', hand: [60, 74], onTap: function (n) { claps = n; sound('chop'); fx.shake(st, 0.4 + n * 0.3); if (n > 2) fx.flash(st, 'rgba(255,255,255,.8)'); } });
        var tell = function () { X.say(X.askFor()); X.draw(); st.changed(); }, zs = {};
        if (r.kind === 'div') {
          [['over', 52], ['under', 68.6]].forEach(function (z) { zs[z[0]] = st.zone({ id: z[0], x: 5, y: z[1], w: 44, h: 13.6, look: 'ghost', layout: 'row', pad: 1.500, gap: 4, capacity: 4, showLabel: false, label: z[0] === 'over' ? 'Over the line' : 'Under the line', z: 4, onDrop: function (sp) { sp.pop(); sound('pop'); } }); });
          st.zone({ id: 'bin', x: 3, y: 103, w: 94, h: 14.6, look: 'ghost', layout: 'row', pad: 1.500, gap: 7, showLabel: false, label: 'The numbers', z: 4 });
          r.q.forEach(function (v, j) { X.g(st.sprite({ id: 'n' + j, html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:' + (j < 2 ? '#ffffff' : '#26d9f2') + ';border-radius:2.200cqw;box-shadow:0 .8cqw 0 ' + (j < 2 ? '#9aa0ad' : '#128ea0') + ';font:700 7cqw/1 Lexend,sans-serif;color:' + NIGHT + '">' + v + '</div>', w: 13, h: 11.4, x: 50, y: 110, z: 12, drag: true, zone: 'bin', kind: 'num', value: v, label: v + ', ' + ['top of the first', 'bottom of the first', 'top of the second', 'bottom of the second'][j] + ' fraction' })); });
          st.on('change', function () { if (!live()) return; var at = r.q.map(function (v, j) { return zs.over.has('n' + j) ? 't' : zs.under.has('n' + j) ? 'b' : '-'; }).join(''); if (at !== d.at) { d.at = at; d.moved = true; played = false; X.say(X.askFor()); X.draw(); } });
        } else {
          var one = r.names[0], bump = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > r.max) { sound('no'); return; } d.n = v; d.moved = true; played = false; sound(Math.abs(dv) > 1 ? 'chop' : 'tick'); }; }, bit = r.kind === 'fit' ? 'frame' : 'bit';
          X.key('lessClip', '− ' + one, 14, 21, false, 'one ' + one + ' less', bump(-r.C), 3.9, 109); X.key('less', '− ' + bit, 38, 21, false, 'one ' + bit + ' less', bump(-1), 3.9, 109); X.key('more', '+ ' + bit, 62, 21, false, 'one ' + bit + ' more', bump(1), 3.9, 109); X.key('clip', '+ ' + one, 86, 21, true, 'one more ' + one, bump(r.C), 3.9, 109);
          var fw0 = r.kind === 'fit' ? 86 / r.max : r.where === 'soup' ? 88 / r.max : 86 / r.max; K.touch(st, { x: 2, y: r.kind === 'fit' ? 66 : 30, w: 96, h: r.kind === 'fit' ? 32 : 48, z: 8, dir: 'h', on: live, at: function () { return r.kind === 'fit' ? [Math.min(95, 7 + d.n * fw0), 94.4] : null; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(r.max, Math.round((px - 7) / fw0))); }, set: function (v) { d.n = v; d.moved = true; played = false; sound(v % r.C === 0 ? 'pop' : 'tick'); tell(); } });
        }
        var star = function (x, y, s, more) { return D.pic(X.pick(), x, y, s, more); };
        var draws = {
          fit: function (show, done, c) {
            var m = place(5, 28.4, 56, 27, (X.memo.kind + X.index) % 6), k = Math.min(1, d.n / r.T), s, tl = timeline(r, 66, d.n, c, show, ['the space: ' + (r.a[0] > r.a[1] ? Math.floor(r.a[0] / r.a[1]) + ' ' + r.a[0] % r.a[1] + '/' + r.a[1] + ' seconds' : r.a[0] + '/' + r.a[1] + ' second') + (show ? ' = ' + r.T + ' frames' : ''), 'one clip']);
            if (r.a[1] === 1) tl = timeline(r, 66, d.n, c, show, ['the space: ' + r.a[0] + ' seconds' + (show ? ' = ' + r.T + ' frames' : ''), 'one clip']);
            var bg = D.rect(5, 48, 56, 9, 'rgba(12,13,16,.28)') + star(12 + k * 40, 44, 13, done && !fx.calm ? 'class="k-bob"' : '') + (d.n > r.T ? D.rect(5, 28.4, 56, 27, 'rgba(255,59,59,.28)') + K.txt(33, 44, 'too long!', 7, '#ffffff') : played && d.n < r.T ? D.rect(5, 28.4, 56, 27, NIGHT) + K.txt(33, 41, 'black screen', 6.4, '#ffffff') + K.txt(33, 48, (r.T - d.n) + (r.T - d.n > 1 ? ' frames short' : ' frame short'), 4, T.soft) : '') + thumb(59, 58, 0.55 + X.index * 0.16);
            s = m.def + m.wrap(bg) + D.rect(65, 27.200, 31, 29.4, NIGHT, 2.4, 'stroke="' + T.line + '" stroke-width=".4"') + K.txt(80.5, 33.4, 'clips used', 3.5, T.soft) + amount(80.5, d.n % r.C ? 42.800 : 43.4, d.n, r.C, d.n % r.C ? 12 : 14, c) + (show && d.n % r.C ? K.txt(80.5, 55, (d.n % r.C) + ' of ' + r.C + ' frames', 3.2, T.soft) : '');
            s += tl.svg; if (!played || done) s += D.line(tl.end, 64.500, tl.end, 90.500, '#ffffff', 0.5); return s;
          },
          div: function (show, done, c) {
            var q = r.q, m = place(5, 28.4, 90, 20.4, (X.memo.kind + X.index) % 6), s = m.def, at = d.at, full = at.indexOf('-') < 0, up = [], dn = []; at.split('').forEach(function (z, j) { if (z === 't') up.push(q[j]); if (z === 'b') dn.push(q[j]); });
            s += m.wrap(D.rect(5, 28.4, 90, 20.4, 'rgba(12,13,16,.72)') + D.frac(32, 35.600, q[0], q[1], 7, '#ffffff') + big(46, 39.600, '÷', 9, GOLD, 'middle') + D.frac(60, 35.600, q[2], q[3], 7, '#26d9f2') + star(80, 38, 12, done && !fx.calm ? 'class="k-bob"' : '') + thumb(95, 51.6, 0.5 + X.index * 0.13), false);
            if (show) s += K.txt(32, 46.800, 'stays', 3.3, '#ffffff') + K.txt(60, 46.800, 'flips', 3.3, '#26d9f2');
            [[52, up, 'over'], [68.6, dn, 'under']].forEach(function (z) { s += D.rect(5, z[0], 44, 13.6, 'rgba(255,255,255,.06)', 2, 'stroke="rgba(255,255,255,.35)" stroke-width=".4" stroke-dasharray="1.4 1.1"') + (z[1].length ? (z[1].length === 2 ? big(27, z[0] + 9.4, '×', 6, T.soft, 'middle') : '') : K.txt(27, z[0] + 8.2, z[2] + ' the line', 3.7, T.soft)); }); s += D.rect(5, 66.5, 44, 1.2, '#ffffff', 0.6);
            var pr = function (l) { return l.reduce(function (a, b) { return a * b; }, 1); }, a = up.length ? pr(up) : 1, b = dn.length ? pr(dn) : 1; s += big(54, 69.6, '=', 8, T.soft, 'middle') + (full ? D.frac(65, 65.600, a, b, 8.4, c) + (a % b === 0 || a > b ? big(76, 69.6, '=', 6, T.soft, 'middle') + amount(87, 67, a, b, 11, c) : '') : big(68, 70, '?', 11, T.soft, 'middle'));
            // play the answer on the timeline: does that many clips really fill the space?
            if (full && (show || played)) { var n = a / b * r.C, mx = Math.max(r.T, Math.min(n, r.T * 2)) * 1.08, r2 = { T: r.T, C: r.C, max: mx }, x0 = 7, fw = 86 / mx, W = r.T * fw; s += D.rect(x0, 88, W, 3.4, 'rgba(255,225,77,.2)', 0.8, 'stroke="' + GOLD + '" stroke-width=".5"'); for (var k = 0, rest = Math.min(n, r2.max); rest > 1e-6; k++) { var on = Math.min(r.C, rest); s += film(x0 + k * r.C * fw, 92, fw, 5.6, r.C, on, c, false); rest -= on; } s += D.line(x0 + W, 87, x0 + W, 98, GOLD, 0.6) + K.txt(x0, 86.6, 'space ' + q[0] + '/' + q[1] + ', clips of ' + q[2] + '/' + q[3], 3.2, GOLD, 'start'); }
            else s += K.txt(50, 93, full ? 'Press Render to play it on the timeline.' : 'Drag all four numbers up here.', 3.6, T.soft);
            return s;
          },
          story: function (show, done, c) {
            var m = place(5, 28.4, 90, 47, { soup: 1, trail: 0, wall: 2 }[r.where]), b = '', open = show || X.teach >= 1 || (X.index < X.total - 1 && !X.solo), k = Math.floor(d.n / r.C), left = d.n % r.C, tot = k + (left ? 1 : 0), aT = r.a[0] / r.a[1], u = r.names[2], lab = function (f) { return f[1] === 1 ? String(f[0]) : f[0] % f[1] && f[0] > f[1] ? Math.floor(f[0] / f[1]) + ' ' + f[0] % f[1] + '/' + f[1] : f[0] + '/' + f[1]; };
            if (r.where === 'soup') {
              var rest = Math.max(0, r.T - d.n) / r.T, px = 10, pw = 30, py = 44, ph = 27; b += D.rect(5, 70, 90, 6, '#6b4a3a') + D.rect(px - 3, py + 4, 4, 5, '#5b6070', 1.500) + D.rect(px + pw - 1, py + 4, 4, 5, '#5b6070', 1.500) + D.rect(px, py, pw, ph, '#c9ced9', 3);
              if (open) { b += D.rect(px + 1.4, py + 1.4 + (ph - 2.8) * (1 - rest), pw - 2.8, (ph - 2.8) * rest, '#f4622e', 1.6) + D.rect(px + 1.4, py + 1.4, pw - 2.8, ph - 2.8, 'none', 2, 'stroke="#7d8496" stroke-width=".5"'); for (i = 1; i <= Math.floor(aT + 1e-9); i++) { var ty = py + ph - 1.4 - (ph - 2.8) * i / aT; b += D.line(px + 1.4, ty, px + 6, ty, NIGHT, 0.5) + (i % Math.ceil(aT / 6) ? '' : K.txt(px + 9, ty + 1.3, i, 3.4, NIGHT)); } } else b += D.oval(px + pw / 2, py, pw / 2 + 1, 3, '#9aa1b2') + D.circ(px + pw / 2, py - 3.4, 1.8, NIGHT) + K.txt(px + pw / 2, py + 18, '?', 12, '#7d8496');
              b += D.text(px + pw / 2, 40.4, lab(r.a) + ' ' + u + (aT > 1 ? 's' : ''), 4.8, NIGHT, 'middle', '#ffffff'); var per = tot > 8 ? 5 : 4, bw = 50 / per; for (i = 0; i < Math.min(15, tot); i++) { var f = i < k ? 1 : left / r.C, bx = 44 + (i % per + 0.5) * bw, yy = 43 + Math.floor(i / per) * 11.4, id = 'bw' + i; b += '<clipPath id="' + id + '"><path d="M' + (bx - bw * 0.42) + ' ' + yy + 'h' + bw * 0.84 + 'q0 7.400 -' + bw * 0.42 + ' 7.400t-' + bw * 0.42 + ' -7.400z"/></clipPath>' + D.path('M' + (bx - bw * 0.42) + ' ' + yy + 'h' + bw * 0.84 + 'q0 7.400 -' + bw * 0.42 + ' 7.400t-' + bw * 0.42 + ' -7.400z', '#ffffff') + '<g clip-path="url(#' + id + ')">' + D.rect(bx - bw * 0.42, yy + 7.4 - 7.4 * f, bw * 0.84, 7.4, '#f4622e') + '</g>' + D.path('M' + (bx - bw * 0.42) + ' ' + yy + 'h' + bw * 0.84 + 'q0 7.400 -' + bw * 0.42 + ' 7.400t-' + bw * 0.42 + ' -7.400z', 'none', 'stroke="' + NIGHT + '" stroke-width=".7"') + D.rect(bx - 2, yy + 7.3, 4, 1, NIGHT, 0.4) + (f === 1 && i > tot - 3 && !fx.calm ? D.path('M' + (bx - 1.5) + ' ' + (yy - 1.2) + 'q-1 -1.400 0 -2.600M' + (bx + 1.5) + ' ' + (yy - 1.2) + 'q-1 -1.400 0 -2.600', 'none', 'stroke="#ffffff" stroke-width=".6" opacity=".9"') : ''); }
              if (!tot) b += K.txt(69, 56, '1 ' + r.names[0] + ' = ' + lab(r.b) + ' ' + u, 4.4, NIGHT);
            } else {
              var x0 = 11, fw = 80 / r.max, y = r.where === 'wall' ? 45 : 56, h = r.where === 'wall' ? 21.4 : 8, W = r.T * fw; b += r.where === 'wall' ? D.rect(5, 66.4, 90, 9, '#6b4a3a') + (open ? D.rect(x0, y, W, h, '#f4efe4', 0.6, 'stroke="' + NIGHT + '" stroke-width=".7"') : D.rect(x0, y, 86, h, '#f4efe4', 0.6)) : D.rect(5, 55, 90, 21, '#5c8f5a') + D.rect(x0 - 2, y, (open ? W : 84) + 4, h, '#c9a27c', 3.400);
              for (i = 0; i < tot; i++) { var on = i < k ? r.C : left, xx = x0 + i * r.C * fw; b += D.rect(xx + 0.2, y + (h > 10 ? 0.4 : 1), on * fw - 0.4, h - (h > 10 ? 0.8 : 2), i % 2 ? P.light(c, 0.25) : c, 0.8); if (r.where === 'trail' && i < k) b += D.line(xx + r.C * fw, y, xx + r.C * fw, y - 7, NIGHT, 0.6) + D.poly([[xx + r.C * fw, y - 7], [xx + r.C * fw - 5, y - 5.200], [xx + r.C * fw, y - 3.400]], GOLD); if (on * fw > 6) b += K.txt(xx + on * fw / 2, y + h / 2 + 1.5, i + 1, 4, NIGHT); }
              if (open) b += D.line(x0 + W, y - 7, x0 + W, y + h, NIGHT, 0.8) + D.rect(x0 + W - 12, y - 12.6, 24, 6, '#ffffff', 1.4, 'stroke="' + NIGHT + '" stroke-width=".5"') + K.txt(x0 + W, y - 8.3, lab(r.a) + ' ' + u + (aT > 1 ? 's' : ''), 4, NIGHT); else b += D.rect(66, y - 12.6, 24, 6, '#ffffff', 1.4) + K.txt(78, y - 8.3, lab(r.a) + ' ' + u + (aT > 1 ? 's' : ''), 4, NIGHT);
              b += star(Math.min(88, x0 + d.n * fw), r.where === 'wall' ? 65 : y - 3.4, 10, done && !fx.calm ? 'class="k-bob"' : '') + D.rect(9, 68.8, 34, 5.8, '#ffffff', 1.4) + K.txt(26, 73, '1 ' + r.names[0] + ' = ' + lab(r.b) + ' ' + u, 3.8, NIGHT);
            }
            if (d.n > r.T && (open || played)) b += D.text(50, 53, r.where === 'soup' ? 'The pot ran out!' : r.where === 'wall' ? 'That is the neighbor\u2019s wall!' : 'Off the trail!', 6, '#ffffff', 'middle', '#d63031'); b += thumb(94, 78, 0.55 + X.index * 0.16);
            var s = m.def + m.wrap(b); s += D.rect(5, 79, 90, 18, NIGHT, 2.4, 'stroke="' + T.line + '" stroke-width=".4"') + amount(18, 87.4, d.n, r.C, 13, c) + big(32, 91, d.n > 0 && d.n <= r.C ? r.names[0] : r.names[1], 7, T.ink, 'start');
            if (show) s += (r.C > 1 ? K.txt(92, 86.4, '1 ' + r.names[0] + ' = ' + r.C + ' bits', 3.4, T.soft, 'end') + K.txt(92, 92, 'all of it = ' + r.T + ' bits', 3.4, GOLD, 'end') : ''); return s;
          }
        };
        return {
          draw: function () {
            var c = CLIPS[X.memo.kind]; views();
            if (!X.started()) { var s = P.glow(50, 60, 44, c, 0.35), n, op = [-24, -15, -7, 0][claps]; s += D.rect(20, 52, 60, 34, '#23252d', 2.4, 'stroke="#ffffff" stroke-width=".7"') + D.line(20, 64, 80, 64, '#ffffff', 0.4) + D.line(50, 64, 50, 86, '#ffffff', 0.4) + K.txt(35, 60, 'CLIP STUDIO', 4, '#ffffff') + K.txt(68, 60, 'TAKE ' + (claps + 1), 4, GOLD) + star(35, 75, 14, X.step() === 1 && !fx.calm ? 'class="k-bob"' : '') + K.txt(65, 73, 'STARS', 3.3, T.soft) + K.txt(65, 80, 'this one', 5, '#ffffff'); s += '<g transform="rotate(' + op + ' 21 51)">' + D.rect(20, 43, 60, 8.6, '#ffffff', 1.4); for (n = 0; n < 6; n++) s += D.poly([[22 + n * 10, 51.6], [27 + n * 10, 43], [32 + n * 10, 43], [27 + n * 10, 51.6]], NIGHT); s += '</g>'; V.set(s + thumb(92, 95, 1.1)); return; }
            V.set(draws[r.kind](X.teach >= 2 || X.help || X.won(), X.won(), c));
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (r.kind === 'div') { for (var j = 0; j < 4; j++) if (d.at.charAt(j) !== r.put.right.charAt(j)) { var sp = st.get('n' + j); return sp ? [sp.x + 2, sp.y + 4] : null; } return null; }
            var v = r.T - d.n; return !v ? null : v >= r.C ? [88, 114] : v > 0 ? [64, 114] : -v >= r.C ? [16, 114] : [40, 114];
          },
          miss: function () {
            played = true; fx.shake(st, 0.9); var t;
            if (r.kind === 'div') { var v = JOBS.value(r, d.at), ans = r.q[0] * r.q[3] / (r.q[1] * r.q[2]); t = d.at === r.put.none ? 'You kept the second fraction as it was. It has to flip.' : d.at === r.put.first ? 'The first fraction flipped. Flip the second one instead.' : v > ans ? 'Too many clips. They run past the space.' : 'Not enough clips. The space stays empty.'; }
            else if (r.kind === 'fit') t = d.n > r.T ? 'It runs past the end. Trim ' + (d.n - r.T) + (d.n - r.T > 1 ? ' frames.' : ' frame.') : 'The space is not full yet. Keep laying clips.';
            else t = d.n > r.T ? { soup: 'There is not that much soup.', trail: 'You ran past the finish.', wall: 'You painted the neighbor\u2019s wall too.' }[r.where] : { soup: 'Still soup in the pot. Keep filling.', trail: 'You are not at the finish yet.', wall: 'There is still bare wall.' }[r.where];
            X.say(t); X.later(5000, function () { played = false; X.say(X.askFor()); });
          },
          win: function () { var c = CLIPS[X.memo.kind], end = X.index === X.total - 1; fx.flash(st, 'rgba(255,255,255,.6)'); fx.punch(st, 50, 46, 1.09); fx.boom(st, 'confetti', 50, 60, { n: 46, colors: [c, '#26d9f2', GOLD, '#ffffff'] }); fx.boom(st, 'spark', 50, 42, { n: 24, colors: [c, '#ffffff'] }); X.say(end ? 'Seven million views. Mostly for the thumb.' : ['Great take. Whose thumb is that?', 'The thumb is back.', 'Fans are asking about the thumb.', 'The thumb has its own page now.'][X.index % 4]); if (end) { fx.finale(X, [c, '#26d9f2', GOLD]); X.sk.after(1900, function () { credits(X, X.pick()); }); } }
        };
      }
    });
  });
  // what the numbers over and under the line come to
  JOBS.value = function (r, at) { var a = 1, b = 1; at.split('').forEach(function (z, j) { if (z === 't') a *= r.q[j]; else b *= r.q[j]; }); return a / b; };
})();
