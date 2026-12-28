/* Sidekick game shell: rewindroom. Rewind Room, a tiny old cinema. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Every film is a take-away: the star starts at 63, jumps back 28 and lands on THE END at 35. Is that ending true? Run the film backward,
   which means adding, and see if the star comes home to the START flag. If he does not, the ending has to move until he does.
     kind 'reel'     a: 63, b: 28, says: 35          turn the reel (one full turn is 10, one notch is 1), then move THE END if it is off.
     kind 'splice'   jumps: [200, 50, 6], film: [731, 531, 531, 525]     four frames, three jumps. Rewind jump by jump, cut the film at the jump that
                     does not fit and shoot that frame again. Every frame after it moves along.
   The slip is the same everywhere: showing the film without checking it (no rewind at all).
   Round keys: kind and its keys above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), stars (six emoji), hall ('red', 'green', 'blue'). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33241c', HALL = 'red';
  var HALLS = { red: ['#5a1226', '#8c1d35', '#c92f4a', '#ffcf6b'], green: ['#0f3d3a', '#16605a', '#249a86', '#ffd98a'], blue: ['#1b2358', '#2c3a8c', '#4a63d0', '#ffd08a'] };
  var wrap = function (more, body) { return more ? '<g ' + more + '>' + body + '</g>' : body; };

  // Monsieur Bock, the director: a goat with a beret, a scarf and very strong feelings
  var goat = function (m) {
    var yay = m === 'yay', oh = m === 'oh', s = '<path d="M14 102q4-22 36-22t36 22z" fill="#33241c"/><path d="M28 84q22 12 44 0l2 9q-24 12-48 0z" fill="#e63950"/><path d="M58 90l10 14 7-4-8-13z" fill="#c22a40"/>';
    s += '<path d="M27 34q-16-4-17-20 12 0 21 12zM73 34q16-4 17-20-12 0-21 12z" fill="#c9a877"/><path d="M28 48q-14-2-19 7 11 6 20 2zM72 48q14-2 19 7-11 6-20 2z" fill="#f0e8dc"/><path d="M29 40q0-17 21-17t21 17l-3 26q-4 16-18 16t-18-16z" fill="#fffaf0"/><path d="M36 64q0-8 14-8t14 8q-1 15-14 15t-14-15z" fill="#f7cdbd"/><circle cx="45" cy="63" r="1.800" fill="#8a4f48"/><circle cx="55" cy="63" r="1.800" fill="#8a4f48"/>';
    s += '<path d="M43 80q7 16 9 20 5-10 5-20-7 3-14 0z" fill="#e0d3bf"/>' + (oh ? '<ellipse cx="50" cy="72" rx="4.600" ry="4" fill="#7a2f2a"/>' : yay ? '<path d="M41 68q9 4 18 0-1 9-9 9t-9-9z" fill="#7a2f2a"/>' : '<path d="M44 70q6 4 12 0" fill="none" stroke="#7a2f2a" stroke-width="2.200" stroke-linecap="round"/>');
    s += yay ? '<path d="M35 47q5-6 9 0M56 47q5-6 9 0" fill="none" stroke="#33241c" stroke-width="3" stroke-linecap="round"/>' : '<ellipse cx="40" cy="47" rx="5" ry="' + (oh ? 6 : 5) + '" fill="#ffd84d"/><ellipse cx="60" cy="47" rx="5" ry="' + (oh ? 6 : 5) + '" fill="#ffd84d"/><rect x="36.500" y="45.600" width="7" height="2.800" rx="1.400" fill="#33241c"/><rect x="56.500" y="45.600" width="7" height="2.800" rx="1.400" fill="#33241c"/>';
    s += oh ? '<path d="M33 36l9 3M67 36l-9 3" stroke="#a58c6a" stroke-width="3" stroke-linecap="round"/>' : '<path d="M34 39q5-3 9-1M66 39q-5-3-9-1" stroke="#a58c6a" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return s + '<path d="M22 30q2-18 30-20 28 0 26 14-2 8-28 7-20 0-28-1z" fill="#d42f47" transform="rotate(-7 50 22)"/><path d="M52 9q0-5 4-6" stroke="#d42f47" stroke-width="3.400" fill="none" stroke-linecap="round"/><path d="M30 31q20 4 40-3" stroke="#9c1f33" stroke-width="3" fill="none" stroke-linecap="round"/>';
  };
  var reel = function (x, y, r, turn, c, notch) {
    var i, s = D.circ(x, y + r * 0.05, r, 'rgba(0,0,0,.35)') + D.circ(x, y, r, c || '#d7dbe6') + D.circ(x, y, r * 0.93, '#8b92a8') + D.circ(x, y, r * 0.9, P.light('#8b92a8', 0.35)), g = '';
    for (i = 0; i < 5; i++) { var a = i * Math.PI * 0.4; g += D.circ(x + Math.sin(a) * r * 0.53, y - Math.cos(a) * r * 0.53, r * 0.23, '#3a2a30'); }
    if (notch) for (i = 0; i < 10; i++) { var b = i * Math.PI / 5; g += D.line(x + Math.sin(b) * r * 0.8, y - Math.cos(b) * r * 0.8, x + Math.sin(b) * r * 0.9, y - Math.cos(b) * r * 0.9, i ? '#5b6178' : '#e63950', i ? 0.7 : 1.4); }
    return s + '<g transform="rotate(' + (turn || 0) + ' ' + x + ' ' + y + ')">' + g + D.circ(x, y, r * 0.16, '#3a2a30') + D.circ(x, y, r * 0.07, '#ffffff') + (notch ? D.circ(x, y - r * 0.78, r * 0.16, '#e63950', 'stroke="#ffffff" stroke-width=".7"') : '') + '</g>';
  };
  K.look('rewindroom', { world: 'none|none|0||pluck|0', host: '🎬', fx: 'bell', face: goat, art: function (p) {
    var c = HALLS[HALL], g = P.grad([c[0], c[1], c[0]]), T = p.T, t = p.top, s = g.def, i, d = P.grad([c[2], P.dark(c[2], 0.35)], 'flat');
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + d.def; for (i = 0; i < 12; i++) s += D.rect(i * 8.6 - 1, 0, 3.4, T, 'rgba(255,255,255,.045)');
    // a sign with little bulbs, two spools on the shelf, and the curtain
    s += D.rect(20, t - 15.4, 44, 12, '#2b1218', 2.4, 'stroke="' + c[3] + '" stroke-width="1"'); for (i = 0; i < 12; i++) s += P.glow(22.6 + i * 3.54, t - 15.4, 2.2, c[3], 0.9) + D.circ(22.6 + i * 3.54, t - 15.4, 0.7, '#fffbe6') + D.circ(22.6 + i * 3.54, t - 3.4, 0.7, '#fffbe6');
    s += K.txt(42, t - 6.8, 'REWIND', 7.4, c[3]) + reel(10, t - 8, 6.4, 20) + reel(74, t - 7, 4.6, 50) + D.path('M10 ' + (t - 1.6) + 'Q30 ' + (t + 1.600) + ' 74 ' + (t - 2.4), 'none', 'stroke="#1b1014" stroke-width="1.800"');
    s += D.path('M0 0H100V' + (t - 17) + (function () { var q = '', k; for (k = 0; k < 10; k++) q += 'q-5 5 -10 0'; return q; })() + 'Z', d.url) + D.rect(0, t + 23.6, 100, T, 'rgba(20,6,12,.28)');
    return s + P.beam(74, t + 2, 50, t + 40, 60, '#fff3cf');
  } });

  // the films. When the ending is true the whole film is shown: the big jump, and then the thing nobody saw coming
  var FILMS = [['The Big Leap', '🪂', 1, 'The parachute came a bit late!'], ['Pie in Space', '🥧', 1, 'Splat! The pie found him. The end.'], ['Attack of the Socks', '🧦', 5, 'The socks win. They always win.'], ['Goat on the Roof', '🐐', 1, 'That goat is my cousin!'], ['The Lost Sandwich', '🥪', 1, 'It was on his head the whole time!']];
  var filmOf = function (index, r) { return FILMS[(index + (r.kind === 'reel' ? 0 : 2)) % 5]; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); };
  // the old film picture: cream paper, soft hills, scratches
  var old = function (x, y, w, h, seed) { var g = P.grad(['#fff8e6', '#f0e3c4', '#d8c69d']), i, s = g.def + D.rect(x, y, w, h, g.url, 1), r = seed || 3; s += D.path('M' + x + ' ' + (y + h * 0.62) + 'q' + w * 0.2 + ' ' + -h * 0.26 + ' ' + w * 0.42 + ' 0t' + w * 0.58 + ' ' + -h * 0.05 + 'V' + (y + h) + 'H' + x + 'Z', '#c7b48b', 'opacity=".55"') + D.circ(x + w * 0.8, y + h * 0.22, h * 0.09, '#fffdf4') + D.circ(x + w * 0.8, y + h * 0.22, h * 0.15, '#fffdf4', 'opacity=".4"'); for (i = 0; i < 5; i++) { r = (r * 57 + 23) % 211; s += D.line(x + w * r / 211, y + 1, x + w * r / 211 + 0.4, y + h - 1, 'rgba(90,66,40,.16)', 0.25); } return s; };
  var tag = function (x, y, w, t, sub, c) { return D.rect(x - w / 2, y, w, sub ? 8.8 : 6, c, 1.4, 'stroke="#ffffff" stroke-width=".5"') + (sub ? K.txt(x, y + 3.4, sub, 3, 'rgba(255,255,255,.95)') : '') + K.txt(x, y + (sub ? 7.8 : 4.6), t, sub ? 4.8 : 4, '#ffffff'); };

  S.shell.add('rewindroom', function (spec) {
    HALL = HALLS[spec.hall] ? spec.hall : 'red';
    var film = function (r, d) { return d.f.every(function (v, i) { return !i || v === d.f[i - 1] - r.jumps[i - 1]; }); };
    return K.build('rewindroom', spec, {
      picks: ['🐔', '🐱', '🐧', '🐹', '🐸', '🐶'], pickKey: 'stars', pickLabel: 'Cast this movie star', lines: ['Pick your movie star!', 'Clap it 3 times. Action!'], intro: 'Pick your movie star. Then clap!',
      host: '🎬', hostLabel: 'Monsieur Bock, the director', emoji: '🎬', done: 'Standing ovation!', last: 'Last film. No help this time!', askSize: 4.3, cheerAt: [50, 30],
      read: function (o, name) {
        var bad = function (t) { fail('rewindroom', name + ' ' + t); }, r = { kind: o.kind };
        if (o.kind === 'reel') { r.a = o.a; r.b = o.b; r.says = o.says; r.ans = o.a - o.b; if (!(o.a > o.b && o.b >= 2 && o.a <= 100) || !(o.says >= 0 && o.says + o.b <= 100)) bad('needs `a` over `b`, up to 100, and `says`'); }
        else if (o.kind === 'splice') { r.jumps = o.jumps; r.film = o.film; if (!Array.isArray(o.jumps) || o.jumps.length !== 3 || !Array.isArray(o.film) || o.film.length !== 4) bad('needs three `jumps` and four numbers in `film`'); r.a = o.film[0]; r.b = o.jumps[0] + o.jumps[1] + o.jumps[2]; r.says = o.film[3]; r.ans = r.a - r.b; r.off = -1; o.jumps.forEach(function (j, i) { if (o.film[i + 1] !== o.film[i] - j) { if (r.off >= 0) bad(': only one jump may be off'); r.off = i; } }); if (r.off >= 0) { var u = r.unit = Math.pow(10, String(r.jumps[r.off]).length - 1); r.fix = (r.film[r.off] - r.jumps[r.off] - r.film[r.off + 1]) / u; if (r.fix % 1 || Math.abs(r.fix) > 9) bad(': the jump that is off must be fixable in up to 9 steps'); } }
        else bad('needs `kind`: reel or splice'); return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'reel' ? { rw: 0, end: r.says } : { seen: 0, f: r.film.slice(), cut: -1 }; },
      say: function (G) { return G.r.kind === 'reel' ? 'Turn the reel to run the film backward!' : 'Rewind each jump. Cut the one that does not fit!'; },
      ask: function (G) { var r = G.r; return '“' + filmOf(G.index, r)[0] + '” says ' + comma(r.a) + ' − ' + comma(r.b) + ' = ' + comma(r.says) + '. Is it true?'; },
      like: function (r) { return r.kind === 'reel' ? 'reel' : r.off < 0 ? 'splice, all fit' : 'splice, one is off'; },   // the example for a film with a bad jump has a bad jump too
      how: function (G) { return G.r.kind === 'reel' ? ['Turn the reel. One full turn takes him back ten.', 'Does he come home to the green START flag?', 'If not, move the red THE END sign.'] : ['Rewind adds one jump back at a time.', { at: 3, say: G.r.off < 0 ? 'All green! Every jump fits.' : 'Red means the jump does not fit. Tap it to cut the film.' }].concat(G.r.off < 0 ? [] : [{ at: 4, say: 'Then use the arrows to shoot that frame again.' }]); },
      action: 'Show the film!',
      win: function (G) { var r = G.r; return comma(r.ans) + ' + ' + comma(r.b) + ' = ' + comma(r.a) + ', so ' + comma(r.a) + ' − ' + comma(r.b) + ' = ' + comma(r.ans) + '.'; },
      why: 'Take away jumps back. So add it again, and see if you get home.',
      lesson: function (G) {
        var r = G.r, e = r.says + r.b; if (r.kind === 'reel') return ['He jumped back ' + r.b + '. So we rewind ' + r.b + '.', r.says + ' + ' + r.b + ' = ' + e + '.', e === r.a ? 'He is home at START. The film is true!' : 'START is at ' + r.a + '. So THE END moves by ' + Math.abs(e - r.a) + ', to ' + r.ans + '.'];
        var i = r.off, f = r.film; return i < 0 ? ['Add back every jump, from the last frame.', f[3] + ' + ' + r.jumps[2] + ' = ' + f[2] + '. That fits.', 'All three fit. The film is true!'] : ['Add back every jump, from the last frame.', f[i + 1] + ' + ' + r.jumps[i] + ' is ' + (f[i + 1] + r.jumps[i]) + ', not ' + f[i] + '. Cut there!', f[i] + ' − ' + r.jumps[i] + ' = ' + (f[i] - r.jumps[i]) + '. Shoot it again.'];
      },
      steps: function (G, slip) {
        var r = G.r, o = []; if (slip) return [{ wait: 60 }];
        if (r.kind === 'reel') { if (Math.floor(r.b / 10)) o.push({ tap: 'turn', times: Math.floor(r.b / 10) }); if (r.b % 10) o.push({ tap: 'notch', times: r.b % 10 }); var m = r.ans - r.says; if (m) o.push({ tap: m < 0 ? 'endL' : 'endR', times: Math.abs(m) }); return o; }
        o.push({ tap: 'rew', times: 3 }); if (r.off >= 0) o.push({ tap: 'cut' + r.off }, { tap: r.fix < 0 ? 'less' : 'more', times: Math.abs(r.fix) }); return o;
      },
      ready: function () { return true; },
      check: function (r, d) { return r.kind === 'reel' ? d.rw === r.b && d.end === r.ans : d.seen === 3 && film(r, d); },
      trap: function (r, d) { return r.kind === 'reel' ? d.rw === 0 && d.end === r.says : d.seen === 0 && JSON.stringify(d.f) === JSON.stringify(r.film); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), claps = 0, flop = false, movie = 0, reelOf = filmOf(X.index, r), kit, house = X.memo.house = X.memo.house || {}, star = function () { return X.pick(); }, help = function () { return X.teach >= 2 || X.help; }, some = function () { return X.teach >= 1 || X.help || X.won(); };
        var touched = function () { d.moved = true; flop = false; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 50, x: 50, y: 66, label: 'The clapperboard', hand: [62, 80], onTap: function (n) { claps = n; sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'spark', 50, 52, { n: 8 + n * 6 }); } });
        // the rows of seats fill up, film by film
        var seats = function () { var i, s = '', c = HALLS[HALL], k = 0, who = ['🐰', '🐼', '🦊', '🐷', '🐨', '🐵']; for (i = 0; i < 8; i++) s += D.rect(1.4 + i * 12.3, 117.6, 11, 9, P.dark(c[2], 0.2), 2.6); for (i = 0; i < X.total; i++) if (house[i]) { [k, 7 - k].forEach(function (q, j) { s += wrap(X.won() ? 'class="k-bob" style="animation-delay:-' + (q * 0.4) + 's"' : '', D.pic(who[(q + i) % 6], 6.9 + q * 12.3, 116.4, 9)); }); k += 1; if (k > 3) k = 3; } for (i = 0; i < 8; i++) s += D.rect(1.4 + i * 12.3, 120.4, 11, 6, c[2], 2.4) + D.rect(2.8 + i * 12.3, 121.2, 8.2, 0.7, 'rgba(255,255,255,.35)', 0.35); return s; };
        var strip = function (x, y, w, h, off) { var i, s = D.rect(x, y, w, h, '#1b1014', 1), n = Math.floor(w / 3.4); for (i = 0; i < n; i++) { var q = x + 0.8 + ((i * 3.4 + (off || 0)) % (n * 3.4) + n * 3.4) % (n * 3.4); s += D.rect(q, y + 0.7, 1.7, 1.2, '#f0e3c4', 0.3) + D.rect(q, y + h - 1.9, 1.7, 1.2, '#f0e3c4', 0.3); } return s; };

        if (r.kind === 'reel') {
          var px = function (v) { return 12 + v * 0.76; }, RX = 25, RY = 94.4, RR = 18.6, ang = 0, acc = 0, base = 0, line = 56;
          var wind = function (v) { if (v < 0 || d.end + v > 104) { sound('no'); return; } var was = d.rw; d.rw = v; touched(); sound(Math.abs(v - was) > 1 ? 'pop' : 'tick'); if (some() && v === r.b) { sound('ding'); fx.boom(st, 'ring', px(d.end + v), line - 5, { colors: ['#ffcf6b'] }); } };
          var moveEnd = function (v) { if (v < 0 || v > 99) { sound('no'); return; } d.end = v; touched(); sound('tick'); };
          X.key('turn', '10', 57, 15, true, 'One full turn, ten back', function () { wind(d.rw + 10); }, 6, 82, 11); X.key('notch', '1', 73, 13, true, 'One notch, one back', function () { wind(d.rw + 1); }, 6, 82, 11); X.key('undo', '↩', 88.6, 13, false, 'One notch the other way', function () { wind(d.rw - 1); }, 5.4, 82, 11);
          X.key('endL', '◀', 56, 13, false, 'Move THE END one to the left', function () { moveEnd(d.end - 1); }, 5, 102.6, 11); X.key('endR', '▶', 90, 13, false, 'Move THE END one to the right', function () { moveEnd(d.end + 1); }, 5, 102.6, 11);
          var angOf = function (p) { return Math.atan2(p[0] - RX, RY - p[1]); };
          K.touch(st, { x: RX - 21, y: RY - 20, w: 42, h: 40, z: 11, dir: 'turn', on: function () { return X.started() && !X.won(); }, at: function () { return null; }, start: function (p) { ang = angOf(p); acc = 0; base = d.rw; }, value: function () { return d.rw; }, want: function (x, y) { var a = angOf([x, y]), da = a - ang; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; ang = a; acc += da; return Math.max(0, Math.min(104 - d.end, base + Math.round(acc / (Math.PI / 5)))); }, set: function (v) { X.wave += 1; wind(v); X.say(X.askFor()); X.draw(); st.changed(); } });
          K.touch(st, { x: 9, y: 27, w: 82, h: 36, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && d.rw > 0; }, at: function () { return null; }, start: function (p) { base = d.end - Math.round((p[0] - 12) / 0.76); }, relative: true, value: function () { return d.end; }, want: function (x) { return Math.max(0, Math.min(99, base + Math.round((x - 12) / 0.76))); }, set: function (v) { X.wave += 1; moveEnd(v); X.say(X.askFor()); X.draw(); st.changed(); } });
          kit = {
            draw: function () {
              var s = '', i, at = d.end + d.rw, x = px(at), on = X.won(), full = d.rw === r.b, c = HALLS[HALL], y = line, hop = function (a, b, h, col, w) { return D.path('M' + px(a) + ' ' + (y - 0.6) + 'Q' + px((a + b) / 2) + ' ' + (y - h) + ' ' + px(b) + ' ' + (y - 0.6), 'none', 'stroke="' + col + '" stroke-width="' + w + '"'); };
              s += D.rect(5.6, 25, 88.8, 41, '#2b1218', 2.4) + old(8, 27, 84, 37, 5) + D.path('M5.600 27.400q0 -2.400 2.400 -2.400h9q-3 10 -9.600 14.600zM94.400 27.400q0 -2.400 -2.400 -2.400h-9q3 10 9.600 14.600z', c[2]);
              // the track from 0 to 100
              s += D.rect(9.6, y, 80.8, 1.8, '#6b4f36', 0.9); for (i = 0; i <= 10; i++) s += D.line(px(i * 10), y - 1, px(i * 10), y + 2.6, INK, 0.5) + K.txt(px(i * 10), y + 6.4, i * 10, 3.1, INK);
              // the film: one big jump back, from START to THE END
              s += D.path('M' + px(r.a) + ' ' + (y - 21) + 'Q' + px((r.a + d.end) / 2) + ' ' + (y - 31) + ' ' + px(d.end) + ' ' + (y - 21), 'none', 'stroke="#8a7456" stroke-width=".7" stroke-dasharray="1.600 1.400"') + D.text(px((r.a + d.end) / 2), 32.6, '− ' + r.b, 4.6, '#6b4f36', 'middle', '#fff8e6');
              for (i = 0; i < Math.floor(d.rw / 10); i++) s += hop(d.end + i * 10, d.end + i * 10 + 10, 11, '#ff7a2f', 1.1); for (i = Math.floor(d.rw / 10) * 10; i < d.rw; i++) s += hop(d.end + i, d.end + i + 1, 5, '#ff7a2f', 0.7);
              var ta = Math.min(83, px(r.a)), te = Math.max(16, px(d.end)), near = 15.8 - Math.abs(ta - te); if (near > 0) { var way = ta >= te ? 1 : -1; ta += way * near / 2; te -= way * near / 2; if (ta > 83) { te -= ta - 83; ta = 83; } }   // the two signs never cover each other
              s += D.line(px(r.a), y, px(r.a), y - 14, '#1f8a55', 0.9) + tag(ta, 34.6, 15, r.a, 'START', '#1f8a55') + D.line(px(d.end), y, px(d.end), y - 14, '#c22a40', 0.9) + tag(te, 34.6, 15, d.end, 'THE END', '#c22a40');
              if (full && some() && at !== r.a) s += D.line(px(r.a), y + 0.9, x, y + 0.9, '#e63950', 2.2);
              if (full && at === r.a && (some() || on) && !movie) s += P.glow(x, y - 6, 13, '#ffe27a', 0.95);
              if (movie === 2) s += P.glow(px(d.end), y - 7, 14, '#ffe27a', 0.95) + '<g class="k-bob">' + D.pic(star(), px(d.end), y - 5.4, 11.4) + D.pic(reelOf[1], px(d.end), y - 13.4, 8.4) + '</g>';
              if (!movie) s += wrap(on ? 'class="k-bob"' : flop ? 'class="k-shake"' : '', D.pic(star(), x, y - 5.4, 11.4));
              // the film strip and the reel. One full turn is ten
              s += strip(3, 67.4, 94, 7.6, d.rw * 1.7) + D.rect(32, 68.2, 36, 6, '#f0e3c4', 0.8) + K.txt(50, 72.8, !d.rw ? 'not checked yet' : full && some() ? (at === r.a ? 'home at START!' : Math.abs(at - r.a) + (at > r.a ? ' too far!' : ' too short!')) : 'rewound ' + d.rw + (some() ? ' of ' + r.b : ''), 3.9, full && some() ? (at === r.a ? '#137a45' : '#c22a40') : INK);
              s += reel(RX, RY, RR, d.rw * 36, '#e8ebf3', true) + D.path('M' + (RX - 15) + ' ' + (RY - 15) + 'a21 21 0 0 1 17 -6', 'none', 'stroke="' + c[3] + '" stroke-width="1.300"') + D.poly([[RX + 5.4, RY - 21], [RX + 1.4, RY - 23.6], [RX + 1.6, RY - 18.6]], c[3]);
              s += K.txt(57, 91.6, 'a turn', 3.6, c[3]) + K.txt(73, 91.6, 'a notch', 3.6, c[3]) + D.rect(63.4, 97.2, 19.4, 10.8, '#c22a40', 1.6, 'stroke="#ffffff" stroke-width=".6"') + K.txt(73, 101, 'THE END', 3.1, '#ffffff') + K.txt(73, 106.4, d.end, 5.6, '#ffffff');
              return s;
            },
            path: function () { return [[px(r.a), line - 5.4], [px(d.end), line - 5.4]]; },
            point: function () { if (d.rw !== r.b) return r.b - d.rw >= 10 ? [60, 88] : d.rw < r.b ? [76, 88] : [91, 88]; return d.end > r.ans ? [59, 109] : d.end < r.ans ? [93, 109] : null; },
            miss: function () { return !d.rw ? 'Cut! Nobody checked this film. Rewind first!' : d.rw !== r.b ? 'He jumped ' + r.b + '. You rewound ' + d.rw + '!' : 'He is not home! Move THE END until he is.'; }
          };
        } else {
          var fw = 22.6, fxx = function (i) { return 2.6 + i * 24.1; }, jx = function (i) { return fxx(i) + fw + 0.75; }, names = { 100: 'hundred', 10: 'ten', 1: 'one' };
          X.key('rew', '◀◀ Rewind a jump', 50, 56, true, 'Rewind one more jump', function () { if (d.seen >= 3) { sound('no'); X.say('The whole film is rewound. Does every jump fit?'); return; } d.seen += 1; touched(); sound('pop'); var j = 3 - d.seen; fx.fly(st, star(), [fxx(j + 1) + fw / 2, 44], [fxx(j) + fw / 2, 44], { size: 12, high: 9, spin: -360, ms: 480 }); if (some()) { if (d.f[j + 1] + r.jumps[j] === d.f[j]) sound('ding'); else { sound('no'); fx.boom(st, 'smoke', jx(j), 76, { n: 8 }); } } }, 5, 94, 11);
          [0, 1, 2].forEach(function (j) { K.hot(X, 'cut' + j, jx(j), 76, 21, 21, 'Cut the film at the jump of ' + r.jumps[j], function () { d.cut = d.cut === j ? -1 : j; touched(); sound('chop'); fx.boom(st, 'spark', jx(j), 66, { n: 10 }); }); });
          var shoot = function (dv) { return function () { if (d.cut < 0) { sound('no'); X.say('Cut the film at a jump first!'); X.wave += 1; X.later(2600, function () { X.say(X.askFor()); }); return; } var u = Math.pow(10, String(r.jumps[d.cut]).length - 1) * dv, k; if (d.f[3] + u < 0 || d.f[d.cut + 1] + u > d.f[0]) { sound('no'); return; } for (k = d.cut + 1; k < 4; k++) d.f[k] += u; touched(); sound('tick'); }; };
          X.key('less', '▼', 23, 22, false, 'Frame number down', shoot(-1), 5, 107.6, 11); X.key('more', '▲', 77, 22, false, 'Frame number up', shoot(1), 5, 107.6, 11);
          K.touch(st, { x: 2, y: 26, w: 96, h: 38, z: 8, on: function () { return X.started() && !X.won(); }, left: 'rew', right: 'rew', up: 'more', down: 'less' });
          kit = {
            draw: function () {
              var s = strip(0, 25, 100, 40, d.seen * 5), i, j, c = HALLS[HALL], on = X.won();
              for (i = 0; i < 4; i++) {
                var x = fxx(i), v = d.f[i], h = v * 0.0135, moved = d.cut >= 0 && i > d.cut, lift = d.cut >= 0 && i > d.cut ? 1.2 : 0; s += '<clipPath id="rr' + X.index + i + (X.demo ? 'd' : '') + '">' + D.rect(x, 28.4, fw, 33.2, '#fff', 1) + '</clipPath>' + wrap(flop && i === r.off + 1 ? 'class="k-shake"' : '', '<g clip-path="url(#rr' + X.index + i + (X.demo ? 'd' : '') + ')">' + old(x, 28.4, fw, 33.2, 3 + i * 4) + P.tower(x + fw / 2, 55, 12, h, ['#7d6a55', '#94806a', '#a8937a', '#8a7560'][i], 0.4, i * 5 + 3) + D.pic(star(), x + fw / 2, 55 - h - 4.4, 10) + '</g>');
                s += D.rect(x + 1, 53.6 - lift, fw - 2, 7.6, i === 0 ? '#1f8a55' : i === 3 ? '#c22a40' : INK, 1.2, moved ? 'stroke="#ffcf6b" stroke-width="1"' : '') + K.txt(x + fw / 2, 59.4 - lift, comma(v), 5.6, '#ffffff'); if (i === 0 || i === 3) s += D.rect(x + 3.3, 24.6, 16, 4.4, i ? '#c22a40' : '#1f8a55', 1) + K.txt(x + fw / 2, 27.9, i ? 'THE END' : 'START', 3.1, '#ffffff');
              }
              for (j = 0; j < 3; j++) {
                var q = jx(j), seen = d.seen >= 3 - j, back = d.f[j + 1] + r.jumps[j], ok = back === d.f[j], cut = d.cut === j, show = seen && some();
                s += D.line(q, 25, q, 65, cut ? '#ffcf6b' : '#1b1014', cut ? 1.6 : 1) + D.rect(q - 7.6, 62.6, 15.2, 6.2, cut ? '#ffcf6b' : '#fffdf2', 1.4, 'stroke="#33241c" stroke-width=".5"') + K.txt(q, 67.2, '− ' + r.jumps[j], 4.2, INK);
                s += D.rect(q - 11, 70.6, 22, 16.4, !seen ? 'rgba(255,255,255,.1)' : show ? (ok ? '#d9f7dc' : '#ffd2c9') : '#fff3d6', 2, 'stroke="' + (!seen ? 'rgba(255,255,255,.35)' : show ? (ok ? '#1f8a55' : '#e63950') : '#ffcf6b') + '" stroke-width=".8"' + (seen ? '' : ' stroke-dasharray="1.800 1.400"'));
                if (seen) s += wrap('class="k-pop"', K.txt(q, 77, d.f[j + 1] + ' + ' + r.jumps[j], Math.min(4, 33 / (String(d.f[j + 1]).length + String(r.jumps[j]).length + 3)), INK) + K.txt(q, 84.4, show ? '= ' + back : '= ?', 5.4, show ? (ok ? '#137a45' : '#c22a40') : INK)); else s += D.path('M' + (q + 5) + ' 79h-9', 'none', 'stroke="rgba(255,255,255,.55)" stroke-width="1.200"') + D.poly([[q - 6, 79], [q - 2.4, 76.8], [q - 2.4, 81.2]], 'rgba(255,255,255,.55)');
                if (cut) s += D.pic('✂️', q + 9.6, 66.4, 8);
              }
              s += D.rect(36, 102.2, 28, 10.6, d.cut < 0 ? 'rgba(255,255,255,.12)' : '#ffcf6b', 1.8, 'stroke="#ffffff" stroke-width=".5"') + (d.cut < 0 ? K.txt(50, 106.8, 'tap a jump', 3.6, '#ffffff') + K.txt(50, 111, 'to cut it', 3.6, '#ffffff') : K.txt(50, 105.7, 'shoot again', 3.2, INK) + K.txt(50, 111.4, comma(d.f[d.cut + 1]), 5.4, INK)); if (movie === 2) s += '<g class="k-bob">' + P.glow(fxx(3) + fw / 2, 40, 13, '#ffe27a', 0.95) + D.pic(star(), fxx(3) + fw / 2, 50.6 - d.f[3] * 0.0135, 10) + D.pic(reelOf[1], fxx(3) + fw / 2, 43.4 - d.f[3] * 0.0135, 8) + '</g>'; return s;
            },
            path: function () { return d.f.map(function (v, i) { return [fxx(i) + fw / 2, 50.6 - v * 0.0135]; }); },
            point: function () { if (d.seen < 3) return [60, 100]; if (r.off < 0) return null; if (film(r, d)) return null; if (d.cut !== r.off) return [jx(r.off) + 3, 84]; var g = d.f[r.off] - r.jumps[r.off] - d.f[r.off + 1]; return g < 0 ? [27, 113] : [81, 113]; },
            miss: function () { if (!d.seen) return 'Cut! Nobody checked this film. Rewind first!'; if (d.seen < 3) return 'You did not rewind the whole film yet!'; var k = [0, 1, 2].filter(function (j) { return d.f[j + 1] + r.jumps[j] !== d.f[j]; })[0]; return 'Look at the jump of ' + r.jumps[k] + '. Does it fit?'; }
          };
        }
        // the film can always be shown, even when nobody checked it. That is the slip
        if (X.step() === 2) X.sk.after(80, function () { st.changed(); });
        // tap the seats and the crowd throws popcorn
        K.hot(X, 'seats', 50, 119, 97, 9.6, 'The seats', function () { sound('chop'); for (var i = 0; i < 4; i++) fx.fly(st, '🍿', [12 + i * 24, 119], [20 + i * 20, 88 - (i % 2) * 14], { size: 7, high: 18, spin: 260, ms: 560 }); });
        return {
          draw: function () {
            var s = '';
            if (!X.started()) { var a = [-24, -4, -18, 0][claps]; s += P.glow(50, 66, 42, '#fff3cf', 0.65) + P.at(50, 90, 1.5, D.rect(-19, -20, 38, 22, '#2b2228', 1.6) + D.rect(-17, -11, 34, 0.5, '#ffffff') + K.txt(-9, -13.4, 'FILM ' + (X.index + 1), 4, '#ffffff') + K.txt(8, -13.4, 'TAKE ' + (claps + 1), 4, '#ffcf6b') + K.txt(0, -3, r.a + ' − ' + r.b, 6.4, '#ffffff') + '<g transform="rotate(' + a + ' -19 -20)">' + D.rect(-19, -26, 38, 5.4, '#ffffff', 0.8) + [0, 1, 2, 3].map(function (i) { return D.poly([[-17 + i * 10, -20.6], [-12 + i * 10, -20.6], [-8.6 + i * 10, -26], [-13.6 + i * 10, -26]], '#2b2228'); }).join('') + '</g>'); if (X.step()) s += D.pic(star(), 20, 88, 17); V.set(s + seats()); return; }
            V.set(kit.draw() + seats());
          },
          point: function () { return X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved) ? kit.point() : null; },
          miss: function () { flop = true; X.say(kit.miss()); fx.shake(st, 1.4); for (var i = 0; i < 6; i++) (function (k) { X.sk.after(k * 90, function () { fx.fly(st, '🍿', [8 + k * 17, 118], [22 + (k * 29) % 56, 36 + (k % 3) * 8], { size: 7, high: 24, spin: 300, ms: 620 }); }); })(i); X.later(5200, function () { flop = false; X.say(X.askFor()); }); },
          win: function () {
            house[X.index] = 1; fx.flash(st, 'rgba(255,243,207,.8)'); fx.punch(st, 50, 46, 1.08); fx.boom(st, 'star', 50, 44, { n: 26 }); fx.boom(st, 'confetti', 50, 112, { n: 44, colors: ['#ffcf6b', '#ffffff', '#e63950'] });
            X.say(X.index === X.total - 1 ? 'A masterpiece! I am crying. Again!' : ['Bravo! Home again. Print it!', 'Magnifique! Now the film is true.', 'What a comeback! Next film!', 'Perfect! The crowd wants more.'][X.index % 4]); if (X.index === X.total - 1) X.sk.after(2600, function () { fx.finale(X, ['#ffcf6b', '#ffffff', '#e63950']); });
            // now the film really runs: jump by jump to THE END, and then the surprise lands on his head
            var p = kit.path(), k = 0, end = p[p.length - 1], hop = function () { if (k < p.length - 1) { k += 1; fx.fly(st, star(), p[k - 1], p[k], { size: 11.4, high: p.length > 2 ? 10 : 20, spin: -360, ms: p.length > 2 ? 420 : 1000, then: function () { sound('tick'); hop(); } }); return; } sound('ding'); for (var i = 0; i < reelOf[2]; i++) (function (q) { X.sk.after(120 + q * 130, function () { fx.fly(st, reelOf[1], [q % 2 ? -6 : 104, 30], [end[0] + (q ? (q % 2 ? 6 : -6) : 0), end[1] - 8], { size: 9, high: 14, spin: 540, ms: 520, then: function () { if (q) { sound('pop'); return; } movie = 2; sound('toot'); fx.boom(st, 'star', end[0], end[1] - 6, { n: 16 }); X.say(reelOf[3]); X.draw(); } }); }); })(i); };
            if (!X.demo) X.sk.after(900, function () { movie = 1; X.draw(); sound('page'); hop(); });
          }
        };
      }
    });
  });
})();
