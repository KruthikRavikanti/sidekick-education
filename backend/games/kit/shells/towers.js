/* Sidekick game shell: towers. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ towers
     Level the Towers, for the mean as a fair share and the median as the middle one.

       towers: [2, 6, 4]          the friends built towers of different heights. The child moves a level line up
                                  and down: the blocks above the line must exactly fill the holes under it. That
                                  line is the mean (4).   trap: 6
       line: [5, 2, 8, 3, 6]      the towers stand in a jumble. The child taps them from shortest to tallest to
                                  line them up; the crown then lands on the middle one, the median.
                                  The slip is fixed: lining them up as they stand and taking the middle.

     A miss plays out: the blocks above the line tumble into the holes and some are left over, or some holes stay
     empty; or the crown lands on a tower that is not in the middle of the sizes. The game starts with play: pick a
     block colour and stack three blocks (`play: false` skips it). Teaching fades: round 1 counts the blocks above
     the line and the holes under it (or points at the next tower), round 2 does so until the first tap, then nothing.

     Round keys: towers (3 to 6 heights from 0 to 9 with a whole-number mean) and trap; or line (3, 5 or 7
                 different heights from 1 to 9, not already in order); teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), blocks (six emoji). */
  var HEX = ['#ff6b6b', '#4dabf7', '#51cf66', '#ffd43b', '#b197fc', '#ffa94d'];
  S.shell.add('towers', function (spec) {
    return K.build('towers', spec, {
      picks: ['🟥', '🟦', '🟩', '🟨', '🟪', '🟧'], pickKey: 'blocks', pickLabel: 'Build with this color', lines: ['Pick your block color!', 'Stack 3 blocks! Tap 3 times.'], intro: 'Pick a color. Stack 3 blocks!',
      host: '🧒', hostLabel: 'Your building buddy', bg: 'linear-gradient(#eaf7ff 0%, #d7efd9 100%)', emoji: '🧱', done: 'Every tower is sorted out!', last: 'Last towers. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
        if (Array.isArray(o.towers)) {
          var t = o.towers, sum = t.reduce(function (a, v) { return a + v; }, 0);
          if (t.length < 3 || t.length > 6 || !t.every(function (v) { return int(v, 0, 9); }) || sum % t.length || !sum || !int(o.trap, 1, Math.max.apply(null, t)) || o.trap === sum / t.length) fail('towers', name + ' needs `towers`: 3 to 6 heights with a whole-number mean, and a `trap` that is not the mean');
          return { mean: true, towers: t, n: t.length, sum: sum, ans: sum / t.length, trap: o.trap };
        }
        var l = o.line, ok = Array.isArray(l) && [3, 5, 7].indexOf(l.length) >= 0 && l.every(function (v, i) { return int(v, 1, 9) && l.indexOf(v) === i; });
        if (!ok) fail('towers', name + ' needs `towers`, or `line`: 3, 5 or 7 different heights from 1 to 9');
        var idx = l.map(function (v, i) { return i; }), asc = idx.slice().sort(function (a, b) { return l[a] - l[b]; }), mid = (l.length - 1) / 2;
        if (l[mid] === l[asc[mid]]) fail('towers', name + ': the middle tower as they stand must not be the median');
        return { mean: false, line: l, n: l.length, asc: asc.join(''), desc: asc.slice().reverse().join(''), nat: idx.join(''), ans: l[asc[mid]], trapVal: l[mid] };
      },
      data: function () { return { L: 0, row: '' }; },
      say: function (G) { return G.r.mean ? 'Drag the orange line. Blocks above it fall into the holes under it. Make it come out even.' : 'Tap the towers from shortest to tallest. The one in the middle gets the crown.'; },
      ask: function (G) { return G.r.mean ? 'Make every tower the same. How tall is each?' : 'Tap the shortest tower first!'; },
      action: function (G) { return G.r.mean ? 'Level them!' : 'Crown it!'; },
      win: function (G) { var r = G.r; return r.mean ? 'Yes! ' + r.sum + ' blocks shared by ' + r.n + ' towers is ' + r.ans + ' each.' : 'Yes! In order, the middle one is ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.mean ? 'The fair share is all the blocks shared out equally: ' + r.sum + ' blocks for ' + r.n + ' towers.' : 'Put them in order first. The middle only counts when they go from shortest to tallest.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r; return r.mean ? ['The orange line is how tall every tower will be.', { at: 1, say: 'Move it up. Blocks above it must fill the holes under it.' }] : ['Tap the shortest tower first. It hops down.', { at: 1, say: 'Then the next shortest, all the way to the tallest.' }, { at: r.n, say: 'The one in the middle gets the crown!' }]; },
      lesson: function (G) {
        var r = G.r, give = 0, half = (r.n - 1) / 2; if (r.mean) { r.towers.forEach(function (t) { give += Math.max(0, t - r.ans); }); return ['Tall towers give. Short towers get. That is fair!', { at: 1, say: r.towers.join(' + ') + ' is ' + r.sum + ' blocks. Share with ' + r.n + ': ' + r.ans + ' each.' }, { at: r.ans, say: give + ' above the line, ' + give + (give === 1 ? ' hole' : ' holes') + ' under it. A perfect fit!' }]; }
        return ['They stand in a jumble. Now the middle means nothing!', { at: 1, say: 'Line them up: ' + r.asc.split('').map(function (i) { return r.line[i]; }).join(', ') + '.' }, { at: r.n, say: half + (half === 1 ? ' is' : ' are') + ' shorter, ' + half + (half === 1 ? ' is' : ' are') + ' taller. So ' + r.ans + ' is the middle.' }];
      },
      steps: function (G, slip) { var r = G.r; if (r.mean) return [{ tap: 'more', times: slip ? r.trap : r.ans }]; return (slip ? r.nat : r.asc).split('').map(function (i) { return { tap: 't' + i }; }); },
      check: function (r, d) { return r.mean ? d.L === r.ans : d.row === r.asc || d.row === r.desc; }, trap: function (r, d) { return r.mean ? d.L === r.trap : d.row === r.nat; },
      ready: function (r, d) { return r.mean ? d.L > 0 : d.row.length === r.n; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, col = function () { return HEX[X.memo.kind] || HEX[0]; }, poured = false, row = [], tw = {}, crown = null;
        X.play({ emoji: '🧱', size: 14, x: 50, y: 66, label: 'A block', onTap: function (n) { st.burst(50, 60 - n * 6, [X.pick()]); } });
        var stack = function (h, c, w, bh) { var s = '', i; for (i = 0; i < h; i++) s += '<div style="width:' + w + 'cqw;height:' + bh + 'cqw;box-sizing:border-box;background:' + c + ';border:.4cqw solid ' + K.EDGE + ';border-radius:.7cqw;margin-top:-.4cqw"></div>'; return s; };
        if (r.mean) {
          var view = X.g(st.sprite({ html: '', w: 100, h: 66, x: 50, y: 59, z: 3, label: 'The towers and the level line' })); view.el.style.pointerEvents = 'none';
          var read = X.g(st.sprite({ html: '', w: 46, h: 10, x: 50, y: 97.5, z: 6 })); read.el.style.pointerEvents = 'none';
          var tall = Math.max.apply(null, r.towers), turn = function (dv) { return function () { var v = d.L + dv; if (v < 0 || v > tall) { sound('no'); read.shake(); return; } d.L = v; d.moved = v > 0; poured = false; sound(dv > 0 ? 'pop' : 'tick'); }; };
          X.key('less', '▼ lower', 22, 30, false, 'Move the line one block down', turn(-1), 4.6, 110); X.key('more', '▲ higher', 66, 48, true, 'Move the line one block up', turn(1), 4.6, 110);
          K.touch(st, { x: 2, y: 28, w: 96, h: 62, on: function () { return X.started() && !X.won() && !poured; }, value: function () { return d.L; }, inc: 'more', dec: 'less', dir: 'v', at: function () { return [94, 86 - d.L * Math.min(8.4, 49 / tall)]; }, want: function (x, y) { return Math.max(0, Math.min(tall, Math.round((86 - y) / Math.min(8.4, 49 / tall)))); } });
          return {
            draw: function () {
              var out = '', B = Math.min(8.4, 49 / tall), base = 60, gap = Math.min(17, 84 / r.n), i, j, c = col(), above = 0, holes = 0, show = X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help;
              r.towers.forEach(function (t) { above += Math.max(0, t - d.L); holes += Math.max(0, d.L - t); });
              var flat = X.won() || poured, spare = above, x0 = function (k) { return 50 + (k - (r.n - 1) / 2) * gap - 5.5; };
              for (i = 0; i < r.n; i++) {
                var t = r.towers[i], top = flat ? Math.min(t, d.L) : t;
                for (j = 0; j < top; j++) out += '<rect x="' + x0(i) + '" y="' + (base - (j + 1) * B) + '" width="11" height="' + (B - 0.4) + '" rx=".9" fill="' + c + '" stroke="' + K.LINE + '" stroke-width=".4" opacity="' + (!flat && d.L && j >= d.L ? 0.55 : 1) + '"/>';
                if (flat) for (j = top; j < d.L; j++) { var fill = spare > 0; if (fill) spare -= 1; out += '<rect x="' + x0(i) + '" y="' + (base - (j + 1) * B) + '" width="11" height="' + (B - 0.4) + '" rx=".9" fill="' + (fill ? '#ffffff' : 'none') + '" stroke="' + (fill ? INK : '#e03131') + '" stroke-width=".4" stroke-dasharray="' + (fill ? '0' : '1.4 1') + '"/>' + (fill ? '' : K.txt(x0(i) + 5.5, base - (j + 0.25) * B, '?', 3.4, '#e03131')); }
                if (!flat) out += K.txt(x0(i) + 5.5, base - t * B - 1.6, t, 3.6);
              }
              if (flat && spare > 0) { for (j = 0; j < Math.min(spare, 8); j++) out += '<rect x="' + (88 + (j % 2) * 5.4) + '" y="' + (base - (Math.floor(j / 2) + 1) * B) + '" width="5" height="' + (B - 0.4) + '" rx=".9" fill="' + c + '" stroke="' + K.LINE + '" stroke-width=".4"/>'; out += K.txt(99, base - Math.ceil(Math.min(spare, 8) / 2) * B - 2, spare + ' left over', 3, '#e03131', 'end'); }
              out += '<line x1="2" y1="' + base + '" x2="98" y2="' + base + '" stroke="' + K.LINE + '" stroke-width=".8"/>';
              if (d.L) out += '<line x1="4" y1="' + (base - d.L * B - 0.2) + '" x2="' + (flat && spare > 0 ? 84 : 96) + '" y2="' + (base - d.L * B - 0.2) + '" stroke="#e8590c" stroke-width=".9" stroke-dasharray="2.4 1.4"/>';
              if (show && d.L && !flat) out += K.txt(47, 5, 'above the line: ' + above, 3.5, above === holes ? '#2f9e44' : INK, 'end') + K.txt(53, 5, 'holes under it: ' + holes, 3.5, above === holes ? '#2f9e44' : INK, 'start');
              view.set({ html: X.started() ? '<svg viewBox="0 0 100 66" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 66 });
              read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.5cqw/1 Fredoka,sans-serif;color:#ffd45c">each tower: ' + (d.L || '?') + '</div>', w: 46, h: 10 });
            },
            point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.L === r.ans) return null; return d.L < r.ans ? [70, 117] : [25, 117]; },
            miss: function () { poured = true; var above = 0, holes = 0; r.towers.forEach(function (t) { above += Math.max(0, t - d.L); holes += Math.max(0, d.L - t); }); X.say(above > holes ? 'Crash! ' + (X.solo ? 'Blocks' : (above - holes) + ' blocks') + ' left over. The line is too low.' : 'Uh oh! ' + (X.solo ? 'Holes' : (holes - above) + ' holes') + ' stay empty. The line is too high.'); X.later(5200, function () { poured = false; X.say(X.askFor()); }); },
            win: function () { st.burst(50, 50, ['🎉', X.pick()]); X.say('All level at ' + r.ans + '. That is fair!'); }
          };
        }
        var slotX = function (k) { return 50 + (k - (r.n - 1) / 2) * 13; }, homeX = slotX;
        var floor = X.g(st.sprite({ html: '', w: 96, h: 5, x: 50, y: 96.5, z: 3 })); floor.el.style.pointerEvents = 'none';
        crown = X.g(st.sprite({ emoji: '👑', size: 7, x: 50, y: 62, z: 8, label: 'The crown' })); crown.el.style.pointerEvents = 'none';
        var body = function (i) { return '<div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;cursor:pointer"><b style="font:700 4cqw/1.1 Fredoka,sans-serif;color:' + INK + '">' + r.line[i] + '</b>' + stack(r.line[i], col(), 8.6, 2.5) + '</div>'; };
        r.line.forEach(function (h, i) { tw[i] = X.g(st.sprite({ id: 't' + i, html: body(i), w: 11, h: 26, x: homeX(i), y: 43, z: 6, label: 'A tower ' + h + ' tall', tap: X.act(function () { if (row.indexOf(i) >= 0) return; row.push(i); d.moved = true; sound('pop'); }) })); tw[i].el.style.transition = 'left .3s, top .3s'; });
        X.key('undo', '↩ back', 50, 36, false, 'Send the last tower back', function () { if (!row.length) { sound('no'); return; } row.pop(); d.moved = row.length > 0; sound('tick'); }, 4.6, 110);
        var next = function () { var want = r.asc.split('').map(Number); return want[row.length]; };
        return {
          picked: function () { r.line.forEach(function (h, i) { tw[i].set({ html: body(i), w: 11, h: 26 }); }); },
          begin: function () { r.line.forEach(function (h, i) { tw[i].set({ html: body(i), w: 11, h: 26 }); }); },
          draw: function () {
            r.line.forEach(function (h, i) { var k = row.indexOf(i); tw[i].moveTo(k >= 0 ? slotX(k) : homeX(i), k >= 0 ? 80 : 43); });
            floor.set({ html: X.started() ? '<div style="width:100%;height:100%;display:flex;justify-content:center;gap:2.2cqw">' + r.line.map(function (h, k) { return '<span style="width:10.8cqw;height:1.2cqw;border-radius:9px;background:' + (k === (r.n - 1) / 2 ? '#e8590c' : INK) + '"></span>'; }).join('') + '</div>' : '', w: 96, h: 5 });
            d.row = row.join('');
            if (row.length === r.n && X.started()) { crown.show(); crown.moveTo(50, 93 - r.line[row[(r.n - 1) / 2]] * 2.1 - 9.5); } else crown.hide();
            if (X.started() && !X.won() && row.length && row.length < r.n) X.say(X.teach >= 1 ? 'Now the next shortest!' : 'Keep going: shortest to tallest.');
            else if (X.started() && !X.won() && row.length === r.n) X.say('All in a row! Now crown the middle one.');
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || row.length >= r.n) return null; var i = next(); if (row.join('') !== r.asc.slice(0, row.length)) return [54, 117]; return [homeX(i) + 3, 52]; },
          miss: function () { var mid = r.line[row[(r.n - 1) / 2]]; X.say(X.solo ? 'Wobble! They are not in order.' : 'Wobble! ' + mid + ' is in the middle of the row, but they are not in order.'); r.line.forEach(function (h, i) { tw[i].shake(); }); row = []; d.moved = false; X.later(5200, function () { X.say(X.askFor()); }); },
          win: function () { st.burst(50, 60, ['👑', '✨']); X.say('The middle one is ' + r.ans + '. Crowned!'); }
        };
      }
    });
  });
})();
