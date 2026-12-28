/* Sidekick game shell: dragon. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ dragon
     Dragon Daycare, for measuring with a ruler and showing lengths on a line plot.

       long: 5, start: 1              a baby dragon lies on a ruler with its nose at the 1 and its tail at the 6.
                                      The child sets how long a saddle to make (5). trap: the number at the tail.
       long: 3.5, start: 0, step: 0.5 the ruler has half-inch marks and the dial moves in halves.
       plot: [3, 4, 4, 5, 4, 6]       six hatchlings wear tags with their lengths. The child taps a number on the
                                      growth chart to put an X above it, one X for each hatchling.
                                      trap: the numbers the known slip taps, like [1, 2, 3, 4, 5, 6].

     A miss plays out: the saddle is cut to the length that was set and put on from the nose, so it hangs off the
     tail or leaves it bare; on the chart the columns that are off light up. The game starts with play: pick a
     dragon color and tickle the egg three times (`play: false` skips it). Teaching fades: round 1 counts the inches
     along the dragon (or counts the hatchlings into the chart), round 2 marks nose and tail, then nothing.

     Round keys: long (up to 10) with start and step; or plot (5 to 8 lengths from 1 to 8); trap;
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6). */
  var HUES = { '🟢': '#7ccf6b', '🔵': '#6ec6ff', '🟣': '#b48cf2', '🔴': '#f25c54', '🟠': '#ff9f43', '🟡': '#ffd45c' };
  var mixed = function (v) { var w = Math.floor(v), f = v - w; return f ? (w ? w + ' ' : '') + '{1/2}' : String(w); }, plain = function (v) { var w = Math.floor(v); return v - w ? (w ? w + ' and a half' : 'a half') : String(w); };
  var upTo = function (n) { var l = [], i; for (i = 1; i <= n; i++) l.push(i); return l.join(', '); };
  S.shell.add('dragon', function (spec) {
    return K.build('dragon', spec, {
      picks: ['🟢', '🔵', '🟣', '🔴', '🟠', '🟡'], pickKey: 'colors', pickLabel: 'Pick this dragon color', lines: ['Pick a dragon color!', 'Tickle the egg! Tap 3 times.'], intro: 'Pick a color. Tickle the egg!',
      host: '🧑‍🌾', hostLabel: 'The dragon keeper', bg: 'linear-gradient(#e9f7e4 0%, #cfeac6 100%)', emoji: '🦖', done: 'Every little dragon is measured!', last: 'Last dragon. You can do it!',
      star: function () { return '🦖'; },
      read: function (o, name) {
        if (Array.isArray(o.plot)) {
          var p = o.plot, t = o.trap, ok = function (l) { return Array.isArray(l) && l.length >= 1 && l.length <= 8 && l.every(function (v) { return v % 1 === 0 && v >= 1 && v <= 8; }); }, key = function (l) { var c = [0, 0, 0, 0, 0, 0, 0, 0]; l.forEach(function (v) { c[v - 1] += 1; }); return c.join(''); };
          if (!ok(p) || p.length < 5 || !ok(t) || key(p) === key(t)) fail('dragon', name + ' needs `plot`: 5 to 8 lengths from 1 to 8, and a `trap` list of taps that makes a different chart');
          return { plot: p, want: key(p), trapTaps: t, trap: key(t) };
        }
        var step = o.step === 0.5 ? 0.5 : 1, start = o.start || 0, good = function (v) { return typeof v === 'number' && v > 0 && Math.round(v / step) * step === v; };
        if (!good(o.long) || o.long > 10 || start % 1 || start < 0 || start + o.long > 12 || !good(o.trap) || o.trap > 12 || o.trap === o.long) fail('dragon', name + ' needs `long` (on the ruler, up to 10), a whole `start`, and a `trap` length that is not the answer');
        return { long: o.long, start: start, step: step, trap: o.trap };
      },
      data: function () { return { n: 0, key: '00000000' }; },
      say: function (G) { return G.r.plot ? 'Read each tag. Find that number at the bottom of the chart. Tap it once for every hatchling.' : 'How long is the dragon from nose to tail? Set the saddle to that length.'; },
      ask: function (G) { return G.r.plot ? 'Put every hatchling on the chart!' : 'How long a saddle do I need?'; }, action: function (G) { return G.r.plot ? 'Done!' : 'Saddle up!'; },
      win: function (G) { var r = G.r; return r.plot ? 'Yes! One X for each hatchling, above its length.' : 'Yes! From ' + r.start + ' to ' + plain(r.start + r.long) + ' is ' + plain(r.long) + (r.long === 1 ? ' inch.' : ' inches.'); },
      why: function (G) { var r = G.r; return r.plot ? 'The numbers on the chart are lengths. A hatchling that is 4 long gets its X above the 4.' : r.start ? 'The nose is not at 0. Count the inch spaces from the nose to the tail.' : 'Count the spaces. Each little mark between the numbers is half an inch.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r; return r.plot ? ['Every hatchling wears a tag. The tag says how long it is.', { at: 1, say: 'Tap that number on the chart. An X pops up!' }] : r.step < 1 ? ['Count from the nose to the tail. Big marks are whole inches.', { at: 1, say: 'Each tap adds half an inch. The small mark is a half.' }] : ['The dragon starts at the ' + r.start + '. That is its nose.', { at: 1, say: 'Add one inch for every space, all the way to the tail.' }]; },
      lesson: function (G) {
        var r = G.r, w = Math.floor(r.long), end = r.start + r.long; if (r.plot) { var p = r.plot, top = 0, many = 0; r.want.split('').forEach(function (c, k) { if (+c > many) { many = +c; top = k + 1; } }); return ['The first tag says ' + p[0] + '. So that dragon is ' + p[0] + ' long.', { at: 1, say: 'Its X goes above the ' + p[0] + '. Next tag: ' + p[1] + '.' }, { at: p.length, say: 'Look, a tower! ' + many + ' dragons are ' + top + ' long.' }]; }
        var jumps = upTo(w); if (r.step < 1) return [(r.start ? 'The nose is at ' + r.start + '. Start there. Whole inches: ' : 'Whole inches first: ') + jumps + '.', { at: 2 * w, say: 'Then a little more, to the small mark. That is a half.' }, { at: 2 * w + 1, say: w + ' and a half! The small mark is not a whole inch.' }];
        return ['The tail is at ' + end + '. But the nose is not at 0!', { at: 1, say: 'So count the jumps from the nose: ' + jumps + '.' }, { at: r.long, say: 'The first ' + (r.start === 1 ? 'inch is' : r.start + ' inches are') + ' empty: ' + end + ' − ' + r.start + ' = ' + r.long + '.' }];
      },
      steps: function (G, slip) { var r = G.r; if (r.plot) return (slip ? r.trapTaps : r.plot).map(function (v) { return { tap: 'x' + v }; }); return [{ tap: 'more', times: Math.round((slip ? r.trap : r.long) / r.step) }]; },
      check: function (r, d) { return r.plot ? d.key === r.want : d.n === r.long; }, trap: function (r, d) { return r.plot ? d.key === r.trap : d.n === r.trap; },
      ready: function (r, d) { return r.plot ? d.key !== '00000000' : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, hue = function () { return HUES[X.pick()] || '#7ccf6b'; }, laid = false, hist = [], flag = false, U = 7, X0 = 8;
        var view = X.g(st.sprite({ html: '', w: 100, h: 62, x: 50, y: 58, z: 3, label: r.plot ? 'The hatchlings and the growth chart' : 'The dragon on the ruler' })); view.el.style.pointerEvents = 'none';
        X.play({ emoji: '🪨', size: 16, x: 50, y: 60, label: 'The dragon egg', onTap: function () { st.burst(50, 48, ['✨']); } });
        var read = null, head = null;
        if (r.plot) {
          for (var v = 1; v <= 8; v++) (function (v) { X.g(st.sprite({ id: 'x' + v, html: '<div style="width:100%;height:100%;cursor:pointer"></div>', w: 10.4, h: 44, x: 10.5 + (v - 1) * 11.3, y: 70, z: 6, label: 'Put an X above ' + v, tap: X.act(function () { var c = d.key.split('').map(Number); if (c[v - 1] >= 6) { sound('no'); return; } c[v - 1] += 1; hist.push(v); d.key = c.join(''); d.moved = true; flag = false; sound('pop'); }) })); })(v);
          X.key('undo', '↩', 50, 26, false, 'Take the last X off', function () { if (!hist.length) { sound('no'); return; } var c = d.key.split('').map(Number); c[hist.pop() - 1] -= 1; d.key = c.join(''); d.moved = hist.length > 0; flag = false; sound('tick'); }, 5, 108, 11);
        } else {
          head = X.g(st.sprite({ emoji: '🦖', size: 10, x: X0 + r.start * U + 5, y: 47, z: 7, label: 'The baby dragon' })); head.el.style.pointerEvents = 'none';
          read = X.g(st.sprite({ html: '', w: 46, h: 11, x: 50, y: 91, z: 6, label: 'The saddle length' })); read.el.style.pointerEvents = 'none';
          var turn = function (dv) { return function () { var n = d.n + dv; if (n < 0 || n > 12) { sound('no'); read.shake(); return; } d.n = n; d.moved = true; laid = false; sound(dv > 0 ? 'pop' : 'tick'); }; };
          X.key('less', '− shorter', 20, 30, false, 'A shorter saddle', turn(-r.step), 4.4); X.key('more', '+ longer', 68, 48, true, 'A longer saddle', turn(r.step), 4.6);
        }
        return {
          draw: function () {
            var out = '', i;
            if (r.plot) {
              var c = d.key.split('').map(Number), want = r.want.split('').map(Number), n = r.plot.length, used = hist.length;
              r.plot.forEach(function (len, k) { var x = 50 + (k - (n - 1) / 2) * Math.min(12, 90 / n), done = (X.teach >= 2 || X.help) && k < used; out += '<text x="' + x + '" y="9" font-size="7" text-anchor="middle" opacity="' + (done ? 0.35 : 1) + '">🦖</text><rect x="' + (x - 3.4) + '" y="10.6" width="6.8" height="5.4" rx="1.4" fill="' + hue() + '" stroke="' + K.LINE + '" stroke-width=".35"/>' + K.txt(x, 14.9, len, 3.8); });
              out += '<line x1="4" y1="52" x2="96" y2="52" stroke="' + K.LINE + '" stroke-width=".7"/>';
              for (i = 1; i <= 8; i++) { var cx = 10.5 + (i - 1) * 11.3; out += '<rect x="' + (cx - 5) + '" y="20" width="10" height="31.5" rx="1.6" fill="' + (flag && c[i - 1] !== want[i - 1] ? '#ffd9cf' : 'rgba(255,255,255,.45)') + '"/><line x1="' + cx + '" y1="51" x2="' + cx + '" y2="53.4" stroke="' + K.LINE + '" stroke-width=".5"/>' + K.txt(cx, 58.6, i, 4.4); for (var k2 = 0; k2 < c[i - 1]; k2++) out += '<path d="M' + (cx - 1.7) + ' ' + (46.5 - k2 * 5) + 'l3.4 3.4m0 -3.4l-3.4 3.4" stroke="#b3541e" stroke-width="1" stroke-linecap="round"/>'; }
            } else {
              var bx = X0 + r.start * U, bw = r.long * U, y = 38;
              out += '<rect x="' + bx + '" y="16" width="' + bw + '" height="11" rx="5.5" fill="' + hue() + '" stroke="' + K.LINE + '" stroke-width=".55"/><path d="M' + (bx + bw - 1) + ' 21 l6 -7 l-1 8 z" fill="' + hue() + '" stroke="' + K.LINE + '" stroke-width=".5" stroke-linejoin="round"/>';
              if (laid && d.n > 0) out += '<rect x="' + bx + '" y="13.6" width="' + Math.min(d.n * U, 96 - bx) + '" height="8" rx="2" fill="#8a5a2b" fill-opacity=".92" stroke="' + K.LINE + '" stroke-width=".5"/>';
              out += '<rect x="' + (X0 - 2) + '" y="' + y + '" width="' + (12 * U + 4) + '" height="12" rx="1.6" fill="#ffe9a6" stroke="' + K.LINE + '" stroke-width=".5"/>';
              for (i = 0; i <= 12; i++) { out += '<line x1="' + (X0 + i * U) + '" y1="' + y + '" x2="' + (X0 + i * U) + '" y2="' + (y + 5) + '" stroke="' + K.LINE + '" stroke-width=".5"/>' + K.txt(X0 + i * U, y + 9.8, i, 3.4); if (r.step < 1 && i < 12) out += '<line x1="' + (X0 + (i + 0.5) * U) + '" y1="' + y + '" x2="' + (X0 + (i + 0.5) * U) + '" y2="' + (y + 3) + '" stroke="' + K.LINE + '" stroke-width=".35"/>'; }
              if (X.teach >= 1 || X.help) out += '<path d="M' + bx + ' 28v10M' + (bx + bw) + ' 28v10" stroke="#e8590c" stroke-width=".6" stroke-dasharray="1.2 1"/>';
              if (X.teach >= 2 || X.help) for (i = 0; i < Math.floor(r.long); i++) out += K.txt(bx + (i + 0.5) * U, 34.6, i + 1, 3.4, '#e8590c');
              read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.6cqw/1 Fredoka,sans-serif;color:#ffd45c">saddle: ' + (d.n ? plain(d.n).replace(' and a half', '½').replace('a half', '½') : '?') + ' in</div>', w: 46, h: 11 });
            }
            view.set({ html: X.started() ? '<svg viewBox="0 0 100 62" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 62 });
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (r.plot) { var next = r.plot[hist.length]; var c = d.key.split('').map(Number), want = r.want.split('').map(Number), i; if (X.teach >= 2 && hist.length < r.plot.length && c[next - 1] < want[next - 1]) return [10.5 + (next - 1) * 11.3 + 3, 84]; for (i = 0; i < 8; i++) if (c[i] < want[i]) return [10.5 + i * 11.3 + 3, 84]; return null; }
            return d.n === r.long ? null : d.n < r.long ? [70, 113] : [23, 113];
          },
          miss: function () {
            if (r.plot) { flag = true; view.shake(); var total = hist.length; X.say(X.solo ? 'The chart does not match the tags yet.' : total !== r.plot.length ? 'There are ' + r.plot.length + ' hatchlings. The chart has ' + total + (total === 1 ? ' X.' : ' Xs.') : 'An X goes above the hatchling\'s length, not its place in line.'); }
            else { laid = true; head.shake(); X.say(X.solo ? (d.n > r.long ? 'Too long! The saddle slid off.' : 'Too short! Not a good fit.') : d.n > r.long ? 'Too long! It slid off my tail. Count the spaces from my nose.' : 'Too short! Count every space to my tail.'); }
            X.later(4800, function () { flag = false; laid = false; X.say(X.askFor()); });
          },
          win: function () { if (r.plot) { st.burst(50, 50, ['✨', '⭐']); X.say('The growth chart is done!'); } else { laid = true; head.spin(); st.burst(X0 + (r.start + r.long / 2) * U, 40, ['✨', '💖']); X.say('A perfect fit! ' + plain(r.long) + (r.long === 1 ? ' inch.' : ' inches.')); } }
        };
      }
    });
  });
})();
