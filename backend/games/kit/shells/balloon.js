/* Sidekick game shell: balloon. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ balloon
     Hot Air Balloon, for adding and subtracting negative numbers. The balloon floats over a canyon: the cliff top
     is 0, the sky is above 0 and the canyon is below 0. A puff of heat is +1 and a sandbag is −1. The child can put
     either one in or take either one out, and the balloon moves one step with every tap:

       heat in  = add a positive  (up)         heat out    = take away a positive  (down)
       sandbag in = add a negative (down)      sandbag out = take away a negative  (up)

       heat: 6, bags: 4, op: '−', n: -4      the balloon is at 2. Do "2 − (−4)". It should end at 6.
       heat: 5, bags: 2, op: '+', n: -5      the balloon is at 3. Do "3 + (−5)". It should end at −2.
       heat: 2, bags: 6, zero: true          the balloon is at −4. Get it back to 0. Only the two "in" keys are there,
                                             so the child has to add the opposite.
       heat: 3, bags: 0, gust: [5]           the balloon is tied down at 3 and a gust will push it up 5. The child loads
                                             the basket ("in" keys only) so that it does not move when the rope is let go:
                                             5 sandbags. Two gusts, gust: [4, -7], have to be put together first.
                                             The trap is the height the load alone would give: here 8 (5 more heat).
       trap: -2                              the height the known slip ends on

     A miss plays out: the balloon bumps a cloud or scrapes a cactus. The game starts with play: pick a balloon and
     puff the burner three times (`play: false` skips it). Teaching fades: round 1 says in words what to do and a
     hand points at the key, round 2 points until the first tap, then only the sum is shown.

     Round keys: heat and bags (0 to 9 each: where the balloon starts), op ('+' or '−') and n (−9 to 9, not 0), or
                 zero: true, or gust (one or two pushes from −9 to 9); trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), balloons (six emoji).
     Keep every height from −10 to 10. To take sandbags out there must be enough of them in the basket. */
  S.shell.add('balloon', function (spec) {
    var sgn = function (v) { return v < 0 ? '(−' + (-v) + ')' : String(v); }, neg = function (v) { return v < 0 ? '−' + (-v) : String(v); };
    return K.build('balloon', spec, {
      picks: ['🎈', '🟣', '🟠', '🟢', '🔵', '🟡'], pickKey: 'balloons', pickLabel: 'Fly this balloon', lines: ['Pick your balloon!', 'Puff the burner! Tap 3 times.'], intro: 'Pick a balloon. Puff the burner!',
      host: '🧑‍✈️', hostLabel: 'The pilot', bg: 'linear-gradient(#bfe6ff 0%, #e8f6ff 40%, #f6d9a8 40.1%, #e2b877 100%)', emoji: '🎈', done: 'What a flight!', last: 'Last flight. You can do it!', askSize: 4.2, height: 128,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
        if (!int(o.heat, 0, 9) || !int(o.bags, 0, 9)) fail('balloon', name + ' needs `heat` and `bags` from 0 to 9');
        var from = o.heat - o.bags, ans, key;
        var gust = Array.isArray(o.gust) ? o.gust : null, sum = gust ? gust.reduce(function (a, v) { return a + v; }, 0) : 0;
        if (gust) { if (gust.length < 1 || gust.length > 2 || !gust.every(function (v) { return int(v, -9, 9) && v; }) || !sum) fail('balloon', name + ': `gust` is one or two pushes from −9 to 9 that do not cancel out'); ans = from - sum; key = sum > 0 ? 'bagIn' : 'heatIn'; }
        else if (o.zero) { if (!from) fail('balloon', name + ': with `zero` the balloon must not start at 0'); ans = 0; key = from < 0 ? 'heatIn' : 'bagIn'; }
        else {
          if ((o.op !== '+' && o.op !== '−') || !int(o.n, -9, 9) || !o.n) fail('balloon', name + ' needs `op` ("+" or "−") and `n` from −9 to 9');
          ans = o.op === '+' ? from + o.n : from - o.n; key = o.op === '+' ? (o.n > 0 ? 'heatIn' : 'bagIn') : (o.n > 0 ? 'heatOut' : 'bagOut');
          if ((key === 'heatOut' && o.heat < o.n) || (key === 'bagOut' && o.bags < -o.n)) fail('balloon', name + ': there is not enough in the basket to take ' + Math.abs(o.n) + ' out');
        }
        if (!int(ans, -10, 10) || !int(o.trap, -10, 10) || o.trap === ans || o.trap === from) fail('balloon', name + ' needs an answer from −10 to 10 and a `trap` that is neither the answer nor the start');
        return { kind: gust ? 'gust' + gust.length : o.zero ? 'zero' : key, heat: o.heat, bags: o.bags, from: from, zero: !!o.zero, gust: gust, sum: sum, op: o.op, n: o.n || 0, ans: ans, trap: o.trap, key: key, times: Math.abs(ans - from) };
      },
      data: function (G) { return { h: G.r.from }; },
      say: function (G) { return G.r.gust ? 'A gust is coming! Load the basket. The balloon must stay right where it is.' : G.r.zero ? 'Get the balloon back to 0, the cliff top. You can only put things IN.' : 'A puff of heat goes up 1. A sandbag goes down 1. Load what the sum says.'; },
      ask: function (G) {
        var r = G.r, how = { heatIn: 'Put in ' + r.times + ' heat', bagIn: 'Put in ' + r.times + ' sandbags', heatOut: 'Let out ' + r.times + ' heat', bagOut: 'Throw out ' + r.times + ' sandbags' }[r.key];
        var push = function (v) { return (v > 0 ? 'up ' : 'down ') + Math.abs(v); };
        if (r.gust) return (r.gust.length > 1 ? 'Two gusts: ' + push(r.gust[0]) + ', then ' + push(r.gust[1]) + '.' : 'A gust will push us ' + push(r.sum) + '.') + (G.teach >= 2 ? ' What undoes ' + (r.sum > 0 ? '+' : '−') + Math.abs(r.sum) + '?' : ' Make us stay put!');
        if (r.zero) return 'We are at ' + neg(r.from) + '. What do we put in to get to 0?';
        return neg(r.from) + ' ' + r.op + ' ' + sgn(r.n) + '. ' + (G.teach >= 2 ? how + '!' : 'Where do we land?');
      }, action: function (G) { return G.r.gust ? 'Let go!' : 'Land!'; },
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r, what = r.times + (/heat/.test(r.key) ? (r.times === 1 ? ' puff' : ' puffs') : (r.times === 1 ? ' sandbag' : ' sandbags'));
        if (r.gust) return ['The wind is coming. Heat lifts us 1, a sandbag sinks us 1.', { at: 1, say: 'The pink line shows where the wind will leave us.' }, { at: r.times, say: 'It sits on the green line. Let go!' }];
        if (r.zero) return ['Heat is +1: we go up. A sandbag is −1: we go down.', { at: 1, say: 'Keep going until we float at 0, the cliff top.' }];
        return ['Heat is +1: we go up. A sandbag is −1: we go down.', { at: 1, say: r.op === '+' ? 'Plus means put IN. So ' + what + ' go' + (r.times === 1 ? 'es' : '') + ' in.' : 'Minus means take OUT. So ' + what + ' go' + (r.times === 1 ? 'es' : '') + ' out.' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, n = r.times, up = r.ans > r.from, bags = n + (n === 1 ? ' sandbag' : ' sandbags'), puffs = n + (n === 1 ? ' puff' : ' puffs') + ' of heat', end = { at: n, say: (up ? 'Up ' : 'Down ') + n + ' from ' + neg(r.from) + ' is ' + neg(r.ans) + '.' };
        if (r.gust) {
          var way = r.sum > 0 ? 'up' : 'down', back = r.sum > 0 ? 'down' : 'up', push = function (v) { return (v > 0 ? 'up ' : 'down ') + Math.abs(v); }, first = push(r.gust[0]), l = [];
          l.push(r.gust.length > 1 ? first.charAt(0).toUpperCase() + first.slice(1) + ', then ' + push(r.gust[1]) + '. Together: ' + way + ' ' + n + '.' : 'The wind goes ' + way + ' ' + n + '. We need ' + back + ' ' + n + ' to undo it.');
          l.push({ at: 1, say: r.gust.length > 1 ? 'To undo it we need ' + back + ' ' + n + (r.sum > 0 ? ': sandbags.' : ': heat.') : (r.sum > 0 ? 'Each sandbag is 1 down.' : 'Each puff of heat is 1 up.') });
          l.push({ at: n, say: (r.sum > 0 ? n + ' up and ' + n + ' down' : n + ' down and ' + n + ' up') + ' make 0. We stay put!' }); return l;
        }
        if (r.zero) return ['We are ' + n + (up ? ' under' : ' over') + ' the cliff top. We need ' + (up ? puffs : bags) + '.', { at: n, say: neg(r.from) + ' and ' + (up ? n : '−' + n) + ' are opposites. They make 0.' }];
        if (r.key === 'bagIn') return ['Plus means put in. ' + sgn(r.n) + ' is ' + bags + '.', { at: 1, say: 'Sandbags are heavy. Each one sinks us 1.' }, end];
        if (r.key === 'heatIn') return ['Plus means put in. ' + r.n + ' is ' + puffs + '.', { at: 1, say: 'Hot air rises. Each puff lifts us 1.' }, end];
        if (r.key === 'bagOut') return ['Minus means take out. ' + sgn(r.n) + ' is ' + bags + '.', { at: 1, say: 'Lighter! Each bag we lose lifts us 1.' }, end];
        return ['Minus means take out. ' + r.n + ' is ' + puffs + '.', { at: 1, say: 'Colder! Each puff we lose sinks us 1.' }, end];
      },
      win: function (G) { var r = G.r; if (r.gust) return 'Yes! ' + (r.gust.length > 1 ? r.gust.map(sgn).join(' + ') + ' = ' + neg(r.sum) + ', and ' : '') + sgn(r.sum) + ' + ' + sgn(-r.sum) + ' = 0. We did not move.'; return r.zero ? 'Yes! ' + neg(r.from) + ' + ' + sgn(-r.from) + ' = 0.' : 'Yes! ' + neg(r.from) + ' ' + r.op + ' ' + sgn(r.n) + ' = ' + neg(r.ans) + '.'; },
      why: function (G) { var r = G.r; return r.gust ? (r.gust.length > 1 ? 'Put the two pushes together first. Then add the opposite: same size, other way.' : 'To undo a push, add its opposite: the same size, the other way.') : r.zero ? 'A number and its opposite make 0.' : r.key === 'bagOut' ? 'Taking away a negative is like adding. Throw out sandbags and you go UP.' : r.key === 'bagIn' ? 'Adding a negative takes you DOWN. Sandbags are heavy.' : r.key === 'heatOut' ? 'Taking away heat takes you DOWN.' : 'Adding heat takes you UP.'; },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans, diff = v - r.from; if (!slip) return [{ tap: r.key, times: r.times }]; return [{ tap: diff > 0 ? 'heatIn' : 'bagIn', times: Math.abs(diff) }]; },
      check: function (r, d) { return d.h === r.ans; }, trap: function (r, d) { return d.h === r.trap; },
      ready: function (r, d) { return d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, heat = r.heat, bags = r.bags, bump = '', ghost = null, only = r.zero || !!r.gust, drift = null, Y = function (h) { return 64 - h * 3; };
        var sky = X.g(st.sprite({ html: '', w: 100, h: 76, x: 50, y: 64, z: 3, label: 'The sky above 0 and the canyon below 0' })); sky.el.style.pointerEvents = 'none';
        var ball = X.play({ emoji: X.pick() === '🎈' ? '🎈' : '🎈', size: 12, x: 52, y: Y(r.from) - 4, keep: true, label: 'Your balloon', onTap: function () { st.burst(52, Y(r.from) - 12, ['🔥']); }, after: function (sp) { sp.pop(); } });
        ball.el.style.transition = 'top .35s ease-out';
        var load = X.g(st.sprite({ html: '', w: 36, h: 32, x: 80.5, y: 47, z: 6, label: 'What is in the basket' })); load.el.style.pointerEvents = 'none';
        var go = function (id, dh, ok, change) { return function () { if (!ok() || d.h + dh > 10 || d.h + dh < -10) { sound('no'); load.shake(); return; } change(); d.h += dh; d.moved = d.h !== r.from; bump = ''; ghost = null; sound(dh > 0 ? 'pop' : 'tick'); }; };
        var KX = only ? { heatIn: 27, bagIn: 73 } : { heatIn: 13.5, heatOut: 38, bagIn: 62.5, bagOut: 87 }, KW = only ? 44 : 23, clamp = function (v) { return Math.max(-10, Math.min(10, v)); };
        X.key('heatIn', '🔥 in', KX.heatIn, KW, only || (r.key === 'heatIn' && X.teach >= 1), 'Put in a puff of heat: add +1', go('heatIn', 1, function () { return heat < 19; }, function () { heat += 1; }), only ? 5 : 4.3, 113);
        if (!only) X.key('heatOut', '🔥 out', KX.heatOut, KW, r.key === 'heatOut' && X.teach >= 1, 'Let out a puff of heat: take away +1', go('heatOut', -1, function () { return heat > 0; }, function () { heat -= 1; }), 4.3, 113);
        X.key('bagIn', '🧱 in', KX.bagIn, KW, only || (r.key === 'bagIn' && X.teach >= 1), 'Put in a sandbag: add −1', go('bagIn', -1, function () { return bags < 19; }, function () { bags += 1; }), only ? 5 : 4.3, 113);
        if (!only) X.key('bagOut', '🧱 out', KX.bagOut, KW, r.key === 'bagOut' && X.teach >= 1, 'Throw out a sandbag: take away −1', go('bagOut', 1, function () { return bags > 0; }, function () { bags -= 1; }), 4.3, 113);
        return {
          picked: function () { ball.el.style.filter = ['none', 'hue-rotate(270deg)', 'hue-rotate(30deg)', 'hue-rotate(120deg)', 'hue-rotate(220deg)', 'hue-rotate(60deg)'][X.memo.kind] || 'none'; },
          begin: function () { ball.el.style.filter = ['none', 'hue-rotate(270deg)', 'hue-rotate(30deg)', 'hue-rotate(120deg)', 'hue-rotate(220deg)', 'hue-rotate(60deg)'][X.memo.kind] || 'none'; },
          draw: function () {
            var out = '', h, y, marks = X.teach >= 1 || X.help || X.won(), at = r.gust ? (drift !== null ? drift : r.from) : d.h, after = r.gust ? clamp(d.h + r.sum) : 0;
            for (h = -10; h <= 10; h++) { y = 38 - h * 3; out += '<line x1="' + (h % 5 === 0 ? 9 : 11) + '" y1="' + y + '" x2="15" y2="' + y + '" stroke="' + K.LINE + '" stroke-width="' + (h === 0 ? 0.9 : 0.4) + '"/>'; if (h % 5 === 0 || h === at) out += K.txt(7.6, y + 1.3, neg(h), h === at ? 4.4 : 3.2, h === at ? '#d6336c' : INK, 'end'); }
            out += '<line x1="15" y1="8" x2="15" y2="68" stroke="' + K.LINE + '" stroke-width=".6"/><line x1="15" y1="38" x2="62" y2="38" stroke="#8a5a2b" stroke-width=".7" stroke-dasharray="2 1.4"/>' + K.txt(60, 36.6, 'cliff top: 0', 2.9, '#8a5a2b', 'end');
            if (r.gust) out += '<path d="M15 ' + (38 - r.from * 3) + ' H62" stroke="#2f9e44" stroke-width=".7" stroke-dasharray="2 1.2"/>' + K.txt(17, 36.6 - r.from * 3, 'stay here', 2.9, '#2f9e44', 'start') + K.txt(52, 38 - r.from * 3 + 5.6, '⚓', 3.6) + r.gust.map(function (g, i) { return K.txt(30 + i * 13, g > 0 ? 73 : 6.5, '💨' + (g > 0 ? '+' : '−') + Math.abs(g), 4, '#1c7ed6'); }).join('') + K.txt(30 + (r.gust.length - 1) * 6.5, r.sum > 0 ? 68.4 : 11, r.sum > 0 ? '⬆' : '⬇', 3.6, '#1c7ed6');
            else if (marks && !r.zero) out += '<path d="M17 ' + (38 - r.from * 3) + ' h7" stroke="#1c7ed6" stroke-width=".9"/>' + K.txt(25, 39.2 - r.from * 3, 'start', 2.8, '#1c7ed6', 'start');
            if (r.zero || X.won()) out += '<path d="M15 ' + (38 - (r.gust ? r.from : r.ans) * 3) + ' l6 -2.4 v4.8 z" fill="#2f9e44"/>';
            if (!r.gust) out += '<path d="M15 ' + (38 - d.h * 3) + ' H44" stroke="#d6336c" stroke-width=".5" stroke-dasharray="1.2 1"/>';
            else if (marks && d.moved && drift === null && !X.won()) out += '<path d="M15 ' + (38 - after * 3) + ' H46" stroke="#d6336c" stroke-width=".6" stroke-dasharray="1.2 1"/>' + K.txt(17, (after === r.from ? 41.4 : 36.8) - after * 3, after === r.from ? 'we end right here!' : 'after the gust: ' + neg(after), 2.9, '#d6336c', 'start');
            if (bump && ghost !== null) out += K.txt(40, 38 - ghost * 3 + 2, bump, 6) + K.txt(33, 38 - ghost * 3 + 1.4, neg(ghost), 3.6, '#d6336c', 'end');
            sky.set({ html: X.started() ? '<svg viewBox="0 0 100 76" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 76 });
            ball.moveTo(52, Y(at) - 4);
            var row = function (e, n, tag) { var s = ''; for (var i = 0; i < Math.min(n, 12); i++) s += '<span style="font-size:4cqw;line-height:1.1">' + e + '</span>'; return '<div style="display:flex;flex-wrap:wrap;gap:.1cqw;min-height:4.4cqw;align-items:center"><b style="font:700 3.7cqw/1 Fredoka,sans-serif;width:100%;color:' + INK + '">' + tag + ': ' + n + '</b>' + s + '</div>'; };
            load.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;padding:1cqw 1.4cqw;background:rgba(255,255,255,.92);border:.4cqw solid ' + K.EDGE + ';border-radius:2.2cqw;display:flex;flex-direction:column;gap:.8cqw;overflow:hidden">' + row('🔥', heat, 'heat +1') + row('🧱', bags, 'sandbags −1') + '</div>', w: 36, h: 32 });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.h === r.ans) return null; var k = d.h < r.ans ? (r.key === 'bagOut' ? 'bagOut' : 'heatIn') : (r.key === 'heatOut' ? 'heatOut' : 'bagIn'); return [KX[k] + 3.5, 120]; },
          miss: function () {
            if (r.gust) { var end = clamp(d.h + r.sum); drift = end; ball.shake(); X.say(X.solo ? 'Whoosh! We drifted ' + (end > r.from ? 'up.' : 'down.') : 'Whoosh! We drifted ' + (end > r.from ? 'up' : 'down') + ' to ' + neg(end) + '. Undo the push exactly!'); heat = r.heat; bags = r.bags; d.h = r.from; d.moved = false; X.later(4200, function () { drift = null; X.say(X.askFor()); }); return; }
            var got = d.h; bump = got > r.ans ? '☁️' : '🌵'; ghost = got; ball.shake(); X.say(X.solo ? (got > r.ans ? 'Bump! A cloud. Too high.' : 'Scrape! A cactus. Too low.') : (got > r.ans ? 'Bump! A cloud at ' : 'Scrape! A cactus at ') + neg(got) + '. Back to ' + neg(r.from) + '. Try again!'); heat = r.heat; bags = r.bags; d.h = r.from; d.moved = false; X.later(5200, function () { bump = ''; ghost = null; X.say(X.askFor()); }); },
          win: function () { if (r.gust) { ball.pop(); st.burst(52, Y(r.from) - 8, ['🎉', '✨']); X.say('The gust blew past. We did not move!'); return; } ball.spin(); st.burst(52, Y(d.h) - 8, ['🎉', '✨']); X.say('Soft landing at ' + neg(r.ans) + '!'); }
        };
      }
    });
  });
})();
