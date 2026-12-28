/* Sidekick game shell: firefly. Firefly Night. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Dusk in the meadow. Sweep the net across the sky: every firefly you catch flies into the lantern, which holds ten.
   The eleventh firefly has to go in the little jar, so 14 is SEEN as one full, glowing lantern and 4 more.
     n: 14                 catch this many.                               trap: 5  (1 and 4, not 10 and 4)
     n: 10, start: 6       six are in the lantern already: fill it up.    trap: 6
   Round keys: n (1 to 19), start (0 to 9), trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), nets (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;

  K.look('firefly', { world: 'night|none|0||bell|-3', host: '🦉', fx: 'whoosh', art: function (p) {
    var g = P.grad(['#2a2f6b', '#5b4b8f', '#e58a7b', '#f7c59f']), h1 = P.grad(['#33406f', '#26305a']), h2 = P.grad(['#24563f', '#143427']), T = p.T, y = p.top + 60, s = g.def + h1.def + h2.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 22), 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"');
    s += P.moon(52, p.top - 6, 5.4) + D.path('M0 ' + y + 'Q18 ' + (y - 16) + ' 38 ' + (y - 6) + 'T78 ' + (y - 9) + 'T100 ' + (y - 4) + 'V' + T + 'H0Z', h1.url);
    [4, 13, 24, 90, 97].forEach(function (x, k) { s += P.pine(x, y + 2 + k % 2, 0.9 + (k % 3) * 0.2, '#1d3a4a'); });
    return s + D.path('M0 ' + (y + 3) + 'Q30 ' + (y - 4) + ' 60 ' + (y + 3) + 'T100 ' + y + 'V' + T + 'H0Z', h2.url) + P.grass(0, y + 6, 100, '#2f7a52', 42) + P.grass(0, T - 1, 100, '#1b4d38', 46);
  } });

  // the ten places in the lantern, and in the jar, in rows of five
  var spot = function (i) { var a = i < 10, k = i % 10, c = k % 5, r = Math.floor(k / 5); return a ? [12.5 + c * 9, 75 + r * 10.5] : [69.2 + c * 5.4, 82.4 + r * 6.4]; };
  var sky = function (i) { return [8 + (i * 37 + 11) % 84, 32 + (i * 23 + 5) % 25]; };
  var bug = function (x, y, r, on, more) { return '<g ' + (more || '') + '>' + D.circ(x, y, r * 2.5, '#fff176', 'opacity="' + (on ? 0.32 : 0.2) + '"') + D.oval(x - r * 0.75, y - r * 0.55, r * 0.7, r * 0.42, '#ffffff', 'opacity=".85" transform="rotate(28 ' + (x - r) + ' ' + y + ')"') + D.oval(x + r * 0.75, y - r * 0.55, r * 0.7, r * 0.42, '#ffffff', 'opacity=".85" transform="rotate(-28 ' + (x + r) + ' ' + y + ')"') + D.circ(x, y, r, '#ffe082') + D.circ(x, y + r * 0.25, r * 0.6, '#fff8e1') + D.circ(x, y - r * 0.8, r * 0.52, '#4a3459') + '</g>'; };

  S.shell.add('firefly', function (spec) {
    return K.build('firefly', spec, {
      picks: ['🌙', '⭐', '🍄', '🌸', '🍀', '🎀'], pickKey: 'nets', pickLabel: 'Put this charm on the lantern', lines: ['Pick a lantern charm!', 'Tap the sleepy firefly 3 times!'], intro: 'Pick a charm for your lantern. Then wake a firefly!',
      host: '🦉', hostLabel: 'The night owl', emoji: '✨', done: 'The whole meadow is glowing!', last: 'Last lantern. You can do it!', askSize: 4.8, cheerAt: [50, 40],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, s = o.start || 0;
        if (!int(o.n, 1, 19) || !int(s, 0, 9) || s >= o.n) fail('firefly', name + ' needs `n` (1 to 19), more than `start`'); if (!int(o.trap, 0, 19) || o.trap === o.n || o.trap === s) fail('firefly', name + ' needs a `trap` that is a different number');
        return { n: o.n, start: s, trap: o.trap };
      },
      data: function (G) { return { n: G.r.start }; },
      say: function (G) { return G.r.start ? 'Fill the lantern. It holds ten!' : 'Swipe across the sky to catch fireflies!'; },
      ask: function (G) { return G.r.start ? 'Catch more until there are ' + G.r.n + '!' : 'Catch ' + G.r.n + ' fireflies!'; },
      action: 'Light it up!',
      win: function (G) { var r = G.r; return r.start ? 'Glowing! ' + r.start + ' and ' + (r.n - r.start) + ' more make ' + r.n + '.' : r.n > 10 ? 'Glowing! One full lantern of 10 and ' + (r.n - 10) + ' more is ' + r.n + '.' : 'Glowing! You caught ' + r.n + '.'; },
      lesson: function (G) { var r = G.r; return r.n > 10 ? [(r.start ? 'There are ' + r.start + ' already. ' : '') + 'First fill the lantern. It holds ten.', { at: 10 - r.start, say: 'Ten is full! ' + (r.n - 10) + ' more go in the jar.' }] : r.start ? ['There are ' + r.start + '. Count on from ' + r.start + '.', 'Stop at ' + r.n + '.'] : ['Say one number for each firefly.', 'Stop at ' + r.n + '.']; },
      why: function (G) { var r = G.r; return r.n > 10 && r.trap < 10 ? 'The 1 in ' + r.n + ' is one full lantern of ten. Fill it first!' : 'Count them again: you need ' + r.n + '.'; },
      steps: function (G, slip) { var v = (slip ? G.r.trap : G.r.n) - G.r.start; return v > 0 ? [{ tap: 'net', times: v }] : [{ tap: 'free', times: -v }]; },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 72, 3, true), lit = false, last = -1, sign = K.readout(X, 80, 68.6, 32, 9), W = [14, 20];
        X.play({ html: '<svg viewBox="0 0 20 20">' + bug(10, 11, 3.4, true) + '</svg>', w: 30, h: 30, x: 50, y: 46, label: 'A sleepy firefly', onTap: function (n) { fx.boom(st, 'spark', 50, 48, { n: 8 + n * 6 }); } });
        var add = function (at) { if (d.n >= 19) { sound('no'); return; } last = d.n; d.n += 1; d.moved = true; lit = false; var a = at || sky(d.n + 3), b = spot(last); sound('pop'); fx.fly(st, '', a, b, { html: '<svg viewBox="0 0 20 20" style="width:100%">' + bug(10, 11, 3, true) + '</svg>', size: 13, ms: 380, high: 9 }); if (X.teach >= 1) fx.note(st, b[0], b[1] - 4, d.n, '#ffe082'); if (d.n === 10) { sound('ding'); fx.boom(st, 'ring', 31, 80, { colors: ['#ffe082'], size: 1.6 }); } };
        // one see-through net over the sky: a tap catches the nearest firefly, a swipe catches one every few steps
        K.hot(X, 'net', 50, 43.5, 94, 33, 'The sky. Tap to catch a firefly', function () { add(W); });
        X.key('free', 'Let one go', 50, 40, false, 'Let one firefly go', function () { if (d.n <= r.start) { sound('no'); return; } d.n -= 1; d.moved = d.n > r.start; lit = false; last = -1; sound('tick'); fx.fly(st, '', spot(d.n), sky(d.n), { html: '<svg viewBox="0 0 20 20" style="width:100%">' + bug(10, 11, 3, true) + '</svg>', size: 13, ms: 420, high: 6 }); }, 4.4, 107);
        K.touch(st, { x: 3, y: 27, w: 94, h: 33, z: 11, on: function () { return X.started() && !X.won(); }, start: function (p) { W = p; }, tap: function (x, y) { W = [x, y]; return 'net'; }, scrub: { x: ['net', 'net'] }, per: 9 });
        fx.weather(st, 'fireflies', { rate: 0.5, z: 2 });
        return {
          draw: function () {
            var s = '', i, on = X.won() || lit, full = d.n >= 10, g = P.grad(['#7a5230', '#4a2f1c']);
            if (X.started()) for (i = 0; i < 17 - Math.min(12, d.n); i++) { var q = sky(i); s += bug(q[0], q[1], 1.5, false, 'class="k-bob" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's"'); }
            // the lantern of ten
            if (X.step() > 0) {
              s += g.def + (on || full ? P.glow(31, 80, 34, '#ffd54f', on ? 0.85 : 0.45) : '') + D.path('M22 66q9 -7 18 0', 'none', 'stroke="#d9b36c" stroke-width="1"') + D.rect(6, 66, 50, 4, g.url, 1.6) + D.rect(7.5, 70, 47, 21, on || full ? 'rgba(255,224,130,.42)' : 'rgba(255,255,255,.2)', 1.4, 'stroke="#fff" stroke-width=".5"') + D.rect(5, 90.5, 52, 4.4, g.url, 1.8);
              for (i = 0; i < 10; i++) { var a = spot(i); s += D.circ(a[0], a[1], 3.9, 'rgba(20,14,50,.34)', 'stroke="rgba(255,255,255,.6)" stroke-width=".4" stroke-dasharray="' + (i < d.n ? 'none' : '1.2 1') + '"'); if (i < d.n) s += bug(a[0], a[1], 2, true, i === last && !fx.calm ? 'class="k-pop" style="animation-delay:.34s"' : ''); }
              s += P.plank(31, 92.7, 26, 5.6, d.n >= 10 ? 'ten!' : 'ten', 4) + D.pic(X.pick(), 31, 61.6, 6);
              // the little jar, once ten are not enough
              if (!r.start) { s += P.jar(80, 94.6, 32, 17.4, 0, '#fff', '#8d6e4a'); for (i = 10; i < Math.min(20, d.n); i++) { var b = spot(i); s += bug(b[0], b[1], 1.5, true, i === last && !fx.calm ? 'class="k-pop" style="animation-delay:.34s"' : ''); }
                s += P.plank(80, 93.4, 17, 5, 'ones', 3.8); if (full && d.n === 10 && !X.won()) s += '<g class="k-glow">' + D.arrow(58.5, 80, 66, 84, '#ffe082', 1.5) + '</g>'; }
            }
            V.set(s);
            if (X.teach >= 2 || X.help || X.won()) { sign.sprite.show(); sign.set(d.n > 10 ? '10 + ' + (d.n - 10) + ' = ' + d.n : String(d.n), '', 4.6); } else sign.sprite.hide(); if (!X.started()) sign.sprite.hide();
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.n ? [50, 48] : d.n > r.n ? [58, 112] : null : null; },
          miss: function () { lit = true; X.say(d.n < r.n ? 'Hmm, still dark! It needs more.' : 'Too bright! There are too many.'); fx.boom(st, 'smoke', 31, 66, { n: 10 }); X.later(3800, function () { lit = false; X.say(X.askFor()); }); },
          win: function () { fx.punch(st, 31, 80, 1.1); for (var i = 0; i < 4; i++) (function (k) { X.sk.after(160 + k * 240, function () { fx.boom(st, 'firework', 18 + k * 21, 36 + (k % 2) * 12, { colors: ['#fff59d', '#ffe082', '#ffffff'], size: 0.9 }); }); })(i); X.say('The lantern lights the whole meadow!'); if (X.index === X.total - 1) fx.finale(X, ['#fff59d', '#ffab91', '#b39ddb']); }
        };
      }
    });
  });
})();
