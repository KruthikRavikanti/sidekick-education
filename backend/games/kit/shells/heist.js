/* Sidekick game shell: heist. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ heist
     Museum Heist, for the order of operations. A goofy crew is sneaking a painting BACK into the museum. The hall
     is an expression and every operation sign is a laser gate. Tapping a gate does that operation right away and
     the hall gets shorter. The vault opens only if the last number left is the true value, so the gates have to be
     opened in the right order: inside the brackets first, then times and divide, then plus and minus, left to right.

       expr: [2, '+', 3, '×', 4]                     numbers and + − × ÷
       expr: ['(', 2, '+', 3, ')', '×', 4]           brackets
       trap: [1, 2]                                  the gates in the order the known slip opens them (counted from 1)

     A miss plays out: the alarm sings, the rule that was broken is named, and the hall is set up again.
     The game starts with play: pick a crew member and tiptoe three steps (`play: false` skips it). Teaching fades:
     round 1 a hand points at the next gate, round 2 the next gate glows until the first tap, then nothing.

     The game opens with the plan of the heist, P E M D A S: what each letter means, one page a tap, with a tiny sum for each (rules: false
     brings back the three tiptoe steps). The four letters stay on the wall, and the one whose turn it is lights up while there is help.

     Round keys: expr (2 or 3 operations, whole-number steps), trap, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rules (false), rounds (3 to 6), crew (six emoji).
     On the last round use three operations where only one order gives the true value. */
  var RANK = { '×': 2, '÷': 2, '+': 1, '−': 1 }, DO = { '+': function (a, b) { return a + b; }, '−': function (a, b) { return a - b; }, '×': function (a, b) { return a * b; }, '÷': function (a, b) { return a / b; } };
  function start(expr) { var id = 0; return expr.map(function (t) { return typeof t === 'number' ? { t: 'n', v: t } : RANK[t] ? { t: 'o', s: t, id: ++id } : { t: t }; }); }
  // the gate the rules say to open next: the highest rank inside the innermost brackets, leftmost first
  function legal(cur) {
    var depth = 0, best = null, i; for (i = 0; i < cur.length; i++) { var k = cur[i]; if (k.t === '(') depth += 1; else if (k.t === ')') depth -= 1; else if (k.t === 'o') { var score = depth * 10 + RANK[k.s]; if (!best || score > best.score) best = { id: k.id, score: score, depth: depth, s: k.s }; } }
    return best;
  }
  function open(cur, id) {
    var i = cur.map(function (k) { return k.id; }).indexOf(id), a = i - 1, b = i + 1; if (i < 0) return cur;
    while (a >= 0 && cur[a].t !== 'n') a -= 1; while (b < cur.length && cur[b].t !== 'n') b += 1;
    var out = cur.slice(0, a).concat([{ t: 'n', v: DO[cur[i].s](cur[a].v, cur[b].v) }], cur.slice(b + 1)), j, changed = true;
    out = out.filter(function (k, x) { return true; });
    // brackets that got split, or that now hold a single number, dissolve
    var opens = out.filter(function (k) { return k.t === '('; }).length, closes = out.filter(function (k) { return k.t === ')'; }).length;
    if (opens !== closes) out = out.filter(function (k) { return k.t === 'n' || k.t === 'o'; });
    while (changed) { changed = false; for (j = 0; j + 2 < out.length; j++) if (out[j].t === '(' && out[j + 1].t === 'n' && out[j + 2].t === ')') { out.splice(j, 3, out[j + 1]); changed = true; break; } }
    return out;
  }
  // ---- the plan of the heist. Four stops, because M and D are one team, and so are A and S
  var D = K.D, RULE = [['P', '( )', 'parentheses', 'inside the brackets'], ['E', '3²', 'exponents', 'none in this museum'], ['MD', '× ÷', 'multiply, divide', 'left to right'], ['AS', '+ −', 'add, subtract', 'left to right']];
  var CAPS = ['The secret plan! Gates open in this order, top to bottom.', 'P first. Work out what is inside the brackets.', 'M and D are a team. Go left to right.', 'A and S are a team too. They go last, left to right.'];
  var strip = function (on, y, w, h) { var gap = 2, x = 50 - (w * 4 + gap * 3) / 2; return RULE.map(function (q, i) { var a = x + i * (w + gap), lit = i === on; return D.rect(a, y, w, h, lit ? '#ffd45c' : '#3a4678', 2, 'stroke="' + (lit ? '#ffffff' : '#6a78b0') + '" stroke-width=".5"') + K.txt(a + w * 0.3, y + h * 0.73, q[0].split('').join(' '), h * 0.6, lit ? '#1f2d3a' : '#ffffff') + K.txt(a + w * 0.74, y + h * 0.71, q[1], h * 0.52, lit ? '#1f2d3a' : '#cfd8ff'); }).join(''); };
  var sum = function (parts, y, z, mark) {   // a small sum, centered. mark: [first, last] the part to do now
    var w = parts.map(function (t) { return t.length * z * 0.56 + z * 0.4; }), x = 50 - w.reduce(function (a, b) { return a + b; }, 0) / 2, a = 0, b = 0, t2 = '';
    parts.forEach(function (t, i) { var on = mark && i >= mark[0] && i <= mark[1]; if (mark && i === mark[0]) a = x; t2 += K.txt(x + w[i] / 2, y, t, z, on ? '#1f2d3a' : '#ffffff'); x += w[i]; if (mark && i === mark[1]) b = x; });
    return (mark ? D.rect(a - 0.4, y - z * 0.94, b - a + 0.8, z * 1.26, '#ffd45c', 2) : '') + t2;
  };
  var page = function (n, who) {
    var s = D.rect(4, 0.5, 92, 59, '#20335c', 3, 'stroke="#c98a52" stroke-width="1"'), i, EX = [null, [['(', '3', '+', '4', ')', '×', '2'], [0, 4], ['7', '×', '2', '=', '14']], [['12', '÷', '3', '×', '2'], [0, 2], ['4', '×', '2', '=', '8']], [['10', '−', '4', '+', '2'], [0, 2], ['6', '+', '2', '=', '8']]][n];
    for (i = 1; i < 9; i++) s += D.line(4 + i * 10.2, 1, 4 + i * 10.2, 59, 'rgba(255,255,255,.06)', 0.3); for (i = 1; i < 6; i++) s += D.line(4.5, i * 10, 95.5, i * 10, 'rgba(255,255,255,.06)', 0.3);
    if (!n) RULE.forEach(function (q, k) { var y = 4 + k * 11; s += '<g class="k-pop" style="animation-delay:' + k * 0.18 + 's">' + q[0].split('').map(function (c, j) { return D.rect(8 + j * 10, y, 9, 9, '#ffd45c', 2) + K.txt(12.5 + j * 10, y + 7, c, 7, '#1f2d3a'); }).join('') + K.txt(30, y + 4.2, q[2], 4.6, '#ffffff', 'start') + K.txt(30, y + 8.6, q[3], 3.5, '#cfd8ff', 'start') + K.txt(86, y + 6.9, q[1], 6.4, '#ffb38a') + '</g>'; });
    else s += strip(n > 1 ? n : 0, 4, 20, 8.6) + sum(EX[0], 25, 8, EX[1]) + D.arrow(50, 28.4, 50, 33.4, '#ffb38a', 0.8) + sum(EX[2], 42.4, 7.4);
    // the crew member tiptoes along the bottom of the plan, one stop for every page, to the frame on the wall
    for (i = 0; i < n * 3; i++) s += D.oval(15 + i * 7, 55.4 + (i % 2) * 1.4, 1.3, 0.7, '#cfd8ff', 'opacity=".7"');
    return s + D.pic('🖼', 88, 53.6, 9) + D.pic(who, 12 + n * 21, 53.4, 8);
  };
  S.shell.add('heist', function (spec) {
    var rules = spec.rules !== false;
    return K.build('heist', spec, {
      picks: ['🦝', '🦊', '🐱', '🐸', '🦉', '🤖'], pickKey: 'crew', pickLabel: 'Pick this crew member', lines: ['Pick your crew member!', rules ? 'The secret plan: PEMDAS!' : 'Tiptoe! Tap 3 times.'], intro: rules ? 'Pick a crew member. Read the plan.' : 'Pick a crew member. Tiptoe in!', playTaps: rules ? CAPS.length : 3,
      host: '👷', hostLabel: 'The night guard', bg: 'linear-gradient(#22283f 0%, #3a2f52 100%)', emoji: '🖼', done: 'The painting is back on the wall!', last: 'Last hall. You can do it!',
      read: function (o, name) {
        var e = o.expr, cur, n, order = [], g, t = o.trap;
        if (!Array.isArray(e)) fail('heist', name + ' needs `expr`: a list like [2, "+", 3, "×", 4]');
        cur = start(e); n = cur.filter(function (k) { return k.t === 'o'; }).length;
        if (n < 2 || n > 3 || cur.length > 9) fail('heist', name + ' needs 2 or 3 operations');
        while ((g = legal(cur))) { order.push(g.id); cur = open(cur, g.id); if (cur[0].v % 1) fail('heist', name + ': every step must come out whole'); }
        if (!Array.isArray(t) || t.slice().sort().join() !== order.slice().sort().join()) fail('heist', name + ' needs a `trap`: every gate once, in the order the slip opens them');
        var wrong = start(e); t.forEach(function (id) { wrong = open(wrong, id); });
        if (wrong[0].v === cur[0].v) fail('heist', name + ': the `trap` order must end on a different number');
        return { expr: e, n: n, order: order, value: cur[0].v, trap: t };
      },
      data: function () { return { order: '', val: null }; },
      say: function () { return 'Each sign is a laser gate. Tap the one you work out first. Then the next.'; },
      ask: function () { return 'Which gate opens first?'; }, action: 'Open the vault!',
      win: function (G) { return 'Yes! The code was ' + G.r.value + '.'; },
      why: function (G) { return G.r.expr.indexOf('(') >= 0 ? 'Do what is inside the brackets first.' : 'Times and divide go before plus and minus.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { return ['Each red gate is a sign. Tap one and it is worked out.', { at: 1, say: 'The hall got shorter! Tap the next gate.' }, { at: G.r.n, say: 'One number is left. That is the code.' }]; },
      lesson: function (G) {   // one line for each gate, in the right order, with its own sum
        var r = G.r, cur = start(r.expr);
        return r.order.map(function (id, q) {
          var g = legal(cur), i = cur.map(function (k) { return k.id; }).indexOf(id), a = i - 1, b = i + 1, s, was, l; while (cur[a].t !== 'n') a -= 1; while (cur[b].t !== 'n') b += 1;
          a = cur[a].v; b = cur[b].v; s = g.s; was = DO[s](a, b); cur = open(cur, id); var sum = a + ' ' + s + ' ' + b, other = cur.filter(function (k) { return k.t === 'o'; })[0], add = []; for (l = 0; l < a && s === '×'; l++) add.push(b);
          return { at: q, say: g.depth ? 'Brackets say: me first! ' + sum + ' = ' + was + '.' : q === r.n - 1 ? 'One gate left: ' + sum + ' = ' + was + '.' : RANK[s] === 1 ? 'Plus and minus are a team. Go left to right: ' + sum + ' = ' + was + '.'
            : s === '×' && a < 6 ? sum + ' is short for ' + add.join(' + ') + '. Add those up first: ' + was + '.' : sum + ' is one number in hiding: ' + was + '. Find it before the ' + (other.s === '+' ? 'plus' : 'minus') + '.' };
        });
      },
      steps: function (G, slip) { return (slip ? G.r.trap : G.r.order).map(function (id) { return { tap: 'g' + id }; }); },
      check: function (r, d) { return d.val === r.value && d.order.length === r.n; }, trap: function (r, d) { return d.order === r.trap.join(''); },
      ready: function (r, d) { return d.order.length === r.n; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, cur = start(r.expr), tapped = [], gates = {}, broke = '', flash = '';
        var hall = X.g(st.sprite({ html: '', w: 100, h: 30, x: 50, y: 58, z: 3, label: 'The hall' })); hall.el.style.pointerEvents = 'none';
        // the plan covers the hall while it is read, and the four letters hang on the wall below the hall
        var W = rules ? K.watch(X, CAPS) : null, plan = rules ? st.sprite({ html: '', w: 100, h: 60, x: 50, y: 55, z: 11, label: 'The plan' }) : null, wall = rules ? X.g(st.sprite({ html: '', w: 100, h: 9, x: 50, y: 86, z: 3, label: 'The order: P, E, M and D, A and S' })) : null; if (rules) plan.el.style.pointerEvents = wall.el.style.pointerEvents = 'none';
        var turnOf = function () { var g = legal(cur); return !g ? -1 : g.depth ? 0 : RANK[g.s] > 1 ? 2 : 3; };
        var crew = rules ? X.g(st.sprite({ emoji: X.pick(), size: 11, x: 12, y: 36, z: 9, label: 'Your crew member', tap: function (sp) { sp.pop(); } })) : X.play({ emoji: X.pick(), size: 11, x: 12, y: 36, keep: true, label: 'Your crew member', onTap: function (n) { st.burst(14 + n * 16, 44, ['👣']); }, after: function (sp) { sp.pop(); } });
        var vault = X.g(st.sprite({ emoji: '🖼', size: 10, x: 88, y: 36, z: 5, label: 'The painting' })); vault.el.style.pointerEvents = 'none';
        var why = function (id) { var g = legal(cur), mine = cur.filter(function (k) { return k.id === id; })[0]; if (!g || g.id === id) return ''; return g.depth > 0 ? 'What is inside the brackets goes first.' : RANK[g.s] > RANK[mine.s] ? 'Times and divide go before plus and minus.' : 'Same kind of sign? Go left to right.'; };
        start(r.expr).forEach(function (k) { if (k.t !== 'o') return; gates[k.id] = X.g(st.sprite({ id: 'g' + k.id, html: '', w: 11, h: 15, x: 50, y: 58, z: 6, label: 'The ' + k.s + ' gate', tap: X.act(function (sp) { if (tapped.indexOf(k.id) >= 0) return; if (!broke) broke = why(k.id); cur = open(cur, k.id); tapped.push(k.id); d.moved = true; flash = ''; sound('pop'); hall.pop(); }) })); });
        var undo = X.key('undo', '↩ again', 50, 36, false, 'Set the hall up again', function () { cur = start(r.expr); tapped = []; broke = ''; d.moved = false; sound('tick'); }, 4.6, 106);
        var widths = function () { return cur.map(function (k) { return k.t === 'n' ? Math.max(9, String(Math.round(k.v * 10) / 10).length * 4.4 + 4) : k.t === 'o' ? 11.6 : 4.4; }); };
        return {
          picked: function () { crew.set({ emoji: X.pick() }); },
          draw: function () {
            var w = widths(), tot = w.reduce(function (a, b) { return a + b; }, 0), x = 50 - tot / 2, out = '', next = legal(cur), glow = next && (X.teach >= 2 || (X.teach >= 1 && !tapped.length) || X.help) ? next.id : 0;
            Object.keys(gates).forEach(function (id) { if (tapped.indexOf(+id) >= 0) gates[id].hide(); });
            cur.forEach(function (k, i) {
              var cx = x + w[i] / 2;
              if (k.t === 'n') out += '<rect x="' + (x + 0.5) + '" y="7" width="' + (w[i] - 1) + '" height="16" rx="2.4" fill="#fffdf7" stroke="' + K.LINE + '" stroke-width=".5"/>' + K.txt(cx, 19, Math.round(k.v * 10) / 10, 8);
              else if (k.t === 'o') { gates[k.id].moveTo(cx, 58, { jump: true }); gates[k.id].set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:' + (glow === k.id ? '#ffd45c' : '#ff6b6b') + ';border:.6cqw solid #fff;border-radius:2cqw;box-shadow:0 0 2.4cqw ' + (glow === k.id ? '#ffd45c' : '#ff6b6b') + ';font:700 8cqw/1 Fredoka,sans-serif;color:#1f2d3a;cursor:pointer">' + k.s + '</div>', w: 11, h: 15 }); }
              else out += K.txt(cx, 20.4, k.t, 11, '#ffd45c');
              x += w[i];
            });
            if (flash) out += K.txt(50, 29, flash, 3.6, '#ffa8a8');
            if (tapped.length && tapped.length < r.n && !flash) out += K.txt(50, 4.4, 'the hall got shorter!', 3, '#9aa7c7');
            hall.set({ html: X.started() ? '<svg viewBox="0 0 100 30" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 30 });
            if (rules) {
              var open1 = W.on(), help = X.teach >= 1 || X.help; plan.set({ html: open1 ? '<svg viewBox="0 0 100 60" style="width:100%;height:100%">' + page(W.at(), X.pick()) + '</svg>' : '', w: 100, h: 60 }); if (open1) plan.show(); else plan.hide();
              wall.set({ html: '<svg viewBox="0 0 100 9" style="width:100%;height:100%">' + strip(help && !X.won() ? turnOf() : -1, 0.8, 19, 7.4) + '</svg>', w: 100, h: 9 });
              if (X.started()) { [undo, wall, crew, vault].forEach(function (s) { if (open1) s.hide(); else s.show(); }); Object.keys(gates).forEach(function (id) { if (open1 || tapped.indexOf(+id) >= 0) gates[id].hide(); else gates[id].show(); }); }
              W.show();
            }
            d.order = tapped.join(''); d.val = tapped.length === r.n ? cur[0].v : null;
          },
          point: function () { var g = legal(cur); if (!g || (W && W.on()) || !(X.teach >= 2 || (X.teach >= 1 && !tapped.length))) return null; return [gates[g.id].x + 3, 68]; },
          miss: function () { var got = Math.round(cur[0].v * 10) / 10; st.burst(50, 40, ['🔔', '🎵']); sound('ding'); X.say(X.solo ? 'The alarm sings! ' + got + ' is not the code.' : 'The alarm sings! ' + (broke || 'That is not the code.')); flash = 'that order made ' + got + '. Not the code!'; cur = start(r.expr); tapped = []; broke = ''; d.moved = false; Object.keys(gates).forEach(function (id) { gates[id].show(); }); X.later(5000, function () { flash = ''; X.say(X.askFor()); }); },
          win: function () { crew.el.style.transition = 'left 1s ease-in-out, top .3s'; crew.moveTo(80, 36); vault.spin(); st.burst(88, 28, ['✨', '⭐']); X.say('The vault opens! The code was ' + r.value + '.'); }
        };
      }
    });
  });
})();
