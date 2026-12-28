/* Sidekick game shell: switchyard. Switchyard, a subway where YOU write the switches (grades 6 and 7). It sits on core.js, look.js, pieces.js.
   Every train wears a number, x, and the color of its station. At the switch the number is put into a rule: if the rule is TRUE the points
   send the train to the first station, if not it goes on. Press Go and WATCH every train run, get tested, and arrive. Three jobs:
     trains: [-7, -3, -1, 2], gold: [-1, 2], signs: ['<', '>'], nums: [-3, 3], ans: ['>', -3]     build the rule from plates.     trap: ['<', -3]
         lhs: [1, 7]          the rule starts with x + 7 (a times x, plus b) instead of x
         pink: [2]            a second switch for the trains the first one lets by; ans and trap then have four parts
         old: [-2, 3, '>', 11]  the colors are hidden: the short rule must send every train where the long one, -2x + 3 > 11, did
     paint: ['=', 12], lhs: [1, 7], trains: [5, 12, 19]     the rule is there already: tap the trains that make it true.            trap: [12]
   Round keys: the job, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), stops (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, INK = '#15171c';
  var LINE = [{ c: '#ffc400', t: INK }, { c: '#1463ff', t: '#ffffff' }, { c: '#ff2e8a', t: '#ffffff' }], GREY = { c: '#7d838f', t: '#ffffff' };
  var T = K.look('switchyard', { sound: 'bell|-2', fx: 'vroom', host: '🚇', sleek: { bg: ['#f7f8f8', '#dfe4e8'], acc: '#1463ff', acc2: '#ff2e8a', light: true, pattern: 'none', crew: { style: 'cap', gear: 'none', skin: '#8d5a3b', top: '#15171c' } }, art: function (p) {
    var y = p.top, s = '', i, j, row = 0; for (j = 0; j < p.T; j += 6.5, row++) for (i = row % 2 ? -7 : 0; i < 100; i += 14) s += '<rect x="' + (i + 0.35) + '" y="' + (j + 0.35) + '" width="13.300" height="5.800" rx=".5" fill="#ffffff" opacity="' + (0.35 + p.rnd() * 0.5).toFixed(2) + '"/>';
    s += '<rect y="' + (y - 14.4) + '" width="100" height="13" fill="#15171c"/><rect y="' + (y - 13.2) + '" width="100" height=".7" fill="#ffffff"/><text x="4" y="' + (y - 3.8) + '" font-size="9.600" font-weight="700" letter-spacing="-.3" fill="#ffffff" font-family="Lexend,Fredoka,sans-serif">SWITCHYARD</text>'; LINE.forEach(function (l, k) { s += '<circle cx="' + (76 + k * 8.4) + '" cy="' + (y - 7) + '" r="3.700" fill="' + l.c + '"/><text x="' + (76 + k * 8.4) + '" y="' + (y - 5.1) + '" font-size="5.200" font-weight="700" text-anchor="middle" fill="' + l.t + '" font-family="Lexend,Fredoka,sans-serif">' + 'SYX'.charAt(k) + '</text>'; });
    s += '<rect y="' + (y + 99.2) + '" width="100" height="60" fill="#2b2e36"/><rect y="' + (y + 99.2) + '" width="100" height="2.600" fill="#ffc400"/>'; for (i = 0; i < 40; i++) s += '<circle cx="' + (1.2 + i * 2.5) + '" cy="' + (y + 100.5) + '" r=".55" fill="#c79400"/>';
    return s;
  } });
  var STOP = { '🥨': 'Pretzel St', '☕': 'Coffee Ct', '🎧': 'Loud Ave', '🧦': 'Lost Sock', '🍩': 'Donut Dr', '🌵': 'Cactus Pt' }, SG = { '<': '<', '>': '>', '=': '=', '≤': '≤', '≥': '≥' };
  var fmt = function (v) { return String(nice(v)).replace('-', '−'); }, esc = function (t) { return String(t).replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var val = function (l, x) { return nice(l[0] * x + l[1]); }, say = function (l) { return (l[0] === 1 ? 'x' : l[0] === -1 ? '−x' : fmt(l[0]) + 'x') + (l[1] ? (l[1] > 0 ? ' + ' : ' − ') + fmt(Math.abs(l[1])) : ''); };
  var put = function (l, x) { return l[0] === 1 && !l[1] ? fmt(x) : (l[0] === 1 ? fmt(x) : fmt(l[0]) + '(' + fmt(x) + ')') + (l[1] ? (l[1] > 0 ? ' + ' : ' − ') + fmt(Math.abs(l[1])) : ''); };
  var is = function (a, s, b) { return s === '<' ? a < b : s === '>' ? a > b : s === '=' ? a === b : s === '≤' ? a <= b : s === '≥' ? a >= b : false; };
  var bullet = function (x, y, r, l, t, more) { return '<g ' + (more || '') + '>' + D.circ(x, y + 0.5, r, 'rgba(20,24,31,.25)') + D.circ(x, y, r, l.c, 'stroke="#ffffff" stroke-width=".7"') + K.txt(x, y + r * 0.36, t, r * (t.length > 3 ? 0.72 : t.length > 2 ? 0.86 : 1.04), l.t) + '</g>'; };
  var bird = function (x, y, s) { return P.at(x, y, s, '<path d="M-4.6 -1.4q1.2 -4.4 5 -4.2 .4 -3 2.6 -3 2.2 .2 2.2 2.6 .4 6 -4.600 6 -3 0 -7.600 1.400 .6 -2 2.400 -2.800z" fill="#8fa3b8"/><path d="M-3.400 -1.600q3 -2.600 5.400 -.4 -2.200 2.600 -5.400 .4z" fill="#5f7389"/><path d="M1 -5q2 1.400 4 .2l-.4 1.600q-1.800 .8 -3.600 -.4z" fill="#4dbf9f"/><path d="M5.100 -7l1.900 .7 -1.900 .6z" fill="#ffb347"/><circle cx="3.900" cy="-7.100" r=".42" fill="#14181f"/>'); };
  // where a train goes. rule: [sign, number, sign, number]. 0 the first station, 2 the second (only with two switches), 1 the last
  var route = function (r, rule, x) { return is(val(r.lhs, x), rule[0], rule[1]) ? 0 : r.two && is(x, rule[2], rule[3]) ? 2 : 1; };
  var full = function (r, d) { return d.rule.slice(0, r.two ? 4 : 2).every(function (v) { return v !== ''; }); };

  S.shell.add('switchyard', function (spec) {
    return K.build('switchyard', spec, {
      picks: ['🥨', '☕', '🎧', '🧦', '🍩', '🌵'], pickKey: 'stops', pickLabel: 'Name the first station after this', lines: ['Pick your first station.', 'Pull the lever. Tap 3 times.'], intro: 'Pick your first station. Then pull the lever.', host: '🚇', hostLabel: 'The dispatcher', emoji: '🚇', done: 'Every train on time.', last: 'Last train. No help this time.', askSize: 4, cheerAt: [50, 60],
      read: function (o, name) {
        var no = function (m) { fail('switchyard', name + ' ' + m); }, r = { x: o.trains, lhs: o.lhs || [1, 0], paint: Array.isArray(o.paint) ? o.paint : null, old: o.old || null, two: Array.isArray(o.pink) }, want;
        if (!Array.isArray(r.x) || r.x.length < 2 || r.x.length > 6) no('needs 2 to 6 `trains`');
        if (r.paint) { r.kind = 'paint'; r.rule = r.paint; r.home = r.x.map(function (x) { return route(r, r.rule, x); }); if (!Array.isArray(o.trap)) no('needs `trap`: the trains a slip paints'); r.trap = r.x.map(function (x) { return o.trap.indexOf(x) >= 0 ? 0 : 1; }); if (r.trap.join() === r.home.join()) no('the slip must not be the answer'); return r; }
        r.kind = 'rule'; r.signs = o.signs || ['<', '>']; r.nums = o.nums || []; r.ans = o.ans; r.trap = o.trap; if (!Array.isArray(r.ans) || !Array.isArray(r.trap)) no('needs `ans` and `trap`: a sign and a number (two of each with `pink`)'); if (r.signs.length + r.nums.length > 7) no('has more than 7 plates');
        if (r.old) { want = r.old; r.home = r.x.map(function (x) { return is(nice(want[0] * x + want[1]), want[2], want[3]) ? 0 : 1; }); } else r.home = r.x.map(function (x) { return (o.gold || []).indexOf(x) >= 0 ? 0 : r.two && o.pink.indexOf(x) >= 0 ? 2 : 1; });
        var runs = function (rule) { return r.x.map(function (x) { return route(r, rule, x); }).join(); }; if (runs(r.ans) !== r.home.join()) no('`ans` does not send every train home'); if (runs(r.trap) === r.home.join()) no('`trap` sends every train home'); return r;
      },
      data: function (G) { return G.r.kind === 'paint' ? { p: G.r.x.map(function () { return 1; }) } : { rule: ['', '', '', ''] }; },
      say: function (G) { return G.r.kind === 'paint' ? 'Tap a train to paint it. Paint the ones that make the rule true.' : 'Drag plates into the switch. Then press Go and watch.'; },
      ask: function (G) { var r = G.r; return r.kind === 'paint' ? 'Which trains make it true?' : r.old ? 'The old sign says ' + say(r.old) + ' ' + r.old[2] + ' ' + fmt(r.old[3]) + '. Write it short.' : 'Build the rule. Send every train to its color.'; }, action: 'Go',
      win: function (G) { var r = G.r; return r.kind === 'paint' ? 'Every painted train makes ' + say(r.lhs) + ' ' + r.rule[0] + ' ' + fmt(r.rule[1]) + ' true.' : 'Every train is home. The rule is true for exactly the right ones.'; }, why: function (G) { var r = G.r; return r.old && r.old[0] < 0 ? 'You divided by ' + fmt(r.old[0]) + '. That turns the sign around.' : G.r.kind === 'paint' ? 'Put each number in for x. Is it true then?' : 'Test one train. Put its number in for x.'; },
      how: function (G) {
        var r = G.r; if (r.kind === 'paint') return ['x is the number on a train. Put it in the rule.', 'Yellow means true, blue means not true.', 'Paint them, then Go. The switch checks each one.'];
        if (r.old) return ['x is the number on a train. Write the old sign the short way.', 'Then Go. Every train is tested on both signs.'];
        return ['x is the number on a train. Drag a sign and a number in.', 'If the rule is true, the train goes to the yellow station.'];
      },
      lesson: function (G) {
        var r = G.r, u = r.rule || r.ans, i = r.home.indexOf(0), j = r.home.indexOf(1), v = r.x[i < 0 ? 0 : i], w = r.x[j < 0 ? 0 : j], t = function (x) { var a = val(r.lhs, x); return (r.lhs[0] === 1 && !r.lhs[1] ? '' : put(r.lhs, x) + ' is ' + fmt(a) + '. ') + 'Is ' + fmt(a) + ' ' + ({ '<': 'less than', '>': 'more than', '=': 'equal to', '≤': 'at most', '≥': 'at least' })[u[0]] + ' ' + fmt(u[1]) + '? '; };
        if (r.kind === 'paint') return ['Try the numbers in the rule, one by one.', 'Take ' + fmt(v) + '. ' + t(v) + 'Yes. Paint it.', 'Take ' + fmt(w) + '. ' + t(w) + 'No. Leave it.'];
        if (r.old) return ['Undo the ' + (r.old[1] > 0 ? 'plus ' : 'minus ') + fmt(Math.abs(r.old[1])) + ' first: ' + fmt(r.old[0]) + 'x and ' + fmt(nice(r.old[3] - r.old[1])) + '.', 'Now divide by ' + fmt(r.old[0]) + '. That gives ' + fmt(r.ans[1]) + '.', r.old[0] < 0 ? 'Dividing by a negative turns the sign around.' : 'Dividing by a positive keeps the sign.'];
        return ['Look at the trains for the first station.', t(v) + 'Yes, so ' + fmt(v) + ' goes left.', t(w) + 'No, so ' + fmt(w) + ' goes on.'];
      },
      steps: function (G, slip) { var r = G.r, used = []; if (r.kind === 'paint') return (slip ? r.trap : r.home).map(function (h, i) { return h === 0 ? { tap: 't' + i } : null; }).filter(Boolean); var u = slip ? r.trap : r.ans; return u.map(function (v, k) { var list = k % 2 ? r.nums : r.signs, i; for (i = 0; i < list.length; i++) if (list[i] === v && used.indexOf(k % 2 + '-' + i) < 0) break; used.push(k % 2 + '-' + i); return { drag: (k % 2 ? 'n' : 's') + i, to: 'z' + k }; }); },
      check: function (r, d) { return r.kind === 'paint' ? d.p.join() === r.home.join() : full(r, d) && r.x.every(function (x, i) { return route(r, d.rule, x) === r.home[i]; }); },
      trap: function (r, d) { return r.kind === 'paint' ? d.p.join() === r.trap.join() : r.trap.every(function (v, i) { return d.rule[i] === v; }); }, ready: function (r, d) { return r.kind === 'paint' ? d.moved : full(r, d); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 94, 3, true), n = r.x.length, pulls = 0, mode = 'depot', ride = [], run = 0, zs = [], names = ['', 'Nap Ave', 'Elbow Rd'], live = function () { return X.started() && !X.won(); }, i;
        // the depot: a number line when there is help, otherwise the trains just stand in a row
        var lo = Math.min.apply(null, r.x), hi = Math.max.apply(null, r.x), sx = function (v) { return 9 + (v - lo) / (hi - lo || 1) * 82; }, sorted = r.x.slice().sort(function (a, b) { return a - b; }), fits = sorted.every(function (v, k) { return !k || sx(v) - sx(sorted[k - 1]) >= 9.4; });
        var onLine = function () { return X.teach >= 1 || X.help || X.won(); }, spot = function (k) { return onLine() && fits ? sx(r.x[k]) : onLine() ? 9 + sorted.indexOf(r.x[k]) * 82 / Math.max(1, n - 1) : 9 + k * 82 / Math.max(1, n - 1); };
        var at = r.two ? [[30, 44.600], [70, 61]] : [[50, 46.600]], pw = r.two ? 47 : 72, ph = 13.4, sta = r.two ? [[3, 30], [67, 30], [35, 30]] : [[4, 44], [52, 44]], seat = function (s, k, m) { return [sta[s][0] + sta[s][1] / 2 + (k - (m - 1) / 2) * Math.min(9.4, (sta[s][1] - 9) / Math.max(1, m - 1)), 87.4]; };
        var legs = r.two ? { 0: 'V58C30 70 18 66 18 81', 1: 'V58C30 65 70 52 70 61V75.500C70 80 82 77 82 82', 2: 'V58C30 65 70 52 70 61V75.500C70 80 50 77 50 82' } : { 0: 'V63C50 74 26 69 26 81', 1: 'V63C50 74 74 69 74 81' };
        var home = function (k) { return r.kind === 'paint' ? d.p[k] : r.home[k]; }, look = function (k) { return r.kind === 'paint' ? LINE[d.p[k]] : r.old && !X.help && !X.won() ? GREY : LINE[r.home[k]]; }, rule = function () { return r.kind === 'paint' ? r.rule : d.rule; };
        // two little signal boxes: what the switch found out about the train that is passing
        var boxes = [r.two ? [27, 62] : [50, 63.600], r.two ? [70, 78] : [50, 72.500]].map(function (q, k) { var b = X.g(st.sprite({ html: '', w: 60, h: 8, x: q[0], y: q[1], z: 31, label: 'Signal box ' + (k + 1) })); b.el.style.pointerEvents = 'none'; return b; });
        var signal = function (t, ok, k) { if (!t) boxes[1].set({ html: '', w: 60, h: 8 }); boxes[k || 0].set({ html: t ? '<div style="width:100%;height:100%;display:grid;place-items:center"><span style="background:' + INK + ';color:' + (ok ? '#7dffb0' : '#ffb3c4') + ';border-radius:99px;padding:1.100cqw 3.200cqw;font:700 4.200cqw/1 Lexend,sans-serif;white-space:nowrap;box-shadow:0 0 0 .5cqw #fff">' + t + '</span></div>' : '', w: 60, h: 8 }); };
        var tag = st.sprite({ html: '', w: 56, h: 5, x: 37, y: 3.4, z: 6, label: 'On time' }); tag.el.style.pointerEvents = 'none'; var clock = function () { tag.set({ html: '<div style="font:700 3.500cqw/1 Lexend,sans-serif;color:' + INK + ';display:flex;align-items:center;height:100%"><i style="width:2cqw;height:2cqw;border-radius:50%;margin-right:1.400cqw;background:#ff2e8a"></i>ON TIME: ' + ['4%', '27%', '49%', '71%', '93%', '100%'][X.index + (X.won() ? 1 : 0)] + '</div>', w: 56, h: 5 }); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 46, x: 50, y: 62, label: 'The switch lever', hand: [62, 66], onTap: function (k) { pulls = k; sound('chop'); fx.shake(st, 0.5); fx.boom(st, 'spark', 50, 82, { n: 14, colors: ['#ffc400', '#ffffff', '#1463ff'] }); } });

        // ---- hands
        if (r.kind === 'rule') {
          at.slice(0, r.two ? 2 : 1).forEach(function (a, s) { var sw = r.two ? 11.6 : 13, nw = r.two ? 14 : 16, x1 = a[0] + pw / 2 - nw - sw - 2.6; ['sign', 'num'].forEach(function (kd, j) { zs[s * 2 + j] = st.zone({ id: 'z' + (s * 2 + j), x: j ? x1 + sw + 1.2 : x1, y: a[1] + 0.700, w: j ? nw : sw, h: 12, look: 'ghost', layout: 'flow', pad: 0.200, capacity: 1, swap: true, accepts: kd, showLabel: false, label: (j ? 'The number' : 'The sign') + ' of switch ' + (s + 1), z: 5, onDrop: function (sp) { sp.pop(); sound('chop'); } }); }); });
          var all = r.signs.map(function (v, k) { return ['s' + k, SG[v], 'sign', v]; }).concat(r.nums.map(function (v, k) { return ['n' + k, fmt(v), 'num', v]; })), wd = function (a) { return a[2] === 'sign' ? 11 : 13; }, sum = all.reduce(function (q, a) { return q + wd(a) + 1.6; }, -1.6), cx = 50 - sum / 2;
          all.forEach(function (a) { var w = wd(a), sg = a[2] === 'sign'; X.g(st.sprite({ id: a[0], html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:' + (sg ? '#ffffff' : INK) + ';color:' + (sg ? INK : '#ffffff') + ';border:.5cqw solid ' + (sg ? INK : '#ffffff') + ';border-radius:' + (sg ? '50%' : '1.800cqw') + ';font:700 ' + (sg ? 6.4 : a[1].length > 3 ? 4.6 : 5.6) + 'cqw/1 Lexend,sans-serif;box-shadow:0 .7cqw 0 rgba(0,0,0,.35)">' + esc(a[1]) + '</div>', w: w, h: 11, x: cx + w / 2, y: 109.500, z: 12, drag: true, kind: a[2], value: a[3], label: (sg ? 'Sign ' : 'Number ') + a[1] })); cx += w + 1.6; });
          st.on('change', function () { if (!live()) return; var now = [0, 1, 2, 3].map(function (k) { return zs[k] && zs[k].sprites[0] ? zs[k].sprites[0].value : ''; }); if (now.join() !== d.rule.join()) { d.rule = now; d.moved = true; back(); X.say(X.askFor()); X.draw(); } });
        } else r.x.forEach(function (x, k) { K.hot(X, 't' + k, spot(k), 35, Math.min(16, 82 / Math.max(1, n - 1) - 0.4), 12, 'Train ' + fmt(x) + '. Tap to paint it', function () { back(); d.p[k] = d.p[k] ? 0 : 1; d.moved = true; sound(d.p[k] ? 'tick' : 'pop'); fx.boom(st, 'spark', spot(k), 35, { n: 10, colors: [LINE[d.p[k]].c, '#ffffff'] }); }); });

        // ---- the trains run, one behind the other
        var back = function () { run += 1; ride.forEach(function (e) { e.remove(); }); ride = []; signal(''); mode = 'depot'; };
        var go = function (after) {
          var me = (run += 1), u = st.el.getBoundingClientRect().width / 100, doc = document, order = r.x.map(function (x, k) { return k; }).sort(function (a, b) { return Math.abs(spot(a) - at[0][0]) - Math.abs(spot(b) - at[0][0]); }), to = r.x.map(function (x) { return route(r, rule(), x); }), took = [0, 0, 0];
          if (fx.calm || !st.el.animate) { mode = 'parked'; X.draw(); after(); return; }
          mode = 'run'; order.forEach(function (k, q) {
            var x = r.x[k], s = to[k], l = look(k), e = doc.createElement('div'), path = doc.createElementNS('http://www.w3.org/2000/svg', 'path'), end = seat(s, took[s]++, to.filter(function (v) { return v === s; }).length), kf = [], j, L, wait = q * 760, ms = 1900, x0 = spot(k), v = val(r.lhs, x);
            path.setAttribute('d', 'M' + x0 + ' 35V41H' + at[0][0] + legs[s] + 'V87.4H' + end[0]); L = path.getTotalLength(); for (j = 0; j <= 40; j++) { var pt = path.getPointAtLength(L * j / 40); kf.push({ transform: 'translate(' + pt.x * u + 'px,' + pt.y * u + 'px)' }); }
            e.style.cssText = 'left:0;top:0;width:9.600cqw;height:9.600cqw;margin:-4.800cqw 0 0 -4.800cqw;box-sizing:border-box;border-radius:50%;z-index:' + (30 - q) + ';pointer-events:none;display:grid;place-items:center;border:.7cqw solid #fff;background:' + l.c + ';color:' + l.t + ';box-shadow:0 .6cqw 1.400cqw rgba(0,0,0,.35);font:700 ' + (fmt(x).length > 3 ? 3.3 : 4.4) + 'cqw/1 Lexend,sans-serif'; e.textContent = fmt(x); st.el.appendChild(e); ride.push(e);
            e.animate(kf, { duration: ms, delay: wait, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'both' });
            X.sk.after(wait + ms * 0.4, function () { if (me !== run) return; var R = rule(), ok = is(v, R[0], R[1]); sound(ok ? 'ding' : 'tick'); signal(esc((r.lhs[0] === 1 && !r.lhs[1] ? '' : put(r.lhs, x) + ' is ' + fmt(v) + '.  ') + fmt(v) + ' ' + R[0] + ' ' + fmt(R[1])) + (ok ? '  true!' : '  not true'), ok); if (r.two) boxes[1].set({ html: '', w: 60, h: 8 }); if (r.old) { var ov = nice(r.old[0] * x + r.old[1]), oo = is(ov, r.old[2], r.old[3]); signal('old sign: ' + esc(fmt(ov) + ' ' + r.old[2] + ' ' + fmt(r.old[3])) + (oo ? '  true!' : '  not true'), oo, 1); } });
            if (r.two && s !== 0) X.sk.after(wait + ms * 0.66, function () { if (me !== run) return; var R = rule(), ok = is(x, R[2], R[3]); sound(ok ? 'ding' : 'tick'); signal(esc(fmt(x) + ' ' + R[2] + ' ' + fmt(R[3])) + (ok ? '  true!' : '  not true'), ok, 1); });
            X.sk.after(wait + ms, function () { if (me !== run) return; var good = s === home(k); sound(good ? 'pop' : 'no'); if (good) fx.boom(st, 'spark', end[0], end[1], { n: 12, colors: [LINE[s].c, '#ffffff'] }); else { fx.boom(st, 'smoke', end[0], end[1], { n: 6, colors: ['#b8bdc6', '#dfe3e8'] }); fx.note(st, end[0], end[1] - 5, '?!', '#ff2e8a'); } });
          });
          X.sk.after((n - 1) * 760 + 2100, function () { if (me !== run) return; ride.forEach(function (e) { e.remove(); }); ride = []; signal(''); mode = 'parked'; X.draw(); after(); });
        };
        // the departure board, letter by letter
        var board = function () {
          if (fx.calm || !st.el.animate) return; var rows = ['EVERY TRAIN', 'IS ON TIME', 'EVEN THE', 'PIGEON'], e = document.createElement('div'), cells = [], AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; e.style.cssText = 'left:3cqw;right:3cqw;top:34cqw;z-index:36;pointer-events:none;background:#0c0d11;border:1cqw solid #33363f;border-radius:2.400cqw;padding:3cqw 2cqw;display:grid;box-shadow:0 2cqw 5cqw rgba(0,0,0,.4)'; rows.forEach(function (t) { var row = document.createElement('div'), k; row.style.cssText = 'display:flex;justify-content:center;margin:.6cqw 0'; for (k = 0; k < 11; k++) { var c = document.createElement('i'); c.style.cssText = 'font:700 6.200cqw/9.400cqw Lexend,sans-serif;font-style:normal;width:7.200cqw;height:9.400cqw;margin:0 .3cqw;text-align:center;background:linear-gradient(#2a2d36 49%,#0c0d11 49% 51%,#22252d 51%);color:#ffd84d;border-radius:.8cqw'; row.appendChild(c); cells.push([c, t.charAt(k) || ' ']); } e.appendChild(row); }); st.el.appendChild(e); e.animate([{ transform: 'translateY(-40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300 });
          cells.forEach(function (c, k) { for (var j = 0; j < 7; j++) (function (j) { X.sk.after(260 + k * 28 + j * 60, function () { c[0].textContent = j === 6 ? c[1] : c[1] === ' ' ? '' : AB.charAt((k * 7 + j * 5) % 26); if (j === 6 && k % 4 === 0) sound('tick'); }); })(j); });
        };
        return {
          draw: function () {
            clock(); names[0] = STOP[X.pick()] || 'First St'; var s = '', R = r.kind === 'paint' ? r.rule : d.rule, track = function (p, c) { return D.path(p, 'none', 'stroke="#ffffff" stroke-width="5.400"') + D.path(p, 'none', 'stroke="' + c + '" stroke-width="3.600"'); };
            if (!X.started()) {
              var a = [28, -24, 26, -26][pulls]; s += track('M50 30V62C50 78 24 74 24 98', LINE[0].c) + track('M50 30V62C50 78 76 74 76 98', LINE[1].c) + bullet(50, 38 + pulls * 4, 9, LINE[pulls % 2], ['−3', '2', '0', '7'][pulls]) + D.rect(38, 78, 24, 8, INK, 2.400) + '<g transform="rotate(' + a + ' 50 80)">' + D.rect(48.4, 58, 3.200, 23, '#8b909a', 1.600) + D.circ(50, 57, 4.4, '#ff2e8a', 'stroke="#ffffff" stroke-width=".8"') + '</g>' + D.circ(50, 81, 3, '#3d414c'); V.set(s + bird(84, 95, 1.5)); return;
            }
            // tracks
            var muddled = !onLine() && String(sorted) !== String(r.x); if (muddled) { for (i = 0; i < n; i++) s += D.line(spot(i) - 5, 41, spot(i) + 5, 41, '#ffffff', 3.4) + D.line(spot(i) - 5, 41, spot(i) + 5, 41, '#7d838f', 2); s += K.txt(94, 46.2, 'waiting, in any order', 3.3, '#5d6470', 'end'); } else s += D.line(6, 41, 94, 41, '#ffffff', 3.4) + D.line(6, 41, 94, 41, '#7d838f', 2); var top0 = 'M' + at[0][0] + ' 41'; [1, 2, 0].forEach(function (k) { if (legs[k]) s += track(top0 + legs[k], LINE[k].c); }); s += track(top0 + 'V46', '#7d838f');
            for (i = 0; i < n; i++) s += D.line(spot(i), 35, spot(i), 41, '#7d838f', 1.6);
            var showLine = onLine() && fits, xOnly = r.lhs[0] === 1 && !r.lhs[1];
            if (showLine && hi - lo <= 24) { for (i = Math.ceil(lo); i <= hi; i++) s += D.line(sx(i), 40, sx(i), 42, INK, 0.4); if (lo < 0 && hi > 0) s += K.txt(sx(0), 45.500, '0', 3.4, INK); }
            if (showLine && xOnly && R[0] && R[1] !== '' && (X.teach >= 2 || X.help) && R[0] !== '=') { var up = R[0] === '>' || R[0] === '≥', b = clampX(sx(R[1])); s += D.rect(up ? b : 5, 40, up ? 95 - b : b - 5, 2, LINE[0].c) + D.circ(b, 41, 1.7, R[0] === '≥' || R[0] === '≤' ? LINE[0].c : '#ffffff', 'stroke="' + INK + '" stroke-width=".5"'); }
            // the switches: a rule on a black plate
            at.forEach(function (a, k) {
              var x = a[0] - pw / 2, y = a[1], l = k ? [1, 0] : r.lhs, sw = r.two ? 11.6 : 13, nw = r.two ? 14 : 16, x1 = a[0] + pw / 2 - nw - sw - 2.6; s += D.rect(x, y, pw, ph, INK, 2) + D.rect(x + 1.2, y + 1, pw - 2.4, 0.5, '#ffffff') + K.txt((x + x1) / 2 + 0.4, y + 9.4, say(l), r.two ? 6 : say(l).length > 5 ? 5.8 : 6.8, '#ffffff');
              if (r.kind === 'paint') s += K.txt(x1 + sw / 2, y + 9.4, esc(SG[R[0]]), 7, '#ffd84d') + K.txt(x1 + sw + 1 + nw / 2, y + 9.4, fmt(R[1]), 6.8, '#ffffff'); else { if (!R[k * 2]) s += D.circ(x1 + sw / 2, y + 6.8, 5.2, 'none', 'stroke="#ffd84d" stroke-width=".5" stroke-dasharray="1.3 1"'); if (R[k * 2 + 1] === '') s += D.rect(x1 + sw + 1.6, y + 1.8, nw - 1, 10, 'none', 1.6, 'stroke="#ffd84d" stroke-width=".5" stroke-dasharray="1.3 1"'); }
            });
            s += r.two ? D.text(12.500, 71, 'true', 3.6, INK, 'middle', '#ffffff') + D.text(63, 57.600, 'not true', 3.6, INK, 'middle', '#ffffff') + D.text(46, 78, 'true', 3.6, INK, 'middle', '#ffffff') + D.text(88.500, 78.200, 'not true', 3.6, INK, 'middle', '#ffffff') : D.text(20, 72, 'true', 4.2, INK, 'middle', '#ffffff') + D.text(82, 72, 'not true', 4.2, INK, 'middle', '#ffffff');
            // the stations
            sta.forEach(function (a, k) { var nm = names[k]; s += D.rect(a[0], 81, a[1], 17, '#ffffff', 2, 'stroke="' + LINE[k].c + '" stroke-width="1.200"') + D.rect(a[0] + 0.6, 92.200, a[1] - 1.200, 5.200, INK, 1) + D.circ(a[0] + 4, 94.800, 1.7, LINE[k].c) + K.txt(a[0] + 7, 96.200, nm, r.two ? 3.500 : 4, '#ffffff', 'start') + (k || r.two ? '' : D.pic(X.pick(), a[0] + a[1] - 4, 94.800, 4.6)); });
            if (r.kind === 'paint') s += K.txt(50, 107.500, 'Tap a train to change its color', 3.8, '#ffffff') + bullet(28, 114, 3, LINE[0], '') + K.txt(33, 115.400, 'true', 4.2, '#ffffff', 'start') + bullet(54, 114, 3, LINE[1], '') + K.txt(59, 115.400, 'not true', 4.2, '#ffffff', 'start');
            // the trains: waiting, or parked where the rule sent them
            if (mode === 'depot') for (i = 0; i < n; i++) s += bullet(spot(i), 35, 5, look(i), fmt(r.x[i]));
            if (mode === 'parked') { var to = r.x.map(function (x) { return route(r, R, x); }), took = [0, 0, 0]; r.x.forEach(function (x, k) { var q = seat(to[k], took[to[k]]++, to.filter(function (v) { return v === to[k]; }).length), good = to[k] === home(k); s += bullet(q[0], q[1], 4.6, look(k), fmt(x), good || fx.calm ? '' : 'class="k-shake"') + (good ? '' : D.circ(q[0], q[1], 5.6, 'none', 'stroke="#ff2e8a" stroke-width=".9" stroke-dasharray="1.500 1"') + K.txt(q[0] + 4.500, q[1] - 3.500, '!', 5, '#ff2e8a')); }); if (X.won()) s += bird(sta[0][0] + sta[0][1] - 5, 81.500, 0.9); }
            V.set(s);
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || mode !== 'depot') return null; if (r.kind === 'paint') { for (i = 0; i < n; i++) if (d.p[i] !== r.home[i]) return [spot(i) + 2, 39]; return null; }
            var plan = r.ans, used = {}; for (i = 0; i < plan.length; i++) if (d.rule[i] !== plan[i]) { var list = i % 2 ? r.nums : r.signs, k; for (k = 0; k < list.length; k++) if (list[k] === plan[i] && !used[i % 2 + '-' + k]) { var sp = st.get((i % 2 ? 'n' : 's') + k); if (sp && !(sp.zone && d.rule[+String(sp.zone).slice(1)] === plan[+String(sp.zone).slice(1)])) return [sp.x + 2, sp.y + 4]; } } return null;
          },
          miss: function () {
            var R = rule().slice(), lost = r.x.filter(function (x, k) { return route(r, R, x) !== home(k); }), x = lost[0]; X.say('Watch the trains go...');
            go(function () { var s = route(r, R, x), more = lost.length > 1 ? ' and ' + (lost.length - 1) + ' more' : ''; X.say(r.kind === 'paint' ? 'Train ' + fmt(x) + ' is lost' + (lost.length > 1 ? ', and ' + (lost.length - 1) + ' more' : '') + '. ' + put(r.lhs, x) + (r.lhs[0] === 1 && !r.lhs[1] ? '' : ' is ' + fmt(val(r.lhs, x))) + '. Is that true?' : r.old ? 'Train ' + fmt(x) + more + (lost.length > 1 ? ' are' : ' is') + ' lost. The two signs disagree about ' + fmt(x) + '.' : 'Train ' + fmt(x) + more + (lost.length > 1 ? ' are' : ' is') + ' lost. Test ' + fmt(x) + ' in your rule.'); X.later(5600, function () { back(); X.say(X.askFor()); }); });
          },
          win: function () {
            var end = X.index === X.total - 1; X.say('Go, go, go!'); go(function () { fx.boom(st, 'confetti', 50, 78, { n: 50, colors: ['#ffc400', '#1463ff', '#ff2e8a', '#ffffff'] }); X.say(end ? 'Everyone is home. The pigeon rode for free.' : ['All home. A pigeon got off too.', 'The pigeon takes this line every day.', 'The pigeon found a seat. Nobody else did.', 'The pigeon has a monthly pass.'][X.index % 4]); if (end) { X.sk.after(300, board); X.sk.after(1500, function () { fx.finale(X, ['#ffc400', '#1463ff', '#ff2e8a']); }); } });
          }
        };
      }
    });
  });
  function clampX(v) { return Math.max(5, Math.min(95, v)); }
})();
