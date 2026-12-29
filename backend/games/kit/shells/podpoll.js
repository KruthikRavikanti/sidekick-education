/* Sidekick game shell: podpoll. Podcast Poll, a late-night show that asks its listeners odd questions (grade 6). It sits on core.js, look.js, pieces.js.
   The round key `kind` picks what the hands do, so one game may mix them:
     kind: "build"   Roll the two halves of a question until it does its job, then put it on air and watch the answers land.
                     { what: ["How many pets"], who: ["do I have?", "do our listeners have?"], data: [[2, [0, 1, 1, 3, 6]]], cols: [[0, 1, 2, 3, 4, 5, 6]], goal: "many", start: [0, 1], trap: [0, 0], units: ["pets"] }
                     data[what][who]: one number (everybody says the same) or a list (the answers vary). goal: "many" or "one"
     kind: "load"    Four question tapes. Load the two that need a poll into the deck. { tapes: [["How tall is this door?", "7 feet"], ["How tall are the players?"], ...], trap: [0, 1] }
                     a tape with a second text has just that one answer. trap: the two tapes a child with the slip loads
     kind: "expect"  Ten callers are on the line. Drop each one on the answer you expect. { cols: [0, 1, 2, 3, 4, 5, 6], u: "pets", real: [2, 3, 2, 1, 1, 0, 1], trap: [0, 10, 0, 0, 0, 0, 0] }
                     real: how many callers really say each answer. All in one column means the question has one answer
     kind: "seats"   Set out one chair for every answer. { as: "list" | "dots" | "table" | "words", vals: [5, 7, 7, 8], trap: 27, text: "..." }   trap: how many chairs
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
  KIND.seats = {
    read: function (o, nm) { if (!/^(list|dots|table|words)$/.test(o.as) || !Array.isArray(o.vals) || !o.vals.length || o.vals.length > 30 || !(o.trap >= 1 && o.trap <= 50) || o.trap === o.vals.length) fail('podpoll', nm + ' (seats) needs as, vals (up to 30) and trap (1 to 50, not the count)'); return { kind: 'seats', as: o.as, v: o.vals, n: o.vals.length, trap: o.trap, text: o.text || '', of: o.of || 'answers', name: o.name || '' }; },
    data: function () { return { n: 0 }; },
    say: function () { return 'Set out one chair for every answer. Drag across the floor or use the keys.'; },
    ask: function () { return 'How many chairs do we need?'; },
    action: 'Let them in',
    how: function () { return ['Up here are the answers. One guest gave each of them.', 'Each press sets out one more chair for a guest.']; },
    lesson: function (r) { var h = {}, k; r.v.forEach(function (v) { h[v] = (h[v] || 0) + 1; }); k = Object.keys(h).map(Number).sort(function (a, b) { return a - b; }); var c = k.map(function (q) { return h[q]; }); return r.as === 'list' ? ['Every number came from one person.', 'Do not add the numbers. Count them: there are ' + r.n + '.', r.n + ' answers need ' + r.n + ' chairs.'] : r.as === 'words' ? [r.n + ' were measured, one time each.', 'That makes ' + r.n + ' observations. Set ' + r.n + ' chairs.'] : [r.as === 'dots' ? 'Each dot is one person. The numbers below are their answers.' : 'The bottom row says how many people gave each answer.', c.join(' + ') + ' = ' + r.n + ' people.', 'So we need ' + r.n + ' chairs.']; },
    win: function (r) { return r.n + ' answers, so ' + r.n + ' observations.'; },
    why: function () { return 'Do not add the answers up. Count how many answers there are.'; },
    steps: function (r, slip) { var v = slip ? r.trap : r.n, o = []; if (v >= 10) o.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) o.push({ tap: 'one', times: v % 10 }); return o; },
    check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, q = null, at = function (i) { return [9 + (i % 10) * 8.8, 61.6 + Math.floor(i / 10) * 7.6]; }, R = K.readout(X, 50, 107, 19, 11.6), hist = function () { var h = {}; r.v.forEach(function (v) { h[v] = (h[v] || 0) + 1; }); return h; };
      var by = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 50) { sound('no'); return; } d.n = v; d.moved = true; q = null; sound(dv > 0 ? 'pop' : 'tick'); }; };
      X.key('tenLess', '− 10', 12, 18, false, 'Ten less', by(-10), 4.4, 107); X.key('oneLess', '− 1', 31, 17, false, 'One less', by(-1), 4.4, 107); X.key('one', '+ 1', 69, 17, false, 'One more', by(1), 4.4, 107); X.key('ten', '+ 10', 88, 18, false, 'Ten more', by(10), 4.4, 107);
      K.touch(st, { x: 5, y: 56, w: 90, h: 39, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x, y) { var row = Math.max(0, Math.min(4, Math.floor((y - 57) / 7.6))), c = Math.max(0, Math.min(10, Math.ceil((x - 5.1) / 9))); return row * 10 + c; }, set: function (v) { d.n = v; d.moved = true; q = null; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      var enter = function (end) { q = 0; tween(X, 1500, function (k) { q = k; X.draw(); }, end); };
      return {
        draw: function () {
          var s = '', i, n = r.v.length, h = hist(), keys = Object.keys(h).map(Number).sort(function (a, b) { return a - b; }), show = X.teach >= 2 || X.help || X.won(), x;
          if (r.as !== 'dots') s += tx(50, 33.8, r.name, fitS(r.name, 84, 3.6), '#9a6a3a');
          if (r.as === 'list') r.v.forEach(function (v, j) { var per = Math.min(n, 10), row = Math.floor(j / 10), w = Math.min(10, 84 / per); x = 50 + (j % 10 - (Math.min(per, n - row * 10) - 1) / 2) * w; s += paper(x - w / 2 + 0.5, 36.4 + row * 9.4, w - 1, 8.4) + tx(x, 42.6 + row * 9.4, v, 5) + (show ? D.circ(x + w / 2 - 1.6, 37 + row * 9.4, 1.7, MINT) + tx(x + w / 2 - 1.6, 37.9 + row * 9.4, j + 1, 2.4, '#ffffff') : ''); });
          if (r.as === 'dots') { var a = keys[0], b = keys[keys.length - 1], top = Math.max.apply(null, keys.map(function (q) { return h[q]; })), up = Math.min(4.1, 15.6 / Math.max(1, top - 1)), sp = Math.min(13, 58 / (b - a + 1)), x0 = (r.name ? 44 : 50) - (b - a) * sp / 2; s += D.line(x0 - 5, 49.6, x0 + (b - a) * sp + 5, 49.6, INK, 0.6) + tx(x0 + (b - a) * sp + 7, 54, r.name, 3.6, '#7a4d22', 'start'); for (i = a; i <= b; i++) { s += D.line(x0 + (i - a) * sp, 49, x0 + (i - a) * sp, 50.4, INK, 0.5) + tx(x0 + (i - a) * sp, 54.2, i, 4.2); for (var j = 0; j < (h[i] || 0); j++) s += D.circ(x0 + (i - a) * sp, 47 - j * up, up * 0.46, RUST); } }
          if (r.as === 'table') { var cw = Math.min(16, 54 / keys.length), tx0 = 66 - cw * keys.length / 2; s += paper(tx0 - 32, 36, 32 + cw * keys.length, 15.6) + D.line(tx0 - 32, 43.8, tx0 + cw * keys.length, 43.8, 'rgba(58,20,32,.35)', 0.4) + tx(tx0 - 30, 41.4, 'answer', 3.4, '#9a6a3a', 'start') + tx(tx0 - 30, 49.2, 'how many callers', 3.2, '#9a6a3a', 'start'); keys.forEach(function (v, k) { s += D.line(tx0 + k * cw, 36, tx0 + k * cw, 51.6, 'rgba(58,20,32,.35)', 0.4) + tx(tx0 + (k + 0.5) * cw, 41.8, v, 4.6) + tx(tx0 + (k + 0.5) * cw, 49.6, h[v], 4.6, RUST); }); }
          if (r.as === 'words') { s += paper(12, 36, 76, 16); var L9 = r.text.split('|'), z9 = Math.min.apply(null, L9.map(function (t) { return fitS(t, 71, 4.2); })); L9.forEach(function (t, k, L) { s += tx(50, 45.4 + (k - (L.length - 1) / 2) * 5.4, t, z9); }); }
          // the studio floor: ten chairs in a row, then the next row
          s += D.rect(5, 56.4, 90, 38.4, '#e9c98f', 2.4) + D.rect(5, 56.4, 90, 1, '#c98a2b', 0.5); for (i = 1; i <= 5; i++) if (d.n >= i * 10) s += tx(94.6, 62.6 + (i - 1) * 7.6, i * 10, 2.7, '#7a4a1c', 'end'); if (!d.n) s += tx(50, 77, 'empty floor', 4.4, '#b0834a');
          var seated = q == null ? 0 : Math.floor(q * n + 1e-6), wide = Math.min(d.n, 50); for (i = 0; i < wide; i++) { var c = at(i); s += chair(c[0], c[1], q === 1 && i >= n ? '#b9a58a' : RUST); if (i < seated) s += D.path('M' + nice(c[0] - 2.6) + ' ' + nice(c[1] + 2) + 'q0 -4.200 2.600 -4.200t2.600 4.200z', WHO[i % 10]) + head(c[0], c[1] - 3.1, 1.75, i) + tx(c[0], c[1] + 1.8, r.v[i], 2.6, '#ffffff'); }
          for (i = d.n; i < seated; i++) { var e = at(i); s += D.path('M' + nice(e[0] - 2.6) + ' ' + nice(e[1] + 2.6) + 'q0 -4.200 2.600 -4.200t2.600 4.200z', WHO[i % 10]) + head(e[0], e[1] - 2.4, 1.75, i, 'wow') + tx(e[0], e[1] + 2.4, r.v[i], 2.6, '#ffffff'); }
          if (q === 1 && d.n > n) s += D.rect(52, 85, 40, 7.4, INK, 2) + tx(72, 90.1, d.n - n + ' empty', 4.6, '#ffd98a');
          V.set(s); R.set(d.n, d.n === 1 ? 'chair' : 'chairs', 5.4);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || q != null || d.n === r.n) return null; var up = d.n < r.n, big = Math.abs(d.n - r.n) >= 10; return [up ? (big ? 89 : 71) : big ? 14 : 33, 112]; },
        miss: function () { var over = d.n > r.n; enter(function () { if (over) { sound('no'); fx.fly(st, '🌵', [2, 80], [98, 84], { size: 8, high: 5, ms: 1500, spin: 720 }); } else fx.shake(st, 0.8); }); X.say(over ? (d.n === r.trap ? (r.as === 'words' ? 'That is how tall, not how many. ' : 'You added the answers. ') : '') + 'So many empty chairs. Awkward.' : 'Somebody is standing. Every answer needs a chair.'); X.later(5600, function () { q = null; X.say(X.askFor()); }); },
        win: function () { enter(function () { M.tune(); fx.boom(st, 'confetti', 50, 72, { n: 40, colors: WHO }); }); X.say('One chair each. Welcome to the show!'); }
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
    why: function (r) { return r.nums.split(',')[0] + ' of what? A report needs the unit too.'; },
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
