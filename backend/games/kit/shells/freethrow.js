/* Sidekick game shell: freethrow. Free Throw Lab, robots that shoot at sunset on a street court (grades 6 to 8). It sits on core.js, look.js, pieces.js.
     kind: 'settle', made: 30, of: 100, name: 'Rusty', prop: 'hoop'|'cup'     run shots until the wobbling line goes flat, then lay the estimate on it    trap: 0.5
     kind: 'predict', p: 0.3, of: 500, name     fill crates (a tenth each) with the makes to expect: 150              trap: 250, "it should be even"
     kind: 'streak', p: 0.5, last: '00000', trap: 0.8       set the chance of the next shot. The ball has no memory
     kind: 'sort', prop: 'die'|'hoop', of: 60, expect: 10, seq: [9, 12, 10, 7, 11, 13], sus: [13, 40, 8, 10], line: [0, 45, 5], what: 'fives'
                                                 test a good one again and again, then sort the others: fine or fishy        trap: everything that is not exactly 10 is fishy
     kind: 'sim', p: 0.5, k: 2, day: 'day', what: 'rain both days'    build a simulation: hang up a wheel for every day, paint the chance on it, and pull the
                                                 lever: a longer pull runs more trials. Round 1 opens only the trials, round 2 the paint, round 3 the wheels, then
                                                 all of it (or say it yourself with set: ['wheel', 'spins'])                 trap: under 50 trials
     kind: 'report', p: 0.3, of: 200, says: [57, 64, 118], names: ['Rusty', 'Flip', 'Bolt']     everybody took 200 shots and wrote down how many went in, and
                                                 one of them made it up: fill crates with the number to expect, then stamp the report that luck cannot explain.
                                                 p: [2, 6] with what: '3s and 6s' rolls a die instead        trap: 100, "it should be half"
     kind: 'fake', sheets: ['1101...', '0110...'], names: ['Rusty', 'Flip']     24 coin flips each, one list is made up: find the longest streaks, then stamp the made-up one   trap: the stamp on the longest streak
   Round keys: the kind and its numbers; teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), patches (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, BALL = '#ff8a24', MADE = '#8df0a8', PANEL = 'rgba(16,22,44,.80)', BOTS = ['#5ad1ff', '#ffd23f', '#8df0a8', '#ff8fb1', '#ffffff'];
  var T = K.look('freethrow', { sound: 'pluck|-4', fx: 'thud', host: '🏀', sleek: { bg: ['#1f2f55', '#8e3b2b'], acc: '#ffb11f', acc2: '#5ad1ff', pattern: 'none', crew: { style: 'cap', gear: 'none', skin: '#c68a5e', hair: '#1d1a22', top: '#f4f7fb' } }, art: function (p) {
    var t = p.top, s = '', i, x, h, y = t + 60, sky = P.grad(['#1f2f55', '#51507e', '#d9694f', '#ffb067']), fl = P.grad(['#b0503a', '#7c2f28', '#55201f']);
    s += sky.def + fl.def + D.rect(0, 0, 100, y + 2, sky.url) + P.glow(74, y - 6, 46, '#ffe0a0', 0.8) + D.circ(74, y - 5, 9, '#fff0c2'); for (i = 0; i < 3; i++) s += D.rect(60 + i * 4, y - 1.6 + i * -3.2, 28, 0.9, '#d9694f', 0.4);
    for (i = 0, x = -2; x < 100; i++) { h = 9 + p.rnd() * 20; var w = 6 + p.rnd() * 7; s += D.rect(x, y - h, w, h + 2, i % 2 ? '#3a2b4a' : '#46314f'); for (var q = 0; q < h / 4 - 1; q++) if (p.rnd() < 0.5) s += D.rect(x + 1.2 + p.rnd() * (w - 3), y - h + 1.6 + q * 4, 1.1, 1.6, '#ffd98a', 0.2, 'opacity=".8"'); x += w; }
    // the fence, then the court
    for (i = -4; i < 26; i++) s += D.line(i * 4.6, y + 1, i * 4.6 + 18, y - 17, '#ffffff', 0.16, 'opacity=".28"') + D.line(i * 4.6, y - 17, i * 4.6 + 18, y + 1, '#ffffff', 0.16, 'opacity=".28"'); s += D.line(0, y - 17, 100, y - 17, '#d8dbe8', 0.7) + [2, 34, 66, 98].map(function (a) { return D.line(a, y - 18, a, y + 1, '#d8dbe8', 0.9); }).join('');
    return s + D.rect(0, y, 100, p.T - y, fl.url) + '<g fill="none" stroke="#ffe9d6" stroke-width=".8" opacity=".5">' + D.path('M-2 ' + (y + 3) + 'H102M20 ' + (y + 3) + 'L4 ' + p.T + 'M80 ' + (y + 3) + 'L96 ' + p.T + 'M30 ' + (y + 30) + 'a20 7 0 0 0 40 0', 'none') + '</g>';
  } });
  var f2 = function (v) { return Math.round(v * 100) / 100; }, num = function (v) { return typeof v === 'number' && isFinite(v); }, int = function (v) { return num(v) && v % 1 === 0; }, rng = function (g) { return function () { g = (g * 16807) % 2147483647; return g / 2147483647; }; }, big = function (v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); };
  var ball = function (x, y, r, mood, more) { var g = P.grad([P.light(BALL, 0.4), BALL, P.dark(BALL, 0.25)], 'ball'); return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(r / 5) + ')"' + (more || '') + '>' + g.def + '<circle r="5" fill="' + g.url + '"/><path d="M-5 0h10M0 -5v10M-3.600 -3.500q3.200 3.500 0 7M3.600 -3.500q-3.200 3.500 0 7" fill="none" stroke="#7a3208" stroke-width=".55"/>' + (mood ? P.face(0, -0.6, 0.62, mood) : '') + '</g>'; };
  var ghost = function (x, y, r) { return D.circ(x, y, r, 'rgba(255,255,255,.10)', 'stroke="rgba(255,255,255,.7)" stroke-width=".5" stroke-dasharray="1.200 .9"') + D.line(x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.4, '#ffffff', 0.6) + D.line(x + r * 0.4, y - r * 0.4, x - r * 0.4, y + r * 0.4, '#ffffff', 0.6); };
  // the hoop: (x, y) is the middle of the rim
  var hoop = function (x, y, s, foot) { return D.rect(x + 7 * s, y - 10 * s, 2 * s, foot - y + 10 * s, '#cfd6e6', 0.6) + D.rect(x + 4.6 * s, y - 13 * s, 2.4 * s, 15 * s, '#ffffff', 0.6, 'stroke="#9aa6c0" stroke-width=".4"') + D.rect(x + 4.4 * s, y - 7 * s, 1 * s, 6 * s, '#e4572e', 0.3) + D.path('M' + (x - 5 * s) + ' ' + y + 'l1.600 ' + 7 * s + 'M' + (x - 2.4 * s) + ' ' + y + 'l.8 ' + 7.4 * s + 'M' + x + ' ' + y + 'l.2 ' + 7.6 * s + 'M' + (x + 2.6 * s) + ' ' + y + 'l-.6 ' + 7.4 * s + 'M' + (x + 4.6 * s) + ' ' + y + 'l-1.200 ' + 7 * s + 'M' + (x - 4.4 * s) + ' ' + (y + 3 * s) + 'h' + 8.4 * s + 'M' + (x - 3.8 * s) + ' ' + (y + 5.6 * s) + 'h' + 7.2 * s, 'none', 'stroke="#ffffff" stroke-width=".45" opacity=".9"') + D.oval(x, y, 5.2 * s, 1.1 * s, 'none', 'stroke="#ff5a2a" stroke-width="' + 1.1 * s + '"'); };
  var wheel = function (x, y, r, p, c, more) { var a = (p - 0.25) * 6.28318, s = D.circ(x, y, r + 0.9, '#ffffff') + D.circ(x, y, r, '#2c3a63'); if (p >= 0.999) s += D.circ(x, y, r, c); else if (p > 0) s += D.path('M' + x + ' ' + y + 'V' + (y - r) + 'A' + r + ' ' + r + ' 0 ' + (p > 0.5 ? 1 : 0) + ' 1 ' + f2(x + r * Math.cos(a)) + ' ' + f2(y + r * Math.sin(a)) + 'Z', c); for (var i = 0; i < 10; i++) { var b = i / 10 * 6.28318; s += D.line(x + r * 0.86 * Math.sin(b), y - r * 0.86 * Math.cos(b), x + r * Math.sin(b), y - r * Math.cos(b), '#ffffff', 0.35); } return '<g ' + (more || '') + '>' + s + D.poly([[x - r * 0.18, y - r - r * 0.34], [x + r * 0.18, y - r - r * 0.34], [x, y - r * 0.72]], '#ffffff', 'stroke="#1f2f55" stroke-width=".4"') + D.circ(x, y, r * 0.14, '#ffffff') + '</g>'; };
  var bot = function (x, y, s, c, mood, patch) { return P.robot(x, y, s, c, mood) + (patch ? D.pic(patch, x, y - 4 * s, 3.6 * s) : ''); };
  // poke something with a face and it talks back. Only for fun: it never touches the answer
  var poke = function (X, x, y, w, h, lines) { var P0 = { on: false }, k = 0; K.touch(X.stage, { x: x, y: y, w: w, h: h, z: 7, on: function () { return X.started() && !X.won(); }, tap: function () { X.wave += 1; P0.on = true; X.say(lines[k % lines.length]); k += 1; sound('toot'); X.draw(); var mine = X.wave; X.sk.after(2400, function () { P0.on = false; if (X.won()) return; if (mine === X.wave) X.say(X.askFor()); X.draw(); }); return null; } }); return P0; };
  var CHAT = ['"I am not nervous. You are nervous."', '"My left arm is a toaster arm. Long story."', '"I practice in my sleep mode."', '"Please do not push the shiny robot."'];
  // the chance of one robot: its wheel on a dark sign
  var sign2 = function (r, more) { return D.rect(29, 28, 42, 25.4, PANEL, 2.4, 'stroke="rgba(255,255,255,.3)" stroke-width=".3"') + wheel(41, 41.6, 9, r.p, BALL, more) + K.txt(53, 37.4, r.name, 3.6, '#ffffff', 'start') + K.txt(53, 42, 'in: ' + r.p, 4.1, BALL, 'start') + K.txt(53, 46.8, 'out: ' + nice(1 - r.p), 3.6, P.light('#2c3a63', 0.62), 'start'); };
  var die = function (x, y, s, n) { var o = D.rect(x - s / 2, y - s / 2, s, s, '#ffffff', s * 0.2, 'stroke="#c3cbe0" stroke-width=".5"'); ({ 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 3, 6, 2, 5, 8] })[n].forEach(function (q) { o += D.circ(x + (q % 3 - 1) * s * 0.27, y + (Math.floor(q / 3) - 1) * s * 0.27, s * 0.09, '#1f2f55'); }); return o; };
  // a list of makes and misses that ends exactly on made/of, and starts with a wild, tempting wobble
  var runs = function (made, of) { var p = made / of, g, i, best = null; for (g = 5; g < 3000 && !best; g++) { var r = rng(g * 131 + made), l = [], c = [0], t = 0, ok = true; for (i = 0; i < of; i++) l.push(i < made ? 1 : 0); for (i = of - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } for (i = 0; i < of; i++) { t += l[i]; c.push(t); } if (Math.abs(c[10] / 10 - p) < 0.17 || Math.abs(c[10] / 10 - 0.5) > 0.21) ok = false; for (i = Math.round(of * 0.6); i <= of; i += 5) if (Math.abs(c[i] / i - p) > 0.035) ok = false; if (ok) best = c; } return best; };

  var STAMP = '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border:.8cqw solid #ff4d4d;border-radius:1.6cqw;background:#fff4ec;color:#d92626;font:700 4.4cqw/1 Lexend,sans-serif;letter-spacing:.04em;transform:rotate(-4deg)">MADE UP</div>';

  var KIND = {
    // ---------------------------------------------------------------- the line settles
    settle: {
      read: function (o, n) { if (!int(o.made) || !int(o.of) || o.of < 100 || o.of > 400 || o.of % 50) fail('freethrow', n + ' needs `made` and `of` (100 to 400, in fifties)'); var p = nice(o.made / o.of), c = runs(o.made, o.of); if (nice(p * 20) % 1 || Math.abs(p - 0.5) < 0.09) fail('freethrow', n + ': made ÷ of must be a step of 0.05 and not near 0.5'); if (!c) fail('freethrow', n + ': no good list of shots for these numbers'); return { made: o.made, of: o.of, p: p, c: c, name: o.name || 'Rusty', prop: o.prop || 'hoop' }; },
      data: function () { return { n: 0, e: 0.5 }; }, action: 'Lock the estimate', say: function () { return 'Run lots of tries. When the line goes flat, drag the blue bar onto it.'; },
      ask: function (r) { return r.prop === 'cup' ? 'How often does a tossed cup land on its side?' : 'What is the chance that ' + r.name + ' makes a shot?'; },
      check: function (r, d) { return d.n >= 100 && Math.abs(d.e - r.p) < 1e-6; }, trap: function (r, d) { return d.e === 0.5; }, ready: function (r, d) { return d.n > 0; },
      win: function (r) { return r.made + ' of ' + r.of + ' is ' + r.p + '. After many tries, the share settles near the chance.'; }, why: function (r) { return 'Two things can happen, but that does not make it half and half. Follow the line, not a hunch.'; },
      steps: function (r, slip) { if (slip) return [{ tap: 'ten' }]; var k = Math.round((r.p - 0.5) * 20); return [{ tap: 'fifty', times: r.of / 50 }, { tap: k > 0 ? 'up' : 'down', times: Math.abs(k) }]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 14, w = 78, y0 = 93, h = 33, c = BOTS[X.index % 5], sign = K.readout(X, 47, 34, 30, 13), air = 0, early = false, side = r.prop === 'cup' ? 'on its side' : 'made', yy = function (v) { return y0 - v * h; }, px = function (n) { return x0 + w * n / r.of; };
        var cup = function (x, y, s, on) { return P.at(x, y, s, '<g transform="rotate(' + (on ? 90 : 0) + ')"><path d="M-2.600 -3.600h5.200l-1 7.200h-3.200z" fill="#ffffff"/><path d="M-2.500 -2.400h5l-.4 2.600h-4.200z" fill="#e4572e"/><ellipse cx="0" cy="-3.600" rx="2.600" ry=".7" fill="#dfe6f2"/></g>'); };
        var run = function (k) { return function () { if (d.n >= r.of) { sound('no'); X.say('That is every try for today. Now lay the bar on the line.'); return; } var from = d.n, i, me; d.n = Math.min(r.of, d.n + k); d.moved = true; early = false; sound('pop'); me = air += 1; for (i = 0; i < (k > 10 ? 6 : 4); i++) (function (j) { X.sk.after(j * 110, function () { if (me !== air || X.won()) return; var in1 = r.c[from + j + 1] > r.c[from + j]; if (r.prop === 'cup') fx.fly(st, '', [20, 40], [58 + j * 6, in1 ? 49.5 : 48], { html: '<svg viewBox="-5 -5 10 10" style="width:100%">' + cup(0, 0, 1, in1) + '</svg>', size: 8, high: 16, ms: 420, spin: in1 ? 720 : 360 }); else fx.fly(st, '', [19, 36], in1 ? [82, 36] : [76 + j * 3, 33 - j], { html: '<svg viewBox="-5 -5 10 10" style="width:100%">' + ball(0, 0, 4.8) + '</svg>', size: 6, high: 14, ms: 420, then: function () { if (in1) fx.boom(st, 'spark', 82, 40, { n: 5, colors: [BALL, '#ffffff'], size: 0.6 }); } }); }); })(i); }; };
        var ouch = poke(X, 4, 33, 18, 20, CHAT);
        X.key('ten', 'Run 10', 14, 23, true, 'Ten more tries', run(10), 3.9, 107.4); X.key('fifty', 'Run 50', 39, 23, true, 'Fifty more tries', run(50), 3.9, 107.4);
        var bar = function (dv) { return function () { var v = nice(d.e + dv); if (v < 0 || v > 1) { sound('no'); return; } d.e = v; d.moved = true; early = false; sound('tick'); }; }; X.key('down', '▼ 0.05', 65, 22, false, 'Bar down', bar(-0.05), 3.7, 107.4); X.key('up', '▲ 0.05', 88.6, 21, false, 'Bar up', bar(0.05), 3.7, 107.4);
        K.touch(st, { x: 3, y: 54, w: 95, h: 44, z: 8, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return [94.6, yy(d.e)]; }, value: function () { return d.e; }, want: function (x, y) { return nice(Math.max(0, Math.min(1, Math.round((y0 - y) / h * 20) / 20))); }, set: function (v) { d.e = v; d.moved = true; early = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, m = r.c[d.n], path = '', close = Math.abs(d.e - r.p) < 1e-6 && d.n >= 100;
            s += r.prop === 'cup' ? D.rect(48, 50.4, 48, 2, '#cfd6e6', 0.8) + D.rect(52, 52, 2, 3, '#9aa6c0') + D.rect(90, 52, 2, 3, '#9aa6c0') + (d.n ? cup(72, 49.2, 1.2, true) + cup(86, 46.4, 1.2, false) : cup(80, 46.4, 1.2, false)) : hoop(82, 37, 0.95, 53);
            s += bot(13, 53, 0.95, c, ouch.on ? 'chew' : early && !X.won() ? 'wow' : 'happy', X.pick()) + (r.prop === 'cup' ? '' : ball(20.6, 41, 2.6)) + D.text(23, 52, r.prop === 'cup' ? 'cup lab' : r.name, 3.5, '#ffffff', 'start', '#46314f');
            s += D.rect(2, 54.6, 96, 43.4, PANEL, 2.4, 'stroke="rgba(255,255,255,.25)" stroke-width=".3"') + [0, 0.25, 0.5, 0.75, 1].map(function (v) { return D.line(x0, yy(v), x0 + w, yy(v), 'rgba(255,255,255,' + (v % 0.5 ? 0.12 : 0.28) + ')', 0.3) + (v % 0.5 ? '' : K.txt(x0 - 1.8, yy(v) + 1.2, v, 3.4, T.soft, 'end')); }).join('') + K.txt(x0, y0 + 4, '0 tries', 3, T.soft, 'start') + K.txt(x0 + w, y0 + 4, r.of + ' tries', 3, T.soft, 'end') + K.txt(x0, yy(1) - 1.4, 'share ' + side, 3, T.soft, 'start');
            // the bar the child lays down, and the line of the tries so far
            s += D.rect(x0, yy(d.e) - 1.1, w, 2.2, T.acc2, 1, 'opacity="' + (close && (X.teach >= 1 || X.won()) ? 0.95 : 0.6) + '"') + D.text(x0 + w - 5, yy(d.e) + (d.e > 0.9 ? 5 : -2.6), 'my estimate ' + d.e, 3.4, P.light(T.acc2, 0.4), 'end', '#10162c');
            for (i = 1; i <= d.n; i++) path += (i === 1 ? 'M' : 'L') + f2(px(i)) + ' ' + f2(yy(r.c[i] / i)); if (d.n) s += D.path(path, 'none', 'stroke="' + BALL + '" stroke-width="1.100"') + D.circ(px(d.n), yy(m / d.n), 1.7, BALL, 'stroke="#ffffff" stroke-width=".5"' + (early ? ' class="k-glow"' : ''));
            V.set(s); sign.set(d.n ? m + ' of ' + d.n : '0 tries', d.n ? side : '', 4.8);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.n < r.of ? [42, 114] : d.e > r.p ? [68, 114] : d.e < r.p ? [91, 114] : null; },
          miss: function () { early = d.n < 100; X.say(d.n < 100 ? 'Only ' + d.n + ' tries? The line is still jumping around.' : d.e === 0.5 ? 'The line is not at a half. Look where it went flat.' : 'The line runs at another height. ' + r.c[d.n] + ' ÷ ' + d.n + ' helps.'); fx.shake(st, 0.8); },
          win: function () { fx.boom(st, 'spark', px(r.of * 0.8), yy(r.p), { n: 34, colors: [T.acc2, BALL, '#ffffff'] }); fx.punch(st, 60, yy(r.p), 1.08); X.say('Flat as the court. Trust the long run.'); }
        };
      }
    },
    // ---------------------------------------------------------------- how many to expect in the long run
    predict: {
      read: function (o, n) { var a = nice(o.p * o.of), t = o.trap != null ? o.trap : o.of / 2; if (!(o.p > 0 && o.p < 1) || !int(o.of) || o.of % 10 || !int(a) || !int(t) || t === a) fail('freethrow', n + ' needs `p` and `of` (in tens) with a whole answer that is not the slip'); var bigStep = o.of / 10, small = o.step || (bigStep % 5 ? 1 : bigStep / 5); if ((a % bigStep) % small || (t % bigStep) % small) fail('freethrow', n + ': the answer ' + a + ' must sit on steps of ' + small); return { p: o.p, of: o.of, ans: a, trap: t, b: bigStep, small: small, name: o.name || 'Swish', real: a + Math.max(1, Math.round(Math.sqrt(o.of * o.p * (1 - o.p)) * 0.4)) }; },
      data: function () { return { v: 0 }; }, action: 'Let it shoot', say: function () { return 'Every crate holds a tenth of the shots. Drag to fill in the makes.'; },
      ask: function (r) { return r.name + ' makes ' + r.p + ' of its shots. About how many of ' + big(r.of) + ' go in?'; },
      check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.trap; },
      win: function (r) { return r.p + ' × ' + big(r.of) + ' = ' + r.ans + '. The real run gave ' + r.real + ', which is close.'; }, why: function (r) { return 'In or out does not mean half and half. ' + r.name + ' makes ' + r.p + ' of the shots, so use that.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, a = Math.floor(v / r.b), out = []; if (a) out.push({ tap: 'moreBig', times: a }); if (v % r.b) out.push({ tap: 'more', times: Math.round(v % r.b / r.small) }); return out; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 5, cw = 9, c = BOTS[X.index % 5], real = false, sign = K.readout(X, 50, 60, 40, 11), go = function (dv) { return function () { var v = nice(d.v + dv); if (v < 0 || v > r.of) { sound('no'); return; } d.v = v; d.moved = v > 0; real = false; sound(Math.abs(dv) === r.b ? 'pop' : 'tick'); }; };
        var ouch = poke(X, 4, 33, 18, 20, CHAT);
        X.key('lessBig', '− ' + r.b, 14, 21, false, r.b + ' less', go(-r.b), 4.2, 107.4); X.key('less', '− ' + r.small, 38, 21, false, r.small + ' less', go(-r.small), 4.2, 107.4); X.key('more', '+ ' + r.small, 62, 21, false, r.small + ' more', go(r.small), 4.2, 107.4); X.key('moreBig', '+ ' + r.b, 86, 21, false, r.b + ' more', go(r.b), 4.2, 107.4);
        K.touch(st, { x: 2, y: 67, w: 96, h: 30, z: 8, on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + d.v / r.b * cw, 88.4]; }, value: function () { return d.v; }, want: function (x) { var q = r.b / 2 % r.small ? r.b : r.b / 2; return Math.max(0, Math.min(r.of, Math.round((x - x0) / cw * r.b / q) * q)); }, set: function (v) { d.v = v; d.moved = v > 0; real = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, j, show = X.teach >= 1 || X.help || X.won(), wood = P.grad(['#e0a565', '#a86a35']);
            s += hoop(84, 37, 0.95, 53) + bot(13, 53, 0.95, c, ouch.on ? 'chew' : 'happy', X.pick()) + ball(20.6, 41, 2.6) + sign2(r, '');
            s += D.rect(2, 66.6, 96, 31, PANEL, 2.4, 'stroke="rgba(255,255,255,.25)" stroke-width=".3"') + wood.def;
            for (i = 0; i < 10; i++) { var f = Math.max(0, Math.min(1, d.v / r.b - i)), x = x0 + i * cw; s += D.rect(x + 0.4, 69.6, cw - 0.8, 13.4, 'rgba(255,255,255,.08)', 0.8, 'stroke="' + (show && i < r.p * 10 - 0.01 && X.teach >= 2 ? BALL : 'rgba(255,255,255,.35)') + '" stroke-width=".5"'); for (j = 0; j < 9; j++) { var on = j < Math.round(f * 9 + (f > 0 && f < 0.06 ? 0.5 : 0)); if (on) s += D.circ(x + 2 + (j % 3) * 2.5, 80.6 - Math.floor(j / 3) * 3.7, 1.35, BALL, 'stroke="#7a3208" stroke-width=".25"'); } s += D.rect(x + 0.4, 83, cw - 0.8, 2.2, wood.url, 0.5) + (show ? K.txt(x + cw / 2, 95.9, big(r.b), 2.9, T.soft) : ''); }
            s += K.txt(x0, 95.9, show ? '' : '0', 3.3, T.soft, 'start') + (show ? '' : K.txt(x0 + 10 * cw, 95.9, big(r.of) + ' shots', 3.3, T.soft, 'end')) + D.line(x0 + d.v / r.b * cw, 68, x0 + d.v / r.b * cw, 85, '#ffffff', 0.7);
            if (real || X.won()) s += D.line(x0 + r.real / r.b * cw, 67.4, x0 + r.real / r.b * cw, 85.6, MADE, 0.8, 'class="k-glow"'); V.set(s); sign.set(big(d.v), d.v === 1 ? 'make' : 'makes of ' + big(r.of), 5.4);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.v === r.ans) return null; var far = Math.abs(d.v - r.ans) >= r.b, up = d.v < r.ans; return [up ? (far ? 90 : 66) : far ? 18 : 42, 114]; },
          miss: function () { real = true; X.say('The real run is in: ' + r.real + ' makes. ' + (d.v > r.ans ? 'You hoped for too many.' : 'You trusted it too little.')); fx.shake(st, 0.8); },
          win: function () { var i; for (i = 0; i < 5; i++) (function (j) { X.sk.after(j * 130, function () { fx.fly(st, '', [19, 36], [84, 36], { html: '<svg viewBox="-5 -5 10 10" style="width:100%">' + ball(0, 0, 4.8) + '</svg>', size: 6, high: 14, ms: 420, then: function () { fx.boom(st, 'spark', 84, 41, { n: 8, colors: [BALL, '#ffffff'] }); } }); }); })(i); X.say('The robot got ' + r.real + '. Not exact, but close. Great call.'); }
        };
      }
    },
    // ---------------------------------------------------------------- the ball has no memory
    streak: {
      read: function (o, n) { if (!(o.p > 0 && o.p < 1) || nice(o.p * 10) % 1 || !/^[01]{4,8}$/.test(o.last || '') || !(o.trap > 0 && o.trap < 1) || nice(o.trap * 10) % 1 || o.trap === o.p) fail('freethrow', n + ' needs `p` and `trap` in tenths, and `last` such as "00000"'); return { p: o.p, last: o.last, trap: o.trap, name: o.name || 'Swish' }; },
      data: function () { return { v: 0 }; }, action: 'Next shot', say: function () { return 'Look at the wheel. Then set the chance for the very next shot.'; },
      ask: function (r) { var one = r.last.charAt(0) === '1'; return r.name + ' just ' + (one ? 'made ' : 'missed ') + r.last.length + ' in a row. What is the chance of the next one?'; },
      check: function (r, d) { return Math.abs(d.v - r.p) < 1e-6; }, trap: function (r, d) { return Math.abs(d.v - r.trap) < 1e-6; },
      win: function (r) { return 'Still ' + r.p + '. Every shot is a fresh spin of the same wheel.'; }, why: function (r) { return 'No shot is ever "due". The wheel did not change, so the chance is still ' + r.p + '.'; },
      steps: function (r, slip) { return [{ tap: 'more', times: Math.round((slip ? r.trap : r.p) * 10) }]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 12, w = 76, c = BOTS[X.index % 5], shrug = false, n = r.last.length, go = function (dv) { return function () { var v = nice(d.v + dv); if (v < 0 || v > 1) { sound('no'); return; } d.v = v; d.moved = true; shrug = false; sound('tick'); }; };
        var ouch = poke(X, 4, 33, 18, 20, CHAT);
        X.key('less', '− 0.1', 27, 42, false, 'One tenth less', go(-0.1), 4.6, 107.4); X.key('more', '+ 0.1', 73, 42, false, 'One tenth more', go(0.1), 4.6, 107.4);
        K.touch(st, { x: 3, y: 73, w: 94, h: 24, z: 8, on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + d.v * w, 88.4]; }, value: function () { return d.v; }, want: function (x) { return nice(Math.max(0, Math.min(1, Math.round((x - x0) / w * 10) / 10))); }, set: function (v) { d.v = v; d.moved = true; shrug = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, step = Math.min(11.4, 74 / (n + 1)), nx = 50 + (n / 2) * step;
            s += hoop(84, 37, 0.95, 53) + bot(13, 53, 0.95, c, ouch.on ? 'chew' : shrug ? 'wow' : 'happy', X.pick()) + sign2(r, X.won() && !fx.calm ? 'style="transform-box:view-box;transform-origin:41px 41.6px;animation:kspin .9s ease-out 1"' : '');
            s += D.rect(2, 54.6, 96, 17, PANEL, 2.4) + K.txt(5, 58.8, 'last ' + n + ' shots', 3.2, T.soft, 'start') + K.txt(nx, 58.8, 'next', 3.2, T.acc);
            for (i = 0; i < n; i++) s += r.last.charAt(i) === '1' ? ball(50 + (i - n / 2) * step, 65.4, 3.9) : ghost(50 + (i - n / 2) * step, 65.4, 3.9);
            s += D.circ(nx, 65.4, 5, 'rgba(255,177,31,.2)', 'stroke="' + T.acc + '" stroke-width=".7"') + (shrug ? ball(nx, 65.4, 4.8, 'chew') : K.txt(nx, 67.4, '?', 5.6, T.acc));
            s += D.rect(2, 73, 96, 25, PANEL, 2.4) + K.txt(5, 77.6, 'chance the next one goes in', 3.2, T.soft, 'start') + K.txt(95, 77.8, d.moved ? d.v : '?', 5, BALL, 'end') + D.rect(x0, 81, w, 5.4, 'rgba(255,255,255,.14)', 2.4) + D.rect(x0, 81, d.v * w, 5.4, BALL, 2.4);
            for (i = 0; i <= 10; i++) s += D.line(x0 + w * i / 10, 87, x0 + w * i / 10, i % 5 ? 88 : 89, '#ffffff', 0.4); s += K.txt(x0, 96.6, '0 never', 3.1, T.soft) + K.txt(x0 + w, 96.6, '1 always', 3.1, T.soft); if (Math.abs(d.v - 0.5) > 0.08) s += K.txt(50, 96.6, 'half', 3.1, T.soft); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || Math.abs(d.v - r.p) < 1e-6) return null; return d.v < r.p ? [78, 114] : [32, 114]; },
          miss: function () { shrug = true; X.say('The ball shrugs: "I am a ball. I do not remember ' + n + ' shots."'); fx.shake(st, 0.8); },
          win: function () { shrug = true; var one = r.p >= 0.5; fx.fly(st, '', [19, 36], one ? [84, 36] : [90, 30], { html: '<svg viewBox="-5 -5 10 10" style="width:100%">' + ball(0, 0, 4.8) + '</svg>', size: 7, high: 16, ms: 560, then: function () { if (one) fx.boom(st, 'star', 84, 42, { n: 18 }); else fx.boom(st, 'smoke', 90, 32, { n: 8 }); } }); X.say(one ? 'Swish! It could have missed, too. That is chance.' : 'Clang! It could have gone in. That is chance.'); }
        };
      }
    },
    // ---------------------------------------------------------------- a little off is normal. Far off is fishy
    sort: {
      read: function (o, n) { var q = o.seq, z = o.sus, lo, hi; if (!Array.isArray(q) || q.length !== 6 || !q.every(int) || !Array.isArray(z) || z.length !== 4 || !z.every(int) || !int(o.expect) || !Array.isArray(o.line)) fail('freethrow', n + ' needs `expect`, `seq` (6 results of a good one), `sus` (4 results to sort) and `line`'); lo = Math.min.apply(null, q); hi = Math.max.apply(null, q); var way = Math.max(hi - o.expect, o.expect - lo), ans = z.map(function (v) { var far = Math.abs(v - o.expect); if (far > way && far < way * 2) fail('freethrow', n + ': ' + v + ' is not clearly fine or fishy'); return far <= way ? 'fine' : 'fishy'; }); if (ans.indexOf('fine') < 0 || ans.indexOf('fishy') < 0 || !z.some(function (v, i) { return ans[i] === 'fine' && v !== o.expect; })) fail('freethrow', n + ': mix fine and fishy, and make one fine result a little off'); return { of: o.of, expect: o.expect, seq: q, sus: z, line: o.line, ans: ans, lo: lo, hi: hi, prop: o.prop || 'die', what: o.what || 'fives' }; },
      data: function () { return { n: 0, at: ['', '', '', ''] }; }, action: 'Give the verdict', say: function (r) { return 'Test the good one a few times. Then sort the others: fine or fishy?'; },
      ask: function (r) { return r.prop === 'die' ? 'A fair die, ' + r.of + ' rolls: expect ' + r.expect + ' ' + r.what + '. Which of these four dice are fishy?' : 'A good robot makes about ' + r.expect + ' of ' + r.of + '. Which of these four are fishy?'; },
      check: function (r, d) { return d.n >= 4 && d.at.every(function (v, i) { return v === r.ans[i]; }); }, trap: function (r, d) { return d.at.every(function (v, i) { return v === (r.sus[i] === r.expect ? 'fine' : 'fishy'); }); }, ready: function (r, d) { return d.at.every(Boolean); },
      win: function (r) { return 'A good one gave ' + r.lo + ' to ' + r.hi + '. Inside that is normal wobble. Far outside is fishy.'; }, why: function (r) { return 'Not exactly ' + r.expect + ' does not mean broken. Even a good one wobbles from ' + r.lo + ' to ' + r.hi + '.'; },
      steps: function (r, slip) { return [{ tap: 'test', times: slip ? 1 : 4 }].concat(r.sus.map(function (v, i) { return { drag: 's' + i, to: slip ? (v === r.expect ? 'fine' : 'fishy') : r.ans[i] }; })); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, L = r.line, x0 = 7, w = 86, u = w / (L[1] - L[0]), px = function (v) { return x0 + (v - L[0]) * u; }, base = 57, R = Math.max(1.7, Math.min(2.3, u * 0.55)), fresh = false, bad = false, mark = false, stack = function (k) { var n = 0, i; for (i = 0; i < k; i++) if (r.seq[i] === r.seq[k]) n += 1; return n; };
        X.key('test', r.prop === 'die' ? 'Roll the good die ' + r.of + ' times' : 'Good robot: ' + r.of + ' shots', 50, 74, true, 'Test the good one again', function () { if (d.n >= 6) { sound('no'); X.say('Enough tests. You know its wobble now. Sort the four!'); return; } d.n += 1; d.moved = true; fresh = true; bad = false; mark = false; sound('pop'); fx.note(st, px(r.seq[d.n - 1]), base - 8, r.seq[d.n - 1], '#ffffff'); }, 4, 108.4);
        var face = function (v) { return '<svg viewBox="0 0 14 12" style="width:100%;height:100%;display:block">' + (r.prop === 'die' ? '<rect x=".6" y=".6" width="12.800" height="10.800" rx="2.600" fill="#ffffff" stroke="#c3cbe0" stroke-width=".5"/>' : '<rect x=".6" y=".6" width="12.800" height="10.800" rx="4" fill="' + BALL + '" stroke="#7a3208" stroke-width=".5"/>') + '<text x="7" y="8.400" font-size="6.600" font-weight="700" text-anchor="middle" fill="#1f2f55" font-family="Lexend,Fredoka,sans-serif">' + v + '</text></svg>'; };
        var put = function () { ['fine', 'fishy', 'tray'].forEach(function (z) { st.zones[z].sprites.forEach(function (sp) { d.at[+sp.id.slice(1)] = z === 'tray' ? '' : z; }); }); d.moved = true; bad = false; mark = false; X.say(X.askFor()); X.draw(); };
        [['tray', 3, 67.4, 94, 12.6, 4], ['fine', 3, 85, 46, 15.4, 4], ['fishy', 51, 85, 46, 15.4, 4]].forEach(function (z) { var zn = st.zone({ id: z[0], x: z[1], y: z[2], w: z[3], h: z[4], look: 'ghost', layout: z[0] === 'tray' ? 'free' : 'grid', cols: z[5], rows: 1, pad: 0.5, showLabel: false, label: z[0] === 'tray' ? 'The four to sort' : z[0] === 'fine' ? 'Fine' : 'Fishy', accepts: 'sus', onDrop: function (sp, q) { sp.pop(); sound(q.id === 'tray' ? 'tick' : 'ding'); if (q.id === 'tray') q._layout(); put(); } }); zn._layout = z[0] === 'tray' ? function () { zn.sprites.forEach(function (sp) { sp.moveTo(32 + +sp.id.slice(1) * 18, 73.4); }); } : function () { var c = zn.sprites.length; zn.sprites.forEach(function (sp, i) { sp.moveTo(z[1] + 23 + (i - (c - 1) / 2) * 11.3, 93); }); }; });
        r.sus.forEach(function (v, i) { X.g(st.sprite({ id: 's' + i, kind: 'sus', value: v, drag: true, zone: 'tray', x: 32 + i * 18, y: 73.4, html: face(v), w: 10.8, h: 9.3, z: 14, label: v + ' ' + r.what + ' in ' + r.of })); });
        return {
          draw: function () {
            var s = '', k, v, show = X.teach >= 1 || X.help || X.won(), a = d.n ? Math.min.apply(null, r.seq.slice(0, d.n)) : 0, b = d.n ? Math.max.apply(null, r.seq.slice(0, d.n)) : 0; if (!X.started()) { V.set(''); return; }
            s += D.rect(2, 27, 96, 38.6, PANEL, 2.4, 'stroke="rgba(255,255,255,.25)" stroke-width=".3"') + (r.prop === 'die' ? die(9, 34.6, 9, 5) : bot(9, 41.4, 0.56, MADE, 'happy')) + K.txt(16, 33.4, (r.prop === 'die' ? 'the good die, tested ' : 'the good robot, tested ') + d.n + (d.n === 1 ? ' time' : ' times'), 3.5, MADE, 'start') + K.txt(95, 38, 'expect ' + r.expect, 3.2, '#ffffff', 'end');
            if (d.n >= 4 && show) s += D.rect(px(a) - R - 0.8, base - 11, (b - a) * u + 2 * R + 1.6, 11.4, MADE, 1.4, 'opacity=".22"') + K.txt(Math.max(17, (px(a) + px(b)) / 2), base - (mark || X.won() ? 16.4 : 13), 'normal wobble', 3, MADE);
            s += D.line(px(r.expect), base - 12.4, px(r.expect), base + 1, '#ffffff', 0.4, 'stroke-dasharray="1.200 1"') + D.line(x0 - 1, base + 0.6, x0 + w + 1, base + 0.6, '#ffffff', 0.5); for (v = L[0]; v <= L[1]; v = nice(v + L[2])) s += D.line(px(v), base + 0.6, px(v), base + 2, '#ffffff', 0.4) + K.txt(px(v), base + 6.2, v, 3.2, v === r.expect ? '#ffffff' : T.soft);
            for (k = 0; k < d.n; k++) s += D.circ(px(r.seq[k]), base - R - 0.2 - stack(k) * R * 2.05, R, MADE, 'stroke="#1f2f55" stroke-width=".35"' + (fresh && k === d.n - 1 && !fx.calm ? ' class="k-fall"' : '')); fresh = false;
            if (mark || X.won()) r.sus.forEach(function (q, i) { s += D.poly([[px(q) - 1.5, base - 13 - (i % 2) * 1.6], [px(q) + 1.5, base - 13 - (i % 2) * 1.6], [px(q), base - 1]], r.ans[i] === 'fine' ? '#ffffff' : BALL, 'opacity=".9" stroke="#1f2f55" stroke-width=".3"'); });
            [['fine', 3, 'FINE: just wobble', MADE], ['fishy', 51, 'FISHY: far off', BALL]].forEach(function (z) { s += D.rect(z[1], 80.8, 46, 19.8, PANEL, 2.2, 'stroke="' + z[3] + '" stroke-width=".7"' + (bad ? ' class="k-shake"' : '')) + K.txt(z[1] + 23, 84.6, z[2], 3.3, z[3]); }); s += D.rect(3, 67.6, 21, 11.6, PANEL, 2) + K.txt(13.5, 72.4, r.prop === 'die' ? r.what : 'makes', 3.5, '#ffffff') + K.txt(13.5, 77, 'in ' + r.of, 3.3, T.soft); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.n < 4) return [54, 115]; for (var i = 0; i < 4; i++) if (d.at[i] !== r.ans[i]) { var sp = st.sprites['s' + i]; return [sp.x + 3, sp.y + 7]; } return null; },
          miss: function () { bad = true; var i, k = -1; for (i = 0; i < 4; i++) if (d.at[i] !== r.ans[i]) k = i; if (d.n < 4) X.say('Test the good one at least 4 times. How much does it wobble?'); else if (k >= 0) { mark = true; X.say(r.ans[k] === 'fine' ? r.sus[k] + ' is a little off, but the good one did that too.' : r.sus[k] + ' is way outside the pile. Something is up!'); } fx.shake(st, 0.8); },
          win: function () { r.sus.forEach(function (q, i) { X.sk.after(150 + i * 170, function () { fx.boom(st, r.ans[i] === 'fine' ? 'spark' : 'smoke', px(q), base - 8, { n: 14, colors: r.ans[i] === 'fine' ? [MADE, '#ffffff'] : ['#ffd1a0', '#ffffff'] }); }); }); X.say('Case closed. Wobble is normal. Way off is not.'); }
        };
      }
    },
    // ---------------------------------------------------------------- build the experiment
    // Three things to set, and every round of a game hands over one more of them: how many trials, then the paint on the wheel, then how many wheels hang on
    // the rail. What is not open yet is built already. The lever runs the trials: a short pull is one trial, slowly, so a child sees what a trial IS; a long
    // pull is fifty. In the end three robots hold up what each of them got. After 3 trials they quarrel, after 100 they nearly agree.
    sim: {
      ICON: function (day, what) { return /rain/.test(what) ? ['🌧', '☀'] : /snow/.test(what) ? ['🌨', '☀'] : /bus/.test(day) ? ['🐌', '🚌'] : /game/.test(day) ? ['🏆', '🙈'] : /shot/.test(day) ? ['🏀', '💨'] : ['⭐', '💨']; },
      read: function (o, n) { if (!(o.p > 0 && o.p < 1) || nice(o.p * 10) % 1 || !int(o.k) || o.k < 1 || o.k > 4 || !o.what) fail('freethrow', n + ' needs `p` in tenths, `k` (1 to 4) and `what`'); if (o.set && (!Array.isArray(o.set) || !o.set.every(function (q) { return /^(trials|wheel|spins)$/.test(q); }))) fail('freethrow', n + ': `set` is a list of trials, wheel, spins'); return { p: o.p, k: o.k, day: o.day || 'shot', what: o.what, icon: KIND.sim.ICON(o.day || 'shot', o.what), c: nice(Math.pow(o.p, o.k)) }; },
      open: function (G) { var l = G.o.set || (G.solo ? ['wheel', 'spins'] : [[], ['wheel'], ['spins'], ['wheel', 'spins']][Math.min(3, G.index)]); return { wheel: l.indexOf('wheel') >= 0, spins: l.indexOf('spins') >= 0 }; },
      days: function (r) { return r.day === 'bus' ? 'buses' : r.day + 's'; },
      data: function (r, G) { var q = KIND.sim.open(G); return { p: q.wheel ? 0 : r.p, k: q.spins ? 0 : r.k, n: 0 }; }, action: 'Report the answer',
      say: function (r, G) { var q = KIND.sim.open(G); return (q.spins ? 'Hang up one wheel for every ' + r.day + '. ' : '') + (q.wheel ? 'Paint the wheel with the chance. ' : '') + 'Pull the lever. A longer pull runs more trials.'; },
      ask: function (r, o) { return o.q || 'Build a simulation for this.'; },
      check: function (r, d) { return Math.abs(d.p - r.p) < 1e-6 && d.k === r.k && d.n >= 50; }, trap: function (r, d) { return Math.abs(d.p - r.p) < 1e-6 && d.k === r.k && d.n > 0 && d.n < 50; }, ready: function (r, d) { return d.n > 0; },
      win: function (r) { return 'One trial is ' + r.k + ' spins. Many trials make the answer steady: close to ' + f2(r.c) + '.'; }, why: function () { return 'The model is right, but a few trials can say almost anything. Run at least 50.'; },
      peg: function (i, k, spins) { return [spins ? 13 + i * 19 : 50 + (i - (k - 1) / 2) * 23, 44]; }, rim: function (at, p, r) { var a = p * 6.28318; return [at[0] + Math.sin(a) * r, at[1] - Math.cos(a) * r]; }, LEV: [90.5, 72], NOTCH: [[9, 1], [20, 10], [31, 50]],
      steps: function (r, slip, G) { var q = KIND.sim, w = q.open(G), out = [], i, L = q.LEV, pull = function (n) { return { drag: 'lever', toXY: [L[0], L[1] + q.NOTCH[n][0]] }; }; if (w.spins) for (i = 0; i < r.k; i++) out.push({ drag: 'spare', toXY: q.peg(i, 4, true) }); if (w.wheel) out.push({ drag: 'brush', toXY: q.rim(q.peg(0, r.k, w.spins), r.p, 8.6) }); return out.concat(slip ? [pull(0), pull(0), pull(0)] : G.demo ? [pull(0), pull(2), pull(2)] : [pull(2), pull(2)]); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, Q = KIND.sim, open = Q.open(X.G), LX = Q.LEV[0], LY = Q.LEV[1], MAX = 200, RR = 8.6, O = K.view(X, 0, 26, 100, 98, 20), held = null, token = 0, vis = 0, rot = [0, 0, 0, 0], res = null, tell = null, seen = [], signs = null, blur = false, hurt = '', nag = 0, seq = null, key = '';
        var peg = function (i) { return Q.peg(i, open.spins ? 4 : d.k, open.spins); }, ready = function () { return d.k > 0 && d.p > 0; }, live = function () { return !st.locked && X.started() && !X.won(); };
        // the trials of this machine: every one really spins its wheels. A machine that is built differently gets its own, and the first few are always a bit wild
        var trials = function (seed, n) { var g = rng(seed * 977 + d.k * 31 + Math.round(d.p * 100)), l = [], i, j, u; for (i = 0; i < 7; i++) g(); for (i = 0; i < n; i++) { u = []; for (j = 0; j < d.k; j++) u.push(g()); l.push(u); } return l; }, hit = function (u) { return u.every(function (v) { return v < d.p; }); }, share = function (l, n) { for (var i = 0, k = 0; i < n; i++) if (hit(l[i])) k += 1; return k / n; };
        var list = function () { var id = d.p + '|' + d.k, c = Math.pow(d.p, d.k), s, l, best = null, e = 9, q; if (key === id) return seq; key = id; for (s = 1; s < 220; s++) { l = trials(s, MAX); q = Math.abs(share(l, 50) - c) * 1.2 + Math.abs(share(l, 100) - c) + Math.abs(share(l, 150) - c) + Math.abs(share(l, 200) - c) + (Math.abs(share(l, 3) - c) < 0.16 ? 0.4 : 0); if (q < e) { e = q; best = l; } } return seq = best; };
        var others = function (n, far) { var c = Math.pow(d.p, d.k), out = [], s, q, few = n < 50; for (s = 300; s < 900 && out.length < 3; s++) { q = f2(share(trials(s, n), n)); if (few ? out.indexOf(q) < 0 && (out.length || q !== 0) : Math.abs(q - c) < 0.045 && out.indexOf(q) < 0) out.push(q); } while (out.length < 3) out.push(f2(c)); return out; };
        var tween = function (ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var me = token, t0 = null, last = 0, f = function (t) { if (me !== token || !st.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (t - last > 32 || k === 1) { last = t; fn(k); } if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };
        var settle = function () { token += 1; vis = d.n; blur = false; res = null; tell = null; O.set(''); }, fresh = function () { if (d.n) X.say('A new machine. The count starts over.'); else X.say(X.askFor()); d.n = 0; seen = []; signs = null; hurt = ''; rot = [0, 0, 0, 0]; settle(); };
        var paintTo = function (v) { v = nice(Math.max(0.1, Math.min(0.9, v))); if (v === d.p) return; d.p = v; d.moved = true; X.wave += 1; fresh(); sound('tick'); X.draw(); st.changed(); };
        var hang = function (dv) { if (d.k + dv < 0 || d.k + dv > 4) { sound('no'); return; } d.k += dv; d.moved = true; X.wave += 1; fresh(); sound(dv > 0 ? 'chop' : 'tick'); if (dv > 0) fx.boom(st, 'spark', peg(d.k - 1)[0], 35, { n: 8, colors: ['#ffffff', T.acc2] }); X.draw(); st.changed(); };
        var pull = function (n) {
          settle(); if (!ready()) { sound('no'); X.say(d.k ? 'A blank wheel can not land on anything. Paint it first.' : 'No wheels, no trial. Hang one up.'); X.draw(); return; } if (d.n >= MAX) { sound('no'); X.say(MAX + ' trials. The needle hardly moves any more. Report it!'); return; }
          var from = d.n, l = list(), i; n = Math.min(n, MAX - from); d.n += n; d.moved = true; signs = null; hurt = ''; X.wave += 1; X.say(X.askFor()); for (i = 1; i <= n; i++) if (from + i <= 12 || (from + i) % 10 === 0) seen.push(f2(share(l, from + i))); st.changed();
          if (fx.calm) { settle(); X.draw(); return; } vis = from; var u = l[from], r0 = rot.slice(); sound('pop');
          if (n === 1) { // one trial, so slow that every spin can be seen
            tween(520 + d.k * 260, function (k) { res = []; for (var j = 0; j < d.k; j++) { var t = Math.max(0, Math.min(1, k * (520 + d.k * 260) / (520 + j * 260))), e = 1 - Math.pow(1 - t, 3), end = Math.floor(r0[j]) + 2 + (1 - u[j]); rot[j] = r0[j] + (end - r0[j]) * e; if (t >= 1) res[j] = u[j] < d.p; } V.set(draw()); }, function () { for (var j = 0; j < d.k; j++) res[j] = u[j] < d.p; tell = hit(u); vis = d.n; sound(tell ? 'ding' : 'tick'); fx.boom(st, tell ? 'star' : 'dust', 50, 60, { n: tell ? 12 : 6 }); X.draw(); });
          } else { blur = true; tween(n > 10 ? 1300 : 900, function (k) { vis = from + Math.floor(k * n); for (var j = 0; j < 4; j++) rot[j] = r0[j] + k * (5 + j) * (n > 10 ? 2 : 1); V.set(draw()); }, function () { sound('ding'); settle(); X.draw(); }); for (i = 0; i < 6; i++) X.sk.after(120 + i * 170, function () { if (blur) sound('tick'); }); }
          X.draw();
        };

        /* ---------- hands: a spare wheel to hang up, a brush on the rim, a lever to pull */
        var thing = function (id, w, h, x, y, label, o) {
          var fin = false, sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot" style="touch-action:none;cursor:grab"></div>', w: w, h: h, x: x, y: y, z: 12, label: label, tap: function () { if (fin) { fin = false; return; } if (live()) o.key(); } })), el = sp.el; el.style.touchAction = 'none';
          el.addEventListener('pointerdown', function (e) { if (!live()) return; fin = true; var q = st.toUnits(e.clientX, e.clientY); held = { id: id, x0: q.x, y0: q.y, x: q.x, y: q.y }; try { el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } sound('tick'); o.move(q, held); X.draw(); });
          el.addEventListener('pointermove', function (e) { if (!held || held.id !== id) return; var q = st.toUnits(e.clientX, e.clientY); held.x = q.x; held.y = q.y; if (Math.abs(q.x - held.x0) + Math.abs(q.y - held.y0) > 2) held.far = true; o.move(q, held); }); ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (!held || held.id !== id) return; var h = held; held = null; O.set(''); if (live()) o.drop(h); X.draw(); }); }); return sp;
        };
        var frac = function (q, c) { var a = Math.atan2(q.x - c[0], c[1] - q.y) / 6.28318; if (a < 0) a += 1; var v = Math.round(a * 10) / 10; if (v < 0.1 || v > 0.9) v = d.p > 0.5 ? 0.9 : 0.1; return v; }, spare = null, brush = null, off = null;
        if (open.spins) {
          spare = thing('spare', 17, 21, 89, 44, 'A spare wheel. Hang it on the rail', { key: function () { hang(1); }, move: function (q, h) { O.set(disc(q.x, q.y, RR, d.p, 0, true)); }, drop: function (h) { if (!h.far) { X.say('Drag it onto the rail.'); return; } if (h.x < 80 && h.y > 26 && h.y < 64) hang(1); else sound('no'); } });
          off = thing('off', 9.6, 9.6, 13, 44, 'The last wheel. Take it off the rail', { key: function () { hang(-1); }, move: function (q, h) { if (h.far) O.set(disc(q.x, q.y, RR, d.p, 0, true)); }, drop: function (h) { if (Math.hypot(h.x - h.x0, h.y - h.y0) > 9) hang(-1); } });
        }
        if (open.wheel) {
          brush = thing('brush', 10.5, 10.5, 50, 34, 'The paint brush. Drag it round the wheel to paint the chance', { key: function () { paintTo(d.p >= 0.9 ? 0.1 : d.p + 0.1); }, move: function (q, h) { if (h.far) paintTo(frac(q, peg(0))); }, drop: function (h) { if (!h.far) X.say('Drag the brush round the rim.'); } });
          K.touch(st, { x: 3, y: 34, w: open.spins ? 76 : 94, h: 21, z: 8, on: function () { return live() && d.k > 0; }, value: function () { return d.p; }, want: function (x, y) { for (var i = 0; i < d.k; i++) { var c = peg(i); if (Math.hypot(x - c[0], y - c[1]) < 11.5) return frac({ x: x, y: y }, c); } return null; }, set: paintTo });
        }
        var how = function (dy) { var i, n = 0; for (i = 0; i < 3; i++) if (dy >= Q.NOTCH[i][0] - 4.5) n = Q.NOTCH[i][1]; return n; };
        var lever = thing('lever', 16, 13, LX, LY, 'The lever: pull it down to run trials', { key: function () { pull(10); }, move: function (q, h) { h.n = h.far ? how(q.y - h.y0) : 0; if (h.n !== nag) { nag = h.n; sound('tick'); } V.set(draw()); }, drop: function (h) { nag = 0; if (!h.n) { X.say('Pull it down. Further is more.'); return; } pull(h.n); } });

        /* ---------- pictures */
        var disc = function (x, y, R, p, turn, loose) { // a wheel: the painted part is the chance. The pointer stays, the wheel turns
          var a = (p - 0.25) * 6.28318, s = D.circ(0, 0, R + 1, '#ffffff') + D.circ(0, 0, R, '#2c3a63'), i; if (p > 0) s += D.path('M0 0V' + -R + 'A' + R + ' ' + R + ' 0 ' + (p > 0.5 ? 1 : 0) + ' 1 ' + f2(R * Math.cos(a)) + ' ' + f2(R * Math.sin(a)) + 'Z', T.acc2); for (i = 0; i < 10; i++) { var b = i / 10 * 6.28318; s += D.line(R * 0.84 * Math.sin(b), -R * 0.84 * Math.cos(b), R * Math.sin(b), -R * Math.cos(b), '#ffffff', 0.4); }
          return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(turn % 1 * 360) + ')"' + (blur ? ' opacity=".9"' : '') + '>' + s + '</g>' + D.circ(x, y, R * 0.16, '#ffffff') + (loose ? '' : D.poly([[x - 1.9, y - R - 3.6], [x + 1.9, y - R - 3.6], [x, y - R + 1.4]], T.acc, 'stroke="#1f2f55" stroke-width=".5"'));
        };
        var board = function (x, y, t, c, more) { return '<g ' + (more || '') + '>' + D.line(x, y + 3, x, y + 9, '#cfd6e6', 1) + D.rect(x - 9, y - 4.6, 18, 8.8, '#ffffff', 1.6, 'stroke="' + c + '" stroke-width="1"') + K.txt(x, y + 1.9, t, 5.2, '#1f2f55') + '</g>'; };
        var draw = function () {
          var s = '', i, n = vis, l = d.n ? list() : null, x, now = n ? share(l, n) : 0, won = X.won(), say1 = '', dy = held && held.id === 'lever' ? Math.max(0, Math.min(34, held.y - held.y0)) : 0, x0 = 8, w = 68;
          // the rail with its wheels: one trial
          s += D.rect(2, 26.6, 96, 36, PANEL, 2.4, 'stroke="' + (hurt === 'k' || hurt === 'p' ? T.warn : 'rgba(255,255,255,.25)') + '" stroke-width="' + (hurt === 'k' || hurt === 'p' ? 0.9 : 0.3) + '"') + K.txt(5, 31, 'one trial', 3.6, T.acc, 'start') + D.line(5, 35.4, open.spins ? 80 : 95, 35.4, '#7f8bb0', 0.9);
          if (d.p && open.wheel) s += K.txt(open.spins ? 78 : 95, 31, 'painted: ' + d.p, 3.6, hurt === 'p' ? T.warn : T.acc2, 'end'); else if (!open.wheel) s += K.txt(open.spins ? 78 : 95, 31, 'chance: ' + r.p, 3.6, T.acc2, 'end');
          if (open.spins) for (i = d.k; i < 4; i++) { x = peg(i); s += D.circ(x[0], x[1], RR, 'rgba(255,255,255,.05)', 'stroke="rgba(255,255,255,.5)" stroke-width=".5" stroke-dasharray="1.400 1.200"' + (i === d.k && held && held.id === 'spare' ? ' class="k-glow"' : '')); }
          for (i = 0; i < d.k - (held && held.id === 'off' && held.far ? 1 : 0); i++) { x = peg(i); s += disc(x[0], x[1], RR, d.p, rot[i]) + (res && res[i] != null ? '<g class="k-pop">' + D.pic(r.icon[res[i] ? 0 : 1], x[0] - 4.600, 58.6, 5.6) + '</g>' + K.txt(x[0] + 0.6, 60, r.day + ' ' + (i + 1), 3.2, T.ink, 'start') : K.txt(x[0], 60, r.day + ' ' + (i + 1), 3.3, T.ink)); }
          if (open.spins) s += D.line(81.4, 29, 81.4, 60, 'rgba(255,255,255,.25)', 0.4) + (d.k < 4 ? disc(90, 45.2, RR * 0.82, d.p, 0, true) + disc(88.8, 44, RR * 0.82, d.p, 0, true) : '') + K.txt(89.5, 60, 'spare', 3.3, T.soft) + (d.k < 1 && !(held && held.id === 'spare') ? '<g class="k-glow">' + D.arrow(78, 44, 70, 44, T.acc, 1.2) + '</g>' : '');
          if (tell != null) { var word = tell ? 'yes: ' + r.what + '!' : 'not this time', ww = 7 + word.length * 2.250, wx = n <= 12 ? 41 : 48, wy = n <= 12 ? 81 : 27.6; say1 = '<g class="k-pop">' + D.rect(wx - ww / 2, wy, ww, 7.6, tell ? T.acc2 : '#46536f', 2.6, 'stroke="#ffffff" stroke-width=".7"') + K.txt(wx, wy + 5.300, word, 4.2, tell ? '#10162c' : '#ffffff') + '</g>'; }
          if (brush && d.k) { x = Q.rim(peg(0), d.p + rot[0], RR); s += (d.p || held ? '' : D.circ(x[0], x[1], 7, T.acc, 'opacity=".4" class="k-glow"')) + D.circ(x[0], x[1], 4.6, '#ffffff', 'stroke="' + T.acc + '" stroke-width="1"') + D.path('M' + f2(x[0] - 2.3) + ' ' + f2(x[1] + 1.2) + 'a2.500 2.500 0 1 1 3.700 .9', 'none', 'stroke="#1b8fc4" stroke-width="1.100"') + D.poly([[x[0] + 2.7, x[1] + 0.4], [x[0] + 2.4, x[1] + 3.4], [x[0] - 0.3, x[1] + 2]], '#1b8fc4'); }
          // the wall: a small tile for every trial, and the needle that says what they add up to
          s += D.rect(2, 64.4, 78, 36.4, PANEL, 2.4, 'stroke="' + (hurt === 'n' ? T.warn : 'rgba(255,255,255,.25)') + '" stroke-width="' + (hurt === 'n' ? 0.9 : 0.3) + '"') + K.txt(5, 69.2, n + (n === 1 ? ' trial' : ' trials'), 4, n >= 50 ? T.good : n ? T.acc : T.soft, 'start') + D.rect(74.6, 66.4, 2.4, 2.4, T.acc2, 0.5) + K.txt(73.4, 69, r.what, 3.4, T.acc2, 'end');
          var few = n <= 12, Z = few ? [12, 5.7, 5.2, 74] : n <= 60 ? [15, 4.55, 4, 71.6] : [25, 2.72, 1.95, 71.4], q = Z[2], up1 = few ? 6 : n <= 60 ? 4.3 : 2.2; for (i = 0; i < n; i++) { var tx = x0 + (i % Z[0]) * Z[1], ty = Z[3] + Math.floor(i / Z[0]) * up1; s += D.rect(tx, ty, q, q, hit(l[i]) ? T.acc2 : 'rgba(255,255,255,.2)', q * 0.2, i === n - 1 && n === d.n && few ? 'class="k-pop"' : ''); }
          s += D.line(x0, 96, x0 + w, 96, T.soft, 0.6) + [0, 0.25, 0.5, 0.75, 1].map(function (v) { return D.line(x0 + v * w, 95, x0 + v * w, 97, T.soft, 0.5); }).join('') + K.txt(x0, 100, '0', 3.3, T.soft) + K.txt(x0 + w / 2, 100, 'half', 3.3, T.soft) + K.txt(x0 + w, 100, 'always', 3.3, T.soft, 'end');
          seen.slice(0, -1).slice(-14).forEach(function (v) { s += D.line(x0 + v * w, 93.2, x0 + v * w, 95.6, T.acc, 0.5, 'opacity=".45"'); }); if (n) { x = x0 + now * w; s += D.poly([[x, 96], [x - 1.8, 91.6], [x + 1.8, 91.6]], T.acc, n < 50 && !fx.calm ? 'class="k-shake"' : '') + D.text(Math.max(13, Math.min(71, x)), 90.6, f2(now), 4.6, '#ffffff', 'middle', '#10162c'); }
          s += say1;
          // the lever, with its three notches
          s += D.rect(82, 64.4, 16, 48.6, PANEL, 2.4, 'stroke="rgba(255,255,255,.25)" stroke-width=".3"') + D.rect(LX - 5.5, LY - 2, 2, 36, 'rgba(255,255,255,.18)', 1); Q.NOTCH.forEach(function (z) { var on = held && held.id === 'lever' && held.n === z[1]; s += D.line(LX - 6.5, LY + z[0], LX - 2.500, LY + z[0], on ? T.acc : '#ffffff', 0.8) + K.txt(LX + 2.6, LY + z[0] + 1.7, z[1], on ? 6 : 4.8, on ? T.acc : '#ffffff'); });
          s += D.line(LX - 4.5, LY + 34, LX - 4.5, LY + dy, '#cfd6e6', 1.6) + '<g' + (ready() ? '' : ' opacity=".45"') + '>' + D.rect(LX - 6.8, LY - 3.4 + dy, 13.6, 6.8, T.acc, 3.4, 'stroke="#ffffff" stroke-width=".6"') + K.txt(LX, LY + 1.4 + dy, 'pull', 3.9, T.panel ? '#1f2f55' : '#1f2f55') + '</g>'; if (ready() && !d.n && !held) s += '<g class="k-glow">' + D.arrow(LX + 5.500, LY + 5, LX + 5.500, LY + 12, T.acc, 1.1) + '</g>';
          s += K.txt(LX, 110.6, 'trials', 3.6, T.soft);
          // three robots ran the same experiment. Do they agree?
          var row = [13, 37.5, 62]; row.forEach(function (bx, j) { var m = !signs ? 'happy' : won ? 'happy' : j % 2 ? 'wow' : 'sad', b = signs ? (won ? 'class="k-bob" style="animation-duration:.6s"' : 'class="k-shake" style="animation-iteration-count:9;animation-delay:-' + j * 0.13 + 's"') : ''; if (signs) s += board(bx + 9, 107, signs[j], won ? T.good : T.warn, b); s += '<g ' + b + '>' + bot(bx - 3, 123.4, 0.86, BOTS[(j + X.index) % 5], m, j === 0 ? X.pick() : '') + '</g>'; });
          return s;
        };
        return {
          bench: false,
          draw: function () {
            if (!X.started()) { V.set(''); O.set(''); return; } var on = live(); if (spare) { if (on && d.k < 4) spare.show(); else spare.hide(); if (on && d.k) { off.show(); off.moveTo(peg(d.k - 1)[0], 44, { jump: true }); } else off.hide(); }
            if (brush) { if (on && d.k) { brush.show(); if (!held || held.id !== 'brush') { var b = Q.rim(peg(0), d.p + rot[0], RR); brush.moveTo(b[0], b[1], { jump: true }); } } else brush.hide(); } if (on) lever.show(); else lever.hide(); V.set(draw());
          },
          point: function () { if (held || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || (X.help && !d.moved))) return null; if (d.k < r.k) return [90, 48]; if (d.k > r.k) return [peg(d.k - 1)[0] + 1, 46]; if (Math.abs(d.p - r.p) > 1e-6) { var b = Q.rim(peg(0), d.p + rot[0], RR); return [b[0] + 1, b[1] + 1]; } return d.n < 50 ? [LX + 1, LY + 3] : null; },
          miss: function () {
            settle(); var okP = Math.abs(d.p - r.p) < 1e-6, okK = d.k === r.k; fx.shake(st, 0.8);
            if (!okK) { hurt = 'k'; X.say(d.k < r.k ? 'Your machine plays only ' + d.k + (d.k === 1 ? ' ' + r.day : ' ' + Q.days(r)) + '. Hang up one wheel for each.' : 'That is one ' + r.day + ' too many. One wheel for each.'); return; } if (!okP) { hurt = 'p'; X.say('This wheel says ' + Math.round(d.p * 100) + '%. Paint the chance of one ' + r.day + '.'); return; }
            hurt = 'n'; signs = others(d.n); sound('toot'); X.say(d.n < 10 ? 'Three robots, ' + d.n + (d.n === 1 ? ' trial' : ' trials') + ' each. Three answers! Who is right?' : d.n + ' trials, and they still quarrel. Go for 50 or more.'); X.sk.after(300, function () { fx.note(st, 28, 101, 'No, mine!', '#ffffff'); }); X.sk.after(1100, function () { if (signs && !X.won()) fx.note(st, 58, 101, 'Nonsense!', '#ffffff'); });
          },
          win: function () { settle(); signs = others(d.n); hurt = ''; fx.boom(st, 'spark', 8 + r.c * 68, 94, { n: 40, colors: [T.acc2, '#ffffff', BALL] }); [0, 1, 2].forEach(function (j) { X.sk.after(200 + j * 220, function () { fx.boom(st, 'star', 25 + j * 25, 106, { n: 12 }); }); }); X.say('Three robots, nearly the same answer. Now you can trust it.');
            if (/rain|snow/.test(r.what)) { fx.weather(st, /rain/.test(r.what) ? 'rain' : 'snow', { rate: 0.7 }); X.sk.after(2400, function () { fx.weather(st, null); }); } else [0, 1, 2].forEach(function (j) { X.sk.after(300 + j * 260, function () { fx.fly(st, r.icon[0], [10 + j * 24.5, 112], [16 + j * 24.5, 112], { size: 10, high: 58, ms: 1100, spin: 360 }); }); }); }
        };
      }
    },
    // ---------------------------------------------------------------- what should it be, and who made it up?
    report: {
      read: function (o, n) {
        var die = Array.isArray(o.p), N = die ? o.p[1] : 10, p = die ? o.p[0] / o.p[1] : o.p, a = nice(p * o.of), t = o.trap != null ? o.trap : o.of / 2, b = o.of / N, small = o.step || (b % 5 ? 1 : b / 5), says = o.says || [], sd = Math.sqrt(o.of * p * (1 - p)), off = says.map(function (v) { return Math.abs(v - a) / sd; }), fk = off.indexOf(Math.max.apply(null, off));
        if (!(p > 0 && p < 1) || die && N !== 6 || !int(o.of) || !int(b) || !int(a) || !int(t) || t === a) fail('freethrow', n + ' needs `p` (0.3, or [2, 6] for a die) and `of`, with a whole answer that is not the slip'); if ((a % b) % small || (t % b) % small) fail('freethrow', n + ': the answer ' + a + ' must sit on steps of ' + small);
        if (says.length < 2 || says.length > 3 || !says.every(int) || says.indexOf(a) >= 0 || off[fk] < 4 || off.some(function (v, i) { return i !== fk && v > 1.7; })) fail('freethrow', n + ' needs `says`, 2 or 3 numbers near ' + a + ' but not on it, and one that luck cannot explain');
        return { p: p, die: die, sides: die ? o.p[0] : 0, N: N, of: o.of, ans: a, trap: t, b: b, small: small, says: says, fk: fk, names: o.names || ['Rusty', 'Flip', 'Bolt'], what: o.what || (die ? 'sixes' : 'went in') };
      },
      data: function () { return { v: 0, stamp: -1 }; }, action: 'Call them in', say: function (r) { return 'Fill in how many you expect. Then stamp the made-up report.'; },
      chance: function (r) { return r.die ? r.sides + ' of the 6 sides' : String(r.p); },
      ask: function (r) { return r.die ? 'Everybody rolled a die ' + r.of + ' times and counted ' + r.what + '. Who made it up?' : 'They all make ' + r.p + ' of their shots. Each took ' + r.of + '. Who made it up?'; },
      check: function (r, d) { return d.v === r.ans && d.stamp === r.fk; }, trap: function (r, d) { return d.v === r.trap; }, ready: function (r, d) { return d.stamp >= 0; },
      near: function (r) { return r.says.filter(function (v, i) { return i !== r.fk; }).join(' and '); },
      win: function (r) { return (r.die ? r.sides + ' of ' + r.N + ' crates of ' + r.b + ' is ' : r.p + ' × ' + r.of + ' = ') + r.ans + '. ' + KIND.report.near(r) + (r.says.length > 2 ? ' are' : ' is') + ' close to that. ' + r.says[r.fk] + ' is not.'; },
      why: function (r) { return 'Yes or no does not mean half and half. ' + (r.die ? 'Only ' + r.sides + ' of the 6 sides ' + (r.sides === 1 ? 'counts.' : 'count.') : 'They make ' + r.p + ' of their shots, so use that.'); },
      fill: function (r, v) { var a = Math.floor(v / r.b), out = []; if (a) out.push({ tap: 'moreBig', times: a }); if (v % r.b) out.push({ tap: 'more', times: Math.round(v % r.b / r.small) }); return out; },
      taps: function (r) { return Math.floor(r.ans / r.b) + Math.round(r.ans % r.b / r.small); },
      steps: function (r, slip) { return KIND.report.fill(r, slip ? r.trap : r.ans).concat([{ drag: 'stamp', to: 'card' + r.fk }]); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, m = r.says.length, W = (96 - (m - 1) * 1.5) / m, cx = function (i) { return 2 + i * (W + 1.5); }, x0 = 5, cw = 90 / r.N, hurt = -1;
        var go = function (dv) { return function () { var v = nice(d.v + dv); if (v < 0 || v > r.of) { sound('no'); return; } d.v = v; d.moved = true; hurt = -1; sound(Math.abs(dv) === r.b ? 'pop' : 'tick'); }; };
        X.key('lessBig', '− ' + r.b, 14, 21, false, r.b + ' less', go(-r.b), 4.2, 91, 10.6); X.key('less', '− ' + r.small, 38, 21, false, r.small + ' less', go(-r.small), 4.2, 91, 10.6); X.key('more', '+ ' + r.small, 62, 21, false, r.small + ' more', go(r.small), 4.2, 91, 10.6); X.key('moreBig', '+ ' + r.b, 86, 21, false, r.b + ' more', go(r.b), 4.2, 91, 10.6);
        K.touch(st, { x: 2, y: 59, w: 96, h: 25, z: 8, on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + d.v / r.b * cw, 77.6]; }, value: function () { return d.v; }, want: function (x) { return Math.max(0, Math.min(r.of, Math.round((x - x0) / cw * r.b / r.small) * r.small)); }, set: function (v) { d.v = v; d.moved = true; hurt = -1; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        r.says.forEach(function (v, i) { st.zone({ id: 'card' + i, x: cx(i), y: 26.5, w: W, h: 24, look: 'ghost', layout: 'free', capacity: 1, showLabel: false, label: 'The report of ' + r.names[i], accepts: 'stamp', onDrop: function (sp) { d.stamp = i; d.moved = true; hurt = -1; sp.moveTo(cx(i) + W / 2, 45.4); sp.pop(); sound('chop'); fx.shake(st, 0.6); X.say(X.askFor()); X.draw(); } }); });
        var desk = st.zone({ id: 'desk', x: 3, y: 100, w: 94, h: 13.6, look: 'ghost', layout: 'free', capacity: 1, showLabel: false, label: 'The stamp', accepts: 'stamp', onDrop: function (sp, z) { z._layout(); d.stamp = -1; X.draw(); } }); desk._layout = function () { desk.sprites.forEach(function (sp) { sp.moveTo(50, 107); }); };
        X.g(st.sprite({ id: 'stamp', kind: 'stamp', drag: true, zone: 'desk', x: 50, y: 107, z: 15, w: 27, h: 9.6, label: 'The stamp: made up', html: STAMP }));
        return {
          draw: function () {
            var s = '', i, j, show = X.teach >= 1 || X.help || X.won(), wood = P.grad(['#e0a565', '#a86a35']);
            r.says.forEach(function (v, i) {
              var x = cx(i), bad = hurt === i; s += D.rect(x, 26.5, W, 24, PANEL, 2.2, 'stroke="' + (bad ? T.warn : d.stamp === i ? '#ff4d4d' : 'rgba(255,255,255,.3)') + '" stroke-width="' + (bad || d.stamp === i ? 0.9 : 0.3) + '"') + K.txt(x + W / 2, 31, r.names[i], 3.5, T.soft);
              s += '<g' + (bad ? ' class="k-shake"' : '') + '>' + P.robot(x + W * 0.24, 46.6, m === 2 ? 0.62 : 0.5, BOTS[(i + X.index) % 5], bad ? 'sad' : X.won() && i === r.fk ? 'wow' : 'happy') + '</g>' + K.txt(x + W * 0.66, 39.6, v, 7, X.won() && i !== r.fk ? MADE : '#ffffff') + (d.stamp === i ? '' : K.txt(x + W * 0.66, 45, r.die ? 'times' : 'went in', 3.2, T.soft));
            });
            s += D.rect(2, 52.2, 96, 32.4, PANEL, 2.4, 'stroke="rgba(255,255,255,.25)" stroke-width=".3"') + wood.def + K.txt(5, 57.4, 'I expect ' + (d.v ? 'about ' + d.v : '?') + ' of ' + r.of, 4.2, d.v ? '#ffffff' : T.soft, 'start') + K.txt(95, 57.2, 'chance: ' + (r.die ? r.sides + ' of 6' : r.p), 3.8, BALL, 'end');
            for (i = 0; i < r.N; i++) {
              var f = Math.max(0, Math.min(1, d.v / r.b - i)), x = x0 + i * cw, k = r.die ? 5 : 3, all = k * 3; s += D.rect(x + 0.4, 60, cw - 0.8, 13.4, 'rgba(255,255,255,.08)', 0.8, 'stroke="' + (X.teach >= 2 && i < r.ans / r.b - 0.01 ? BALL : 'rgba(255,255,255,.35)') + '" stroke-width=".5"');
              for (j = 0; j < Math.round(f * all + (f > 0 && f < 0.06 ? 0.5 : 0)); j++) { var qx = x + 2 + (j % k) * ((cw - 4) / (k - 1)), qy = 71 - Math.floor(j / k) * 3.7; s += r.die ? die(qx, qy, 2.7, r.sides === 1 ? 6 : j % 2 ? 6 : 3) : D.circ(qx, qy, 1.35, BALL, 'stroke="#7a3208" stroke-width=".25"'); }
              s += D.rect(x + 0.4, 73.4, cw - 0.8, 2.2, wood.url, 0.5) + (show ? K.txt(x + cw / 2, 82.6, r.b, 2.9, T.soft) : '');
            }
            s += show ? '' : (d.v ? K.txt(x0, 82.8, '0', 3.3, T.soft, 'start') : '') + K.txt(95, 82.8, r.of, 3.3, T.soft, 'end');
            // where every report lands, once the child has seen them fail or won
            if (hurt >= 0 || X.won()) r.says.forEach(function (v, i) { s += D.line(x0 + v / r.b * cw, 58.8, x0 + v / r.b * cw, 76, X.won() && i === r.fk ? '#ff4d4d' : MADE, 0.9, 'class="k-glow"'); });
            V.set(s); X.go(d.stamp >= 0 || X.won() ? [50, 106.6, 64, 12] : null, 'Call them in');   // the stamp has left the desk: the button takes its place
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.v !== r.ans) { var far = Math.abs(d.v - r.ans) >= r.b, up = d.v < r.ans; return [up ? (far ? 90 : 66) : far ? 18 : 42, 97]; } return d.stamp !== r.fk ? [56, 114] : null; },
          miss: function () {
            if (!d.v) X.say('First fill the crates. How many do you expect?'); else if (d.v !== r.ans) X.say(d.v + ' of ' + r.of + '? Look at the chance again: ' + KIND.report.chance(r) + '.');
            else { hurt = d.stamp; X.say(r.names[hurt] + ' is hurt. "' + r.says[hurt] + ' is close to ' + r.ans + '. Luck wobbles a bit!"'); } fx.shake(st, 0.8);
          },
          win: function () { fx.boom(st, 'smoke', cx(r.fk) + W / 2, 38, { n: 18 }); fx.punch(st, cx(r.fk) + W / 2, 38, 1.06); X.say(r.names[r.fk] + ' blushes. "I stayed home. ' + r.says[r.fk] + ' sounded nice."'); }
        };
      }
    },
    // ---------------------------------------------------------------- real luck has streaks. Fakers are afraid of them
    fake: {
      read: function (o, n) {
        var L = o.sheets, nm = o.names || ['Rusty', 'Flip', 'Bolt'], out; if (!Array.isArray(L) || L.length < 2 || L.length > 3 || !L.every(function (s) { return /^[01]{24}$/.test(s); })) fail('freethrow', n + ' needs `sheets`, 2 or 3 lists of 24 flips');
        out = L.map(function (s) { var l = [], i = 0, j; while (i < 24) { j = i; while (j < 24 && s.charAt(j) === s.charAt(i)) j += 1; l.push([i, j - i]); i = j; } var m = Math.max.apply(null, l.map(function (q) { return q[1]; })), best = l.filter(function (q) { return q[1] === m; }), near = l.filter(function (q) { return q[1] >= Math.max(2, m - 2); }); return { s: s, runs: l, max: m, near: near.slice(0, 5).concat(near.indexOf(best[0]) > 4 ? [best[0]] : []) }; });
        var f = out.map(function (q) { return q.max; }), fk = f.indexOf(Math.min.apply(null, f)); if (f[fk] > 2 || f.some(function (v, i) { return i !== fk && v < 5; })) fail('freethrow', n + ': the made-up list has no streak over 2, the real ones have one of 5 or more'); return { sheets: out, names: nm, fk: fk, bait: f.indexOf(Math.max.apply(null, f)) };
      },
      data: function (r) { return { sel: r.sheets.map(function () { return -1; }), stamp: -1 }; }, action: 'Call them in',
      say: function () { return 'Tap the longest streak on every sheet. Then stamp the made-up one.'; }, ask: function (r) { return (r.sheets.length === 2 ? 'Two' : 'Three') + ' robots had to flip a coin 24 times. One just made it up. Who?'; },
      check: function (r, d) { return d.stamp === r.fk && r.sheets.every(function (q, i) { return KIND.fake.len(q, d.sel[i]) === q.max; }); }, len: function (q, at) { var l = q.runs.filter(function (z) { return z[0] === at; })[0]; return l ? l[1] : 0; }, trap: function (r, d) { return d.stamp === r.bait; }, ready: function (r, d) { return d.stamp >= 0; },
      win: function (r) { return 'Real flips made a streak of ' + r.sheets[r.bait].max + '. The made-up list never goes past 2.'; }, why: function (r) { return 'A streak of ' + r.sheets[r.bait].max + ' looks odd, but real luck does that. Having no streaks at all is the odd part.'; },
      steps: function (r, slip) { if (slip) return [{ drag: 'stamp', to: 'sheet' + r.bait }]; return r.sheets.map(function (q, i) { var k = 0; while (q.near[k][1] !== q.max) k += 1; return { tap: 'look' + i, times: k + 1 }; }).concat([{ drag: 'stamp', to: 'sheet' + r.fk }]); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, m = r.sheets.length, ph = m === 2 ? 34 : 22.6, py = function (i) { return 27 + i * (ph + 1); }, bx = function (k) { return 20.6 + k * 3.24; }, by = function (i) { return py(i) + (m === 2 ? 14 : 8.8); }, hurt = -1;
        var pick = function (i, at) { d.sel[i] = at; d.moved = true; hurt = -1; var l = KIND.fake.len(r.sheets[i], at); sound(l === r.sheets[i].max ? 'ding' : 'tick'); if (l === r.sheets[i].max) fx.boom(st, 'spark', bx(at + (l - 1) / 2), by(i), { n: 8 + l * 3, colors: [T.acc, '#ffffff'] }); };
        r.sheets.forEach(function (q, i) {
          st.zone({ id: 'sheet' + i, x: 2, y: py(i), w: 96, h: ph, look: 'ghost', layout: 'free', capacity: 1, showLabel: false, label: 'The sheet of ' + r.names[i], accepts: 'stamp', onDrop: function (sp) { d.stamp = i; d.moved = true; hurt = -1; sp.moveTo(80, py(i) + ph - (m === 2 ? 7.4 : 5.6)); sp.pop(); sound('chop'); fx.shake(st, 0.6); X.say(X.askFor()); X.draw(); } });
          K.hot(X, 'look' + i, 10, py(i) + ph / 2, 15, ph - 2, 'Look for the next streak on the sheet of ' + r.names[i], function () { var l = q.near, k = -1, z; for (z = 0; z < l.length; z++) if (l[z][0] === d.sel[i]) k = z; pick(i, l[(k + 1) % l.length][0]); });
          K.touch(st, { x: 18.6, y: by(i) - 5, w: 79, h: 10, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.sel[i]; }, want: function (x) { var k = Math.max(0, Math.min(23, Math.round((x - 20.6) / 3.24))), at = 0; q.runs.forEach(function (z) { if (k >= z[0]) at = z[0]; }); return at; }, set: function (v) { pick(i, v); X.say(X.askFor()); X.draw(); st.changed(); } });
        });
        var desk = st.zone({ id: 'desk', x: 3, y: 100, w: 94, h: 13.6, look: 'ghost', layout: 'free', capacity: 1, showLabel: false, label: 'The stamp', accepts: 'stamp', onDrop: function (sp, z) { z._layout(); d.stamp = -1; X.draw(); } }); desk._layout = function () { desk.sprites.forEach(function (sp) { sp.moveTo(50, 107); }); };
        X.g(st.sprite({ id: 'stamp', kind: 'stamp', drag: true, zone: 'desk', x: 50, y: 107, z: 15, w: 30, h: 10.4, label: 'The stamp: made up', html: STAMP }));
        return {
          draw: function () {
            if (!X.started()) { V.set(''); return; } var s = '', show = X.teach >= 1 || X.help || X.won();
            r.sheets.forEach(function (q, i) {
              var y = py(i), yb = by(i), k, l = KIND.fake.len(q, d.sel[i]), c = BOTS[(i + X.index) % 5], big1 = l === q.max; s += D.rect(2, y, 96, ph, PANEL, 2.2, 'stroke="' + (hurt === i ? T.warn : d.stamp === i ? '#ff4d4d' : 'rgba(255,255,255,.3)') + '" stroke-width="' + (d.stamp === i || hurt === i ? 0.9 : 0.3) + '"') + '<g' + (hurt === i ? ' class="k-shake"' : '') + '>' + P.robot(10, y + ph * 0.72, m === 2 ? 0.72 : 0.56, c, hurt === i ? 'sad' : X.won() ? (i === r.fk ? 'wow' : 'happy') : 'happy') + '</g>' + K.txt(10, y + ph - 2, r.names[i], 3.2, '#ffffff');
              if (l) s += D.rect(bx(d.sel[i]) - 1.9, yb - 3, (l - 1) * 3.24 + 3.8, 6, T.acc, 1.4, 'opacity="' + (big1 && show ? 0.95 : 0.6) + '"');
              for (k = 0; k < 24; k++) s += q.s.charAt(k) === '1' ? D.circ(bx(k), yb, 1.4, BALL, 'stroke="#ffffff" stroke-width=".25"') : D.circ(bx(k), yb, 1.25, '#1f2f55', 'stroke="#ffffff" stroke-width=".45"');
              s += K.txt(19, y + ph - (m === 2 ? 6 : 3.4), l ? 'streak of ' + l : 'longest streak?', 3.7, l ? (big1 && show ? T.good : T.acc) : T.soft, 'start') + (i === 0 ? D.circ(20.6, y + 3.6, 1.2, BALL) + K.txt(22.8, y + 4.7, 'heads', 3.3, T.soft, 'start') + D.circ(36, y + 3.6, 1.1, '#1f2f55', 'stroke="#ffffff" stroke-width=".4"') + K.txt(38.2, y + 4.7, 'tails', 3.3, T.soft, 'start') : '');
            }); V.set(s); X.go(d.stamp >= 0 || X.won() ? [50, 106.6, 64, 12] : null, 'Call them in');   // the stamp has left the desk: the button takes its place
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < m; i++) if (KIND.fake.len(r.sheets[i], d.sel[i]) !== r.sheets[i].max) { var z = r.sheets[i].runs.filter(function (q) { return q[1] === r.sheets[i].max; })[0]; return [bx(z[0] + z[1] / 2) + 1, by(i) + 6]; } return d.stamp !== r.fk ? [56, 114] : null; },
          miss: function () { if (d.stamp !== r.fk) { hurt = d.stamp; X.say(r.names[d.stamp] + ' is hurt. "My streak of ' + r.sheets[d.stamp].max + ' was real luck!"'); } else X.say('Good nose! Now show the longest streak on every sheet.'); fx.shake(st, 0.8); },
          win: function () { fx.boom(st, 'smoke', 12, py(r.fk) + ph / 2, { n: 18 }); fx.punch(st, 40, py(r.fk) + ph / 2, 1.06); X.say(r.names[r.fk] + ' blushes. "I just typed. Streaks looked too fake."'); }
        };
      }
    }
  };

  // "Watch one first": what to do, and what the parts are
  var HOW = {
    settle: function (r) { return ['Run many tries. The orange line shows the share so far.', { at: r.of / 50, say: 'It went flat. Lay the blue bar right on it.' }]; },
    predict: function () { return ['Every crate holds a tenth of all the shots.', 'The wheel says how many crates to fill.']; },
    streak: function () { return ['The wheel shows the chance of every single shot.', 'Set the orange bar for the next one.']; },
    sort: function () { return ['Test the good one first. Each test drops a dot.', { at: 4, say: 'Now sort. Near the dots is fine, far off is fishy.' }]; },
    report: function (r) { return [r.die ? 'Six sides, six crates. Each crate holds ' + r.b + ' rolls.' : 'Every crate holds a tenth of the shots.', { at: KIND.report.taps(r), say: 'That is what to expect. Now stamp the number that is far off.' }]; },
    fake: function (r) { var k = r.sheets.reduce(function (a, q) { var z = 0; while (q.near[z][1] !== q.max) z += 1; return a + z + 1; }, 0); return ['Tap the longest streak on every sheet.', { at: k, say: 'Now stamp the sheet that hardly has any.' }]; },
    sim: function (r, G) { var q = KIND.sim.open(G), a = q.spins ? r.k : 0, b = a + (q.wheel ? 1 : 0), out = []; if (q.spins) out.push('One wheel for every ' + r.day + '. That is one trial.'); if (q.wheel) out.push({ at: a, say: 'Paint the chance of one ' + r.day + ': ' + Math.round(r.p * 100) + '%.' });  return out.concat([{ at: b, say: 'A short pull is one trial: one spin for each ' + r.day + '.' }, { at: b + 1, say: 'A long pull is fifty. The needle calms down!' }]); }
  };
  // "Let's do one together": what a good coach would say, with the numbers of the round
  var TEACH = {
    settle: function (r) { return ['A few tries jump all over. So run every one.', { at: r.of / 50, say: r.made + ' of ' + r.of + ' is ' + r.made + ' ÷ ' + r.of + ' = ' + r.p + '.' }, { at: r.of / 50 + 1, say: 'The line went flat right there. Lay the bar on it.' }]; },
    predict: function (r) { var c = nice(r.p * 10); return ['The wheel says ' + r.p + '. That is ' + c + ' of every 10 shots.', 'Ten crates share ' + big(r.of) + ' shots: ' + r.b + ' in each.', 'Fill ' + c + ' crates: ' + c + ' × ' + r.b + ' = ' + r.ans + '.']; },
    streak: function (r) { return ['Look at the wheel. It still says ' + r.p + '.', 'The ball does not remember the last ' + r.last.length + ' shots.', 'So the next one has a chance of ' + r.p + ' again.']; },
    sort: function (r) { return ['Even a good one is not exactly ' + r.expect + ' every time.', { at: 4, say: 'It wobbles from ' + r.lo + ' to ' + r.hi + '. That is normal.' }, { at: 5, say: 'Near the pile is fine. Way outside is fishy.' }]; },
    report: function (r) { var c = nice(r.ans / r.b); return [r.die ? 'The chance is ' + r.sides + ' of 6 sides. So fill ' + c + (c === 1 ? ' crate' : ' crates') + ' of 6.' : 'The chance is ' + r.p + '. That is ' + c + ' of every 10 shots.', { at: Math.min(1, KIND.report.taps(r) - 1), say: 'Each crate holds ' + r.b + '. ' + c + ' × ' + r.b + ' = ' + r.ans + '. That is what to expect.' }, { at: KIND.report.taps(r), say: 'Luck lands near ' + r.ans + ', not right on it. ' + r.says[r.fk] + ' is far away.' }]; },
    fake: function (r) { var k = r.sheets.reduce(function (a, q) { var z = 0; while (q.near[z][1] !== q.max) z += 1; return a + z + 1; }, 0); return ['Find the longest streak on every sheet.', 'Real coins do not take turns. They make streaks.', { at: k, say: 'One sheet has no streak over 2. Nobody is that neat by luck.' }]; },
    sim: function (r, G) { var q = KIND.sim.open(G), a = q.spins ? r.k : 0, b = a + (q.wheel ? 1 : 0), out = q.wheel && !q.spins ? [] : [{ at: 0, say: q.spins ? r.k + ' ' + KIND.sim.days(r) + ' in a row: ' + r.k + ' wheels make one trial.' : 'One spin for every ' + r.day + '. Blue on all ' + r.k + ' counts.' }]; if (q.wheel) out.push({ at: a, say: Math.round(r.p * 100) + '% is ' + nice(r.p * 10) + ' of the 10 parts. Paint those.' }); return out.concat([q.wheel || q.spins ? { at: b, say: 'Here is one trial. One says nothing yet.' } : { at: 1, say: 'That was one trial. One says nothing yet.' }, { at: b + (q.wheel || q.spins ? 1 : 2), say: 'Run fifty, and fifty more. Now the needle stays put.' }]); }
  };

  S.shell.add('freethrow', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('freethrow', spec, {
      picks: ['👟', '🎧', '🔋', '🧲', '🛞', '📣'], pickKey: 'patches', pickLabel: 'Put this patch on the robot', lines: ['Pick a patch for your robot.', 'Tap the robot 3 times. Let it shoot!'], intro: 'Pick a patch for your robot. Then tap it 3 times.', emoji: '🏀', done: 'The lab is closed for tonight.', last: 'Last test. No help this time.', askSize: 3.9, cheerAt: [50, 48],
      read: function (o, n) { if (!KIND[o.kind]) fail('freethrow', n + ' needs a `kind`: settle, predict, streak, sort, sim, report or fake'); var r = KIND[o.kind].read(o, n); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r, G); }, say: function (G) { return of(G).say(G.r, G); }, ask: function (G) { return of(G).ask(G.r, G.o); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip, G); },
      how: function (G) { return HOW[G.r.kind](G.r, G); },
      lesson: function (G) { return TEACH[G.r.kind](G.r, G); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready ? KIND[r.kind].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 78, 3, true), C = K.view(X, 0, 114, 100, 11, 2, true), taps = 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 60, x: 28, y: 68, label: 'Your robot', hand: [36, 82], onTap: function (k) { taps = k; fx.fly(st, '', [38, 66], k === 1 ? [92, 40] : k === 2 ? [72, 52] : [77, 52], { html: '<svg viewBox="-5 -5 10 10" style="width:100%">' + ball(0, 0, 4.8) + '</svg>', size: 11, high: 22, ms: 560, then: function () { if (k === 3) { fx.boom(st, 'firework', 77, 56, { colors: [BALL, '#ffffff', T.acc] }); } else { sound('no'); fx.boom(st, 'dust', k === 1 ? 92 : 72, k === 1 ? 40 : 52, { n: 8 }); } } }); } });
        var H = KIND[X.r.kind].scene(X, V);
        return {
          draw: function () {
            if (!X.started()) { V.set(hoop(77, 54, 1.7, 98) + bot(26, 98, 2.1, BOTS[0], taps ? 'happy' : 'wow', X.step() ? X.pick() : '') + (taps < 3 ? ball(43, 74, 5) : '')); C.set(''); return; }
            // the bench: one more robot shows up for every test that is done
            for (var s = '', i = 0, n = X.index + 1; i < n; i++) s += '<g' + (X.won() ? ' class="k-bob" style="animation-delay:-' + i * 0.3 + 's;animation-duration:.8s"' : '') + '>' + P.robot(50 + (i - (n - 1) / 2) * 12, 124.6, 0.42, BOTS[(i + 1) % 5], X.won() ? 'happy' : 'wow') + '</g>'; C.set(H.bench === false ? '' : s); H.draw();
          },
          point: H.point, miss: H.miss, win: function () { H.win(); if (X.index !== X.total - 1) return; fx.finale(X, [BALL, T.acc, T.acc2, '#ffffff']); if (fx.calm) return;
            // closing time: one robot after the other gets its dunk. The last one never comes down
            [0, 1, 2, 3, 4].forEach(function (i) { var x = 50 + (i - 2) * 12, up = i === 4; X.sk.after(1500 + i * 420, function () { sound(up ? 'toot' : 'pop'); fx.fly(st, '', [x, 116], up ? [70, -22] : [84, 46], { size: 17, high: up ? 4 : 26, ms: up ? 1500 : 620, spin: up ? 0 : 360, html: '<svg viewBox="-9 -18 18 20" style="width:100%;height:100%;overflow:visible">' + P.robot(0, 0, 0.78, BOTS[(i + 1) % 5], 'wow') + D.circ(6, -17, 2.6, BALL) + (up ? D.path('M-2.4 0q2.4 9 2.4 9t2.4 -9z', '#ffb02e') : '') + '</svg>', then: function () { if (up) return; sound('chop'); fx.shake(st, 1.2); fx.boom(st, 'spark', 84, 46, { n: 18, colors: [BALL, '#ffffff'] }); fx.note(st, 78, 38, ['DUNK', 'BONK', 'SWISH', 'WHOOPS'][i], '#ffb11f'); } }); }); }); }
        };
      }
    });
  });
})();
