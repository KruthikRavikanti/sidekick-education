/* Sidekick game shell: fireworks. Fireworks Barge, a night show on a lake (grade 6). It sits on core.js, look.js, pieces.js.
   The child plans the show, presses play and WATCHES it over the water. The numbers decide what the sky does.
     { kind: 'meet', a: 8, b: 12 }                          coral bursts every a beats, blue every b beats. Lay cues until both rows end on the first beat they share:
                                                            then the golden shell opens. trap (worked out by the shell): the product, 96, long after the crowd fell asleep
     { kind: 'cue', burst: '8.5', climb: '2.75', trap: '5.3' }    burst on the beat: launch time = burst − climb
     { kind: 'cue', parts: ['3.6', '2.75', '0.8'], trap: '6.43' }  launch + climb + wait = the moment to hit the drum
   Round keys: those above; teach, ask, why, win, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), shells (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var RED = '#ff6b7f', BLUE = '#5cc8ff', GOLD = '#ffd166', TINT = [['#ffd166', '#fff3c4'], ['#ff9f6b', '#ffe0cc'], ['#7dffc8', '#e2fff3'], ['#ffb3e6', '#fff0fa'], ['#9fd8ff', '#eef8ff'], ['#d3b3ff', '#f5edff']];
  var T = K.look('fireworks', { sound: 'pluck|-2', fx: 'whoosh', host: '🎆', sleek: { bg: ['#141c5c', '#5b2f86'], acc: GOLD, acc2: RED, pattern: 'stars', crew: { style: 'bun', gear: 'phones', skin: '#c68a5e', top: '#2f3b8f' } }, art: function (p) {
    var y = p.top + 60, g = P.grad(['#3d3fa8', '#27307f', '#1b1f57']), s = g.def, i, x;
    s += P.glow(50, y, 60, '#ff8fa3', 0.3) + P.mountain(12, y, 50, 17, '#4a3f96', false) + P.mountain(46, y, 60, 12, '#54469f', false) + P.mountain(88, y, 54, 20, '#4a3f96', false);
    s += D.rect(0, y, 100, p.T - y, g.url); for (i = 0; i < 26; i++) { x = p.rnd() * 96; s += D.rect(x, y + 1 + p.rnd() * 13, 3 + p.rnd() * 8, 0.35, '#ffffff', 0.2, 'opacity="' + (0.08 + p.rnd() * 0.2).toFixed(2) + '"'); }
    for (i = 0; i < 17; i++) { x = i * 6.2 + p.rnd() * 2; s += D.circ(x, y - 0.8, 0.35, i % 3 ? '#ffe9a6' : '#ffb3c7') + D.rect(x - 0.2, y + 0.6, 0.4, 3, '#ffe9a6', 0.2, 'opacity=".35"'); } return s;
  } });
  // once the show is won the keys have nothing left to do: they go, and the big button takes their place. at: where it sits before that (null: under the picture)
  var stage2 = function (X, ks, at) { if (!X.started()) return; ks.forEach(function (q) { if (X.won()) q.hide(); }); X.go(X.won() ? [50, 111, 62, 12] : at, 'Go live'); };
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, cents = function (t) { var m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(t)); return m ? +m[1] * 100 + +((m[2] || '') + '00').slice(0, 2) : null; };
  var time = function (v) { var s = (v / 100).toFixed(2).replace(/0$/, '').replace(/\.0$/, ''); return s; };

  // light in the sky: a round burst, a rising spark, and the big golden willow
  var burst = function (x, y, r, c, k) { var s = P.glow(x, y, r * 1.5, c, 0.5 * k), i, j, a; for (i = 0; i < 16; i++) { a = i / 16 * Math.PI * 2 + r; s += D.line(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92 + r * 0.06, c, 0.34, 'opacity="' + 0.55 * k + '"'); for (j = 1; j <= 2; j++) s += D.circ(x + Math.cos(a) * r * j / 2, y + Math.sin(a) * r * j / 2 + r * 0.08 * (j - 1), j === 2 ? 0.62 : 0.4, j === 2 ? '#ffffff' : c, 'opacity="' + k + '"'); } return '<g>' + s + '</g>'; };
  var willow = function (x, y, r, c) { var s = P.glow(x, y, r * 1.6, c[0], 0.6), i, dx, up; for (i = 0; i < 26; i++) { dx = (i / 25 - 0.5) * 2; up = Math.sqrt(1 - dx * dx * 0.8); s += D.path('M' + x + ' ' + y + 'q' + (dx * r * 0.6).toFixed(1) + ' ' + (-r * 0.62 * up).toFixed(1) + ' ' + (dx * r).toFixed(1) + ' ' + (r * (0.86 - Math.abs(dx) * 0.42)).toFixed(1), 'none', 'stroke="' + (i % 2 ? c[0] : c[1]) + '" stroke-width="' + (i % 3 ? 0.4 : 0.7) + '" opacity=".85" stroke-dasharray="' + (i % 2 ? '2 .7' : '.5 1') + '"') + D.circ(x + dx * r, y + r * (0.86 - Math.abs(dx) * 0.42), 0.6, '#ffffff'); } return '<g class="k-grow">' + s + D.circ(x, y, 1.6, '#ffffff') + '</g>'; };
  // the barge with its tubes, and the crowd on the shore (idle, zzz, yay)
  var barge = function (tubes, hot) { var s = D.oval(50, 67.4, 34, 1.6, 'rgba(10,12,50,.5)'), n = tubes.length; s += tubes.map(function (t, i) { var x = 50 + (i - (n - 1) / 2) * 15, up = hot === i; return D.rect(x - 2.6, 53.5, 5.2, 9, t[0], 1) + D.rect(x - 2.6, 53.5, 1.4, 9, '#ffffff', 0.6, 'opacity=".35"') + D.rect(x - 3.2, 52.6, 6.4, 1.8, P.dark(t[0], 0.35), 0.8) + (up ? P.glow(x, 52, 7, t[0], 0.9) : ''); }).join(''); s += D.path('M20 61.500h60l-5 6.500h-50z', '#1b1f57', 'stroke="#8f9cff" stroke-width=".5"') + D.rect(20, 61.2, 60, 1.6, '#e8ecff', 0.6); tubes.forEach(function (t, i) { var x = 50 + (i - (n - 1) / 2) * 15; if (t[1]) s += D.rect(x - 7.4, 62, 14.8, 5, '#ffffff', 1.8, 'stroke="' + t[0] + '" stroke-width=".7"') + K.txt(x, 65.600, t[1], 3.1, '#1b1f57'); }); return s; };
  var crowd = function (mood, n) { var s = '', i, x, r = 7; for (i = 0; i < 15; i++) { r = (r * 57 + 23) % 211; x = 3.4 + i * 6.7; var up = mood === 'yay' ? r % 3 : 0, tip = mood === 'zzz' ? 1.4 : 0; s += D.path('M' + (x - 2.6) + ' 78q0 -3.600 2.600 -3.600t2.600 3.600z', '#0f1440') + D.circ(x + tip, 72.8 - up + tip * 0.6, 1.7, '#0f1440') + (mood === 'yay' ? D.line(x - 2, 75, x - 3, 70.4 - up, '#0f1440', 0.9) + D.line(x + 2, 75, x + 3, 70.4 - up, '#0f1440', 0.9) : i % 4 === 1 && mood !== 'zzz' ? D.rect(x + 1.6, 70.6, 1.5, 2.300, '#bfe9ff', 0.3) : ''); if (mood === 'zzz' && i % 4 === 2) s += K.txt(x + 3, 69 - (i % 3), 'z', 3.6, '#ffffff') + K.txt(x + 5.4, 66.4 - (i % 3), 'Z', 4.4, '#ffffff'); } return s; };

  var KIND = {
    meet: {
      how: function (r) { return ['One coral block is ' + r.a + ' beats long. One blue block is ' + r.b + '.', 'Lay blocks until both rows end on the same beat.']; },
      read: function (o, bad) { var ok = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 2 && v <= 12; }; if (!ok(o.a) || !ok(o.b) || o.a === o.b) bad('needs two different numbers `a` and `b`, 2 to 12'); var x = o.a, y = o.b, t; while (y) { t = x % y; x = y; y = t; } var lcm = o.a * o.b / x, same = lcm === o.a * o.b; return { a: o.a, b: o.b, lcm: lcm, x: lcm / o.a, y: lcm / o.b, tx: same ? 1 : o.b, ty: same ? 1 : o.a, top: same ? Math.ceil(lcm * 1.25) : o.a * o.b, coprime: same }; },
      data: function () { return { x: 0, y: 0 }; }, say: 'Drag both rows until they end on the same beat. Make it the first one they share.', action: 'Go live',
      ask: function (r) { return 'Coral every ' + r.a + ' beats, blue every ' + r.b + '. When do they first burst together?'; }, win: function (r) { return 'Beat ' + r.lcm + '. The least common multiple of ' + r.a + ' and ' + r.b + ' is ' + r.lcm + '.'; },
      why: function (r) { return r.coprime ? 'One burst each is not together. Keep going until the rows line up.' : r.a + ' × ' + r.b + ' = ' + r.a * r.b + ' works, but they already met on beat ' + r.lcm + '.'; },
      lesson: function (r) { return ['Coral bursts on ' + [1, 2, 3].map(function (k) { return k * r.a; }).join(', ') + ' and so on.', { at: r.x, say: 'Blue bursts on ' + r.b + ', ' + 2 * r.b + ' and so on.' }, { at: r.x + r.y - 1, say: r.lcm + ' is the first beat on both lists. That is the show!' }]; },
      steps: function (r, slip) { return [{ tap: 'redMore', times: slip ? r.tx : r.x }, { tap: 'blueMore', times: slip ? r.ty : r.y }]; },
      check: function (r, d) { return d.x === r.x && d.y === r.y; }, trap: function (r, d) { return d.x === r.tx && d.y === r.ty; }, ready: function (r, d) { return d.x > 0 && d.y > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 20, u = 76 / r.top, run = 0, beat = -1, sky = [], mood = 'idle', gold = false, Y = { x: 85, y: 95 }, per = { x: r.a, y: r.b }, cap = { x: Math.floor(r.top / r.a), y: Math.floor(r.top / r.b) };
        var still = function () { run += 1; beat = -1; sky = []; mood = 'idle'; gold = false; X.busy = false; };
        var go = function (k, dv) { return function () { var v = d[k] + dv; if (v < 0 || v > cap[k]) { sound('no'); return; } still(); d[k] = v; d.moved = true; sound(dv > 0 ? 'pop' : 'tick'); if (d.x * r.a === d.y * r.b && d.x) sound('ding'); }; };
        var ks = [X.key('redLess', '−', 9, 12, false, 'One coral cue less', go('x', -1), 6, 111), X.key('redMore', '+' + r.a, 25.2, 16.4, false, 'One more coral cue', go('x', 1), 5, 111), X.key('blueLess', '−', 72.6, 12, false, 'One blue cue less', go('y', -1), 6, 111), X.key('blueMore', '+' + r.b, 88.8, 16.4, false, 'One more blue cue', go('y', 1), 5, 111)];
        if (!X.solo) ks.push(X.key('play2', '▶ Rehearse', 50, 29, true, 'Watch your plan play', function () { if (!d.x && !d.y) { sound('no'); X.say('Lay a few cues first.'); return; } show(function () { X.say(d.x * r.a === d.y * r.b ? (d.x > r.x ? 'Together, yes. But was that the first time?' : 'Together! Ready to go live?') : 'They ended on different beats.'); }); }, 3.9, 111));
        ['x', 'y'].forEach(function (k) { K.touch(st, { x: 16, y: Y[k] - 5, w: 83, h: 9.8, dir: 'h', on: function () { return X.started() && !X.won() && !X.busy; }, at: function () { return [clip(x0 + d[k] * per[k] * u + 5, x0 + 5, 96), Y[k]]; }, value: function () { return d[k]; }, want: function (px) { return clip(Math.round((px - 4 - x0) / u / per[k]), 0, cap[k]); }, set: function (v) { still(); d[k] = v; d.moved = true; sound('tick'); if (d.x * r.a === d.y * r.b && d.x) sound('ding'); X.say(X.askFor()); X.draw(); st.changed(); } }); });
        // play the plan, beat by beat
        var show = function (then) { still(); var me = run, ends = [d.x * r.a, d.y * r.b], end = Math.max(ends[0], ends[1]), dt = clip(5000 / end, 46, 230), t; if (fx.calm) { beat = end; if (end > r.lcm) mood = 'zzz'; then(); return; } X.busy = true;
          var one = function (t) { return function () { if (me !== run) return; beat = t; var R = t % r.a === 0 && t <= ends[0], B = t % r.b === 0 && t <= ends[1], n = t / r.a, m = t / r.b, p; if (R) { p = [16 + (n * 17) % 27, 34 + (n * 11) % 13]; sky.push([p[0], p[1], RED]); fx.boom(st, 'firework', p[0], p[1], { colors: [RED, '#ffd0d8', '#ffffff'], n: 34, size: 0.8 }); } if (B) { p = [60 + (m * 19) % 27, 33 + (m * 7) % 14]; sky.push([p[0], p[1], BLUE]); fx.boom(st, 'firework', p[0], p[1], { colors: [BLUE, '#d9f3ff', '#ffffff'], n: 34, size: 0.8 }); } if (R || B) sound(R && B ? 'ding' : 'pop'); while (sky.length > 5) sky.shift(); if (t > r.lcm + 2) mood = 'zzz'; if (t === end) { X.busy = false; then(); } X.draw(); }; };
          for (t = 1; t <= end; t++) X.sk.after(Math.round(t * dt), one(t)); };
        return {
          draw: function () {
            var s = '', done = X.won(), i, k, ends = [d.x * r.a, d.y * r.b], fits = ends[0] === ends[1] && ends[0] > 0, hot = beat > 0 ? (beat % r.a === 0 && beat <= ends[0] ? 0 : beat % r.b === 0 && beat <= ends[1] ? 2 : -1) : -1;
            sky.forEach(function (q, j) { s += burst(q[0], q[1], 9.5, q[2], (j + 1) / sky.length * 0.9); }); if (gold) s += willow(50, 38, 24, TINT[X.memo.kind]);
            s += barge([[RED, 'every ' + r.a], [GOLD, ''], [BLUE, 'every ' + r.b]], hot) + D.pic(X.pick(), 50, 50, 6.4, gold ? 'opacity="0"' : '') + crowd(done && gold ? 'yay' : mood);
            // the beat strip: every cue is as long as the wait before its burst
            s += D.rect(1.5, 78, 97, 24, 'rgba(12,14,52,.86)', 3, 'stroke="#7f88e0" stroke-width=".5"'); if (fits) s += D.line(x0 + ends[0] * u, 79, x0 + ends[0] * u, 101, GOLD, 1.1, 'stroke-dasharray="1.600 1.200"');
            [['x', RED, 'coral'], ['y', BLUE, 'blue']].forEach(function (q) { k = q[0]; var y = Y[k], n = d[k], w = per[k] * u; s += K.txt(4, y + 0.2, q[2], 3.5, q[1], 'start') + K.txt(4, y + 3.9, 'beat ' + n * per[k], 3.2, '#ffffff', 'start') + D.line(x0, y, x0 + r.top * u, y, '#5a62b8', 0.6); for (i = 1; i <= n; i++) s += D.rect(x0 + (i - 1) * w + 0.2, y - 3.4, Math.max(0.6, w - 0.5), 6.8, q[1], 1.2, 'opacity="' + (beat < 0 || beat >= i * per[k] ? 1 : 0.45) + '"') + (w >= 6 || (i === n && w > 3) ? K.txt(x0 + i * w - (w >= 6 ? 3.300 : 0) - 0.3, y + 1.3, i * per[k], w >= 9 ? 3.8 : 3.1, '#141c5c') : ''); if (n && w < 6) s += K.txt(clip(x0 + n * w, 24, 94), y - 4.2, n * per[k], 3, '#ffffff'); });
            if (beat >= 0) s += D.line(x0 + beat * u, 79, x0 + beat * u, 101, '#ffffff', 0.7) + D.rect(x0 + beat * u - 5, 72.6, 10, 5, '#ffffff', 1.6) + K.txt(x0 + beat * u, 76.300, beat, 3.6, '#141c5c');
            V.set(s); stage2(X, ks, X.solo ? [50, 111, 29, 12] : null);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || X.busy) return null; var a = d.x * r.a, b = d.y * r.b; return a === b && a ? null : a <= b ? [28, 118] : [91, 118]; },
          miss: function () { var a = d.x * r.a, b = d.y * r.b; X.say('And... action!'); show(function () { if (a === b) X.say(a > r.lcm ? 'They met on beat ' + r.lcm + ' already. The crowd is asleep!' : 'Together! But check the beat.'); else { X.say('Coral ends on ' + a + ', blue on ' + b + '. No golden shell!'); fx.boom(st, 'smoke', 50, 50, { n: 14 }); } X.later(4600, function () { still(); X.say(X.askFor()); }); }); },
          win: function () { X.say('And... action!'); show(function () { gold = true; mood = 'yay'; X.say('Beat ' + r.lcm + '. Both at once. Goosebumps.'); fx.flash(st, 'rgba(255,240,190,.6)'); fx.boom(st, 'firework', 50, 40, { colors: TINT[X.memo.kind].concat(['#ffffff']), n: 90, size: 1.5 }); if (X.index === X.total - 1) fx.finale(X, [RED, BLUE, GOLD, '#ffffff']); }); }
        };
      }
    },
    cue: {
      how: function (r) { return r.add ? ['The rocket launches, climbs and waits. Then it crackles.', 'Turn the three wheels to that moment.'] : ['The gold line is the beat. The climb takes ' + r.txt[1] + ' seconds.', 'Turn the three wheels to the launch time.']; },
      read: function (o, bad) { var add = Array.isArray(o.parts), v = add ? o.parts.map(cents) : [cents(o.burst), cents(o.climb)], t = cents(o.trap); if (v.some(function (q) { return q == null; }) || t == null || (add && v.length !== 3)) bad('needs `burst` and `climb`, or three `parts`, and a `trap`, all as text with at most two places'); var ans = add ? v[0] + v[1] + v[2] : v[0] - v[1]; if (ans <= 0 || ans > 1250 || t === ans || t > 1299) bad('the answer must be between 0 and 12.5 seconds, and not the trap'); return { add: add, txt: add ? o.parts : [o.burst, o.climb], v: v, ans: ans, trap: t, from: add ? v[0] : null, up: add ? v[0] + v[1] : v[0], climb: v[1], end: add ? ans : v[0] }; },
      data: function () { return { o: 0, t: 0, h: 0 }; }, now: function (d) { return d.o * 100 + d.t * 10 + d.h; },
      say: function (r) { return r.add ? 'Set the clock for the drum. It must crash with the crackle.' : 'Set the launch time. The burst must land on the beat.'; }, action: 'Go live',
      ask: function (r) { return r.add ? 'Launch at ' + r.txt[0] + '\u00a0s, climb ' + r.txt[1] + '\u00a0s, wait ' + r.txt[2] + '\u00a0s. When does the drum crash?' : 'Burst at ' + r.txt[0] + '\u00a0s. The rocket climbs for ' + r.txt[1] + '\u00a0s. When do you launch?'; },
      sum: function (r) { return r.txt.join(r.add ? ' + ' : ' − ') + ' = ' + time(r.ans); }, win: function (r) { return KIND.cue.sum(r) + '. Right on time.'; }, why: function (r) { return 'Line up the points: ' + r.v.map(function (q) { return (q / 100).toFixed(2); }).join(r.add ? ' + ' : ' − ') + '.'; },
      lesson: function (r) { var f = r.v.map(function (q) { return (q / 100).toFixed(2); }); return r.add ? ['Three waits, one after the other. We add them.', 'Line up the points: ' + f.join(', ') + '.', f.join(' + ') + ' = ' + (r.ans / 100).toFixed(2) + '.'] : ['The climb takes ' + r.txt[1] + ' s. So we launch that much earlier.', 'Line up the points: ' + f[0] + ' and ' + f[1] + '.', f[0] + ' − ' + f[1] + ' = ' + (r.ans / 100).toFixed(2) + '.']; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, out = []; [['o', Math.floor(v / 100)], ['t', Math.floor(v / 10) % 10], ['h', v % 10]].forEach(function (q) { if (q[1]) out.push({ tap: q[0], times: q[1] }); }); return out; },
      check: function (r, d) { return KIND.cue.now(d) === r.ans; }, trap: function (r, d) { return KIND.cue.now(d) === r.trap; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, me = KIND.cue, max = Math.ceil((r.end + 100) / 100) * 100, x0 = 6, u = 88 / max, run = 0, clock = -1, mood = 'idle', gold = false, sky = [], said = '', WX = [34, 53, 68], ID = ['o', 't', 'h'], cap = [13, 10, 10];
        var still = function () { run += 1; clock = -1; sky = []; gold = false; mood = 'idle'; said = ''; X.busy = false; };
        var ks = [], wide = X.solo ? 24.4 : 20.4; [['+1', X.solo ? 15.2 : 13.2], ['+0.1', X.solo ? 41.4 : 35.2], ['+0.01', X.solo ? 67.6 : 57.2]].forEach(function (q, i) { ks[i] = X.key(ID[i], q[0], q[1], wide, false, 'Turn this wheel up one', function () { still(); d[ID[i]] = (d[ID[i]] + 1) % cap[i]; d.moved = true; sound(i ? 'tick' : 'pop'); }, 4.6, 111); });
        if (!X.solo) ks.push(X.key('play2', '▶', 76.2, 14.4, true, 'Watch your plan play', function () { show(function () { X.say(said || 'Right on time! Ready to go live?'); }); }, 5, 111)); ks.push(X.key('undo', '↩', X.solo ? 89.300 : 91, X.solo ? 15.4 : 12, false, 'Back to zero', function () { still(); d.o = d.t = d.h = 0; d.moved = false; sound('tick'); }, 5, 111));
        var f0 = 0, p0 = 0; ID.forEach(function (id, i) { K.touch(st, { x: WX[i] - 7, y: 87, w: 14, h: 14.500, relative: true, on: function () { return X.started() && !X.won() && !X.busy; }, start: function (p) { f0 = d[id]; p0 = p; }, value: function () { return d[id]; }, want: function (px, py) { var k = Math.round((p0[1] - py + px - p0[0]) / 3); return ((f0 + k) % cap[i] + cap[i] * 4) % cap[i]; }, set: function (v) { still(); d[id] = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); });
        // what happens when: launches, bursts and the drum, in hundredths of a second
        var plan = function () { var n = me.now(d); return r.add ? { go: r.from, up: r.up, crack: r.ans, drum: n } : { go: n, up: n + r.climb, crack: null, drum: null }; };
        var show = function (then) {
          still(); var id = run, p = plan(), off = me.now(d) - r.ans, end = Math.max(r.end, p.up, p.drum || 0) + 40, fired = {}, k, dt = 70, inc = Math.max(8, end / 60);
          said = !off ? '' : r.add ? 'The drum came ' + time(Math.abs(off)) + ' s ' + (off > 0 ? 'late.' : 'early.') : 'Your burst was ' + time(Math.abs(off)) + ' s ' + (off > 0 ? 'late.' : 'early.');
          if (fx.calm) { clock = end; then(); return; } X.busy = true;
          var at = function (key, t, now, fn) { if (!fired[key] && now >= t) { fired[key] = 1; fn(); } };
          var frame = function (now, over) { return function () { if (id !== run) return; clock = Math.min(now, end);
            at('go', p.go, now, function () { sound('tick'); fx.boom(st, 'smoke', 50, 53, { n: 8, size: 0.7 }); }); at('up', p.up, now, function () { sound('ding'); sky.push([50, 40, TINT[X.memo.kind][0], 13]); fx.boom(st, 'firework', 50, 40, { colors: TINT[X.memo.kind].concat(['#ffffff']), n: 50 }); });
            if (r.add) { at('crack', r.ans, now, function () { sound('pop'); fx.boom(st, 'spark', 50, 46, { n: 46, size: 1.3, colors: ['#ffffff', GOLD] }); }); at('drum', p.drum, now, function () { sound('chop'); fx.boom(st, 'ring', 82, 58, { size: 1.6, colors: ['#ffffff'] }); fx.shake(st, 0.8); }); }
            else at('beat', r.end, now, function () { sound('toot'); [[20, 38, RED], [80, 38, BLUE]].forEach(function (q) { sky.push([q[0], q[1], q[2], 10]); fx.boom(st, 'firework', q[0], q[1], { colors: [q[2], '#ffffff'], n: 40 }); }); });
            if (over) { X.busy = false; then(); } X.draw(); }; };
          for (k = 0; k * inc < end; k++) X.sk.after(60 + k * dt, frame(k * inc, false)); X.sk.after(60 + k * dt + 200, frame(end + 1, true)); };
        return {
          draw: function () {
            var s = '', done = X.won(), n = me.now(d), p = plan(), help = X.teach >= 2 || X.help || done, i, y, k;
            sky.forEach(function (q) { s += burst(q[0], q[1], q[3], q[2], 0.9); }); if (gold) s += willow(50, 38, 24, TINT[X.memo.kind]);
            if (clock >= 0 && !r.add) [[20, r.end - 220, RED], [80, r.end - 300, BLUE]].forEach(function (q) { k = (clock - q[1]) / (r.end - q[1]); if (k > 0 && k < 1) s += rising(q[0], 60 - 22 * Math.sqrt(k), q[2]); }); if (clock >= p.go && clock < p.up) s += rising(50, 54 - 14 * Math.sqrt((clock - p.go) / Math.max(1, p.up - p.go)), TINT[X.memo.kind][0]);
            s += barge(r.add ? [[TINT[X.memo.kind][0], '']] : [[RED, ''], [TINT[X.memo.kind][0], 'you'], [BLUE, '']], clock >= p.go && clock < p.go + 30 ? (r.add ? 0 : 1) : -1) + (r.add ? D.oval(82, 63.500, 7, 2, '#ff9f6b') + D.rect(75, 56, 14, 7.500, '#ff6b7f', 0.6) + D.oval(82, 56, 7, 2, '#fff3dc', 'stroke="#ffb3c7" stroke-width=".5"') + D.line(77, 49 + (clock >= p.drum && clock < p.drum + 25 ? 5 : 0), 81, 55, '#ffe9a6', 1) + K.txt(82, 61.600, 'drum', 3.4, '#ffffff') : '') + crowd(done && gold ? 'yay' : mood);
            // the clock strip: what we know is drawn, the missing time is what the wheels set
            s += D.rect(1.5, 78, 97, 24, 'rgba(12,14,52,.86)', 3, 'stroke="#7f88e0" stroke-width=".5"') + D.line(x0, 83, x0 + max * u, 83, '#8f96e6', 0.6); for (i = 0; i <= max; i += 100) s += D.line(x0 + i * u, 81.8, x0 + i * u, 84.200, '#8f96e6', 0.4) + (i % 200 === 0 ? K.txt(x0 + i * u, 87.4, i / 100, 3.3, '#c3c8ff') : '');
            var bar = function (a, w, c, t) { return D.rect(x0 + a * u, 80.8, Math.max(1, w * u), 4.4, c, 1) + (w * u > 8 ? K.txt(x0 + (a + w / 2) * u, 84.1, t, 3, '#141c5c') : ''); };
            if (r.add) { s += D.circ(x0 + r.from * u, 83, 1.4, '#ffffff'); if (help) s += bar(r.from, r.v[1], TINT[X.memo.kind][0], 'climb') + bar(r.up, r.v[2], '#ffffff', 'wait'); } else { s += D.line(x0 + r.end * u, 79, x0 + r.end * u, 86, GOLD, 1.2) + K.txt(x0 + r.end * u, 91, 'beat', 3.3, GOLD); if (help && d.moved) s += bar(n, r.climb, TINT[X.memo.kind][0], 'climb'); }
            if (d.moved) s += D.poly([[x0 + clip(n, 0, max) * u - 1.8, 79], [x0 + clip(n, 0, max) * u + 1.8, 79], [x0 + clip(n, 0, max) * u, 82]], '#ffffff'); if (clock >= 0) s += D.line(x0 + clip(clock, 0, max) * u, 79, x0 + clip(clock, 0, max) * u, 87, '#ffffff', 0.8);
            // the wheels, a real time code
            s += K.txt(17, 96.500, r.add ? 'drum' : 'launch', 3.8, '#ffffff'); ID.forEach(function (id, j) { s += D.rect(WX[j] - 6.4, 88.500, 12.8, 12, '#fffaf0', 2, 'stroke="' + GOLD + '" stroke-width=".8"') + D.line(WX[j] - 6.2, 94.500, WX[j] + 6.2, 94.500, '#d9cfae', 0.4) + K.txt(WX[j], 97.700, d[id], 8.6, '#1b1f57'); }); s += D.circ(43.600, 98.800, 1.2, '#ffffff') + K.txt(79, 97, 's', 5, '#ffffff', 'start');
            // while it helps: the same numbers with their points in one line
            if (help) { var w = r.v.map(function (q) { return (q / 100).toFixed(2); }); s += D.rect(66, 27.500, 32, r.add ? 21 : 16.500, 'rgba(12,14,52,.82)', 2.4); w.forEach(function (t, j) { y = 32.400 + j * 4.8; var dot = t.indexOf('.'); s += K.txt(86, y, t.slice(0, dot), 4.4, '#ffffff', 'end') + K.txt(87, y, '.', 4.4, GOLD) + K.txt(88, y, t.slice(dot + 1), 4.4, '#ffffff', 'start'); }); y = 32.400 + w.length * 4.8; s += K.txt(70, y - 4.8, r.add ? '+' : '−', 4.4, GOLD) + D.line(70, y - 3.600, 96, y - 3.600, '#ffffff', 0.5); if (done) { var a = (r.ans / 100).toFixed(2), q2 = a.indexOf('.'); s += K.txt(86, y + 0.6, a.slice(0, q2), 4.4, GOLD, 'end') + K.txt(87, y + 0.6, '.', 4.4, GOLD) + K.txt(88, y + 0.6, a.slice(q2 + 1), 4.4, GOLD, 'start'); } else s += K.txt(87, y + 0.6, '?', 4.4, GOLD); }
            if (clock >= 0) s += D.rect(2, 27.500, 19, 8, '#ffffff', 2) + K.txt(11.500, 33.200, (Math.min(clock, 1400) / 100).toFixed(2), 4.600, '#141c5c'); V.set(s); stage2(X, ks, null);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || X.busy) return null; var g = [Math.floor(r.ans / 100), Math.floor(r.ans / 10) % 10, r.ans % 10], i; for (i = 0; i < 3; i++) if (d[ID[i]] !== g[i]) return [[17, 39, 61][i], 118]; return null; },
          miss: function () { X.say('And... action!'); show(function () { X.say(said); X.later(4600, function () { still(); X.say(X.askFor()); }); }); },
          win: function () { X.say('And... action!'); show(function () { gold = true; mood = 'yay'; X.say(r.add ? 'Crackle and crash. One perfect hit.' : 'Three bursts, one beat. Chills.'); fx.flash(st, 'rgba(255,240,190,.6)'); fx.boom(st, 'firework', 50, 40, { colors: TINT[X.memo.kind].concat(['#ffffff']), n: 90, size: 1.5 }); if (X.index === X.total - 1) fx.finale(X, [RED, BLUE, GOLD, '#ffffff']); }); }
        };
      }
    }
  };
  function rising(x, y, c) { return D.line(x, y, x + 0.6, y + 9, c, 1.4, 'opacity=".35"') + D.line(x, y, x + 0.3, y + 5, '#fff3c4', 0.8) + D.circ(x, y, 1.1, '#ffffff'); }

  S.shell.add('fireworks', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }, val = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('fireworks', spec, {
      picks: ['🌟', '✨', '💖', '❄️', '🌙', '🪩'], pickKey: 'shells', pickLabel: 'Load this finale shell', lines: ['Pick your finale shell.', 'Test the fuse. Tap 3 times.'], intro: 'Pick your finale shell. Test the fuse.', host: '🎆', hostLabel: 'The show director', emoji: '🎆', done: 'Standing ovation.', last: 'Last show. No rehearsal this time.', askSize: 3.9, cheerAt: [50, 30], finale: 7600,
      read: function (o, name) { if (!KIND[o.kind]) fail('fireworks', name + ' needs a `kind`: ' + Object.keys(KIND).join(', ')); var r = KIND[o.kind].read(o, function (t) { fail('fireworks', name + ' ' + t); }); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return val(of(G).say, G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, how: function (G) { return of(G).how(G.r); },
      steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 78, 3, true), taps = 0, me = KIND[X.r.kind].scene(X, V);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 56, x: 50, y: 60, label: 'The test rocket', hand: [58, 72], onTap: function (n) { taps = n; sound(n === 3 ? 'ding' : 'pop'); fx.boom(st, n === 3 ? 'firework' : 'spark', 50, n === 3 ? 42 : 70, { n: n === 3 ? 80 : 14 + n * 8, size: n === 3 ? 1.4 : 1, colors: TINT[X.memo.kind].concat(['#ffffff']) }); } });
        return {
          draw: function () { if (X.started()) { me.draw(); return; } V.set(P.glow(50, 60, 24 + taps * 8, TINT[X.memo.kind][0], 0.45) + '<g ' + (taps ? 'class="k-shake"' : 'class="k-bob"') + '>' + P.rocket(50, 74, 1.9, TINT[X.memo.kind][0], taps > 0) + '</g>' + crowd('idle')); },
          point: function () { return me.point(); }, miss: function () { me.miss(); }, win: function () { me.win(); }
        };
      }
    });
  });
})();
