/* Sidekick game shell: stickers. Sticker Shop. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   The cows lost their spots (the rain washed them off), and now they want stickers. All cows want the same number. How many is that in all?
   Pull stickers off the rolls by hand: the finger takes hold of the end and pulls out strips of ten, single stickers, and sheets of a hundred.
     sheets: [4, 23]               4 cows want 23 each. Pull out 4 x 23. Ten singles snap into a strip when the finger lets go, and ten strips
                                   into a sheet, so regrouping happens in the picture.                       trap: 82 (the new strip forgotten)
     sheets: [4, 23], parts: true  The rows stay apart and nothing snaps: 4 lots of 20 on the strips roll, 4 lots of 3 on the singles roll.
                                   When it is right the singles snap and 80 + 12 becomes 92.                 trap: 83 (the singles of only one cow)
   Then "Stick on!" and the cows show it: too few, and a cow has a bald patch and shivers; too many, and the pig wears the rest.
   Something grows: every round one cow is stuck into the album, with her number and a very silly name. The stickers change every round.
   Round keys: sheets ([2 to 6 cows, 11 to 399 for each], product up to 999), parts, trap (a number that is not the product),
               teach, ask, why, win, say, hint or hints, tag. With `parts: true` keep cows x tens and cows x ones at 20 or less.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), stickers (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var INK = '#3a2a4d', PINK = '#ff7fa8', MAT = '#2b8c86', uid = 0;
  var HUE = ['#ffb91f', '#ff6f91', '#3f9be8', '#ff8f3f', '#9a6be8', '#19b5a5'];

  // a page of a sticker album: squared paper, washi tape, a meadow drawn with crayons, and a green cutting mat to work on
  K.look('stickers', { world: 'none|none|0||bell|5', host: '🧑‍🎨', art: function (p) {
    var T = p.T, t = p.top, g = P.grad(['#c9b8f2', '#e6d5fb']), m = P.grad(['#38a39b', '#23786f']), s = g.def + m.def, i, y = t + 37;
    s += D.rect(0, 0, 100, T, g.url) + D.rect(1.4, 12, 97.2, T, '#fffdf4', 3); for (i = 0; i < 20; i++) s += D.rect(1.4 + i * 5, 12, 0.25, T, '#cfe3f3'); for (i = 0; i < 34; i++) s += D.rect(1.4, 14 + i * 5, 97.2, 0.25, '#cfe3f3');
    for (i = 0; i < 9; i++) s += D.circ(8 + i * 10.5, 14.6, 1.3, '#c9b8f2') + D.path('M' + (8 + i * 10.5) + ' 14.600q-2.200 -5 0 -8q2.200 0 1.400 5', 'none', 'stroke="#8d7bb8" stroke-width="1"');
    s += D.path('M2 ' + y + 'q18 -14 34 -5t30 -4 32 3V' + (y + 30) + 'H2z', '#d9f2c4'); for (i = 0; i < 26; i++) s += D.path('M' + (2 + i * 3.8) + ' ' + (y + 27) + 'l5 -' + (17 + (i * 7) % 6), 'none', 'stroke="#a7dd8a" stroke-width="1.300" opacity=".55"');
    s += D.path('M2 ' + y + 'q18 -14 34 -5t30 -4 32 3', 'none', 'stroke="#7cc46a" stroke-width="1"') + D.circ(56, t - 3, 3.6, 'none', 'stroke="#ffb91f" stroke-width="1.200"') + D.path('M56 ' + (t - 8.6) + 'v-1.600M61.600 ' + (t - 5.6) + 'l1.600 -1M50.400 ' + (t - 5.6) + 'l-1.600 -1M51 ' + (t + 0.6) + 'l-1.600 1.200M61 ' + (t + 0.6) + 'l1.600 1.200', 'none', 'stroke="#ffb91f" stroke-width="1.200"');
    s += '<g transform="rotate(-7 12 16)">' + D.rect(-4, 13.4, 22, 5, PINK, 0, 'opacity=".75"') + D.path('M-2 16h18', 'none', 'stroke="#fff" stroke-width="1" stroke-dasharray="1 2.4"') + '</g><g transform="rotate(8 90 18)">' + D.rect(82, 15, 22, 5, '#7fd1e8', 0, 'opacity=".8"') + D.path('M84 17.500h18', 'none', 'stroke="#fff" stroke-width="1.200" stroke-dasharray="2.4 1.6"') + '</g>';
    s += D.rect(2.6, t + 64.4, 95, T, 'rgba(40,20,60,.2)', 3) + D.rect(1.6, t + 63, 96.8, T, m.url, 3) + D.rect(3, t + 64.4, 94, T, 'none', 2, 'stroke="#bdeee6" stroke-width=".4" opacity=".7"'); for (i = 1; i < 19; i++) s += D.rect(3 + i * 4.95, t + 64.4, 0.2, T, '#bdeee6', 0, 'opacity="' + (i % 2 ? 0.16 : 0.34) + '"'); for (i = 1; i < 13; i++) s += D.rect(3, t + 64.4 + i * 4.95, 94, 0.2, '#bdeee6', 0, 'opacity="' + (i % 2 ? 0.16 : 0.34) + '"');
    return s;
  } });

  /* ------------------------------------------------ the stickers: one little square each, drawn as a pattern, so ten are ten and a hundred are a hundred */
  var GLYPH = [
    '<path d="M.5 .14l.11 .24 .26 .03 -.19 .18 .05 .26 -.23 -.13 -.23 .13 .05 -.26 -.19 -.18 .26 -.03z" fill="#fff"/>',
    '<g fill="none" stroke-width=".1"><path d="M.16 .7a.34 .34 0 0 1 .68 0" stroke="#fff"/><path d="M.28 .7a.22 .22 0 0 1 .44 0" stroke="#ffe066"/><path d="M.4 .7a.1 .1 0 0 1 .2 0" stroke="#7fe0ff"/></g>',
    '<path d="M.5 .12q.2 .16 .17 .46l.12 .16 -.19 -.02 -.1 .14 -.1 -.14 -.19 .02 .12 -.16q-.03 -.3 .17 -.46z" fill="#fff"/><circle cx=".5" cy=".42" r=".08" fill="#ff8f3f"/>',
    '<path d="M.2 .2l.16 .1h.28l.16 -.1v.38q0 .24 -.3 .24t-.3 -.24z" fill="#fff"/><circle cx=".38" cy=".5" r=".055" fill="#3a2a4d"/><circle cx=".62" cy=".5" r=".055" fill="#3a2a4d"/>',
    '<g fill="#fff"><ellipse cx=".32" cy=".36" rx=".17" ry=".15"/><ellipse cx=".68" cy=".36" rx=".17" ry=".15"/><ellipse cx=".36" cy=".64" rx=".13" ry=".12"/><ellipse cx=".64" cy=".64" rx=".13" ry=".12"/></g><path d="M.5 .24v.5" stroke="#3a2a4d" stroke-width=".07" stroke-linecap="round"/>',
    '<path d="M.32 .24h.36l.18 .2 -.36 .4 -.36 -.4z" fill="#fff"/><path d="M.14 .44h.72M.4 .44l.1 .36 .1 -.36" fill="none" stroke="#9adfe0" stroke-width=".05"/>'];
  var ink = function (kind, c, gold) { // a fill for stickers of size c
    var id = 'st' + (uid += 1), h = gold ? '#ffd23f' : HUE[kind % 6]; return { url: 'url(#' + id + ')', def: '<defs><pattern id="' + id + '" width="' + c + '" height="' + c + '" patternUnits="userSpaceOnUse"><rect width="' + c + '" height="' + c + '" fill="#ffffff"/><g transform="scale(' + c + ')"><rect x=".05" y=".05" width=".9" height=".9" rx=".2" fill="' + h + '"/>' + GLYPH[kind % 6] + '</g></pattern></defs>' }; };
  // cols x rows stickers with their corner at x, y. fill: an ink, or null for an empty dashed place
  var block = function (x, y, cols, rows, c, f, more) { var w = cols * c, h = rows * c; return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')"><g ' + (more || '') + '>' + (f ? D.rect(0.25, 0.45, w, h, 'rgba(30,20,60,.3)', c * 0.2) + D.rect(-0.2, -0.2, w + 0.4, h + 0.4, '#ffffff', c * 0.25) + D.rect(0, 0, w, h, f.url, c * 0.18) : D.rect(0, 0, w, h, 'rgba(120,100,160,.07)', c * 0.2, 'stroke="#b3a3cf" stroke-width="' + Math.min(0.45, c * 0.22).toFixed(2) + '" stroke-dasharray="' + (c * 0.6).toFixed(2) + ' ' + (c * 0.4).toFixed(2) + '"')) + '</g></g>'; };
  // the wish of one cow, to scale: H sheets, T strips, O singles in the box x, y, w. got: how many of each she already has
  var wish = function (r, x, y, w, c, f, got) {
    var cols = r.H * 10.6 * c, n = r.T + (r.O ? 1 : 0), p = Math.min(c * 2.1, n ? (w - cols) / n : 0), X = x + (w - cols - p * n) / 2 + (r.H ? 0 : (p - c) / 2), s = '', i; for (i = 0; i < r.H; i++) { s += block(X, y, 10, 10, c, i < got[0] ? f : null); X += 10.6 * c; } if (r.H) X += Math.max(0, (p - c) / 2);
    for (i = 0; i < r.T; i++) { s += block(X, y, 1, 10, c, i < got[1] ? f : null); X += p; } for (i = 0; i < r.O; i++) s += block(X, y + (9 - i) * c, 1, 1, c, i < got[2] ? f : null); return s;
  };

  /* ------------------------------------------------ a cow, cut out like a sticker. mood: 'bare' 'cold' 'happy' 'wow' */
  var cow = function (x, y, w, h, mood, inside, more, tint) {
    var t = y - 4.6 - h, k = Math.max(0.62, Math.min(1, w / 21)), hx = x + 2.6 * k, hy = t - 1, coat = P.grad(['#ffffff', '#f3eefb']), legs = '', o = '', cut, i;
    [x + 2.2, x + 2.2 + 4 * k, x + w - 2.4 - 7.4 * k, x + w - 2.4 - 3.4 * k].forEach(function (q) { legs += D.rect(q, y - 6.4, 3.3 * k, 6.4, '#f3eefb', 1) + D.rect(q, y - 1.7, 3.3 * k, 1.7, '#6d5a86', 0.6); });
    var tail = D.path('M' + (x + w - 1) + ' ' + (t + 4) + 'q' + 4 * k + ' 1 ' + 2.6 * k + ' ' + (h * 0.45), 'none', 'stroke="#efe8f7" stroke-width="1.400"') + D.circ(x + w + 1.6 * k, t + 4 + h * 0.45, 1.6 * k, '#6d5a86'), head = '<ellipse cx="-7" cy="-2" rx="3.400" ry="1.900" fill="#f7b9cb" transform="rotate(-16 -7 -2)"/><ellipse cx="7" cy="-2" rx="3.400" ry="1.900" fill="#f7b9cb" transform="rotate(16 7 -2)"/><path d="M-4.600 -4.400q-1.800 -2.200 -.6 -4.200M4.600 -4.400q1.800 -2.200 .6 -4.200" stroke="#e8c98a" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M-5.200 -3q0 -3.200 5.200 -3.200t5.200 3.200v3.400q1.200 5 -5.200 5t-5.200 -5z" fill="#ffffff"/>';
    cut = '<g stroke="#ffffff" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">' + legs + D.rect(x, t, w, h, '#fff', 5) + tail + '<g transform="translate(' + hx + ' ' + hy + ') scale(' + k + ')">' + head + '</g></g>';
    o += '<ellipse cx="0" cy="3.400" rx="5" ry="3.200" fill="#f9a9bf"/><circle cx="-1.700" cy="3" r=".7" fill="#b85a78"/><circle cx="1.700" cy="3" r=".7" fill="#b85a78"/>' + (tint ? '<ellipse cx="2.700" cy="-2" rx="2.500" ry="2.700" fill="' + tint + '"/>' : '');
    o += mood === 'happy' ? '<path d="M-3.700 -1.800q1.200 -1.500 2.400 0M1.300 -1.800q1.200 -1.500 2.400 0" stroke="' + INK + '" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M-1 5.200q2.400 3.400 3.400 -.2z" fill="#e2577f"/>' : '<circle cx="-2.500" cy="-1.800" r="1.700" fill="#fff" stroke="#d6cbe6" stroke-width=".3"/><circle cx="2.500" cy="-1.800" r="1.700" fill="#fff" stroke="#d6cbe6" stroke-width=".3"/><circle cx="' + (mood === 'wow' ? -2.5 : -2.1) + '" cy="' + (mood === 'bare' ? -1.3 : -1.8) + '" r="' + (mood === 'cold' ? 0.6 : 1) + '" fill="' + INK + '"/><circle cx="' + (mood === 'wow' ? 2.5 : 2.9) + '" cy="' + (mood === 'bare' ? -1.3 : -1.8) + '" r="' + (mood === 'cold' ? 0.6 : 1) + '" fill="' + INK + '"/>' + (mood === 'cold' ? '<path d="M-2.200 5.200l.9 -.8 .9 .8 .9 -.8 .9 .8" stroke="' + INK + '" stroke-width=".6" fill="none" stroke-linejoin="round"/>' : mood === 'wow' ? '<ellipse cx="0" cy="5.300" rx="1.300" ry="1.100" fill="#7a1f3b"/>' : '<path d="M-1.300 5.400q1.300 -.9 2.600 0" stroke="' + INK + '" stroke-width=".6" fill="none" stroke-linecap="round"/>');
    if (mood === 'cold') for (i = 0; i < 2; i++) o += D.path('M' + (-9.4 - i * 1.6) + ' -4q-1 2 0 4t0 4', 'none', 'stroke="#7fc4ee" stroke-width=".8"');
    return '<g ' + (more || '') + '>' + D.oval(x + w / 2, y + 0.6, w / 2 + 2, 1.3, 'rgba(60,40,90,.22)') + coat.def + cut + legs + tail + D.rect(x, t, w, h, coat.url, 5) + D.oval(x + w * 0.56, y - 4.8, 2.6 * k, 1.4, '#f9a9bf') + (inside || '') + '<g transform="translate(' + hx + ' ' + hy + ') scale(' + k + ')">' + head + o + '</g></g>';
  };
  var NAMES = ['Moozart', 'Milky Way', 'Disco Moo', 'Moona Lisa', 'Super Moo', 'Cownt Dots'];
  var whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, s1 = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var taps = function (id, n) { var out = []; for (; n > 0; n -= 20) out.push({ tap: id, times: Math.min(20, n) }); return out; };

  S.shell.add('stickers', function (spec) {
    var read = function (o, name) {
      var s = o.sheets; if (!Array.isArray(s) || s.length !== 2 || !whole(s[0]) || !whole(s[1]) || s[0] < 2 || s[0] > 6 || s[1] < 11 || s[1] > 399 || s[0] * s[1] > 999) fail('stickers', name + ' needs `sheets`: [2 to 6, 11 to 399] with a product up to 999');
      var n = s[0], m = s[1], H = Math.floor(m / 100), T = Math.floor(m / 10) % 10, O = m % 10, ans = n * m; if (!whole(o.trap) || o.trap < 1 || o.trap > 999 || o.trap === ans) fail('stickers', name + ' needs a `trap`: a number that is not the product');
      if (o.parts && (n * T > 20 || n * O > 20 || n * H > 9 || (!H && o.trap > 209))) fail('stickers', name + ' has a pile that needs more than 20 stickers in one row with `parts`');
      return { n: n, m: m, H: H, T: T, O: O, ans: ans, trap: o.trap, parts: !!o.parts, big: o.parts ? H > 0 : ans >= 100 || o.trap >= 100 };
    };
    return K.build('stickers', spec, {
      picks: ['⭐', '🌈', '🚀', '🐱', '🦋', '💎'], pickKey: 'stickers', pickLabel: 'These stickers', lines: ['Pick a sticker!', 'Give the cow a bath! Tap 3 times.'], intro: 'Pick a sticker. Then wash the cow!',
      host: '🧑‍🎨', hostLabel: 'The sticker maker', emoji: '⭐', done: 'The album is full!', last: 'Last cows. You can do it!', askSize: 4.1, cheerAt: [50, 30], height: 124, pickY: 108,
      like: function (r) { return (r.parts ? 'p' : 's') + (r.m > 99) + r.big; }, read: read,
      data: function () { return { h: 0, t: 0, o: 0, sum: 0, gt: 0, gh: 0 }; },
      say: function (G) { // the example that opens the game has small numbers, so it is over soon
        if (G.demo && !G.index) Object.assign(G.r, read({ sheets: G.r.parts ? [2, 13] : [3, 14], parts: G.r.parts, trap: 1 }, 'the example'));
        return G.r.parts ? 'Pull out the strips for all cows. Then the singles!' : 'Pull out enough stickers for all the cows!'; },
      ask: function (G) { var r = G.r; return ['The rain washed ' + r.n + ' cows white! Each wants ' + r.m + ' stickers.', r.n + ' cows took a bubble bath. Oops! Each wants ' + r.m + ' stickers.', r.n + ' cows go to a party. Each wants ' + r.m + ' stickers.', r.n + ' cows are in a show! Each wants ' + r.m + ' stickers.', r.n + ' cows fly to the moon. Each wants ' + r.m + ' stickers.', r.n + ' cows want to be zebras. Each wants ' + r.m + ' stickers.'][G.index % 6]; },
      action: function () { return 'Stick on!'; },
      win: function (G) { var r = G.r; return 'Yes! ' + r.n + ' × ' + r.m + ' = ' + r.ans + '.' + (r.parts && !G.demo ? ' ' + [r.n * r.H * 100, r.n * r.T * 10, r.n * r.O].filter(Boolean).join(' + ') + '!' : ''); },
      why: function (G) { return G.r.parts ? 'Every cow wants strips and singles. Do both for all ' + G.r.n + ' cows!' : 'Count the singles for all cows. Ten of them make a new strip!'; },
      how: function (G) { var r = G.r, a = []; if (r.H) a.push({ at: 0, say: 'A big sheet is 100. One for each cow!' }); a.push({ at: r.H, say: 'A strip is 10. Pull out ' + (r.T > 1 ? r.T : 'one') + ' for each cow!' }); a.push({ at: r.H + r.T, say: r.parts || r.n * r.O < 10 ? 'Now the singles for each cow.' : 'Now the singles. Ten snap into a strip!' }); return a; },
      lesson: function (G) {
        var r = G.r, a = r.n * r.H * 100, b = r.n * r.T * 10, c = r.n * r.O, l = []; if (r.H) l.push({ at: 0, say: s1(r.n, 'cow') + ' with ' + s1(r.H, 'sheet') + ' each. That is ' + a + '.' });
        if (r.T) l.push({ at: r.H, say: (r.H ? 'Now strips' : r.n + ' cows, ' + s1(r.T, 'strip') + ' each') + ': ' + r.n + ' × ' + r.T + ' is ' + r.n * r.T + ' strips. ' + b + '!' }); if (r.O) l.push({ at: r.H + r.T, say: 'Singles: ' + r.n + ' × ' + r.O + ' is ' + c + (r.parts || c < 10 ? '.' : '. Ten of them make a strip!') }); return l.concat([{ at: 99, say: [a, b, c].filter(Boolean).join(' + ') + ' = ' + r.ans + '.' }]); },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, out = taps('hund', Math.floor(v / 100)).concat(taps('ten', Math.floor(v / 10) % 10), taps('one', v % 10)); if (slip) return r.parts && !r.H ? taps('ten', Math.floor(v / 10)).concat(taps('one', v % 10)) : out;
        if (G.demo) return taps('hund', r.H).concat(taps('ten', r.T), taps('one', r.O));   // the lesson's hand takes one for every cow at a time
        return r.parts ? taps('hund', r.n * r.H).concat(taps('ten', r.n * r.T), taps('one', r.n * r.O)) : out;
      },
      check: function (r, d) { return r.parts ? d.h === r.n * r.H && d.t === r.n * r.T && d.o === r.n * r.O : d.sum === r.ans; },
      trap: function (r, d) { return d.sum === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, kind = function () { return ((M.kind || 0) + (X.demo ? 0 : X.index)) % 6; }, V = K.view(X, 0, 21, 100, 103, 3, true), hist = [], shared = false, joined = false, reveal = false, suds = 0, spin = [0, 0, 0], snapAt = null, pulling = -1, again = 0; M.album = M.album || [];
        // the rows on the mat: singles, strips, sheets. c: how big one sticker is here
        var C = r.big ? 1.52 : 2.35, X0 = 17, STEP = [3.95, 3.95, 8.6], CAP = [20, 20, 9], ROW = r.big ? [100, 82.6, 65.2] : [97.4, 68.4, -99], TALL = [Math.max(3.4, C) + 4.6, C * 10 + 1.4, C * 10 + 1.4], KEY = ['one', 'ten', 'hund'], F = ['o', 't', 'h'], ROWS = r.big ? [2, 1, 0] : [1, 0];
        var mid = function (k) { return ROW[k] + TALL[k] / 2; }, room = function (k) { return !r.parts && k < 2 && !(k === 1 && !r.big) ? CAP[k] : !r.parts && k === 1 ? 9 : CAP[k]; };
        var total = function () { d.sum = d.h * 100 + d.t * 10 + d.o; d.moved = d.sum > 0; }, keep = function () { hist.push([d.h, d.t, d.o, d.gt, d.gh]); if (hist.length > 40) hist.shift(); };
        var put = function (k, v) { // v of them are pulled out of roll k
          var was = d[F[k]]; v = Math.max(0, Math.min(room(k), v)); if (v === was) return false; if (d.sum + (v - was) * [1, 10, 100][k] > 999) { sound('no'); return false; } d[F[k]] = v; if (k === 1) d.gt = Math.min(d.gt, v); if (k === 2) d.gh = Math.min(d.gh, v); spin[k] += v - was; shared = false; total(); sound(v > was ? 'pop' : 'tick'); return true;
        };
        // ten singles make a strip, ten strips make a sheet: that happens when the finger lets go
        var snap = function () {
          if (r.parts) return; var did = 0; while (d.o >= 10) { d.o -= 10; d.t += 1; d.gt += 1; did = 1; } while (r.big && d.t >= 10 && d.h < 9) { d.t -= 10; d.h += 1; d.gh += 1; did = 2; } if (!did) return; total();
          var k = did, x = X0 + (d[F[k]] - 0.5) * STEP[k], from = [X0 + 5 * STEP[k - 1], mid(k - 1)]; sound('chop'); K.sound('ding'); fx.boom(st, 'spark', from[0], from[1], { n: 20, colors: ['#ffd23f', '#ffffff', HUE[kind() % 6]] }); fx.note(st, from[0], from[1] - 4, 'Snap!', '#ffd63b'); snapAt = [k, Date.now()]; fx.boom(st, 'star', x, mid(k), { n: 10 }); X.say(did === 2 ? 'Ten strips snap into 1 sheet!' : 'Ten singles snap into 1 strip!');
        };
        var bump = function (k) { return function () { var i, ok = false; keep(); for (i = 0; i < (X.demo ? r.n : 1); i++) { ok = put(k, d[F[k]] + 1) || ok; if (d.o >= 10 || d.t >= 10) snap(); } if (!ok) { hist.pop(); sound('no'); fx.shake(st, 0.5); } else if (X.demo || X.teach >= 2) fx.note(st, Math.min(90, X0 + d[F[k]] * STEP[k]), ROW[k] + 2, '+' + (X.demo ? r.n : 1) * [1, 10, 100][k], '#ffffff'); }; };
        var later = function (k) { return X.teach >= 2 && !X.won() && !X.demo && k === 0 && !d.o && d.t - d.gt + 10 * d.gh < r.n * r.T; };   // one job at a time: in round 1 the singles wait until the strips are there
        ROWS.forEach(function (k) {
          K.hot(X, KEY[k], 8.4, mid(k), 13, Math.max(10, TALL[k]), ['One single sticker', 'A strip of ten', 'A sheet of a hundred'][k], bump(k));
          var el = K.touch(st, { x: 1.6, y: ROW[k] - 0.6, w: 96.8, h: TALL[k] + 1.2, z: 11, on: function () { return X.started() && !X.won(); }, dir: 'h', value: function () { return d[F[k]]; }, start: function (p) { if (p[0] < X0 - 2.4) { st.sprites[KEY[k]].el.click(); pulling = -1; return; } keep(); pulling = k; X.wave += 1; X.say(X.askFor()); },
            want: function (x) { if (x < X0 - 2.4 && pulling !== k) return d[F[k]]; if (pulling !== k) { keep(); pulling = k; } return Math.max(0, Math.min(room(k), Math.round((x - X0) / STEP[k] + 0.1))); }, set: function (v) { if (put(k, v)) { X.draw(); st.changed(); } }, at: function () { return X.demo || later(k) ? null : [Math.min(94, X0 + d[F[k]] * STEP[k] + 4.4), mid(k)]; } });
          if (el) ['pointerup', 'pointercancel'].forEach(function (e) { el.addEventListener(e, function () { if (pulling === -1) return; pulling = -1; var q = hist[hist.length - 1]; if (q && q[0] === d.h && q[1] === d.t && q[2] === d.o) hist.pop(); snap(); X.draw(); st.changed(); }); });
        });
        X.key('undo', '↩', 11, 14, false, 'Take the last one back', function () { var q = hist.pop(); if (!q) { sound('no'); return; } d.h = q[0]; d.t = q[1]; d.o = q[2]; d.gt = q[3]; d.gh = q[4]; shared = false; total(); sound('tick'); }, 5.4, 117, 10.4);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 66, h: 56, x: 50, y: 62, label: 'A cow with spots', hand: [62, 74], onTap: function (n) { suds = n; sound('pop'); fx.boom(st, 'splash', 50, 50, { n: 26 }); fx.boom(st, 'bubble', 50, 56, { n: 14 }); fx.note(st, 66, 40, ['Moo?', 'Mooo!', 'Oops!'][n - 1], '#ff6f91'); } });

        /* ---------- pictures */
        // what every cow has so far: [sheets, strips, singles], as if the rolls were dealt out cow after cow
        var share = function (i) { var give = function (v, q) { return Math.max(0, Math.min(q, v - i * q)); }; return [give(d.h - d.gh, r.H), give(d.t - d.gt + 10 * d.gh, r.T), give(d.o + 10 * d.gt, r.O)]; };
        var dealt = function (i) { if (r.parts) return share(i); var v = Math.max(0, d.sum - i * r.m), a, b; if (v >= r.m) return [r.H, r.T, r.O]; a = Math.min(r.H, Math.floor(v / 100)); v -= a * 100; b = Math.min(r.T, Math.floor(v / 10)); v -= b * 10; return [a, b, Math.min(r.O, v)]; };
        var full = function (g) { return g[0] === r.H && g[1] === r.T && g[2] === r.O; };
        var herd = function () {
          var n = r.n, sw = Math.min(25, (89 - (n - 1) * 3.4) / n), x0 = 52.4 - (n * sw + (n - 1) * 3.4) / 2, inner = sw - 2.6, c = Math.min(2, inner / (r.H * 10.6 + (r.T + (r.O ? 1 : 0)) * 1.3)), h = 10 * c + 4.4, s = '', i, x, f = ink(kind(), c), see = X.teach || X.help; s += f.def;
          for (i = 0; i < n; i++) { x = x0 + i * (sw + 3.4); var g = X.won() ? [r.H, r.T, r.O] : shared ? dealt(i) : see ? share(i) : [0, 0, 0], ok = full(g), some = g[0] + g[1] + g[2] > 0; s += cow(x, 61, sw, h, ok ? 'happy' : shared ? 'cold' : some ? 'wow' : 'bare', wish(r, x + 1.3, 61 - 4.6 - h + 2.8, inner, c, f, g), fx.calm ? '' : shared && !ok ? 'class="k-shake"' : ok && (shared || X.won()) ? 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"' : '', ok ? HUE[kind() % 6] : null); if (see || X.won()) s += '<g>' + D.rect(x + sw / 2 - 5, 60.6, 10.5, 5.4, '#fffdf6', 1.6, 'stroke="#c9b8e8" stroke-width=".4"') + K.txt(x + sw / 2 + 0.2, 64.8, r.m, 4.4, INK) + '</g>'; } return s;
        };
        var roll = function (k) { // the roll at the left end of a row, turning while stickers come off it
          var y = mid(k), R = k ? Math.min(7.6, TALL[k] / 2 - 0.6) : 4.8, a = spin[k] * 24, h = HUE[kind() % 6]; return D.oval(8.4, y + R + 0.4, R, 1, 'rgba(10,40,50,.35)') + D.circ(8.4, y, R, '#ffffff') + D.circ(8.4, y, R - 0.5, P.light(h, 0.25)) + '<g transform="rotate(' + a + ' 8.4 ' + y.toFixed(2) + ')">' + D.path('M8.400 ' + (y - R + 1) + 'v' + (R * 0.5) + 'M8.400 ' + (y + R - 1) + 'v-' + (R * 0.5) + 'M' + (8.4 - R + 1) + ' ' + y + 'h' + (R * 0.5) + 'M' + (8.4 + R - 1) + ' ' + y + 'h-' + (R * 0.5), 'none', 'stroke="' + P.dark(h, 0.2) + '" stroke-width=".9"') + '</g>' + D.circ(8.4, y, R * 0.62, '#fffdf6') + K.txt(8.4, y + R * 0.24, ['1', '10', '100'][k], k === 2 ? R * 0.58 : R * 0.74, INK); };
        var row = function (k) {
          var n = d[F[k]], y = ROW[k], s = D.rect(X0 - 1.6, y - 0.4, 81.4, TALL[k] + 0.8, 'rgba(255,255,255,.13)', 1.6), c = k ? C : Math.max(3.4, C), f = ink(kind(), c), g = ink(kind(), c, true), i, x, top = k ? y + 0.7 : y + (TALL[k] - c) / 2, gold = k === 1 ? d.gt : k === 2 ? d.gh : 0, see = X.teach || X.help; s += f.def + g.def;
          for (i = 0; i < n; i++) { x = X0 + i * STEP[k] + (k === 2 ? 0 : (STEP[k] - c) / 2); s += block(x, top, k === 2 ? 10 : 1, k ? 10 : 1, c, i >= n - gold ? g : f, snapAt && snapAt[0] === k && i === n - 1 && Date.now() - snapAt[1] < 500 && !fx.calm ? 'class="k-pop"' : ''); }
          if (see && !X.won()) for (i = 1, x = [r.O, r.T, r.H][k]; x && i * x < n - gold + 0.5 && i <= r.n; i++) s += D.path('M' + (X0 + (i - 1) * x * STEP[k] + 0.6) + ' ' + (y + TALL[k] + 0.1) + 'h' + (Math.min(x, n - (i - 1) * x) * STEP[k] - 1.2), 'none', 'stroke="#ffe27a" stroke-width="1"');   // a bracket for every cow
          if (!r.parts && k < 2 && n >= 10 && (k === 0 || r.big)) s += D.rect(X0 - 0.4, y + 0.1, 10 * STEP[k] + 0.4, TALL[k] - 0.2, 'none', 1.6, 'stroke="#ffd23f" stroke-width=".9" class="k-glow"');
          return s + roll(k) + (n && (see || r.parts || X.won()) && X0 + n * STEP[k] < 78 + (k ? 0 : 4) ? K.txt(Math.max(X0 + n * STEP[k] + (k === 2 ? 10 * C - STEP[2] : 0) + (X.won() ? 3 : 10), 30), mid(k) + 2, n * [1, 10, 100][k], 5.4, '#ffffff', 'start') : '');
        };
        var pig = function () { // she wears what is left over
          var extra = Math.max(0, d.sum - r.ans), s = '', i, f = ink(kind(), 3.2); if (!shared || !extra) return ''; s += f.def + D.pic('🐷', 88, 55, 21); for (i = 0; i < Math.min(14, extra); i++) s += block(88 + Math.cos(i * 2.4) * (8 + i % 3 * 1.4) - 1.6, 55 + Math.sin(i * 2.4) * (7.2 + i % 3 * 1.4) - 1.6, 1, 1, 3.2, f, fx.calm ? '' : 'class="k-pop" style="animation-delay:' + (i * 0.05).toFixed(2) + 's"'); return '<g class="k-shake">' + s + '</g>'; };
        var sign = function () { // the sum on a label: what is on the mat, and what it should be
          var eq = r.n + ' × ' + r.m, v = r.parts && !joined ? (r.H ? [d.h * 100, d.t * 10, d.o] : [d.t * 10, d.o]).join(' + ') : String(d.sum), t = X.won() ? String(r.ans) : d.sum ? v : '?', y = 117, w = d.moved ? 34 : 78; return D.rect(20, y - 5.6, w, 11.4, 'rgba(30,20,60,.25)', 2.6) + D.rect(20, y - 6.2, w, 11.4, '#fffdf6', 2.6) + (d.moved ? K.txt(37, y - 1.4, eq + ' =', 3.9, INK) + K.txt(37, y + 4, t, t.length > 8 ? 4.4 : 5.6, '#d6336c') : K.txt(59, y + 1.8, eq + ' = ?', 6.4, INK)); };
        var album = function () { // a page of the album: one cow for every round
          var L = M.album.length, s = D.rect(1.4, 21, 97.2, 104, '#fff7dc'), i, g = '', at = [[18, 60], [50.5, 59], [83, 61], [18, 98], [50.5, 99], [83, 96]]; for (i = 0; i < 20; i++) s += D.rect(1.4 + i * 5, 21, 0.25, 104, '#f3dfae') + D.rect(1.4, 24 + i * 5, 97.2, 0.25, '#f3dfae'); s += '<g transform="rotate(-2 50 30)">' + D.rect(22, 23.6, 56, 8, PINK, 1) + K.txt(50, 29.6, 'My cow album', 6, '#ffffff') + '</g>';
          at.slice(0, Math.max(X.total, L)).forEach(function (q, i) {
            var t = M.album[i], now = i === L - 1, x = q[0], y = q[1], b = [-4, 3, -2, 5, -3, 2][i], f, z = ''; if (!t) { s += D.rect(x - 14, y - 19, 28, 25, 'none', 3, 'stroke="#d9bf86" stroke-width=".7" stroke-dasharray="2 1.6"') + K.txt(x, y - 4, '?', 9, '#d9bf86'); return; }
            f = ink(t.k, 2.7); z += D.rect(x - 15, y - 21, 30, 32, '#ffffff', 2, 'stroke="#e6d6b8" stroke-width=".4"') + D.rect(x - 13.4, y - 19.4, 26.800, 21.400, P.light(HUE[t.k % 6], 0.72), 1.2) + f.def; var spots = ''; [[2, 1], [8, 3], [4.6, 6], [11.4, 1], [12, 6.4], [1, 5.6]].forEach(function (w, j) { spots += block(x - 7.4 + w[0], y - 13 + w[1], 1, 1, 2.7, f, 'transform="rotate(' + (j * 23 - 40) + ' 1.35 1.35)"'); }); z += cow(x - 8.6, y + 1.4, 18, 11.6, 'happy', spots, now ? 'class="k-bob"' : '', HUE[t.k % 6]);
            z += K.txt(x, y + 5.6, t.n + ' × ' + t.m + ' = ' + t.v, 3.7, INK) + K.txt(x, y + 9.4, NAMES[i % 6], 3.2, '#d6336c') + D.rect(x - 5, y - 23.2, 10, 3.6, '#7fd1e8', 0, 'opacity=".8"'); g += '<g transform="rotate(' + b + ' ' + x + ' ' + y + ')"><g ' + (now && !fx.calm ? 'class="k-fall"' : '') + '>' + z + '</g></g>'; }); return s + g; };
        var bath = function () { // the warm-up: a cow in the tub, and her spots come off
          var s = '', i, f = ink(kind(), 5.4), n = [6, 4, 2, 0][suds], at = [[34, 44], [46, 52], [58, 43], [40, 60], [62, 57], [52, 64]], b = ''; s += f.def + P.glow(50, 60, 40, '#ffffff', 0.9); for (i = 0; i < n; i++) b += block(at[i][0], at[i][1], 1, 1, 5.4, f, 'transform="rotate(' + (i * 31 - 50) + ' 2.7 2.7)"'); s += cow(28, 84, 46, 34, suds > 2 ? 'cold' : suds ? 'wow' : 'happy', b, suds ? 'class="k-shake"' : 'class="k-bob"').replace(/scale\(1\)/g, 'scale(1.7)');
          s += D.path('M20 72h62q0 26 -14 27H34q-14 -1 -14 -27z', '#7fc4ee') + D.path('M20 72h62q0 26 -14 27H34q-14 -1 -14 -27z', 'none', 'stroke="#ffffff" stroke-width="1.600"') + D.rect(17, 69, 68, 5.4, '#5aa9dc', 2.6); for (i = 0; i < 9 + suds * 4; i++) s += D.circ(20 + (i * 7.7) % 62, 69 - (i * 5) % 7, 3 + (i * 3) % 3, '#ffffff', 'opacity=".92"') + D.circ(19 + (i * 7.7) % 62, 68 - (i * 5) % 7, 0.8, '#cfeaff'); for (i = 0; i < 6 - n; i++) s += block(12 + i * 13.4, 90 - (i % 2) * 8, 1, 1, 5.4, f, 'class="k-bob" transform="rotate(' + (i * 40) + ' 2.7 2.7)"'); return s; };
        return {
          draw: function () {
            if (reveal) { if (!album.svg) album.svg = album(); V.set(album.svg); var u = st.get('undo'); if (u) u.hide(); return; } if (!X.started()) { V.set(bath()); return; }
            var s = herd(); ROWS.forEach(function (k) { s += later(k) ? '<g opacity=".34">' + row(k) + '</g>' : row(k); }); V.set(s + sign() + pig()); var show = d.moved || X.won(); if (!show) again += 0.01; X.go(show ? [77 + again % 0.05, 117, 41, 11] : null, 'Stick on!');   // the tiny step makes the button move back in after it was away
          },
          point: function () {
            if (shared || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var need = r.parts ? [r.n * r.O, r.n * r.T, r.n * r.H] : [r.ans % 10, Math.floor(r.ans / 10) % 10, Math.floor(r.ans / 100)], i, k, n; if (!r.parts && d.sum > r.ans) return [14, 121];
            for (i = 0; i < ROWS.length; i++) { k = ROWS[i]; n = d[F[k]]; if (k && !r.parts) { if (d.sum + (k === 1 ? 10 : 100) > r.ans) continue; } else if (n === need[k]) continue; return [Math.min(92, X0 + n * STEP[k] + 7), mid(k) + 4]; } return null;
          },
          miss: function () {
            var v = d.sum, n = Math.floor(v / r.m), off = r.ans - v; shared = true; fx.shake(st, 1.2); sound('toot'); fx.note(st, 50, 34, off > 0 ? 'Brrr!' : 'Oink?!', '#ff6f91');
            if (r.parts && !off) X.say('Right total! Now each row: ' + r.n + ' × ' + r.T * 10 + ' and ' + r.n + ' × ' + r.O + '.'); else if (off < 0) X.say(X.solo ? 'Too many! The pig wears the rest.' : -off + ' too many. Now the pig wears them!');
            else if (X.solo) X.say('Brrr! Not every cow is done.'); else if (r.parts && d.t !== r.n * r.T) X.say('Strips: every cow wants ' + r.T * 10 + '. Make ' + r.n + ' lots!'); else if (r.parts) X.say('Only some cows got singles! Each wants ' + r.O + '. Make ' + r.n + ' lots!'); else X.say(n + (n === 1 ? ' cow is' : ' cows are') + ' done. ' + s1(off, 'sticker') + ' to go!');
            X.later(5200, function () { shared = false; X.say(X.askFor()); });
          },
          win: function () {
            var i, end = X.index === X.total - 1, h = HUE[kind() % 6]; shared = true; M.album.push({ n: r.n, m: r.m, v: r.ans, k: kind() }); sound('chop'); for (i = 0; i < 9; i++) (function (i) { X.sk.after(i * 70, function () { fx.fly(st, '', [20 + (i * 17) % 70, 84], [12 + (i * 29) % 78, 48], { html: '<svg viewBox="0 0 10 10" style="width:100%;height:100%;overflow:visible">' + (function () { var f = ink(kind(), 9); return f.def + block(0.5, 0.5, 1, 1, 9, f); }()) + '</svg>', size: 6, ms: 420, high: 14, spin: 300 }); }); }(i));
            fx.boom(st, 'star', 50, 50, { n: 22, colors: [h, '#ffffff', '#ffd23f'] }); X.say(r.parts ? [r.n * r.H * 100, r.n * r.T * 10, r.n * r.O].filter(Boolean).join(' + ') + ' = ' + r.ans + '. Moo!' : r.n + ' × ' + r.m + ' = ' + r.ans + '. Moo!');
            if (r.parts) X.sk.after(700, function () { joined = true; while (d.o >= 10) { d.o -= 10; d.t += 1; d.gt += 1; } sound('ding'); fx.note(st, 50, 88, 'Snap!', '#ffd63b'); X.draw(); });
            X.sk.after(r.parts ? 2100 : 1500, function () { reveal = true; X.draw(); sound('chop'); fx.shake(st, 0.8); var q = [[18, 53], [50, 52], [83, 54], [18, 91], [50, 92], [83, 89]][Math.min(5, M.album.length - 1)]; fx.boom(st, 'confetti', q[0], q[1], { n: 40 }); fx.note(st, q[0], q[1] - 20, 'Moo!', '#ff6f91'); if (!X.demo) X.say(end ? 'What a page! Moo, moo and moo!' : 'Into the album! Meet ' + NAMES[(M.album.length - 1) % 6] + '.'); });
            if (end && !X.demo) fx.finale(X, [HUE[0], HUE[1], HUE[2]]);
          }
        };
      }
    });
  });
}());
