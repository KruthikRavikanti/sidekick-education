/* Sidekick game shell: podpoll. Podcast Poll, a late-night show that asks its listeners odd questions (grade 6). It sits on core.js, look.js, pieces.js.
   The round key `kind` picks what the hands do, so one game may mix them:
     kind: "build"   Roll the two halves of a question until it does its job, then put it on air and watch the answers land.
                     { what: ["How many pets"], who: ["do I have?", "do our listeners have?"], data: [[2, [0, 1, 1, 3, 6]]], cols: [[0, 1, 2, 3, 4, 5, 6]], goal: "many", start: [0, 1], trap: [0, 0], units: ["pets"] }
                     data[what][who]: one number (everybody says the same) or a list (the answers vary). goal: "many" or "one"
     kind: "load"    Four question tapes. Load the two that need a poll into the deck. { tapes: [["How tall is this door?", "7 feet"], ["How tall are the players?"], ...], trap: [0, 1] }
                     a tape with a second text has just that one answer. trap: the two tapes a child with the slip loads
     kind: "expect"  Ten callers are on the line. Drop each one on the answer you expect. { cols: [0, 1, 2, 3, 4, 5, 6], u: "pets", real: [2, 3, 2, 1, 1, 0, 1], trap: [0, 10, 0, 0, 0, 0, 0] }
                     real: how many callers really say each answer. All in one column means the question has one answer
     kind: "seats"   Lead every guest from their answer to a chair. Folding chairs come out along the way, so one guest can pull out one chair or ten. { as: "list" | "dots" | "table" | "words", vals: [5, 7, 7, 8], trap: 27, name: "...", text: "..." }
                     list: 3 to 8 guests, each with a card (answers up to 10). One long sweep down seats them all. dots: every dot is a guest, the first of each column leads and pulls chairs down (8 at most).
                     table: answer and callers, the first caller of each row pulls chairs out (10 at most). words: text with a | between two lines, one plant leads over the floor, ten chairs in a row (40 at most).
                     trap: all the answers added up (words: the number in the text a child would take). On air: a guest with 7 chairs takes a nap on them, ducks take empty chairs, a guest with none sits on the floor
     kind: "label"   Three blanks on a report: what, unit, how. { nums: "150, 152, 160", what: [["height of sunflowers", "🌻"], [...]], unit: [["cm", 1], ["m", 30]], how: [["tape measure", "📏"], [...]] }
                     the first choice of each is right. The number after a unit says how big the thing would look
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), covers (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice;
  var INK = '#3a1420', AMBER = '#ffb627', MINT = '#0a9b86', RUST = '#d9482b', CREAM = '#fff4da', WHO = ['#e4572e', '#f2a541', '#2a9d8f', '#7a5bb0', '#3a86c8', '#d1495b', '#7cb518', '#e07a9b', '#4d7c8a', '#c98a2b'];

  var T = K.look('podpoll', { sound: 'pluck|-5', fx: 'zing', host: '🎙️', sleek: { bg: ['#2b0d16', '#5b1f2a'], acc: AMBER, acc2: '#3ddbc0', pattern: 'none', crew: { style: 'locs', gear: 'phones', skin: '#5e3a26', top: '#3a86c8' } }, art: function (p) {
    // a warm booth at night: wooden slats, string lights, a shelf of records, and one enormous old radio with a glowing glass front
    var s = '', y = p.top, H = p.T, i, w = P.grad(['#42141f', '#5b1f2a']), wood = P.grad(['#a55a2c', '#7b3b1a', '#5e2a12']), gl = P.grad(['#fff9e8', '#ffeec6']), desk = P.grad(['#3b1a12', '#220d09']);
    s += w.def + wood.def + gl.def + desk.def + '<rect width="100" height="' + H + '" fill="' + w.url + '"/>'; for (i = 0; i < 21; i++) s += D.rect(i * 5, 0, 3.4, y + 26, i % 2 ? '#6b2632' : '#642230', 0.8);
    s += P.glow(50, y + 4, 52, '#ffb627', 0.3) + D.path('M0 ' + (y - 14) + 'Q25 ' + (y - 6) + ' 50 ' + (y - 13) + 'T100 ' + (y - 13), 'none', 'stroke="#2a0c12" stroke-width=".5"'); [6, 18, 31, 43, 56, 69, 82, 94].forEach(function (x, k) { var b = y - 10.6 + (k % 2 ? 1 : 0) + (x > 50 ? -0.6 : 0.4); s += P.glow(x, b, 6, '#ffd166', 0.6) + D.circ(x, b, 1.3, '#fff3c4'); });
    s += D.rect(2, y - 0.6, 70, 1.7, '#8a4a24', 0.6) + D.rect(2, y + 1.1, 70, 0.7, '#4b2110', 0.3); [['📻', 9, 9], ['🎧', 60, 7.6], ['🪴', 68, 7]].forEach(function (q) { s += p.pic(q[0], q[1], y - 0.8 - q[2] / 2, q[2]); }); for (i = 0; i < 11; i++) s += D.rect(18 + i * 2.1, y - 8.6 - (i % 3) * 0.5, 1.7, 8 + (i % 3) * 0.5, ['#e4572e', '#f2a541', '#2a9d8f', '#e9e1cf', '#7a5bb0'][i % 5], 0.3);
    s += D.circ(48.6, y - 4.8, 4.1, '#17090c') + D.circ(48.6, y - 4.8, 2.9, 'none', 'stroke="#3d2a30" stroke-width=".3"') + D.circ(48.6, y - 4.8, 1.5, RUST) + D.circ(48.6, y - 4.8, 0.3, '#fff');
    s += D.rect(0, y + 97.6, 100, H, desk.url) + D.rect(0, y + 97.6, 100, 0.8, '#8a4a24'); for (i = 0; i < 12; i++) s += D.circ(6 + i * 8, y + 121.4, 1.5, '#4d251a') + D.line(6 + i * 8, y + 121.4, 6 + i * 8 + Math.sin(i * 1.7), y + 121.4 - Math.abs(Math.cos(i * 1.7)) - 0.3, AMBER, 0.5);
    s += D.rect(1.4, y + 24.4, 97.2, 73.8, wood.url, 5, 'stroke="#3d180a" stroke-width=".7"') + D.rect(4.2, y + 27, 91.6, 68.6, '#3d180a', 3.4) + P.glow(50, y + 60, 60, '#ffcf6b', 0.5) + D.rect(5, y + 27.8, 90, 67, gl.url, 2.8);
    for (i = 0; i <= 30; i++) s += D.line(8 + i * 2.8, y + 28.4, 8 + i * 2.8, y + (i % 5 ? 29.6 : 30.6), '#c98a2b', 0.3);
    return s;
  } });

  function tween(X, ms, step, end) { if (fx.calm) { step(1); if (end) end(); return; } var w = X.wave, t0 = Date.now(); (function go() { if (X.wave !== w) return; var k = Math.min(1, (Date.now() - t0) / ms); step(k); if (k < 1) X.sk.after(30, go); else if (end) end(); })(); }
  var tx = function (x, y, t, s, c, a) { return K.txt(x, y, t, s, c || INK, a); }, fitS = function (t, w, most) { return Math.min(most, w / Math.max(1, String(t).length) / 0.57); };
  // the best place to break a text into two lines
  function halves(t) { var w = String(t).split(' '), best = [t], bl = 999, i; for (i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < bl) { bl = m; best = [a, b]; } } return best; }
  function lines(x, y, t, w, most, c) { if (fitS(t, w, most) >= most * 0.86) return tx(x, y + most * 0.36, t, fitS(t, w, most), c); var h = halves(t), z = Math.min(fitS(h[0], w, most), fitS(h[1] || '', w, most), 4); return h.map(function (q, i) { return tx(x, y + z * 0.36 + (i - (h.length - 1) / 2) * z * 1.16, q, z, c); }).join(''); }
  var plate = function (t, w) { var h = String(t).length > 11 ? halves(t) : [t], z = Math.min(3.8, w / Math.max.apply(null, h.map(function (q) { return q.length; })) / 0.58); return '<div class="lk-key" style="font-size:' + z.toFixed(2) + 'cqw;line-height:1.08;text-align:center;white-space:nowrap"><span>' + h.join('<br>') + '</span></div>'; };
  // one caller: a round head with headphones. mood: happy, wow, sleep
  function head(x, y, r, i, mood) { var c = WHO[i % WHO.length], e = r * 0.34, s = D.circ(x, y, r, c, 'stroke="' + P.dark(c, 0.35) + '" stroke-width="' + nice(r * 0.12) + '"') + D.path('M' + nice(x - r * 0.95) + ' ' + nice(y - r * 0.1) + 'a' + r * 0.95 + ' ' + r + ' 0 0 1 ' + r * 1.9 + ' 0', 'none', 'stroke="' + INK + '" stroke-width="' + nice(r * 0.24) + '"'); if (mood === 'sleep') return s + D.line(x - e - r * 0.16, y + r * 0.1, x - e + r * 0.16, y + r * 0.1, INK, r * 0.14) + D.line(x + e - r * 0.16, y + r * 0.1, x + e + r * 0.16, y + r * 0.1, INK, r * 0.14); s += D.circ(x - e, y + r * 0.05, r * 0.17, '#fff') + D.circ(x + e, y + r * 0.05, r * 0.17, '#fff') + D.circ(x - e, y + r * 0.08, r * 0.09, INK) + D.circ(x + e, y + r * 0.08, r * 0.09, INK); return s + (mood === 'wow' ? D.oval(x, y + r * 0.52, r * 0.15, r * 0.2, INK) : D.path('M' + nice(x - r * 0.26) + ' ' + nice(y + r * 0.42) + 'q' + nice(r * 0.26) + ' ' + nice(r * 0.24) + ' ' + nice(r * 0.52) + ' 0', 'none', 'stroke="' + INK + '" stroke-width="' + nice(r * 0.13) + '"')); }
  // the wall where answers land: columns with a number under each. list: which column every caller goes to. q: 0 to 1, how far they have fallen
  function wall(list, cols, o) {
    var n = cols.length, w = (o.x1 - o.x0) / n, r = Math.min(o.r || 2.5, w * 0.42), h = {}, s = D.rect(o.x0 - 1, o.yb + r + 0.4, o.x1 - o.x0 + 2, 0.9, '#a8642c', 0.4), i; for (i = 0; i < n; i++) s += D.rect(o.x0 + i * w + 0.5, o.yt, w - 1, o.yb + r + 0.2 - o.yt, 'rgba(201,138,43,' + (i % 2 ? '.1' : '.17') + ')', 1) + (o.nums === false ? '' : tx(o.x0 + (i + 0.5) * w, o.yb + r + 5.2, cols[i], 4));
    if (o.q == null) return s; list.forEach(function (c, j) { h[c] = (h[c] || 0) + 1; var y = o.yb - (h[c] - 1) * r * 1.86, t = Math.max(0, Math.min(1, o.q * 1.7 - j * 0.07)), f = t * t; if (t > 0) s += head(o.x0 + (c + 0.5) * w, o.yt - 4 + (y - o.yt + 4) * f, r, j, t < 1 ? 'wow' : o.mood); }); return s;
  }
  var chair = function (x, y, c) { return D.line(x - 2.4, y - 3.2, x - 2.6, y + 2.8, '#7b3b1a', 0.6) + D.line(x + 2.4, y - 3.2, x + 2.6, y + 2.8, '#7b3b1a', 0.6) + D.rect(x - 2.6, y - 4, 5.2, 3.2, c || RUST, 0.8) + D.rect(x - 3, y + 0.2, 6, 1.5, P.dark(c || RUST, 0.2), 0.6); };
  var paper = function (x, y, w, h, c) { return D.rect(x + 0.5, y + 0.9, w, h, 'rgba(58,20,32,.18)', 1.6) + D.rect(x, y, w, h, c || '#ffffff', 1.6, 'stroke="rgba(58,20,32,.35)" stroke-width=".4"'); };

  var GARY = ['Gary: Is this the pizza place?', 'Gary: My answer is seven. What was the question?', 'Gary: I have been on hold since March.', 'Gary: Ask me about my canoe.', 'Gary: Who is this? You called me.', 'Gary: Seven. Final answer.', 'Gary: Tell the mayor I said hi.'];
  var KIND = {};
  /* ================================================================ build */
  KIND.build = {
    read: function (o, nm) { if (!Array.isArray(o.what) || !Array.isArray(o.who) || !Array.isArray(o.data) || !Array.isArray(o.cols) || !/^(many|one)$/.test(o.goal) || !Array.isArray(o.start) || !Array.isArray(o.trap)) fail('podpoll', nm + ' (build) needs what, who, data, cols, goal, start and trap'); var ok = function (q) { return Array.isArray(o.data[q[0]][q[1]]) === (o.goal === 'many'); }; if (ok(o.start) || ok(o.trap)) fail('podpoll', nm + ': start and trap must not do the job yet'); var win = null; o.what.forEach(function (a, i) { o.who.forEach(function (b, j) { if (!win && ok([i, j])) win = [i, j]; }); }); if (!win) fail('podpoll', nm + ': no question does the job'); return { kind: 'build', what: o.what, who: o.who, data: o.data, cols: o.cols, goal: o.goal, start: o.start, trap: o.trap, sol: win, ok: ok, u: o.units || [] }; },
    data: function (r) { return { a: r.start[0], b: r.start[1] }; },
    say: function () { return 'Roll the question. Swipe it or tap it, then put it on air.'; },
    ask: function (r) { return r.goal === 'many' ? 'Make a question whose answers will be all over the place.' : 'Make a question that has just one answer.'; },
    action: 'On air',
    how: function () { return ['This is your question. Tap an end with arrows to change it.', { at: 1, say: 'Then it goes on air and ten callers answer.' }]; },
    lesson: function (r) { var q = r.what[r.sol[0]] + ' ' + r.who[r.sol[1]], z = r.who[r.start[1]]; return r.goal === 'many' ? ['"' + r.what[r.start[0]] + ' ' + z + '" has just one answer.', 'To get different answers, ask about many people or things.', { at: 1, say: 'So we ask: ' + q }] : ['Ask about many things and you get many answers.', 'For one answer, ask about one single thing.', { at: 1, say: 'So we ask: ' + q }]; },
    win: function (r) { return r.goal === 'many' ? 'Many different answers. That is a statistical question.' : 'One answer from everybody. That is not a statistical question.'; },
    why: function (r) { return r.goal === 'many' ? 'That question is about one thing, so everybody gives the same answer.' : 'That question is about many things, so the answers will differ.'; },
    steps: function (r, slip) { var w = slip ? r.trap : r.sol, o = [], n = (w[0] - r.start[0] + r.what.length) % r.what.length, m = (w[1] - r.start[1] + r.who.length) % r.who.length; if (n) o.push({ tap: 'what', times: n }); if (m) o.push({ tap: 'who', times: m }); if (!n && !m) o.push({ tap: 'who', times: r.who.length }); return o; },
    check: function (r, d) { return r.ok([d.a, d.b]); }, trap: function (r, d) { return d.a === r.trap[0] && d.b === r.trap[1]; },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, q = null, last = '', two = r.what.length > 1;
      var roll = function (k, n, by) { return function () { d[k] = (d[k] + by + n) % n; d.moved = true; q = null; last = k; sound('pop'); }; };
      if (two) K.hot(X, 'what', 27, 38.6, 38, 11, 'Roll the first half', roll('a', r.what.length, 1)); K.hot(X, 'who', two ? 70 : 64, 38.6, two ? 46 : 56, 11, 'Roll the second half', roll('b', r.who.length, 1));
      K.touch(st, { x: two ? 48 : 36, y: 33, w: two ? 45 : 57, h: 11.4, z: 11, on: function () { return X.started() && !X.won(); }, tap: 'who', scrub: { y: ['who', 'who'], x: ['who', 'who'] }, per: 7 }); if (two) K.touch(st, { x: 8, y: 33, w: 39, h: 11.4, z: 11, on: function () { return X.started() && !X.won(); }, tap: 'what', scrub: { y: ['what', 'what'], x: ['what', 'what'] }, per: 7 });
      var get = function () { return r.data[d.a][d.b]; }, list = function () { var g = get(), c = r.cols[d.a]; return Array.isArray(g) ? g.map(function (v) { return c.indexOf(v); }) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function () { return c.indexOf(g); }); };
      var air = function (end) { q = 0; tween(X, 1500, function (k) { q = k; X.draw(); }, end); };
      return {
        draw: function () {
          var s = '', c = r.cols[d.a], same = !Array.isArray(get()), i, box = function (x, w, t, on) { return D.rect(x + 0.5, 34, w, 10.4, 'rgba(58,20,32,.22)', 2) + D.rect(x, 33, w, 10.4, on ? '#ffffff' : '#f3e0b8', 2, 'stroke="' + (on ? RUST : 'rgba(58,20,32,.4)') + '" stroke-width=".7"') + (on ? D.poly([[x + w - 4.6, 36.8], [x + w - 1.8, 36.8], [x + w - 3.2, 34.6]], RUST) + D.poly([[x + w - 4.6, 39.6], [x + w - 1.8, 39.6], [x + w - 3.2, 41.8]], RUST) : '') + lines(x + (on ? w - 4 : w) / 2, 38.2, t, w - (on ? 8 : 3), 4.4); };
          s += box(two ? 8 : 7, two ? 38 : 28, r.what[d.a], two) + box(two ? 48 : 36.4, two ? 45 : 56.6, r.who[d.b], true);
          s += wall(list(), c, { x0: 9, x1: 91, yt: 49, yb: 84.6, q: q, r: same ? 2 : 2.7, mood: same && q === 1 ? 'sleep' : 'happy' });
          if (r.u[d.a]) s += tx(91, 47.8, r.u[d.a], 3.7, '#7a4d22', 'end');
          if (q == null) { s += tx(50, 63, r.goal === 'many' ? 'We want answers that spread out.' : 'We want one answer from everybody.', 4, '#9a6a3a'); for (i = 0; i < 10; i++) s += head(14 + i * 8, 72, 2.7, i); s += tx(50, 80.4, '10 callers are waiting', 3.4, '#9a6a3a'); }
          else if (q === 1 && same) s += tx(82, 56, 'zzz', 6, '#7a5bb0');
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || q != null || r.ok([d.a, d.b])) return null; return d.a !== r.sol[0] && two ? [30, 40] : [70, 40]; },
        miss: function () { var g = get(); air(function () { fx.shake(st, 0.7); if (!Array.isArray(g)) { sound('no'); fx.boom(st, 'dust', 50, 86, { n: 10 }); } }); X.say(r.goal === 'many' ? 'Everybody said ' + g + '. What a dull show.' : 'The answers are all over. We need just one.'); X.later(5400, function () { q = null; X.say(X.askFor()); }); },
        win: function () { air(function () { M.tune(); fx.boom(st, 'confetti', 50, 70, { n: 40, colors: WHO }); }); X.say(r.goal === 'many' ? 'Listen to that! Everyone says something else.' : 'Ten callers, one answer. Case closed.'); }
      };
    }
  };

  /* ================================================================ load */
  KIND.load = {
    read: function (o, nm) { var t = o.tapes; if (!Array.isArray(t) || t.length !== 4 || t.filter(function (q) { return !q[1]; }).length !== 2 || !Array.isArray(o.trap) || o.trap.length !== 2) fail('podpoll', nm + ' (load) needs 4 tapes, two of them with just one answer, and trap: two tapes'); var sol = [0, 1, 2, 3].filter(function (i) { return !t[i][1]; }); if (sol.join() === o.trap.slice().sort().join()) fail('podpoll', nm + ': trap is the answer'); return { kind: 'load', t: t, sol: sol, trap: o.trap }; },
    data: function () { return { on: ['', ''] }; },
    say: function () { return 'Drag two tapes into the deck. Leave the others on the shelf.'; },
    ask: function () { return 'Which two questions need a poll? Load those tapes.'; },
    action: 'Play both',
    how: function () { return ['Four tapes, four questions. The deck takes only two.', 'Load the ones where people would give different answers.']; },
    lesson: function (r) { var one = r.t.filter(function (t) { return t[1]; })[0]; return ['"' + one[0] + '" Everybody says ' + one[1] + '. No poll needed.', 'A poll is for a question where the answers differ.', 'These two ask about many people or things. Load them.']; },
    win: function () { return 'Both get many different answers. The other two have just one answer each.'; },
    why: function () { return 'A question with one answer does not need a poll. You can just look it up.'; },
    steps: function (r, slip) { return (slip ? r.trap : r.sol).map(function (t, i) { return { drag: 't' + t, to: 'dk' + i }; }); },
    check: function (r, d) { return d.on.map(function (q) { return +q.slice(1); }).sort().join() === r.sol.join() && !!d.on[0] && !!d.on[1]; }, trap: function (r, d) { return !!d.on[0] && !!d.on[1] && d.on.map(function (q) { return +q.slice(1); }).sort().join() === r.trap.slice().sort().join(); }, ready: function (r, d) { return !!(d.on[0] && d.on[1]); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, q = null, zs = [], OV = K.view(X, 0, 26, 100, 72, 30, true), hx = [28, 72], hy = [38.4, 55.6];
      [0, 1].forEach(function (i) { zs.push(st.zone({ id: 'dk' + i, x: 7 + i * 44, y: 74.6, w: 42, h: 16.4, look: 'ghost', capacity: 1, label: 'Deck ' + (i + 1), showLabel: false })); });
      if (X.step() < 2) zs.forEach(function (z) { z.el.style.visibility = 'hidden'; });
      K.mix([0, 1, 2, 3], 'tape' + X.index + r.t[0][0]).forEach(function (t, at) { var c = WHO[(t * 3 + 2) % WHO.length]; X.g(st.sprite({ id: 't' + t, html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:1.8cqw;background:' + c + ';box-shadow:0 .8cqw 0 rgba(58,20,32,.35);padding:1.5cqw 1.5cqw 2.9cqw;position:relative"><div style="width:100%;height:100%;border-radius:1cqw;background:#fffaf0;color:' + INK + ';display:grid;place-items:center;text-align:center;font:600 ' + (r.t[t][0].length > 34 ? 3.15 : 3.5) + 'cqw/1.12 Lexend,Fredoka,sans-serif"><span style="padding:0 1cqw;text-wrap:balance">' + r.t[t][0] + '</span></div><i style="position:absolute;bottom:.9cqw;left:35%;width:1.4cqw;height:1.4cqw;border-radius:50%;background:' + INK + '"></i><i style="position:absolute;bottom:.9cqw;right:35%;width:1.4cqw;height:1.4cqw;border-radius:50%;background:' + INK + '"></i></div>', w: 41, h: 15.4, x: hx[at % 2], y: hy[Math.floor(at / 2)], z: 12, drag: true, label: r.t[t][0] })); });
      st.on('change', function () { var now = zs.map(function (z) { return z.sprites[0] ? z.sprites[0].id : ''; }); if (now.join() === d.on.join()) return; d.on = now; d.moved = !!(now[0] || now[1]); X.wave += 1; q = null; sound(now[0] && now[1] ? 'ding' : 'pop'); X.say(X.askFor()); X.draw(); });
      var play = function (end) { q = 0; tween(X, 1500, function (k) { q = k; X.draw(); }, end); };
      return {
        begin: function () { zs.forEach(function (z) { z.el.style.visibility = ''; }); },
        draw: function () {
          var s = '', i, o = ''; s += D.rect(5.6, 66.2, 88.8, 27.4, '#4a2a20', 2.6) + D.rect(5.6, 66.2, 88.8, 1.4, '#7b4a34', 0.7) + tx(50, 72.4, 'TAPE DECK: needs a poll', 3.4, '#ffd98a'); for (i = 0; i < 2; i++) s += D.rect(7 + i * 44, 74.6, 42, 16.4, '#2a1410', 2, 'stroke="' + (d.on[i] ? AMBER : 'rgba(255,217,138,.6)') + '" stroke-width=".6"' + (d.on[i] ? '' : ' stroke-dasharray="1.800 1.400"')) + (d.on[i] ? '' : D.circ(20 + i * 44, 82.8, 3.4, 'none', 'stroke="rgba(255,217,138,.4)" stroke-width=".6"') + D.circ(36 + i * 44, 82.8, 3.4, 'none', 'stroke="rgba(255,217,138,.4)" stroke-width=".6"'));
          V.set(s);
          // on air: what the callers say to each loaded tape, right above it
          if (q != null) { o = D.rect(5, 27.8, 90, 37.4, CREAM, 2.8); for (i = 0; i < 2; i++) { var t = +d.on[i].slice(1), one = r.t[t][1], list = one ? [2, 2, 2, 2, 2, 2, 2, 2] : [[0, 1, 1, 2, 2, 3, 4, 4], [0, 0, 1, 2, 3, 3, 3, 4]][i]; o += paper(6.4 + i * 44.6, 29.4, 42.6, 34.6, '#fffdf6') + wall(list, ['', '', '', '', ''], { x0: 9 + i * 44.6, x1: 46.4 + i * 44.6, yt: 33, yb: 55.4, q: q, r: one ? 1.45 : 2.3, nums: false, mood: one && q === 1 ? 'sleep' : 'happy' }) + (q === 1 ? tx(27.7 + i * 44.6, 62.4, one ? 'all say ' + one : 'answers vary', fitS(one ? 'all say ' + one : 'answers vary', 38, 3.8), one ? RUST : MINT) : ''); } } OV.set(o);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || q != null) return null; for (var i = 0; i < 4; i++) { var on = d.on.indexOf('t' + i) >= 0, sp = st.sprites['t' + i]; if (on && r.sol.indexOf(i) < 0) return [sp.x, sp.y]; } for (i = 0; i < 2; i++) if (d.on.indexOf('t' + r.sol[i]) < 0) { sp = st.sprites['t' + r.sol[i]]; return [sp.x, sp.y]; } return null; },
        miss: function () { var bad = d.on.map(function (z) { return r.t[+z.slice(1)]; }).filter(function (t) { return t[1]; })[0]; play(function () { sound('no'); fx.shake(st, 0.6); }); X.say('Ten calls, and all say ' + bad[1] + '. Nobody needed a poll for that.'); X.later(5600, function () { q = null; X.say(X.askFor()); }); },
        win: function () { play(function () { M.tune(); fx.boom(st, 'confetti', 50, 58, { n: 36, colors: WHO }); }); X.say('Now those are worth asking!'); }
      };
    }
  };

  /* ================================================================ expect */
  KIND.expect = {
    read: function (o, nm) { var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }, n = (o.cols || []).length; if (n < 5 || n > 8 || !Array.isArray(o.real) || o.real.length !== n || sum(o.real) !== 10 || !Array.isArray(o.trap) || o.trap.length !== n || sum(o.trap) !== 10) fail('podpoll', nm + ' (expect) needs 5 to 8 cols, and real and trap with 10 callers each'); var one = o.real.indexOf(10), r = { kind: 'expect', cols: o.cols, real: o.real, trap: o.trap, one: one, u: o.u || '' }; if (KIND.expect.check(r, { c: o.trap })) fail('podpoll', nm + ': trap would win'); return r; },
    data: function (r) { return { c: r.cols.map(function () { return 0; }) }; },
    say: function () { return 'Tap a column to drop a caller on the answer you expect. Then open the lines.'; },
    ask: function () { return 'What will the ten callers say?'; },
    action: 'Open the lines',
    how: function () { return ['Ten callers wait at the top. Each column is one answer.', 'Drop every caller on the answer you expect.']; },
    lesson: function (r) { var u = r.cols.filter(function (c, i) { return r.real[i]; }); return r.one >= 0 ? ['This question has one answer: ' + r.cols[r.one] + '.', 'It is the same for everybody, so all ten say ' + r.cols[r.one] + '.'] : ['Ten people live ten different lives.', 'Some say ' + u[0] + ', some say ' + u[Math.floor(u.length / 2)] + ', someone says ' + u[u.length - 1] + '.', 'So spread the callers out over many answers.']; },
    win: function (r) { return r.one >= 0 ? 'Everybody says ' + r.cols[r.one] + '. No poll needed.' : 'A statistical question gets many different answers. You saw that coming.'; },
    why: function (r) { return r.one >= 0 ? 'This has just one answer, so all ten callers say it.' : 'Every caller has a different life. The answers will not all be the same.'; },
    steps: function (r, slip) { var w = slip ? r.trap : r.real, o = []; w.forEach(function (n, i) { if (n) o.push({ tap: 'col' + i, times: n }); }); return o; },
    check: function (r, d) { var used = 0, t = 0; d.c.forEach(function (n) { t += n; if (n) used += 1; }); return t === 10 && (r.one >= 0 ? d.c[r.one] === 10 : used >= 3); }, trap: function (r, d) { return d.c.join() === r.trap.join(); }, ready: function (r, d) { return d.c.reduce(function (a, b) { return a + b; }, 0) === 10; },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, n = r.cols.length, x0 = 8, w = 84 / n, hist = [], q = null, yb = 84.4, rr = Math.min(2.35, w * 0.23), left = function () { return 10 - d.c.reduce(function (a, b) { return a + b; }, 0); }, cx = function (i) { return x0 + (i + 0.5) * w; };
      r.cols.forEach(function (c, i) { K.hot(X, 'col' + i, cx(i), 64, w - 0.4, 44, 'Someone says ' + c, function () { if (!left()) { sound('no'); X.say('All ten callers are placed. Open the lines!'); return; } var j = 10 - left(); d.c[i] += 1; hist.push(i); d.moved = true; q = null; sound('pop'); fx.fly(st, '', [14 + j * 6.6, 36], [cx(i), yb - (d.c[i] - 1) * rr * 1.86], { html: '<svg viewBox="-3 -3 6 6" style="width:100%">' + head(0, 0, 2.5, j, 'wow') + '</svg>', size: 6, ms: 280, high: 4 }); }); });
      K.touch(st, { x: x0, y: 42, w: 84, h: 44, z: 11, on: function () { return X.started() && !X.won(); }, start: function (p) { this.i = Math.max(0, Math.min(n - 1, Math.floor((p[0] - x0) / w))); }, tap: function (x) { return 'col' + Math.max(0, Math.min(n - 1, Math.floor((x - x0) / w))); }, scrub: { y: ['col0', 'col0'] }, per: 999 });
      X.key('undo', '↩ Take one back', 30, 46, false, 'Take the last caller back', function () { if (!hist.length) { sound('no'); return; } d.c[hist.pop()] -= 1; q = null; sound('tick'); }, 4.2, 107); X.key('clear', 'Start over', 77, 34, false, 'Take all callers back', function () { d.c = d.c.map(function () { return 0; }); hist = []; q = null; sound('tick'); }, 4.2, 107);
      var open = function (end) { q = 0; tween(X, 1500, function (k) { q = k; X.draw(); }, end); };
      return {
        draw: function () {
          var s = '', i, j, L = left(), k = 0, show = q != null;
          s += show ? head(11, 36.2, 2, 0) + tx(14.4, 37.4, 'your guess', 3.4, '#9a6a3a', 'start') : tx(8, 37.4, L ? L + ' on the line' : 'all ten placed', 3.6, '#9a6a3a', 'start'); for (i = 0; i < L; i++) s += head(38 + i * 5.6, 35, 2.4, 10 - L + i, i ? 'happy' : 'wow');
          if (r.u) s += tx(92, 41.5, r.u, 3.7, '#7a4d22', 'end'); s += D.rect(x0 - 1, yb + rr + 0.5, 86, 0.9, '#a8642c', 0.4); for (i = 0; i < n; i++) s += D.rect(cx(i) - w / 2 + 0.4, 42.6, w - 0.8, yb + rr + 0.3 - 42.6, 'rgba(201,138,43,' + (i % 2 ? '.1' : '.18') + ')', 1) + tx(cx(i), yb + rr + 5.6, r.cols[i], 4.2);
          // amber on the left: what the child expects. mint rings on the right: what the callers really said
          for (i = 0; i < n; i++) for (j = 0; j < d.c[i]; j++) s += head(cx(i) - (show ? w * 0.22 : 0), yb - j * rr * 1.86, rr * (show ? 0.92 : 1), k++, 'happy');
          if (show) { k = 0; for (i = 0; i < n; i++) for (j = 0; j < r.real[i]; j++) { var t = Math.max(0, Math.min(1, q * 1.7 - k * 0.07)), y = 40 + (yb - j * rr * 1.86 - 40) * t * t; k += 1; if (t > 0) s += D.circ(cx(i) + w * 0.24, y, rr * 0.92, MINT, 'stroke="#066355" stroke-width=".4"') + D.circ(cx(i) + w * 0.24 - rr * 0.3, y - rr * 0.3, rr * 0.22, '#ffffff', 'opacity=".7"'); } s += D.circ(50, 36.2, 1.7, MINT) + tx(53, 37.4, 'what they really said', 3.4, '#066355', 'start'); }
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || q != null) return null; if (!left()) return KIND.expect.check(r, d) ? null : [82, 112]; for (var i = 0; i < n; i++) if (d.c[i] < r.real[i]) return [cx(i), 66]; return null; },
        miss: function () { open(function () { fx.shake(st, 0.6); }); X.say(r.one >= 0 ? 'Ten calls, one answer: ' + r.cols[r.one] + '. Always.' : 'You said they all agree. Look how they spread!'); X.later(5600, function () { q = null; X.say(X.askFor()); }); },
        win: function () { open(function () { M.tune(); fx.boom(st, 'confetti', 50, 66, { n: 40, colors: WHO }); }); X.say(r.one >= 0 ? 'Shortest poll in radio history.' : 'People are different. You planned for it.'); }
      };
    }
  };

  /* ================================================================ seats */
  // Where everything stands: at(i, j) chair j of group i, home(i) where its guest waits, k(i, p) how many chairs a finger at p has pulled out, of(p) the group under a finger.
  var geo = function (r) {
    var n = r.sol.length, cl = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, g = {}, H, s, a, sp, x0;
    if (r.as === 'list') { H = Math.min(12.4, 59.4 / n); s = Math.min(1.02, H / 11.2); g = { s: s, H: H, at: function (i, j) { return [31 + j * 6.4, 35.6 + H * (i + 1) - (H - 11.2 * s) / 2 - 3.4 * s]; }, home: function (i) { return [21.6, g.at(i, 0)[1]]; }, k: function (i, p) { return cl(Math.round((p[0] - 31) / 6.4) + 1, 0, r.most); }, of: function (p) { return cl(Math.floor((p[1] - 35.6) / H), 0, n - 1); } }; }
    else if (r.as === 'dots') { a = r.keys[0]; sp = Math.min(14, 60 / (r.keys[n - 1] - a + 1)); x0 = (r.name ? 46 : 50) - (r.keys[n - 1] - a) * sp / 2; g = { s: 0.68, sp: sp, x0: x0, dot: function (i, m) { return [x0 + (r.keys[i] - a) * sp, 43.8 - m * 4.1]; }, at: function (i, j) { return [x0 + (r.keys[i] - a) * sp, 60 + j * 4.6]; }, home: function (i) { return g.dot(i, 0); }, k: function (i, p) { return cl(Math.round((p[1] - 60) / 4.6) + 1, 0, r.most); }, of: function (p) { var b = 0; r.keys.forEach(function (v, i) { if (Math.abs(p[0] - x0 - (v - a) * sp) < Math.abs(p[0] - x0 - (r.keys[b] - a) * sp)) b = i; }); return b; } }; }
    else if (r.as === 'table') { H = Math.min(16.5, 55 / n); s = Math.min(0.92, H / 13); g = { s: s, H: H, y0: 39, at: function (i, j) { return [44.6 + j * 5.12, 39 + H * (i + 0.5) + 3 * s]; }, home: function (i) { return [37.6, 39 + H * (i + 0.5) + 3 * s]; }, k: function (i, p) { return cl(Math.round((p[0] - 44.6) / 5.12) + 1, 0, r.most); }, of: function (p) { return cl(Math.floor((p[1] - 39) / H), 0, n - 1); } }; }
    else g = { s: 0.86, at: function (i, j) { return [9.8 + (j % 10) * 8.9, 64.4 + Math.floor(j / 10) * 9.3]; }, home: function () { return [12, 49.6]; }, k: function (i, p) { return p[1] < 57 ? 0 : cl(Math.floor((p[1] - 57) / 9.3), 0, r.most / 10 - 1) * 10 + cl(Math.round((p[0] - 9.8) / 8.9) + 1, 0, 10); }, of: function () { return 0; } };
    return g;
  };
  var put = function (x, y, s, art) { return '<g transform="translate(' + nice(x) + ' ' + nice(y) + ') scale(' + nice(s) + ')">' + art + '</g>'; };
  // a folding chair, a guest (sit, stand, floor), a very long guest who lies over many chairs, a rubber duck with headphones, a potted plant. All stand on the seat line y
  var fold = function (x, y, s, w) { w = w || 2.7; return put(x, y, s, D.line(0.2 - w, -4.6, 0.2 - w, 3, '#7b3b1a', 0.6) + D.line(w - 0.2, -4.6, w - 0.2, 3, '#7b3b1a', 0.6) + D.rect(-w, -5.2, w * 2, 3.5, RUST, 0.8) + D.rect(-3, -0.2, 6, 1.5, '#a83420', 0.6)); };
  function guest(x, y, s, i, pose, mood, sw) {
    var c = WHO[(i + 4) % WHO.length], j = '#26355f', a = '', f = pose === 'floor', dy = f ? 1.7 : 0; sw = sw || 0;
    a += f ? D.line(-0.8, 1.9, -3.6, 2.6, j, 1.3) + D.line(0.8, 1.9, 3.6, 2.6, j, 1.3) + D.oval(-4, 2.2, 0.6, 1, '#ffffff') + D.oval(4, 2.2, 0.6, 1, '#ffffff') : D.line(-1, 0, -1.2 - sw, 2.5, j, 1.3) + D.line(1, 0, 1.2 + sw, 2.5, j, 1.3) + D.oval(-1.6 - sw, 2.9, 1, 0.55, '#ffffff', 'stroke="' + INK + '" stroke-width=".2"') + D.oval(1.6 + sw, 2.9, 1, 0.55, '#ffffff', 'stroke="' + INK + '" stroke-width=".2"');
    a += D.rect(-2.1, -4.8 + dy, 4.2, 5.4, c, 1.7) + (mood === 'wow' ? D.line(-1.9, -3.8 + dy, -3.9, -6.6 + dy, c, 1.1) + D.line(1.9, -3.8 + dy, 3.9, -6.6 + dy, c, 1.1) : D.line(-1.9, -3.8 + dy, -2.7, -1.2 + dy, P.dark(c, 0.18), 1.1) + D.line(1.9, -3.8 + dy, 2.7, -1.2 + dy, P.dark(c, 0.18), 1.1)) + head(0, -6.7 + dy, 2.15, i, mood); return put(x, y, s, a);
  }
  function nap(x, x1, y, s, i, done) { var c = WHO[(i + 4) % WHO.length], m = x + (x1 - x) * 0.42, h = 3.1 * s, t = y - 3.3 * s; return D.rect(m - s, t + 0.3 * s, x1 - m + 2.6 * s, h - 0.6 * s, '#26355f', 1.2 * s) + D.rect(x + 1.2 * s, t, m - x, h, c, 1.4 * s) + D.oval(x1 + 2 * s, t + 0.4 * s, 0.7 * s, 1.5 * s, '#ffffff', 'stroke="' + INK + '" stroke-width=".25"') + D.line(x + 2.4 * s, t + 1.3 * s, m - 1.2 * s, t + 1.3 * s, P.dark(c, 0.18), 1.1 * s) + head(x - 0.4 * s, y - 2.7 * s, 2.15 * s, i, done ? 'sleep' : 'wow'); }
  var duck = function (x, y, s) { return put(x, y, s, D.oval(-0.4, -1.5, 2.9, 1.9, '#ffd23f', 'stroke="#b98a10" stroke-width=".3"') + D.poly([[-3.2, -1.9], [-4, -3.5], [-2, -2.8]], '#ffd23f') + D.path('M-1.600 -1.900q1.400 1.700 2.800 0', 'none', 'stroke="#b98a10" stroke-width=".4"') + D.circ(1, -4.5, 1.8, '#ffd23f', 'stroke="#b98a10" stroke-width=".3"') + D.poly([[2.4, -4.9], [4.4, -4.3], [2.4, -3.6]], '#f07a1e') + D.circ(1.5, -4.9, 0.32, INK) + D.path('M-0.700 -4.500a1.750 1.900 0 0 1 3.400 -0.300', 'none', 'stroke="' + INK + '" stroke-width=".55"') + D.oval(0.3, -4.2, 0.6, 0.85, INK)); };
  var plant = function (x, y, s, i, v, mood) { var h = 1.8 + Math.max(0, Math.min(1, (v - 20) / 20)) * 4, a = D.line(0, -2.6, 0, -2.6 - h, '#3f7d3a', 0.5), k; for (k = 0; k < 3; k++) a += D.path('M0 ' + nice(-2.8 - h * (k + 1) / 3) + 'q' + (k % 2 ? -2.6 : 2.6) + ' -2.200 ' + (k % 2 ? -3 : 3) + ' 0.200q' + (k % 2 ? 1.4 : -1.4) + ' 1.200 ' + (k % 2 ? 3 : -3) + ' -0.200z', k % 2 ? '#58a84c' : '#6fbf5e'); return put(x, y, s, a + D.poly([[-2.3, -2.6], [2.3, -2.6], [1.7, 1.2], [-1.7, 1.2]], WHO[i % WHO.length], 'stroke="' + INK + '" stroke-width=".25"') + D.rect(-2.7, -3.3, 5.4, 1.1, P.dark(WHO[i % WHO.length], 0.15), 0.4) + D.circ(-0.8, -1, 0.32, INK) + D.circ(0.8, -1, 0.32, INK) + (mood === 'wow' ? D.oval(0, 0.1, 0.35, 0.5, INK) : D.path('M-0.600 -0.100q0.600 0.600 1.200 0', 'none', 'stroke="' + INK + '" stroke-width=".3"'))); };
  KIND.seats = {
    read: function (o, nm) {
      if (!/^(list|dots|table|words)$/.test(o.as) || !Array.isArray(o.vals) || o.vals.length < 3 || o.vals.length > 30 || !(o.trap >= 1)) fail('podpoll', nm + ' (seats) needs as, vals (3 to 30) and trap (a number of chairs)');
      var v = o.vals, h = {}, keys, sol, bad, most = o.as === 'words' ? 40 : o.as === 'dots' ? 8 : 10; v.forEach(function (q) { h[q] = (h[q] || 0) + 1; }); keys = Object.keys(h).map(Number).sort(function (a, b) { return a - b; });
      if (o.as === 'list') { sol = v.map(function () { return 1; }); bad = v.slice(); } else if (o.as === 'words') { sol = [v.length]; bad = [o.trap]; } else { sol = keys.map(function (q) { return h[q]; }); bad = keys.map(function (q) { return q * h[q]; }); }
      if (bad.reduce(function (a, b) { return a + b; }, 0) !== o.trap || bad.join() === sol.join()) fail('podpoll', nm + ': trap must be all the answers added up, and not the count'); if (Math.max.apply(null, bad.concat(sol)) > most) fail('podpoll', nm + ': one guest or one group can pull out ' + most + ' chairs at most'); if (o.as === 'list' ? v.length > 8 : sol.length > 5) fail('podpoll', nm + ': a list has 8 answers at most, a dot plot or a table 5 different ones');
      return { kind: 'seats', as: o.as, v: v, n: v.length, h: h, keys: o.as === 'dots' || o.as === 'table' ? keys : [], sol: sol, bad: bad, most: most, trap: o.trap, text: o.text || '', name: o.name || '' };
    },
    data: function (r) { return { k: r.sol.map(function () { return 0; }), n: 0 }; },
    say: function (r) { return r.as === 'list' ? 'Lead each guest to a chair. Chairs fold out as you pull.' : r.as === 'words' ? 'Lead the first plant across the floor. Chairs fold out as you go.' : 'Lead the first guest of each group. Pull out a chair for everyone in it.'; },
    ask: function () { return 'How many chairs do we need?'; },
    action: 'On air!',
    how: function (r) { return r.as === 'list' ? ['One guest, one answer. Lead them to a chair.', { at: 1, say: 'One long sweep seats the rest.' }] : ['Lead the first guest. Chairs fold out as you go.', { at: 1, say: 'Pull out one chair for every person.' }]; },
    lesson: function (r) {
      var c = r.sol, end = c.length; return r.as === 'list' ? ['This number is what one person said. One person, one chair.', { at: 1, say: 'It is the same for every answer, even for a 0.' }, { at: 9, say: r.n + ' answers, so ' + r.n + ' chairs. We never add the answers up.' }]
        : r.as === 'words' ? [r.n + ' plants were measured, one time each. So we need ' + r.n + ' chairs.', { at: 9, say: r.trap + ' is only how tall one of them is.' }]
        : [r.as === 'dots' ? 'Each dot is one person. ' + c[0] + ' of them said ' + r.keys[0] + ', so ' + c[0] + ' chairs.' : c[0] + ' callers said ' + r.keys[0] + '. That is ' + c[0] + ' people, so ' + c[0] + ' chairs.', { at: 1, say: 'Now ' + c[1] + ' people said ' + r.keys[1] + '. Pull out ' + c[1] + '.' }, { at: end + 5, say: c.join(' + ') + ' = ' + r.n + ' people, so ' + r.n + ' chairs.' }];
    },
    win: function (r) { return r.n + ' answers, so ' + r.n + ' observations.'; },
    why: function (r) { return r.as === 'words' ? 'That number is how tall, not how many. Count how many were measured.' : 'Do not add the answers up. Count how many answers there are.'; },
    steps: function (r, slip) { var g = geo(r); if (r.as === 'list' && !slip) return [{ drag: 'g0', toXY: g.at(0, 0) }, { drag: 'g1', toXY: g.at(r.n - 1, 0) }]; return (slip ? r.bad : r.sol).map(function (k, i) { return k ? { drag: 'g' + i, toXY: g.at(i, k - 1) } : null; }).filter(Boolean); },
    check: function (r, d) { return d.k.join() === r.sol.join(); }, trap: function (r, d) { return d.k.join() === r.bad.join(); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, g = geo(r), s0 = g.s, list = r.as === 'list', N = r.sol.length, q = null, wv = 0, hold = null, flip = 0, R = K.readout(X, 22, 109, 34, 13), base = [], sum = 0; r.sol.forEach(function (c) { base.push(sum); sum += c; });
      var live = function () { return X.started() && !X.won() && !st.locked; }, who = function (i, m) { return base[i] + m; };
      var set = function (i, k) { if (d.k[i] === k) return; sound(k > d.k[i] ? 'pop' : 'tick'); d.k[i] = k; d.n = d.k.reduce(function (a, b) { return a + b; }, 0); d.moved = d.n > 0; flip += 1; };
      // one see-through handle on every guest who can be led: for the finger, the arrow keys, the robot and the lesson's hand
      var grips = r.sol.map(function (c, i) { var sp = X.g(st.sprite({ id: 'g' + i, html: '<div style="width:100%;height:100%"></div>', w: 9.6, h: 9.6, x: g.home(i)[0], y: g.home(i)[1], z: 12, drag: 'free', label: r.as === 'words' ? 'The first plant. Lead it over the floor' : 'The guest who said ' + (list ? r.v[i] : r.keys[i]) + '. Lead them to a chair' })); sp.el.style.transition = 'opacity .2s'; sp.el.style.touchAction = 'none'; return sp; });
      var hang = function () { grips.forEach(function (sp, i) { var p = d.k[i] ? g.at(i, 0) : g.home(i); sp.x = p[0]; sp.y = p[1] - (r.as === 'dots' ? (d.k[i] ? 2 : 0) : 3 * s0); sp.el.style.setProperty('--x', sp.x.toFixed(3)); sp.el.style.setProperty('--y', sp.y.toFixed(3)); }); };
      var start = function (p) { if (!live()) return; X.wave += 1; q = null; wv = 0; X.say(X.askFor()); hold = { i: g.of(p), a: p, p: p, mode: '' }; hold.last = hold.i; X.draw(); };
      var move = function (p) {
        if (!hold || !live()) return; var dx = p[0] - hold.a[0], dy = p[1] - hold.a[1], i, b;
        if (!hold.mode) { if (list && Math.abs(dy) > g.H * 0.6 && Math.abs(dy) > Math.abs(dx)) hold.mode = 'sweep'; else if (Math.abs(dx) + Math.abs(dy) > 2.4) hold.mode = 'pull'; else return; }
        if (list && hold.mode === 'pull' && d.k[hold.i] <= 1 && Math.abs(p[1] - hold.a[1]) > g.H * 0.9) hold.mode = 'sweep';   // a finger that goes on down the row of first chairs takes everybody along
        hold.p = p; if (hold.mode === 'sweep') { b = g.of(p); for (i = Math.min(hold.last, b); i <= Math.max(hold.last, b); i++) set(i, 1); hold.last = b; } else set(hold.i, g.k(hold.i, p)); hang(); X.draw(); st.changed();
      };
      var end = function () { if (!hold) return; var h = hold, p = d.k[h.i] ? g.at(h.i, 0) : g.home(h.i); hold = null; st._pick(null); hang(); if (h.mode && d.k[h.i]) fx.boom(st, 'dust', p[0], p[1] + 2, { n: 5 }); else if (!h.mode && live()) fx.note(st, p[0] + 6, p[1] - 8, 'lead me!', RUST); X.draw(); };
      grips.forEach(function (sp, i) {
        var el = sp.el, at = function (e) { var u = st.toUnits(e.clientX, e.clientY); return [u.x, u.y]; }; el.addEventListener('pointerdown', function (e) { if (e.button > 0) return; start(at(e)); if (hold) { hold.i = hold.last = i; } }); el.addEventListener('pointermove', function (e) { if (hold) move(at(e)); }); ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, end); });
        el.addEventListener('keydown', function (e) { var by = /^Arrow(Right|Down)$/.test(e.key) ? 1 : /^Arrow(Left|Up)$/.test(e.key) ? -1 : 0; if (!by || !live()) return; e.preventDefault(); X.wave += 1; q = null; set(i, Math.max(0, Math.min(r.most, d.k[i] + by))); hang(); X.draw(); st.changed(); });
      });
      var floor = K.touch(st, { x: 5, y: r.as === 'dots' ? 29 : r.as === 'words' ? 56 : 35, w: 90, h: r.as === 'dots' ? 66 : r.as === 'words' ? 39 : 60, z: 8, on: live, start: start, value: function () { return 0; }, want: function (x, y) { move([x, y]); return null; }, set: function () {} }); if (floor) ['pointerup', 'pointercancel'].forEach(function (t) { floor.addEventListener(t, end); });
      hang();
      var air = function (then) { q = 0; tween(X, 1600, function (k) { q = k; X.draw(); }, then); }, ease = function (t) { return t * t * (3 - 2 * t); };
      var one = function (x, y, i, pose, mood, sw) { return r.as === 'words' ? plant(x, y, s0, i, r.v[i], mood) : guest(x, y, s0, i, pose, mood, sw); };
      var tag = function (x, y, t) { return D.circ(x, y, 1.75, MINT) + tx(x, y + 0.9, t, 2.4, '#ffffff'); };
      return {
        draw: function () {
          var s = '', top = '', i, j, m, p, run = 0, nums = X.teach >= 1 || X.help || X.won(), ghost = !X.won() && !X.solo && q == null && (X.teach >= 2 || X.help), L9, z9, t, k, c;
          X.go(X.started() ? [68, 109, 52, 13] : null, 'On air!');
          if (r.as === 'list') s += tx(50, 33.4, r.name, fitS(r.name, 84, 3.8), '#7a4d22');
          if (r.as === 'dots') { var a0 = r.keys[0], b0 = r.keys[N - 1]; s += D.rect(5.6, 53.2, 88.8, 41, '#ecd09a', 2) + D.line(g.x0 - 6, 46.2, g.x0 + (b0 - a0) * g.sp + 6, 46.2, INK, 0.6) + tx(g.x0 + (b0 - a0) * g.sp + 8, 51, r.name, 3.8, '#7a4d22', 'start'); for (i = a0; i <= b0; i++) s += D.line(g.x0 + (i - a0) * g.sp, 45.6, g.x0 + (i - a0) * g.sp, 47, INK, 0.5) + tx(g.x0 + (i - a0) * g.sp, 51.2, i, 4.4); }
          if (r.as === 'table') { s += tx(66, 34.6, r.name, fitS(r.name, 54, 3.8), '#7a4d22') + paper(5.6, 29.6, 26.4, 9.4 + g.H * N + 0.4) + tx(11.8, 35.6, 'answer', 3.1, '#7a4d22') + tx(24.6, 35.6, 'callers', 3.1, '#7a4d22') + D.line(18, 30, 18, 38.8 + g.H * N, 'rgba(58,20,32,.35)', 0.4); r.keys.forEach(function (v, k) { var y = 39 + k * g.H; s += D.line(5.8, y, 31.8, y, 'rgba(58,20,32,.35)', 0.4) + D.rect(33.4, y + 0.6, 61.4, g.H - 1.2, k % 2 ? '#f1dcb0' : '#ecd09a', 1.6) + tx(11.8, y + g.H / 2 + 2, v, 5.6) + tx(24.6, y + g.H / 2 + 2, r.h[v], 5.6, RUST); }); }
          if (r.as === 'words') { s += D.rect(5.4, 56, 89.2, 38.4, '#ecd09a', 2) + paper(19, 31, 74, 19); L9 = r.text.split('|'); z9 = Math.min.apply(null, L9.map(function (q9) { return fitS(q9, 69, 4.4); })); L9.forEach(function (q9, k, L) { s += tx(56, 42 + (k - (L.length - 1) / 2) * 6, q9, z9); }); }
          for (i = 0; i < N; i++) {
            k = d.k[i]; c = r.sol[i]; var led = hold && hold.i === i && hold.mode === 'pull', h0 = g.home(i), first = g.at(i, 0), out = '';
            if (list) { s += D.rect(5.8, 35.6 + g.H * i + 0.4, 88.6, g.H - 0.8, i % 2 ? '#f1dcb0' : '#ecd09a', 1.4) + D.poly([[14, first[1] - 5.4 * s0], [17.4, first[1] - 6 * s0], [14, first[1] - 3.4 * s0]], '#ffffff') + D.rect(6.6, 35.6 + g.H * i + 1, 8.6, g.H - 2, '#ffffff', 1.6, 'stroke="rgba(58,20,32,.3)" stroke-width=".3"') + tx(10.9, 35.6 + g.H * (i + 0.5) + Math.min(5, g.H * 0.56) * 0.36, r.v[i], Math.min(5, g.H * 0.56)); }
            if (ghost) for (j = k; j < c; j++) { p = g.at(i, j); s += D.rect(p[0] - 2.8 * s0, p[1] - 4.8 * s0, 5.6 * s0, 6.4 * s0, 'rgba(255,255,255,.35)', 1, 'stroke="' + RUST + '" stroke-width=".4" stroke-dasharray="1.100 .800"'); }
            if (ghost && !k && !led && list && X.teach >= 2 && i === d.k.indexOf(0)) s += D.arrow(h0[0] + 2.8, h0[1] - 2 * s0, first[0] - 2.6, first[1] - 2 * s0, RUST, 0.7);
            for (j = 0; j < k; j++) { p = g.at(i, j); s += fold(p[0], p[1], s0, list ? 3 : 2.7); }
            // dots are guests, seen from far away. Whoever has left leaves a ring, so the plot can still be read
            if (r.as === 'dots') for (m = 0; m < c; m++) { p = g.dot(i, m); var gone = m ? q != null && m < k && q * 1.7 - who(i, m) * 0.68 / r.n > 0 : k > 0 || led; s += gone ? D.circ(p[0], p[1], 1.8, 'rgba(255,255,255,.5)', 'stroke="' + RUST + '" stroke-width=".5"') : head(p[0], p[1] - (q != null && q < 1 && m >= k ? Math.abs(Math.sin(q * 16 + m)) * 0.8 : 0), 1.85, who(i, m), q != null && m >= k ? 'wow' : 'happy'); }
            // the one who is led, then everybody else of the group once we are on air
            var hop = function (id) { return wv ? -(r.as === 'dots' ? 1.4 : 2.4) * s0 * Math.max(0, Math.sin(wv * 12 - id * 0.55)) : 0; };
            if (led) { p = hold.p; if (r.as === 'dots') out += guest(first[0], Math.max(first[1] - 5, Math.min(g.at(i, r.most - 1)[1], p[1])), s0, who(i, 0), 'stand', 'happy', flip % 2 ? 0.7 : -0.4); else if (r.as === 'words') { p = k ? g.at(i, k - 1) : h0; out += one(p[0], p[1] - 0.6, 0, 'stand', 'happy'); } else out += one(Math.max(h0[0], Math.min(g.at(i, r.most - 1)[0], p[0])), first[1], who(i, 0), 'stand', list && k > 3 ? 'wow' : 'happy', flip % 2 ? 0.7 : -0.4); }
            else if (list && q != null && k > 1) { t = ease(Math.min(1, Math.max(0, q * 1.3 - i * 0.03))); p = g.at(i, k - 1); out += nap(first[0], first[0] + (p[0] - first[0]) * t, first[1], s0, i, t >= 1) + (t >= 1 && k > 3 ? tx(first[0] + 1, first[1] - 5.4 * s0, 'z z z', 3.2, '#7a5bb0', 'start') : ''); }
            else if (k) { out += one(first[0], first[1] + hop(who(i, 0)), who(i, 0), 'sit', 'happy'); if (list && q != null && q * 1.5 > 0.2 + i * 0.16) { p = [first[0] + 6.4, first[1] - 6.6 * s0]; out += '<g' + (fx.calm || q === 1 ? '' : ' opacity="' + nice(Math.min(1, (q * 1.5 - 0.2 - i * 0.16) * 6)) + '"') + '>' + D.poly([[p[0] + 1, p[1] - 1], [p[0] - 2.4, p[1] + 1.4], [p[0] + 1, p[1] + 1.8]], '#ffffff') + D.rect(p[0], p[1] - 2.9, 19, 6, '#ffffff', 2.4) + tx(p[0] + 9.5, p[1] + 1.4, 'I said ' + r.v[i], 3.7) + '</g>'; } }
            else if (list && q != null) { t = Math.min(1, q * 1.8); out += t < 0.7 ? guest(h0[0] + (first[0] - h0[0]) * t / 0.7, h0[1], s0, i, 'stand', 'happy', Math.sin(t * 30) * 0.8) : guest(first[0], first[1], s0, i, 'floor', 'wow'); }
            else if (r.as !== 'dots') out += one(h0[0], h0[1], who(i, 0), 'stand', q != null ? 'wow' : 'happy');
            if (q != null && !list) {
              for (m = 1; m < c; m++) { t = Math.max(0, Math.min(1, q * 1.7 - who(i, m) * 0.68 / r.n)); if (!t) continue; if (m >= k) { if (r.as === 'table') out += guest(h0[0] - 1.5 + (m % 3) * 2.2, h0[1] + 1 + (m % 2) * 1.4, s0 * 0.8, who(i, m), 'stand', 'wow'); else if (r.as === 'words') out += plant(9.8 + (m % 10) * 8.9, 64.4 + Math.floor(m / 10) * 9.3 + 1, s0, m, r.v[m], 'wow'); continue; }
                p = g.at(i, m); var f0 = r.as === 'dots' ? g.dot(i, m) : r.as === 'table' ? [24.6, p[1]] : [-6, p[1]], e = ease(t); out += one(f0[0] + (p[0] - f0[0]) * e, f0[1] + (p[1] - f0[1]) * e - Math.sin(e * 3.14) * 4 + (t >= 1 ? hop(who(i, m)) : 0), who(i, m), t < 1 ? 'stand' : 'sit', t < 1 ? 'wow' : 'happy'); }
              for (j = c; j < k; j++) { t = Math.max(0, Math.min(1, q * 2 - 0.7 - (j - c) * Math.min(0.04, 0.29 / (k - c)))); if (t) { p = g.at(i, j); out += duck(p[0], p[1] - (1 - t * t) * 40, s0); } }
            }
            s += out; if (nums && (q == null || X.won())) for (j = 0; j < k; j++) { p = g.at(i, j); top += tag(p[0] + 2.9 * s0, p[1] - (list ? 6.4 : 1.2) * s0, run + j + 1); } run += k;
          }
          V.set(s + top); if (X.won()) R.set(r.n, 'observations', 5.4); else R.set(d.n, d.n === 1 ? 'chair' : 'chairs', 5.4);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || q != null || hold) return null; for (var i = 0; i < N; i++) if (d.k[i] !== r.sol[i]) { var p = d.k[i] ? g.at(i, 0) : g.home(i); return [p[0] + 1.5, p[1] + 3]; } return null; },
        miss: function () {
          var over = 0, long = 0, bare = -1; d.k.forEach(function (k, i) { if (k > r.sol[i]) { over += k - r.sol[i]; long = Math.max(long, k); } else if (k < r.sol[i] && bare < 0) bare = i; });
          air(function () { sound(over && !list ? 'toot' : 'no'); fx.shake(st, 0.6); if (list && bare >= 0) fx.boom(st, 'dust', g.at(bare, 0)[0], g.at(bare, 0)[1] + 2, { n: 12 }); });
          X.say(r.as === 'words' && d.n === r.trap ? 'That is how tall, not how many. Now ' + over + ' ducks are here.' : list ? (long ? 'One guest on ' + long + ' chairs? That is a nap, not an interview.' : r.v[bare] === 0 ? 'Said 0 and still showed up. 0 is an answer too!' : 'Somebody sits on the floor. Every answer needs a chair.') : over ? (over === 1 ? 'A duck took the empty chair.' : over + ' ducks took the empty chairs.') + ' Ducks did not answer the poll.' : 'No chair for some of them. Every ' + (r.as === 'dots' ? 'dot is a person.' : r.as === 'words' ? 'plant is one observation.' : 'caller needs one.'));
          X.later(6200, function () { q = null; X.say(X.askFor()); });
        },
        win: function () { hold = null; air(function () { M.tune(); fx.boom(st, 'confetti', 50, 66, { n: 40, colors: WHO }); tween(X, 1500, function (k) { wv = k < 1 ? k : 0; X.draw(); }); }); X.say(r.as === 'words' ? r.n + ' plants, all ears. Best audience ever.' : 'One chair each. Welcome to the show!'); }
      };
    }
  };

  /* ================================================================ label */
  KIND.label = {
    read: function (o, nm) { ['what', 'unit', 'how'].forEach(function (k) { if (!Array.isArray(o[k]) || o[k].length !== 2) fail('podpoll', nm + ' (label) needs two choices for ' + k); }); if (!o.nums) fail('podpoll', nm + ' (label) needs nums'); return { kind: 'label', nums: o.nums, c: { what: o.what, unit: o.unit, how: o.how }, wild: o.wild || '' }; },
    data: function () { return { what: '', unit: '', how: '' }; },
    say: function () { return 'Drag a card into each blank. A number alone says nothing.'; },
    ask: function (r) { return 'The notes say only ' + r.nums + '. Finish the report.'; },
    action: 'Read it out',
    how: function () { return ['The report has three blanks: what, unit and how.', 'Drag a card into each one. The picture shows what listeners see.']; },
    lesson: function (r) { return ['A number alone could be miles, spoons or years.', 'Say what it is: ' + r.c.what[0][0] + '. Say the unit: ' + r.c.unit[0][0] + '.', 'And say how it was measured: with a ' + r.c.how[0][0] + '.']; },
    win: function (r) { return 'What was measured, the unit, and how. Now the numbers mean something.'; },
    why: function (r) { var n = r.nums.split(',')[0]; return n.charAt(0).toUpperCase() + n.slice(1) + ' of what? A report needs the unit too.'; },
    steps: function (r, slip) { var o = [{ drag: 'what0', to: 'zwhat' }]; if (!slip) o.push({ drag: 'unit0', to: 'zunit' }); o.push({ drag: 'how0', to: 'zhow' }); return o; },
    check: function (r, d) { return d.what === 'what0' && d.unit === 'unit0' && d.how === 'how0'; }, trap: function (r, d) { return d.what === 'what0' && !d.unit && d.how === 'how0'; }, ready: function (r, d) { return !!(d.what || d.unit || d.how); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, Z = {}, live = X.teach > 0, aired = false, grow = 1, NAME = { what: 'what', unit: 'unit', how: 'how' }, Y = { what: 62.4, unit: 73.4, how: 84.4 };
      var tray = st.zone({ id: 'tray', x: 1.5, y: 98.8, w: 97, h: 24.2, look: 'ghost', layout: 'grid', cols: 3, rows: 2, pad: 0.6, label: 'Cards', showLabel: false }); ['what', 'unit', 'how'].forEach(function (k) { Z[k] = st.zone({ id: 'z' + k, x: 19, y: Y[k], w: 42, h: 10, look: 'ghost', capacity: 1, swap: true, accepts: k, label: NAME[k], showLabel: false }); });
      if (X.step() < 2) [tray, Z.what, Z.unit, Z.how].forEach(function (z) { z.el.style.visibility = 'hidden'; });
      var ids = K.mix(['what0', 'what1', 'unit0', 'unit1', 'how0', 'how1'], 'lab' + X.index + r.nums); ids.forEach(function (id) { var k = id.slice(0, -1), t = r.c[k][+id.slice(-1)][0]; X.g(st.sprite({ id: id, kind: k, html: plate(t, 28), w: 31, h: 9.8, z: 12, drag: true, zone: 'tray', label: t })); });
      st.on('change', function () { var ch = false; ['what', 'unit', 'how'].forEach(function (k) { var v = Z[k].sprites[0] ? Z[k].sprites[0].id : ''; if (v !== d[k]) { d[k] = v; ch = true; } }); if (!ch) return; d.moved = true; X.wave += 1; aired = false; sound('pop'); X.say(X.askFor()); X.draw(); var to = scale(), a = grow; tween(X, 400, function (q) { grow = a + (to - a) * q; X.draw(); }); });
      var scale = function () { return d.unit ? r.c.unit[+d.unit.slice(-1)][1] : 1; };
      return {
        begin: function () { [tray, Z.what, Z.unit, Z.how].forEach(function (z) { z.el.style.visibility = ''; }); },
        draw: function () {
          var s = '', on = live || aired || X.help || X.won(), wt = d.what ? r.c.what[+d.what.slice(-1)] : null, sc = on ? (fx.calm ? scale() : grow) : 1, g = P.grad(['#bfe6f2', '#eaf7f3']), size = 15 * (sc > 1 ? Math.min(3.6, Math.pow(sc, 0.36)) : Math.max(0.2, Math.pow(sc, 0.5))), i;
          // what the listeners picture at home
          s += g.def + '<clipPath id="ppl"><rect x="7" y="33" width="86" height="27" rx="2"/></clipPath><g clip-path="url(#ppl)">' + D.rect(7, 33, 86, 27, g.url) + D.rect(7, 55, 86, 5, '#8fbf6a') + P.house(80, 56.4, 1, '#ffe3b8', '#c2452d') + P.tree(20, 56.6, 0.7);
          if (wt && on) s += D.pic(wt[1], 50, 56.6 - size * 0.44, size) + (d.unit && sc < 0.5 ? D.circ(50, 54, 5.4, 'none', 'stroke="' + RUST + '" stroke-width=".8"') + D.line(54, 58, 58, 62, RUST, 1.2) : '') + (d.how ? D.pic(r.c.how[+d.how.slice(-1)][1], 64, 51.4, 8.6) : '');
          if (wt && on && !d.unit) s += ['miles?', 'spoons?', 'years?'].map(function (t, j) { return D.oval([30, 71, 50][j], [40, 39.6, 37][j], 8.4, 3.4, '#ffffff') + tx([30, 71, 50][j], [41.2, 40.8, 38.2][j], t, 3.5, RUST); }).join('');
          if (!wt || !on) s += D.oval(50, 45, 25, 7, '#ffffff', 'opacity=".9"') + tx(50, 46.4, wt ? 'they imagine...' : r.nums.split(',')[0] + '... what?', fitS(r.nums.split(',')[0] + '... what?', 42, 4.2), RUST);
          s += '</g>' + D.rect(7, 33, 86, 27, 'none', 2, 'stroke="#c98a2b" stroke-width=".5"') + (X.won() ? '' : D.rect(8, 54.4, 34, 4.8, 'rgba(255,255,255,.86)', 1.2) + tx(25, 57.9, 'listeners at home', 3.2, '#6b4a2a'));
          // the report card with its three blanks
          s += paper(6.4, 61.2, 87.2, 33.6, '#fffdf6'); ['what', 'unit', 'how'].forEach(function (k) { s += tx(17.4, Y[k] + 6.4, NAME[k], 4, '#9a6a3a', 'end') + D.rect(19, Y[k], 42, 10, d[k] ? '#ffe9b8' : 'rgba(217,72,43,.07)', 2, 'stroke="' + (d[k] ? AMBER : RUST) + '" stroke-width=".5"' + (d[k] ? '' : ' stroke-dasharray="1.600 1.200"')); });
          var L = r.nums.split(','), u = d.unit ? r.c.unit[+d.unit.slice(-1)][0] : ''; s += D.rect(64, 63, 28, 30, '#4a2a20', 2) + tx(78, 68.4, 'data', 3.4, '#ffd98a'); L.slice(0, 4).forEach(function (t, j) { var line = t.trim() + (u ? ' ' + u : ''); s += L.length === 1 ? lines(78, 78, line, 25, 4.8, '#ffffff') : tx(78, 75 + j * (L.length > 3 ? 5 : 6.4), line, fitS(line, 25, 5), '#ffffff'); });
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; var k = ['what', 'unit', 'how'].filter(function (z) { return d[z] !== z + '0'; })[0]; if (!k) return null; var sp = st.sprites[k + '0']; return [sp.x, sp.y]; },
        miss: function () { aired = true; grow = scale(); fx.shake(st, 0.8); X.say(!d.unit ? 'Listeners call in: ' + r.nums.split(',')[0] + ' what? Nobody knows.' : !d.what ? 'Numbers of what? The report must say.' : !d.how ? 'How did you measure it? Fill that blank.' : d.unit !== 'unit0' ? (r.wild || 'That unit makes it a monster.') : d.what !== 'what0' ? 'Those numbers do not fit that.' : 'You cannot measure that with that.'); X.later(5600, function () { aired = false; X.say(X.askFor()); }); },
        win: function () { grow = 1; M.tune(); fx.boom(st, 'confetti', 50, 58, { n: 40, colors: WHO }); fx.punch(st, 50, 60, 1.06); X.say(X.index === X.total - 1 ? 'A report you could frame.' : 'Clear as a bell. Everyone pictures the same thing.'); }
      };
    }
  };

  S.shell.add('podpoll', function (spec) {
    var of = function (f, more) { return function (G) { var v = KIND[G.r.kind][f]; return typeof v === 'function' ? v(G.r, more) : v; }; };
    return K.build('podpoll', spec, {
      picks: ['🎙️', '🦔', '🧀', '🌋', '🛸', '🦖'], pickKey: 'covers', pickLabel: 'Pick this cover', lines: ['Pick the cover of your podcast.', 'Mic check. Tap it 3 times.'], intro: 'Pick the cover of your podcast. Then check the mic!', host: '🎙️', hostLabel: 'Your co-host', emoji: '🎙️', done: 'That was a great episode.', last: 'Last question tonight. No help this time.', askSize: 4, cheerAt: [50, 40],
      like: function (r, o) { return (o.kind || r.kind) + (o.goal || o.as || '') + (r.kind === 'expect' && r.one >= 0 ? '-one' : ''); },   // answers that spread out and one answer for everybody are opposite jobs
      read: function (o, name, spec) { var k = KIND[o.kind || spec.kind]; if (!k) fail('podpoll', name + ' needs kind: ' + Object.keys(KIND).join(', ')); return k.read(o, name); },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: of('lesson'), how: of('how'), steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { var f = KIND[r.kind].ready; return f ? f(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 72, 3, true), TN = K.view(X, 22, -1, 50, 9.4, 3, true), taps = 0, wob = 0, M = { tune: function () { sound('toot'); } };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 60, x: 50, y: 60, label: 'The microphone', hand: [60, 66], onTap: function (n) { taps = n; fx.note(st, 72, 44, ['one', 'two', 'cheese!'][n - 1], AMBER); fx.boom(st, 'ring', 50, 54, { colors: [RUST] }); wob = 1; (function sh() { wob *= 0.82; X.draw(); if (wob > 0.06 && !fx.calm) X.sk.after(40, sh); })(); } });
        // a red telephone on the desk, in the rounds that leave room for it. It is always Gary
        var free = /^(build|load)$/.test(X.r.kind), said = '', calls = 0, TEL = free ? K.view(X, 0, 98, 100, 26, 3) : null; if (free) X.g(st.sprite({ id: 'gary', html: '<div class="lk-hot"></div>', w: 24, h: 16, x: 16, y: 111, z: 9, label: 'The telephone', tap: function () { if (!X.started() || X.won()) return; said = GARY[calls++ % GARY.length]; sound('ding'); X.draw(); } }));
        var phone = function () { var s = D.oval(16, 118.6, 10, 1.4, 'rgba(0,0,0,.35)') + D.path('M8 118q0 -8 4 -10h8q4 2 4 10z', '#c22f24', 'stroke="#7d1a12" stroke-width=".6"') + '<g' + (said && !fx.calm ? ' class="k-shake"' : '') + '>' + D.path('M5.500 107.500q0 -4.500 10.500 -4.500t10.500 4.500v2.200h-5.400v-2q-5 -1.600 -10.200 0v2h-5.400z', '#e0483a', 'stroke="#7d1a12" stroke-width=".6"') + '</g>' + D.circ(16, 113.6, 3.4, '#ffe9c4', 'stroke="#7d1a12" stroke-width=".5"'); for (var i = 0; i < 8; i++) s += D.circ(16 + 2.2 * Math.cos(i * 0.785), 113.6 + 2.2 * Math.sin(i * 0.785), 0.42, '#7d1a12'); if (said) s += D.path('M31 110l5 -2.400v4.800z', '#fff6e2') + D.rect(35, 104, 60, 11.6, '#fff6e2', 2.4) + lines(65, 109.8, said, 55, 3.9, INK); else s += tx(33, 112.4, 'line 1: Gary', 3.4, '#d9a57e', 'start'); TEL.set(s); };
        var H = KIND[X.r.kind].scene(X, M, V), draw = H.draw, win = H.win;
        H.draw = function () {
          // the town out of the window: every episode that works switches on one more house
          var s = '', i, n = X.index + (X.won() ? 1 : 0), x; if (X.started()) { for (i = 0; i < 5; i++) { x = 27 + i * 9.4; s += P.tower(x, 7.6, 7.4, 5.4 + (i * 7 % 3), i < n ? '#a8513f' : '#4b1b27', i < n ? 1 : 0, 3 + i); } s += D.rect(22, 7.4, 50, 0.6, '#2a0c12'); } TN.set(s);
          if (X.started()) { if (free) phone(); draw(); return; }
          var o = '', w; for (i = 0; i < 42; i++) { w = 2 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.31)) * (4 + taps * 7) * (1 + wob); o += D.rect(9 + i * 1.98, 61 - w, 1.1, w * 2, i % 3 ? '#f0c97c' : '#e2a94a', 0.5); }
          o += P.glow(50, 54, 26, '#ffcf6b', 0.7) + '<g transform="rotate(' + nice(wob * 9) + ' 50 84)">' + D.rect(48.6, 70, 2.8, 16, '#6b4a3a', 1) + D.oval(50, 86.6, 11, 2.6, '#4a2a20') + D.path('M36 52v6a14 14 0 0 0 28 0v-6', 'none', 'stroke="#6b4a3a" stroke-width="2.200"') + D.rect(39, 32, 22, 36, '#c9cfd8', 11, 'stroke="#6b7480" stroke-width=".8"'); for (i = 0; i < 6; i++) o += D.line(41, 40 + i * 4, 59, 40 + i * 4, '#7f8895', 0.9); o += D.rect(38.4, 54.6, 23.2, 5, RUST, 1.4) + (X.step() ? D.pic(X.pick(), 50, 45, 12) : '') + '</g>' + tx(50, 92.8, X.step() ? ['Is this thing on?', 'one...', 'one, two...', ''][taps] : 'Season 1. Zero listeners.', 3.8, '#9a6a3a');
          V.set(o);
        };
        H.win = function () { win(); if (X.index === X.total - 1) fx.finale(X, [AMBER, '#3ddbc0', '#ffffff']); };
        return H;
      }
    });
  });
})();
