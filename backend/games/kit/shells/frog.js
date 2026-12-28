/* Sidekick game shell: frog. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ frog
     Frog Hops, for multiples and factors. Lily pads are numbered along a pond. A frog starts at 0 and takes
     equal jumps. A fly sits on one pad.

       fly: 24, hops: 4       the frog takes 4 jumps. How big must each jump be? (the child sets the jump: 6)
       fly: 32, jump: 8       each jump is 8. How many jumps to the fly? (the child sets the hops: 4)
       meet: [4, 6]           two frogs jump by 4 and by 6. The child puts a flag on the first pad both land on (12)
       trap: 8                the number the known slip sets

     A miss plays out: the frog really hops, and lands short of the fly or splashes past it. In a meet round both
     frogs hop and the pads each one touches light up. The game starts with play: pick a frog friend and feed it
     three flies (`play: false` skips it). Teaching fades: round 1 shows where the frog would land as the number
     changes, round 2 numbers every fifth pad, then only 0 and the fly are numbered until a miss.

     Round keys: fly (up to 40) with hops or jump (2 to 10); or meet ([a, b], first shared pad up to 40); trap;
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), frogs (six emoji). */
  S.shell.add('frog', function (spec) {
    return K.build('frog', spec, {
      picks: ['🐸', '🐢', '🦆', '🦀', '🐟', '🐌'], pickKey: 'frogs', pickLabel: 'Pick this pond friend', lines: ['Pick a pond friend!', 'Feed it! Tap 3 times.'], intro: 'Pick a pond friend. Feed it!',
      host: '🦉', hostLabel: 'The pond owl', bg: 'linear-gradient(#dff5ff 0%, #bfe9d5 100%)', emoji: '🐸', done: 'A full tummy. What a day at the pond!', last: 'Last pond. You can do it!',
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
        if (Array.isArray(o.meet)) {
          var a = o.meet[0], b = o.meet[1], l = int(a) && int(b) && a > 1 && b > 1 ? a * b / gcd(a, b) : 0;
          if (!l || l > 40 || a === b || !int(o.trap) || o.trap < 1 || o.trap > 40 || o.trap === l) fail('frog', name + ' needs `meet`: two different jumps whose first shared pad is 40 or less, and a `trap` pad that is not it');
          return { kind: 'meet', a: a, b: b, ans: l, max: 40, trap: o.trap };
        }
        var known = o.hops != null ? o.hops : o.jump, ans = o.fly / known;
        if (!int(o.fly) || o.fly < 4 || o.fly > 40 || !int(known) || known < 2 || known > 10 || !int(ans) || ans < 1 || ans > 10 || !int(o.trap) || o.trap < 1 || o.trap > 10 || o.trap === ans) fail('frog', name + ' needs `fly` (up to 40) with `hops` or `jump` (2 to 10) that divides it, and a `trap` from 1 to 10 that is not the answer');
        return { kind: o.hops != null ? 'jump' : 'hops', fly: o.fly, known: known, ans: ans, max: Math.min(40, Math.ceil((o.fly + 6) / 5) * 5), trap: o.trap };
      },
      data: function () { return { n: 0 }; },
      say: function (G) { var r = G.r; return r.kind === 'meet' ? 'Two frogs jump. Drag the flag to the FIRST pad where they both land.' : r.kind === 'jump' ? 'The frog wants the bug. Drag to set how big ONE jump is.' : 'The frog wants the bug. Tap + jump until it can reach it.'; },
      ask: function (G) { var r = G.r; return r.kind === 'meet' ? 'One jumps by ' + r.a + '. One jumps by ' + r.b + '. Where do they meet first?' : r.kind === 'jump' ? r.known + ' jumps to get to pad ' + r.fly + '. How big is each jump?' : 'Each jump is ' + r.known + ' pads. How many jumps to pad ' + r.fly + '?'; }, action: 'Hop!',
      win: function (G) { var r = G.r; return r.kind === 'meet' ? 'Yes! ' + r.ans + ' is the first pad both frogs land on.' : 'Yes! ' + (r.kind === 'jump' ? r.known + ' × ' + r.ans : r.ans + ' × ' + r.known) + ' = ' + r.fly + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'meet' ? 'Count by ' + r.a + '. Count by ' + r.b + '. Which number is on both lists first?' : 'Think: ' + (r.kind === 'jump' ? r.known + ' × ? = ' + r.fly : '? × ' + r.known + ' = ' + r.fly) + '. Skip count to check.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) {
        var r = G.r; return r.kind === 'meet' ? ['The top one jumps by ' + r.a + '. The bottom one jumps by ' + r.b + '.', { at: 1, say: 'Move the flag to the first pad they BOTH touch.' }]
          : r.kind === 'jump' ? ['The frog gets ' + r.known + ' jumps, all the same size.', { at: 1, say: 'Make them longer until the last one lands on the bug.' }]
          : ['Each arch is one jump of ' + r.known + ' pads.', { at: 1, say: 'Add jumps until the last one lands on the bug.' }];
      },
      lesson: function (G) {
        var r = G.r, by = function (j, n) { var l = [], i; for (i = 1; i <= n; i++) l.push(i * j); return l.join(', '); }, div = /÷/.test(G.o.ask || '');
        if (r.kind === 'meet') return ['The top one counts by ' + r.a + ': ' + by(r.a, r.ans / r.a) + '.', 'The bottom one counts by ' + r.b + ': ' + by(r.b, r.ans / r.b) + '.', { at: 99, say: r.ans + ' is the first number on both lists.' }];
        if (r.kind === 'jump') return [r.fly + ' pads, shared by ' + r.known + ' equal jumps.', { at: 1, say: 'Jumps of 1 only get to ' + r.known + '. Make them longer!' }, { at: r.ans, say: by(r.ans, r.known) + '. So ' + (div ? r.fly + ' ÷ ' + r.known + ' = ' + r.ans : r.known + ' × ' + r.ans + ' = ' + r.fly) + '.' }];
        return ['How many ' + r.known + 's fit in ' + r.fly + '? Count by ' + r.known + '.', { at: 1, say: 'One jump gets to ' + r.known + '. Keep counting!' }, { at: r.ans, say: by(r.known, r.ans) + '. ' + r.ans + ' jumps, so ' + r.fly + ' ÷ ' + r.known + ' = ' + r.ans + '.' }];
      },
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.ans, out = []; if (G.r.kind === 'meet') { if (v >= 5) out.push({ tap: 'more5', times: Math.floor(v / 5) }); if (v % 5) out.push({ tap: 'more', times: v % 5 }); } else out.push({ tap: 'more', times: v }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, meet = r.kind === 'meet', max = r.max, px = function (v) { return 6 + v / max * 88; }, PY = 62, land = -1, arcs = '';
        var pond = X.g(st.sprite({ html: '', w: 100, h: 50, x: 50, y: 58, z: 3, label: 'The lily pads' })); pond.el.style.pointerEvents = 'none';
        var frog = X.play({ emoji: X.pick(), size: 9, x: px(0), y: PY - 5, keep: true, label: 'Your pond friend', onTap: function () { st.burst(px(0), PY - 14, ['😋']); }, after: function (sp) { sp.pop(); if (r.kind === 'hops' && st.sprites.more) st.sprites.more.el.click(); } });
        var two = meet ? X.g(st.sprite({ emoji: '🐸', size: 7, x: px(0), y: PY + 9, z: 7 })) : null; if (two) two.el.style.pointerEvents = 'none';
        var fly = meet ? null : X.g(st.sprite({ emoji: '🐞', size: 6.4, x: px(r.fly), y: PY - 12, z: 6, float: true, label: 'The bug on pad ' + r.fly })); if (fly) fly.el.style.pointerEvents = 'none';
        var read = X.g(st.sprite({ html: '', w: 60, h: 11, x: 50, y: 90, z: 6, label: 'What is set' })); read.el.style.pointerEvents = 'none';
        var turn = function (dv) { return function () { var v = d.n + dv, cap = meet ? max : 10; if (v < 0 || v > cap) { sound('no'); read.shake(); return; } d.n = v; d.moved = true; land = -1; arcs = ''; sound(dv > 0 ? 'pop' : 'tick'); frog.moveTo(px(0), PY - 5, { jump: true }); if (two) two.moveTo(px(0), PY + 9, { jump: true }); if (fly) fly.show(); }; };
        if (meet) { X.key('less5', '−5', 9, 14, false, 'Flag back 5 pads', turn(-5), 4.6); X.key('less', '−1', 25, 14, false, 'Flag back 1 pad', turn(-1), 4.6); X.key('more', '+1', 73, 16, true, 'Flag on 1 pad', turn(1), 4.6); X.key('more5', '+5', 90, 16, true, 'Flag on 5 pads', turn(5), 4.6); }
        else { var jk = r.kind === 'jump'; X.key('less', jk ? '− shorter' : '− jump', 17, 30, false, jk ? 'Make each jump one pad shorter' : 'One jump fewer', turn(-1), 4.4); X.key('more', jk ? '+ longer' : '+ jump', 83, 30, true, jk ? 'Make each jump one pad longer' : 'One more jump', turn(1), 4.4); }
        if (!meet && r.kind !== 'jump') K.touch(st, { x: 4, y: PY - 14, w: 92, h: 26, z: 5, on: function () { return X.started() && !X.won() && land < 0; }, tap: function (x, y) { return Math.abs(y - PY - 1.5) > 6 ? null : x > px(d.n * r.known) ? 'more' : 'less'; }, right: 'more', left: 'less', up: 'more', down: 'less' });
        if (meet || r.kind === 'jump') K.touch(st, { x: 4, y: PY - 14, w: 92, h: 26, z: 5, on: function () { return X.started() && !X.won() && land < 0; }, value: function () { return d.n; }, inc: 'more', dec: 'less', dir: 'h', at: function () { return [px(d.n || 1), PY + 1]; }, want: function (x) { return Math.max(1, Math.min(meet ? max : 10, Math.round((x - 6) / 88 * max))); } });
        var hopPath = function (jump, count, y, color) { var out = '', i; for (i = 0; i < count; i++) { var a = px(i * jump), b = px((i + 1) * jump); if ((i + 1) * jump > max) break; out += '<path d="M' + a + ' ' + y + ' Q' + (a + b) / 2 + ' ' + (y - Math.min(13, (b - a) * 0.6 + 3)) + ' ' + b + ' ' + y + '" fill="none" stroke="' + color + '" stroke-width=".7" stroke-dasharray="1.6 1"/>'; } return out; };
        return {
          picked: function () { frog.set({ emoji: X.pick() }); },
          draw: function () {
            var out = '', v, y = 29, jump = meet ? 0 : r.kind === 'jump' ? d.n : r.known, hops = meet ? 0 : r.kind === 'jump' ? r.known : d.n, lab = X.teach >= 1 || X.help;
            out += '<rect x="2" y="' + (y - 2) + '" width="96" height="' + (meet ? 18 : 7) + '" rx="3.5" fill="#8fd3f4" opacity=".7"/>';
            for (v = 0; v <= max; v++) {
              var big = v % 5 === 0, far = X.demo && meet && !X.won() ? d.n : land, on = meet && far >= 0 && (v % r.a === 0 || v % r.b === 0) && v > 0 && v <= far, both = meet && far >= 0 && v % r.a === 0 && v % r.b === 0 && v > 0 && v <= far;   // in a lesson the pads light up as the flag goes by
              out += '<circle cx="' + px(v) + '" cy="' + (y + 1.5) + '" r="' + (big ? 1.5 : 0.9) + '" fill="' + (both ? '#e8590c' : on ? '#ffd45c' : '#3f9d57') + '"/>';
              if (v === 0 || (!meet && v === r.fly) || (lab && (X.demo && meet ? on : big && Math.abs(v - (meet ? d.n : r.fly)) !== 1)) || (meet && v === d.n && v > 0)) out += K.txt(px(v), y + (meet ? 20.5 : 9.6), v, v === r.fly || v === d.n ? 3.8 : 3, INK);
            }
            if (!meet && (X.teach >= 2 || X.help) && d.n > 0 && land < 0) out += hopPath(jump, hops, y + 1.5, '#2f7d46');
            if (X.demo && meet && !X.won()) out += hopPath(r.a, Math.floor(d.n / r.a), y + 1.5, '#2f7d46') + hopPath(r.b, Math.floor(d.n / r.b), y + 9, '#b3541e');
            out += arcs;
            if (meet && d.n > 0) out += '<path d="M' + px(d.n) + ' ' + (y - 9) + 'v10" stroke="' + K.LINE + '" stroke-width=".6"/><path d="M' + px(d.n) + ' ' + (y - 9) + 'l5 2 -5 2z" fill="#e8590c" stroke="' + K.LINE + '" stroke-width=".3"/>';
            pond.set({ html: X.started() ? '<svg viewBox="0 0 100 50" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 50 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.6cqw/1 Fredoka,sans-serif;color:#ffd45c">' + (meet ? 'flag on pad ' + (d.n || '?') : r.kind === 'jump' ? r.known + ' jumps of ' + (d.n || '?') : (d.n || '?') + ' jumps of ' + r.known) + '</div>', w: 60, h: 11 });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; return d.n < r.ans ? [meet ? (r.ans - d.n >= 5 ? 93 : 76) : 91, 113] : [meet ? 28 : 15, 113]; },
          miss: function () {
            if (meet) { land = d.n; arcs = hopPath(r.a, Math.floor(d.n / r.a), 30.5, '#2f7d46') + hopPath(r.b, Math.floor(d.n / r.b), 38, '#b3541e'); frog.moveTo(px(Math.floor(d.n / r.a) * r.a), PY - 5); two.moveTo(px(Math.floor(d.n / r.b) * r.b), PY + 9);
              X.say(X.solo ? 'That is not the first pad they share.' : d.n % r.a || d.n % r.b ? 'Only ' + (d.n % r.a ? (d.n % r.b ? 'neither frog' : 'one frog') : 'one frog') + ' lands on ' + d.n + '.' : 'They both land on ' + d.n + ', but they met before that!'); }
            else { var jump = r.kind === 'jump' ? d.n : r.known, hops = r.kind === 'jump' ? r.known : d.n, at = jump * hops; land = at; arcs = hopPath(jump, hops, 30.5, '#2f7d46'); frog.el.style.transition = 'left .9s ease-in-out, top .3s'; frog.moveTo(px(Math.min(at, max)), PY - 5); if (at > r.fly) st.burst(px(Math.min(at, max)), PY - 6, ['💦']);
              X.say(X.solo ? (at < r.fly ? 'Too short! The bug got away.' : 'Splash! Too far.') : 'You landed on ' + at + '. The bug is on ' + r.fly + '!'); }
            X.later(4800, function () { land = -1; arcs = ''; frog.moveTo(px(0), PY - 5, { jump: true }); if (two) two.moveTo(px(0), PY + 9, { jump: true }); X.say(X.askFor()); });
          },
          win: function () {
            if (meet) { land = r.ans; arcs = hopPath(r.a, r.ans / r.a, 30.5, '#2f7d46') + hopPath(r.b, r.ans / r.b, 38, '#b3541e'); frog.moveTo(px(r.ans), PY - 5); two.moveTo(px(r.ans), PY + 9); st.burst(px(r.ans), PY - 12, ['💖', '✨']); X.say('They meet on pad ' + r.ans + '!'); }
            else { arcs = hopPath(r.kind === 'jump' ? r.ans : r.known, r.kind === 'jump' ? r.known : r.ans, 30.5, '#2f7d46'); frog.el.style.transition = 'left .9s ease-in-out, top .3s'; frog.moveTo(px(r.fly), PY - 5); X.sk.after(900, function () { if (fly) fly.hide(); st.burst(px(r.fly), PY - 12, ['😋', '✨']); }); X.say('Gulp! Right on pad ' + r.fly + '.'); }
          }
        };
      }
    });
  });
})();
