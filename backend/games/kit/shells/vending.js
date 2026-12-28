/* Sidekick game shell: vending. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ vending
     Snack Machine, for what a function is. A machine WORKS when every button gives exactly one snack. Two buttons
     may give the same snack. One button wired to two snacks jams: the machine cannot choose.

       pairs: [[0, 1], [1, 1], [2, 0], [2, 2]]     button A gives snack 1, B gives snack 1, C is wired to 0 AND 2.
                                                    The child presses buttons to try them and snips wires until
                                                    every button gives exactly one. A machine that already works
                                                    is left alone: the child presses EVERY button to prove it, then switches on.
       table: true     the same pairs written as a table: "x = 3 gives y = 1, 3". Cross out the extra y.
       graph: true     the same pairs as dots on a grid: two dots above each other are one x with two y.

     The known slip is the opposite test: cutting a wire because two buttons share a snack, which leaves a button
     with nothing. Every round needs one shared snack so that slip is possible.
     A miss plays out: the machine says which button jams or which one gives nothing.
     Teaching fades: round 1 marks the buttons that jam, round 2 points until the first tap, then nothing.

     Round keys: pairs (3 to 8 pairs [x, y] with x and y from 0 to 4, at most two y for one x, and one y shared by
                 two x), table or graph (true), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), snacks (six emoji). */
  var SNACKS = ['🍪', '🍎', '🥨', '🧃', '🍌'], LET = 'ABCDE';
  S.shell.add('vending', function (spec) {
    var count = function (r, d, x) { return r.pairs.filter(function (p, i) { return p[0] === x && !d.off[i]; }).length; };
    return K.build('vending', spec, {
      picks: ['🍪', '🍎', '🥨', '🧃', '🍌', '🍫'], pickKey: 'snacks', pickLabel: 'Stock this snack', lines: ['Pick a snack to stock!', 'Shake the machine! Tap 3 times.'], intro: 'Pick a snack. Shake the machine!',
      ear: true, host: '🤖', hostLabel: 'A repair robot', bg: 'linear-gradient(#e8ecff 0%, #d5dcf7 100%)', emoji: '🥨', done: 'Every machine works!', last: 'Last machine. You can do it!',
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v <= 4; }, p = o.pairs, seen = {}, per = {}, xs = [], extra = [], slipW = -1, ok = Array.isArray(p) && p.length >= 3 && p.length <= 8;
        if (ok) p.forEach(function (q, i) {
          if (!Array.isArray(q) || q.length !== 2 || !int(q[0]) || !int(q[1]) || seen[q.join()]) { ok = false; return; }
          seen[q.join()] = 1; per[q[0]] = (per[q[0]] || 0) + 1; if (per[q[0]] === 2) extra.push(i); if (per[q[0]] > 2) ok = false; if (xs.indexOf(q[0]) < 0) xs.push(q[0]);
        });
        if (ok) p.forEach(function (q, i) { if (slipW < 0 && per[q[0]] === 1 && p.some(function (t) { return t[1] === q[1] && t[0] !== q[0]; })) slipW = i; });
        if (!ok || slipW < 0) fail('vending', name + ' needs `pairs`: 3 to 8 different [x, y] from 0 to 4, at most two y for one x, and one y that two x share');
        xs.sort(function (a, b) { return a - b; });
        return { pairs: p, xs: xs, extra: extra, slipW: slipW, fn: !extra.length, mode: o.graph ? 'graph' : o.table ? 'table' : 'machine', kind: (o.graph ? 'graph' : o.table ? 'table' : 'machine') + (extra.length ? '' : ' that works') };
      },
      data: function (G) { return { off: G.r.pairs.map(function () { return false; }), tried: {} }; },
      say: function (G) { return G.r.mode === 'machine' ? 'Press a button to try it. Every button should give just ONE snack. Tap the extra snacks to snip them.' : 'The same machine, written as a ' + G.r.mode + '. Every x must give exactly ONE y. Two x may share a y.'; },
      ask: function (G) { return G.r.mode === 'machine' ? 'Fix it! ONE snack for every button.' : G.r.mode === 'table' ? 'Every x needs ONE y. Cross out the extras.' : 'Every x needs ONE dot. Tap the extras away.'; }, action: 'Switch on!',
      win: function (G) { return 'Yes! Every ' + (G.r.mode === 'machine' ? 'button gives exactly one snack' : 'x has exactly one y') + '. That is a function.'; },
      why: function (G) { return G.r.mode === 'machine' ? 'Two buttons may give the same snack. But one button with two snacks jams: the machine cannot choose.' : 'Two x may share a y. But one x with two y is not a function.'; },
      how: function (G) {
        var r = G.r, m = r.mode === 'machine', g = r.mode === 'graph', end = r.fn ? r.xs.length : 2 * r.extra.length;
        return [m ? 'Press a button. It lights up what it is wired to.' : g ? 'Tap an x under the grid. Look straight up from it.' : 'Tap an x. It lights up every y it gives.', { at: 1, say: r.fn ? 'Just one? Good. Try them all.' : m ? 'Two snacks for one button? Tap one to snip it.' : g ? 'Two dots above it? Tap one away.' : 'Two y for one x? Tap one to cross it out.' }, { at: end, say: 'Now every ' + (m ? 'button' : 'x') + ' gives one. Switch it on!' }];
      },
      lesson: function (G) {
        var r = G.r, m = r.mode === 'machine', g = r.mode === 'graph', nm = function (x) { return m ? LET.charAt(x) : 'x = ' + (x + 1); }, left = r.pairs.filter(function (p, i) { return r.extra.indexOf(i) < 0; }), two = null, x, ys;
        left.forEach(function (p, i) { left.forEach(function (q, j) { if (!two && j > i && p[1] === q[1]) two = [p[0], q[0]]; }); });
        var end = g ? 'Dots side by side are fine. Two x may share a y.' : two ? nm(two[0]) + ' and ' + nm(two[1]) + (m ? ' give the same snack. That is fine!' : ' share a y. That is fine!') : 'Now every ' + (m ? 'button' : 'x') + ' gives exactly ONE. That is a function.';
        if (r.fn) return ['Maybe nothing is broken. Check them one at a time.', { at: 1, say: nm(r.xs[0]) + (g ? ' has one dot above it. Good. On to the next.' : ' gives one. Good. On to the next.') }, { at: r.xs.length, say: g ? 'The same y again and again? Fine! Each x has ONE dot.' : end + ' Snip nothing.' }];
        x = r.pairs[r.extra[0]][0]; ys = r.pairs.filter(function (p) { return p[0] === x; }).map(function (p) { return p[1] + 1; });
        return [m ? 'Button ' + nm(x) + ' is wired to TWO snacks. It cannot choose.' : g ? 'Go straight up from ' + nm(x) + '. Two dots: two answers!' : nm(x) + ' gives y = ' + ys[0] + ' and y = ' + ys[1] + '. Two answers!', { at: 1, say: (m ? 'Snip one wire. Now ' : 'Take one away. Now ') + nm(x) + ' gives exactly one.' }, { at: 2 * r.extra.length, say: end }];
      },
      // press the button that jams, then snip: so the hand shows the jam before it mends it
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.fn) out = r.xs.map(function (x, k) { return { tap: 'in' + (k + 1) }; }); else r.extra.forEach(function (i) { out.push({ tap: 'in' + (r.xs.indexOf(r.pairs[i][0]) + 1) }, { tap: 'w' + (i + 1) }); });
        return slip ? out.concat([{ tap: 'w' + (r.slipW + 1) }]) : out;
      },
      check: function (r, d) { return r.xs.every(function (x) { return count(r, d, x) === 1 && (!r.fn || d.tried[x]); }); },
      trap: function (r, d) { return r.xs.some(function (x) { return count(r, d, x) === 0; }); },
      ready: function (r, d) { return !!d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, mach = r.mode === 'machine', graph = r.mode === 'graph', lit = -1, ins = [], outs = [], pos = [];
        var num = function (v) { return v + 1; }, inLab = function (x) { return mach ? LET.charAt(x) : String(num(x)); }, outLab = function (y) { return mach ? SNACKS[y] : String(num(y)); };
        var px = function (x) { return 24 + x * 13; }, py = function (y) { return 92 - y * 13; };
        var pic = X.g(st.sprite({ html: '', w: 100, h: 80, x: 50, y: 66, z: 4, label: graph ? 'The graph' : mach ? 'The snack machine' : 'The table' })); pic.el.style.pointerEvents = 'none';
        var box = function (text, bg, faded, size) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw;background:' + bg + ';font:700 ' + (size || 4.8) + 'cqw/1 Fredoka,sans-serif;color:' + INK + ';opacity:' + (faded ? .4 : 1) + '">' + text + '</div>'; };
        var press = function (x) { return X.act(function () { var c = count(r, d, x); d.moved = true; d.tried[x] = true; lit = x; sound(c === 1 ? 'ding' : 'no'); X.say(c === 1 ? inLab(x) + ' gives one. Good.' : c ? (mach ? 'Jam! ' + inLab(x) + ' is wired to two snacks.' : 'x = ' + inLab(x) + ' has two y!') : inLab(x) + ' gives nothing!'); }); };
        var snip = function (i) { return X.act(function () { d.off[i] = !d.off[i]; d.moved = true; lit = -1; sound(d.off[i] ? 'chop' : 'tick'); }); };
        r.xs.forEach(function (x, k) {
          var row = 0, y = 37 + k * 13.6;
          ins.push(X.g(st.sprite({ id: 'in' + (k + 1), html: '', w: graph ? 11 : 20, h: graph ? 10 : 11, x: graph ? px(x) : 15, y: graph ? 103.5 : y, z: 7, label: (mach ? 'Button ' : 'x = ') + inLab(x) + ': tap to try it', tap: press(x) })));
          r.pairs.forEach(function (p, i) {
            if (p[0] !== x) return;
            pos[i] = graph ? [px(x), py(p[1])] : [50 + row * 24, y]; row += 1;
            outs[i] = X.g(st.sprite({ id: 'w' + (i + 1), html: '', w: graph ? 11 : 19, h: 11, x: pos[i][0], y: pos[i][1], z: 8, label: (mach ? 'The wire from ' + inLab(x) + ' to ' : 'x = ' + inLab(x) + ', y = ') + outLab(p[1]) + ': tap to cut it or put it back', tap: snip(i) }));
          });
        });
        X.play({ emoji: '🎛️', size: 18, x: 50, y: 60, label: 'The machine', onTap: function () { st.burst(50, 48, [X.pick() || '🍪']); } });
        return {
          draw: function () {
            var out = '', show = X.teach >= 2 || X.help, i;
            if (graph) {
              for (i = 0; i < 5; i++) out += '<path d="M' + px(i) + ' ' + py(0) + ' V' + py(4) + ' M' + px(0) + ' ' + py(i) + ' H' + px(4) + '" stroke="#b9c2e0" stroke-width=".4"/>' + K.txt(px(0) - 7, py(i) + 1.4, String(num(i)), 3.4, '#5a6b7b');
              out += K.txt(px(0) - 7, py(4) - 7, 'y', 3.8, INK) + K.txt(px(4) + 8, 104.6, 'x', 3.8, INK);
              if (show) r.xs.forEach(function (x) { if (count(r, d, x) > 1) out += '<rect x="' + (px(x) - 6.4) + '" y="' + (py(4) - 7) + '" width="12.8" height="' + (py(0) - py(4) + 14) + '" rx="3" fill="rgba(232,89,12,.16)" stroke="#e8590c" stroke-width=".5" stroke-dasharray="1.6 1.2"/>'; });
            } else {
              out += K.txt(15, 30, mach ? 'button' : 'x', 3.4, '#5a6b7b') + K.txt(62, 30, mach ? 'gives' : 'y', 3.4, '#5a6b7b');
              r.xs.forEach(function (x, k) { out += K.txt(32, 38.4 + k * 13.6, '→', 5, show && count(r, d, x) > 1 ? '#e8590c' : INK); });
            }
            pic.set({ html: X.started() ? '<svg viewBox="0 26 100 80" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 80 });
            r.xs.forEach(function (x, k) { var c = count(r, d, x); ins[k].set({ html: box(graph ? inLab(x) : (mach ? '🔘 ' : 'x = ') + inLab(x), lit === x ? '#ffd45c' : show && c !== 1 ? '#ffe3d3' : '#fffdf7', false, graph ? 4.2 : 4.4), w: graph ? 11 : 20, h: graph ? 10 : 11 }); });
            r.pairs.forEach(function (p, i) {
              var on = !d.off[i], glow = on && lit === p[0];
              outs[i].set({ html: graph ? '<div style="width:100%;height:100%;display:grid;place-items:center"><div style="width:58%;height:58%;border-radius:50%;box-sizing:border-box;border:.5cqw solid ' + K.EDGE + ';background:' + (on ? (glow ? '#ffd45c' : '#4c6ef5') : 'transparent') + ';opacity:' + (on ? 1 : .35) + '"></div></div>' : box(outLab(p[1]) + (on ? '' : ' ✂️'), glow ? '#ffd45c' : on ? '#fffdf7' : '#e9e4d8', !on, on ? 5 : 3.6), w: graph ? 11 : 19, h: 11 });
            });
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            var i = r.extra.filter(function (j) { return count(r, d, r.pairs[j][0]) > 1; })[0];
            if (i == null) { var k = r.fn ? r.xs.map(function (x) { return !d.tried[x]; }).indexOf(true) : -1; return k < 0 ? null : graph ? [px(r.xs[k]), 110] : [15, 44 + k * 13.6]; }
            return [pos[i][0], pos[i][1] + 7];
          },
          miss: function () {
            var zero = r.xs.filter(function (x) { return count(r, d, x) === 0; })[0], two = r.xs.filter(function (x) { return count(r, d, x) > 1; })[0];
            lit = zero != null ? zero : two;
            if (zero == null && two == null) { X.say('Try EVERY ' + (mach ? 'button' : 'x') + ' first. Tap each one.'); pic.shake(); X.later(4600, function () { X.say(X.askFor()); }); return; }
            X.say(zero != null ? (mach ? 'Button ' : 'x = ') + inLab(zero) + ' gives nothing now! ' + (mach ? 'Two buttons may share a snack.' : 'Two x may share a y.') : (mach ? 'Jam! Button ' + inLab(two) + ' is wired to two snacks.' : 'x = ' + inLab(two) + ' still has two y.'));
            pic.shake(); X.later(4600, function () { X.say(X.askFor()); });
          },
          win: function () { lit = -1; pic.pop(); st.burst(50, 44, [X.pick() || '🍪', '✨']); X.say('It works! One for each.'); }
        };
      }
    });
  });
})();
