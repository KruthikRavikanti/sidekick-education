/* Sidekick game shell: agentcards. Agent ID Lab, a spy lab at night. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Every agent has a number for a name. See-through cards, a voice tape, a stretchy card, light windows and a locked case are
   five ways to make that number, so words, digits and expanded form are SEEN as three disguises of the same agent.
     kind 'stack'  make: 352, cards: [300, 50, 2, 20], trap: [[300], [50, 2]]     drag cards on top of each other. Beside each other they read 30052.
     kind 'tape'   talk: 615, chips: ['six', 'hundred', 'fifteen', 'one', 'five'], want: ['six', 'hundred', 'fifteen'], trap: ['six', 'one', 'five']
                   talk: '0.305', chips: ['three hundred five', 'thousandths', 'hundredths'], want: [...], trap: ['three hundred five']   the last word is the size
     kind 'pull'   split: 352 (or '4.062'), trap: [0, 0, 0]                       pull each digit card until it is long enough. trap: zeros pulled out of each card
     kind 'plug'   make: 3045 (or '0.062'), tiles: [3, 4, 5, 0], from: 'words' | 'parts', trap: [3, null, 4, 5]     an empty window lets the light through
     kind 'dial'   make: 304056, from: 'words' | 'parts', trap: [3, 0, 4, null, 5, 6]      six wheels on a case, three on each side of the comma
   Round keys: kind and its keys above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), glass (a #hex tint for the light table), crew (first agent, 0 to 4). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#10233f';
  var FILM = ['#ffd23f', '#43e0b1', '#ff7d9c', '#6cb8ff', '#c79bff', '#ff9f43'], CREW = ['#9b5de5', '#3bceac', '#ff9f43', '#4d9de0', '#ff5d73'];

  K.look('agentcards', { world: 'night|none|0||chip|-3', host: '🦝', fx: 'zing', art: function (p) {
    var g = P.grad(['#0a1730', '#143055', '#1d4a72']), f = P.grad(['#22314f', '#131d33']), T = p.T, t = p.top, s = g.def + f.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>';
    // the big window over the city, behind the title
    s += D.rect(5, 6, 90, t + 14, '#0b1230', 3) + P.moon(20, t - 4, 5) + '<g opacity=".95">';
    [[33, 13, '#3c4f8f'], [42, 19, '#52478f'], [51, 11, '#35608f'], [59, 22, '#46539c'], [69, 15, '#5b4a94'], [78, 20, '#3a5c96'], [88, 12, '#4b4a92']].forEach(function (b, k) { s += P.tower(b[0], t + 16, 8, b[1] + 6, b[2], 0.55, k * 7 + 3); });
    s += '</g>' + D.rect(5, 6, 90, t + 14, 'none', 3, 'stroke="#2f5b86" stroke-width="1.6"') + D.line(50, 6, 50, t + 20, '#2f5b86', 1);
    // panels, pipes and little lamps on the wall
    for (i = 0; i < 4; i++) s += D.rect(i * 25 + 1.5, t + 24, 22, T - t - 40, 'rgba(140,200,255,.05)', 2, 'stroke="rgba(140,200,255,.12)" stroke-width=".5"');
    s += D.rect(0, T - 26, 100, 26, f.url) + D.rect(0, T - 26, 100, 1, '#6fd3ff', 0, 'opacity=".55"');
    for (i = 0; i < 9; i++) s += D.circ(4 + i * 11.5, T - 3.4, 0.9, ['#43e0b1', '#ffd23f', '#ff7d9c'][i % 3], 'opacity=".85"');
    return s;
  } });

  // ---- numbers and words
  var ONE = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TEN = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' '), UNIT = { tenths: 100, hundredths: 10, thousandths: 1 };
  var words = function (n) { return n < 20 ? ONE[n] : n < 100 ? TEN[Math.floor(n / 10)] + (n % 10 ? '-' + ONE[n % 10] : '') : n < 1000 ? ONE[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + words(n % 100) : '') : words(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? (n >= 10000 ? ', ' : ' ') + words(n % 1000) : ''); };
  var value = function (t) { return t.split(/[ -]/).reduce(function (a, w) { var o = ONE.indexOf(w), e = TEN.indexOf(w); return w === 'hundred' ? a * 100 : a + (o >= 0 ? o : e > 0 ? e * 10 : 0); }, 0); };
  var comma = function (s) { s = String(s); return s.indexOf('.') >= 0 || s.length < 4 ? s : s.slice(0, -3) + ',' + s.slice(-3); };
  var dec = function (v) { return String(v).indexOf('.') >= 0; }, milli = function (v) { return Math.round(Number(v) * 1000); };
  var decWords = function (v) { var a = String(v).split('.'), n = +a[1], u = ['', 'tenths', 'hundredths', 'thousandths'][a[1].length]; return (+a[0] ? words(+a[0]) + ' and ' : '') + words(n) + ' ' + u; };
  // the parts of a number: [{ d: digit, need: zeros to pull, i: its column }]
  var parts = function (v) { var s = String(v), dp = s.indexOf('.'), a = s.replace('.', '').split(''), n = a.length; return a.map(function (c, i) { return { d: +c, i: i, need: dp < 0 ? n - 1 - i : i }; }).filter(function (q) { return q.d > 0; }); };
  var partText = function (v, q, z) { return z < 0 ? '?' : !dec(v) ? comma(String(q.d) + '000000'.slice(0, z)) : z === 0 ? String(q.d) : '0.' + '0000'.slice(0, z - 1) + q.d; };
  var expanded = function (v) { return parts(v).map(function (q) { return partText(v, q, q.need); }).join(' + '); };
  // what a tape of words says: piles of value. One pile means the words belong together
  var hear = function (list) {
    var out = [], p = null, room = function (n) { return n >= 100 && n % 100 === 0 ? 100 : n >= 20 && n < 100 && n % 10 === 0 ? 10 : 1; };
    list.forEach(function (t) {
      if (t === 'hundred') { if (p && p.g > 0 && p.g < 10 && !p.loose) { p.g *= 100; p.room = 100; } else out.push(p = { k: 0, g: 0, room: 100, loose: '00' }); }
      else if (t === 'thousand') { if (p && p.g > 0 && !p.k && !p.loose) { p.k = p.g * 1000; p.g = 0; p.room = 1000; } else out.push(p = { k: 0, g: 0, room: 1000, loose: '000' }); }
      else { var n = value(t); if (p && !p.loose && n < p.room) { p.g += n; p.room = room(n); } else out.push(p = { k: 0, g: n, room: room(n) }); }
    });
    return out.map(function (q) { return q.loose || String(q.k + q.g); });
  };
  var hearDec = function (list) { var u = UNIT[list[list.length - 1]], a = u ? list.slice(0, -1) : list, at = a.indexOf('and'), w = 0; if (at >= 0) { w = a.slice(0, at).reduce(function (s, t) { return s + value(t); }, 0); a = a.slice(at + 1); } if (a.some(function (t) { return UNIT[t] || t === 'and'; }) || (at >= 0 && !a.length)) return null; return w * 1000 + a.reduce(function (s, t) { return s + value(t); }, 0) * (u || 1000); };
  // what two piles of cards read as: the digits you see from above. Two cards for one place get stuck
  var pile = function (list) { var seen = {}, sum = 0, ok = true; list.forEach(function (v) { var n = String(v).length; if (seen[n]) ok = false; seen[n] = 1; sum += v; }); return !list.length ? '' : ok ? String(sum) : '?'; };

  // ---- pictures
  // one see-through card, its left top corner at x, y. c: cell width, h: height, hide: how many cells at the right are covered
  var card = function (x, y, c, h, text, hide, col, solid) {
    var n = text.length, w = n * c, s = '', i, k = col || FILM[Math.min(5, n - 1)];
    s += '<path d="M' + (x + 1.6) + ' ' + y + 'H' + (x + w) + 'l2 ' + h / 2 + 'l-2 ' + h / 2 + 'H' + (x + 1.6) + 'q-1.6 0 -1.6 -1.6V' + (y + 1.6) + 'q0 -1.6 1.6 -1.6z" fill="' + k + '" fill-opacity="' + (solid ? 0.96 : 0.62) + '" stroke="#ffffff" stroke-width=".7" stroke-opacity=".9"/>' + D.rect(x + 1.4, y + 1.1, w - 2, h * 0.16, '#ffffff', 0.8, 'opacity=".4"');
    for (i = 0; i < n; i++) if (i < n - (hide || 0)) s += K.txt(x + (i + 0.5) * c, y + h * 0.76, text.charAt(i), Math.min(h * 0.74, c * 1.18), INK);
    return s;
  };
  var agent = function (x, y, s, i, hat, mood, dark) {
    var k = i % 4, top = [-15, -20, -14.4, -14.2][k], c = dark ? '#33507a' : CREW[i % 5], o = P.monster(0, 0, 1, c, mood || 'happy', k);
    if (dark) return P.at(x, y, s, '<g opacity=".85">' + D.path(['M-7 0q-2.4 -15 7 -15t7 15z', 'M-5.2 0q-1.6 -20 5.2 -20t5.2 20z', 'M-7 0q-1.8 -9 -.8 -11.600l2 1.600 .8 -4.400 2.600 2.400 2.400 -3.800 2.400 3.800 2.600 -2.400 .8 4.400 2 -1.600q1 2.600 -.8 11.600z', 'M-8 0q-1.600 -8 2.400 -9.600 1.600 -4.600 5.600 -4.600t5.600 4.600q4 1.600 2.400 9.600z'][k], c) + '</g>' + K.txt(0, -4, '?', 9, '#a9d4ff'));
    o += '<path d="M-4.9 ' + (top + 4.4) + 'h9.8v1.600q-.2 2.200 -2.300 2.200t-2.400 -2h-.4q-.3 2 -2.400 2t-2.300 -2.200z" fill="#141a2c"/><path d="M-3.900 ' + (top + 5.200) + 'l1.200 0M1 ' + (top + 5.200) + 'l1.200 0" stroke="#7fd4ff" stroke-width=".6" stroke-linecap="round"/>';
    return P.at(x, y, s, o + (hat ? D.pic(hat, 0, top - 1.600, 8.4) : ''));
  };
  var gridOf = function (list, n) { return JSON.stringify(list) === JSON.stringify(n); };

  S.shell.add('agentcards', function (spec) {
    var glass = /^#[0-9a-f]{6}$/i.test(spec.glass || '') ? spec.glass : '#bff1ff', crew0 = spec.crew || 0;
    var READ = { stack: function (r, d) { return pile(d.a) + pile(d.b); }, plug: function (r, d) { var a = d.w.map(function (v) { return v == null ? '' : v; }); return dec(r.make) ? a[0] + '.' + a.slice(1).join('') : a.join(''); }, dial: function (r, d) { return d.w.join(''); } };
    var good = function (r, d) {
      if (r.kind === 'stack') return READ.stack(r, d) === String(r.make);
      if (r.kind === 'tape') { if (dec(r.talk)) return UNIT[d.t[d.t.length - 1]] != null && hearDec(d.t) === milli(r.talk); var h = hear(d.t); return h.length === 1 && h[0] === String(r.talk); }
      if (r.kind === 'pull') return parts(r.split).every(function (q, i) { return d.z[i] === q.need; });
      var s = d.w.map(function (v) { return v == null ? ' ' : v; }).join(''), w = String(r.make).replace('.', ''); return r.kind === 'plug' ? s === w : s.replace(/^ +/, '') === w;
    };
    var slip = function (r, d) { return r.kind === 'stack' ? READ.stack(r, d) === pile(r.trap[0]) + pile(r.trap[1] || []) : r.kind === 'tape' ? gridOf(d.t, r.trap) : r.kind === 'pull' ? gridOf(d.z, r.trap) : gridOf(d.w, r.trap); };
    var goal = function (r) { return r.kind === 'tape' ? r.talk : r.kind === 'pull' ? r.split : r.make; };
    var face = function (r) { return r.from === 'parts' ? expanded(r.make) : dec(r.make) ? decWords(r.make) : words(r.make); };
    var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };

    return K.build('agentcards', spec, {
      picks: ['🎩', '👑', '🧢', '🎓', '🎀', '🪖'], pickKey: 'hats', pickLabel: 'Dress the agents in this', lines: ['Pick a disguise!', 'Tap the agent 3 times!'], intro: 'Pick a disguise for your agents. Then tap the agent!',
      host: '🦝', hostLabel: 'Chief Raccoon', emoji: '🕵️', done: 'Every agent is in. Mission complete!', last: 'Last agent. No help this time!', askSize: 4.3, cheerAt: [72, 25],
      read: function (o, name) {
        var r = { kind: o.kind, from: o.from || 'words', trap: o.trap }, bad = function (t) { fail('agentcards', name + ' ' + t); };
        if (!Array.isArray(o.trap)) bad('needs a `trap` list');
        if (o.kind === 'stack') { r.make = o.make; r.cards = o.cards; if (!(o.make >= 1 && o.make <= 1000) || !Array.isArray(o.cards)) bad('needs `make` (1 to 1000) and `cards`'); r.want = parts(o.make).map(function (q) { return +(q.d + '000'.slice(0, q.need)); }); if (r.want.concat(o.trap[0], o.trap[1] || []).some(function (v) { return o.cards.indexOf(v) < 0; })) bad('has no card for a part of the number'); }
        else if (o.kind === 'tape') { r.talk = o.talk; r.chips = o.chips; r.want = o.want; if (o.talk == null || !Array.isArray(o.chips) || !Array.isArray(o.want) || o.want.concat(o.trap).some(function (t) { return o.chips.indexOf(t) < 0; })) bad('needs `talk`, `chips` and `want`, all words on chips'); if (!good(r, { t: o.want })) bad(': the words in `want` do not say ' + o.talk); }
        else if (o.kind === 'pull') { r.split = o.split; if (parts(o.split || 0).length !== o.trap.length || o.trap.length > 4) bad('needs `split` with up to 4 digits that are not 0, and one `trap` number for each'); }
        else if (o.kind === 'plug') { r.make = o.make; r.tiles = o.tiles; r.n = String(o.make).replace('.', '').length; if (r.n < 3 || r.n > 4 || !Array.isArray(o.tiles) || o.trap.length !== r.n) bad('needs `make` with 3 or 4 digits, `tiles`, and a `trap` for each window'); }
        else if (o.kind === 'dial') { r.make = o.make; if (!(o.make >= 1000 && o.make <= 999999) || o.trap.length !== 6) bad('needs `make` (1,000 to 999,999) and a `trap` of 6'); }
        else bad('needs `kind`: stack, tape, pull, plug or dial');
        return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'stack' ? { a: [], b: [] } : r.kind === 'tape' ? { t: [] } : r.kind === 'pull' ? { z: parts(r.split).map(function () { return -1; }) } : { w: r.kind === 'dial' ? [null, null, null, null, null, null] : r.trap.map(function () { return null; }) }; },
      say: function (G) { return { stack: 'Stack the cards on the light table!', tape: 'Drag the words onto the voice tape!', pull: 'Pull each card long!', plug: 'Block every window. No light may get out!', dial: 'Turn the wheels to open the case!' }[G.r.kind]; },
      ask: function (G) {
        var r = G.r, i = G.index % 5; if (r.kind === 'tape') return ['The door asks: who is ' + comma(r.talk) + '? Say it!', 'Agent ' + comma(r.talk) + ' lost her voice. Say her name!', 'The robot guard wants ' + comma(r.talk) + ' in words!', 'A parrot must learn to say ' + comma(r.talk) + '!', 'Last door! Who is ' + comma(r.talk) + '?'][i];
        if (r.kind === 'pull') return ['Who hides inside ' + comma(r.split) + '? Pull it apart!', comma(r.split) + ' wears a disguise. Pull it off!', 'What is ' + comma(r.split) + ' made of? Pull!', 'Unmask ' + comma(r.split) + '! Pull it apart!', 'One last mask: ' + comma(r.split) + '. Pull!'][i];
        if (r.kind === 'dial') return 'The case wants ' + face(r) + '!';
        return (r.from === 'parts' ? ['', 'Half the badge is gone! ', '', '', 'A torn badge! '][i] + 'Make ' + face(r) + '!' : (dec(r.make) ? 'A tiny agent' : 'Agent ' + face(r)) + [' lost the badge.', ' got soup on the badge.', ' needs a new badge.', ': a goat ate the badge!', ' waits outside.'][i] + (dec(r.make) ? ' Make ' + face(r) + '!' : ' Make it!'));
      },
      how: function (G) { return { stack: ['Drag the longest card onto the light table.', 'Now drop the small cards right on top of it.'], tape: ['This dark band is the voice tape.', 'Drag the words onto it, in the order you say them.'], pull: ['Every digit has its own card. Pull it to the red line.', 'The paper strip adds up your cards.'], plug: ['Every window is one place, like tens or ones.', 'Drag a digit onto each window. No light may get out!'], dial: ['Tap a wheel to turn it. Or swipe it up.', 'Three wheels stand before the comma, three after.'] }[G.r.kind]; },
      action: function (G) { return G.r.kind === 'tape' ? 'Play the tape!' : G.r.kind === 'dial' ? 'Open it!' : 'Scan it!'; },
      win: function (G) { var r = G.r, v = goal(r); return r.kind === 'tape' ? comma(v) + ' is ' + r.want.join(' ') + '.' : r.kind === 'pull' ? comma(v) + ' = ' + expanded(v) + '.' : 'Cleared! ' + cap(face(r)) + ' is ' + comma(v) + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'stack' ? 'Put the small cards on top of the big one, not next to it.' : r.kind === 'tape' ? (dec(r.talk) ? 'The last word tells how small the pieces are.' : 'Words need place names, like hundred.') : r.kind === 'pull' ? 'Each digit has a place. Pull its card until it lines up.' : 'An empty place needs its 0. It keeps the spot.'; },
      steps: function (G, bad) {
        var r = G.r, out = [], used = {}, id = function (list, v) { for (var i = 0; i < list.length; i++) if (list[i] === v && !used[i]) { used[i] = 1; return 'c' + i; } };
        if (r.kind === 'stack') { (bad ? r.trap[0] : r.want).forEach(function (v) { out.push({ drag: id(r.cards, v), to: 'pileA' }); }); if (bad) (r.trap[1] || []).forEach(function (v) { out.push({ drag: id(r.cards, v), to: 'pileB' }); }); }
        else if (r.kind === 'tape') (bad ? r.trap : r.want).forEach(function (v) { out.push({ drag: id(r.chips, v), to: 'tape' }); });
        else if (r.kind === 'pull') parts(r.split).forEach(function (q, i) { out.push({ tap: 'pull' + i, times: (bad ? r.trap[i] : q.need) + 1 }); });
        else { var w = String(r.make).replace('.', ''), v = bad ? r.trap : r.kind === 'plug' ? w.split('').map(Number) : ('      ' + w).slice(-6).split('').map(function (c) { return c === ' ' ? null : +c; }); v.forEach(function (n, i) { if (n != null) out.push(r.kind === 'plug' ? { drag: id(r.tiles, n), to: 'win' + i } : { tap: 'up' + i, times: n + 1 }); }); }
        return out;
      },
      check: good, trap: slip,
      // "Let's do one together": what a hand does, said out loud with the numbers of this round
      lesson: function (G) {
        var r = G.r, v = goal(r), s = String(v), w = s.replace('.', ''), places = dec(v) ? ['ones', 'tenths', 'hundredths', 'thousandths'] : ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'].slice(0, w.length).reverse(), hole = -1, i;
        for (i = 1; i < w.length; i++) if (w.charAt(i) === '0' && hole < 0) hole = i;
        if (r.kind === 'stack') return [cap(words(r.want[0])) + ' is a long card: ' + r.want[0] + '.', cap(r.want.slice(1).map(words).join(' and ')) + (r.want.length > 2 ? ' go' : ' goes') + ' on top, right sides lined up.', 'From above you read ' + v + '.' + (hole > 0 ? ' The 0 shows an empty place.' : '')];
        if (r.kind === 'tape' && dec(v)) { var a = s.split('.'), u = r.want[r.want.length - 1]; return [+a[0] ? cap(words(+a[0])) + ' whole. At the point, say and.' : 'After the point you read ' + words(+a[1]) + '.', 'Count the places after the point: ' + a[1].length + '.', a[1].length + (a[1].length > 1 ? ' places' : ' place') + ' means ' + u + '. That word comes last.']; }
        if (r.kind === 'tape') return v >= 1000 ? ['Read what stands before the comma: ' + Math.floor(v / 1000) + '.', 'Say ' + words(Math.floor(v / 1000)) + ', then the word thousand.', 'Then the rest: ' + words(v % 1000) + '.'] : ['The ' + s.charAt(0) + ' stands for hundreds.', 'So say ' + words(+s.charAt(0)) + ', and then hundred.', 'What is left is ' + v % 100 + '. Say ' + words(v % 100) + '.'];
        if (r.kind === 'pull') { var q = parts(v); return ['The ' + q[0].d + ' stands in the ' + places[q[0].i] + ' place.', 'So it is worth ' + partText(v, q[0], q[0].need) + '. Pull until it lines up.', 'Add the cards and you get ' + comma(v) + ' back.']; }
        if (r.kind === 'plug') return [r.from === 'parts' ? partText(v, parts(v)[0], parts(v)[0].need) + ' means a ' + parts(v)[0].d + ' in the ' + places[parts(v)[0].i] + ' window.' : (dec(v) ? 'The last word is ' + face(r).split(' ').pop() + '. So we need every window.' : 'Start with the thousands: ' + words(+s.charAt(0)) + '.'), hole >= 0 ? 'No ' + places[hole] + ' here? That window gets a 0.' : 'Every place gets its digit.', 'Every window is dark. It reads ' + comma(v) + '.'];
        var hi = Math.floor(v / 1000), lo = v % 1000; return ['First the thousands: ' + hi + '. Dial it before the comma.', 'After the comma comes ' + lo + '. That side has three wheels too.', lo < 100 ? 'So dial ' + ('00' + lo).slice(-3) + '. The zeros keep the places.' : 'Every wheel has a digit: ' + comma(v) + '.'];
      },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), mine = (crew0 + X.index) % 5, scan = 0, tries = 0, GL = { stack: 27, tape: 25, pull: 62, plug: 28, dial: 51 }[r.kind], kit = {}, big = { x: 50, y: 60 };
        var crowd = X.memo.crowd = X.memo.crowd || {};
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 44, x: 50, y: 66, label: 'The agent', hand: [62, 78], onTap: function (n) { tries = n; fx.boom(st, 'spark', 50, 60, { n: 10 + n * 8 }); } });
        var fresh = function () { X.wave += 1; scan = 0; d.moved = true; if (!X.won()) X.say(X.askFor()); };
        var helpOn = function () { return X.teach >= 2 || X.help; }, right = function () { return good(r, d); };
        // drag and drop pieces keep their own list in the zones; after every drop the state is read back from them
        var follow = function (read) { var was = JSON.stringify(read()); st.on('change', function () { if (!X.started() || X.won()) return; var now = read(), t = JSON.stringify(now); if (t === was) return; was = t; for (var k in now) d[k] = now[k]; fresh(); sound('pop'); X.draw(); }); };
        // the wall: the badge that is being made, and the agents who are already in
        var wall = function (num) {
          var s = '', i, k = 0, on = X.won(), g = P.grad(['#ffffff', '#dfeaff']);
          s += D.rect(47, 25.6, 50, 19.6, 'rgba(12,24,52,.72)', 2, 'stroke="#2f5b86" stroke-width=".6"'); for (i = 1; i < 4; i++) s += D.line(48.5, 25.6 + i * 4.6, 95.5, 25.6 + i * 4.6, 'rgba(160,215,255,.22)', 0.4);
          for (i = 0; i < X.total; i++) if (crowd[i] && (i !== X.index || on)) { s += agent(52.6 + k * 9.7, 44.8, 0.62, (crew0 + i) % 5, X.pick(), 'happy') + K.txt(52.6 + k * 9.7, 44, crowd[i], Math.min(3, 9 / String(crowd[i]).length), '#ffffff'); k += 1; }
          if (!k) s += D.text(72, 36.800, 'Agents in the lab', 3.4, '#9fd4ff', 'middle', '#0c1834');
          s += g.def + D.rect(3, 26.6, 42, 18.6, 'rgba(0,0,0,.35)', 2.2) + D.rect(3, 25.6, 42, 18.6, g.url, 2.2) + D.rect(3, 25.6, 42, 3.4, on ? '#2fbf87' : '#ff7d9c', 2) + D.rect(3, 27.4, 42, 1.600, on ? '#2fbf87' : '#ff7d9c') + D.rect(20.6, 26.3, 7, 1.5, '#0c1834', 0.75) + D.rect(5, 30.2, 14, 12.6, '#1b3357', 1.2) + agent(12, 42.8, 0.72, mine, on ? X.pick() : '', 'happy', !on);
          s += K.txt(31.8, 33.4, 'AGENT', 2.6, '#6a7fa6') + (num === '' || num === '.' ? D.rect(22, 35, 20, 6.5, '#d3def3', 1.2) : K.txt(31.8, 41.2, num, Math.min(7.4, 34 / Math.max(3, String(num).length)), INK));
          if (on) s += '<g class="k-pop" transform="rotate(-9 82 30)">' + '</g>';
          return s;
        };
        var table = function () { var g = P.grad([P.light(glass, 0.62), glass]), s = P.glow(50, 47 + GL / 2, 58, glass, 0.32) + g.def + D.rect(2, 46.4, 96, GL + 1.6, '#0a1428', 2.6) + D.rect(3.4, 47.4, 93.2, GL - 0.6, g.url, 1.8), i; for (i = 1; i < 12; i++) s += D.line(3.4 + i * 7.76, 47.4, 3.4 + i * 7.76, 46.8 + GL, 'rgba(16,35,63,.07)', 0.3); return s + D.poly([[60, 47.4], [72, 47.4], [60 - GL * 0.4, 46.8 + GL], [48 - GL * 0.4, 46.8 + GL]], '#ffffff', 'opacity=".35"'); };
        // an open gadget case: soft foam with a hollow cut for every piece
        var tray = function (y, h, holes) { var g = P.grad(['#5b76c9', '#3f57a6']), s = g.def + D.rect(2, y, 96, h, '#0c1834', 3) + D.rect(3.4, y + 1.4, 93.2, h - 2.8, g.url, 2.2), i; for (i = 0; i < 40; i++) s += D.circ(6 + (i * 37) % 89, y + 3 + (i * 23) % Math.max(4, h - 6), 0.35, '#ffffff', 'opacity=".22"'); (holes || []).forEach(function (q) { s += D.rect(q.x - q.w / 2 - 0.5, q.y - q.h / 2 - 0.3, q.w + 1, q.h + 1, '#22336e', 2, 'stroke="#8fa8ee" stroke-width=".4"'); }); return s; };

        if (r.kind === 'stack') {
          var L = String(r.make).length, C = L > 3 ? 10.4 : 13.6, H = 16, ax = 6 + L * C, yy = 53.2, A = st.zone({ id: 'pileA', x: 5, y: 48, w: ax - 4, h: 24, look: 'ghost', showLabel: false, layout: 'free', label: 'The light table' }), B = st.zone({ id: 'pileB', x: ax + 4, y: 48, w: 92 - ax, h: 24, look: 'ghost', showLabel: false, layout: 'free', label: 'Next to the pile' });
          var spots = K.flow(r.cards, { widths: r.cards.map(function (v) { return String(v).length * C + 3; }), x0: 6, x1: 94, y: 0, rowH: 19.4, gap: 3 }), lift = spots.rows > 1 ? 88.4 : 98.4, cards = r.cards.map(function (v, i) { spots[i].y += lift; return X.g(st.sprite({ id: 'c' + i, html: '', w: String(v).length * C + 2.6, h: H, x: spots[i].x, y: spots[i].y, drag: true, kind: 'card', label: 'The card ' + v })); });
          var skin = function (i, hide, solid) { var t = String(r.cards[i]), key = hide + ':' + solid; if (cards[i].key_ === key) return; cards[i].key_ = key; cards[i].set({ html: '<svg viewBox="0 0 ' + (t.length * C + 2.6) + ' ' + H + '" style="width:100%;height:100%;overflow:visible;filter:drop-shadow(0 .5cqw .7cqw rgba(8,16,36,.35))">' + card(0.2, 0.2, C, H - 0.4, t, hide, null, solid) + '</svg>', w: t.length * C + 2.6, h: H }); };
          var ids = function (z) { return z.sprites.map(function (s) { return r.cards[+s.id.slice(1)]; }).sort(function (p, q) { return q - p; }); };
          follow(function () { return { a: ids(A), b: ids(B) }; });
          kit = {
            glass: 0, num: function () { var t = READ.stack(r, d); return t.indexOf('?') >= 0 ? '??' : comma(t); },
            draw: function () {
              var s = tray(75.4, 46, spots.map(function (q, i) { return { x: q.x, y: q.y, w: String(r.cards[i]).length * C + 2, h: H }; })), lay = function (z, right) { var list = z.sprites.slice().sort(function (p, q) { return r.cards[+q.id.slice(1)] - r.cards[+p.id.slice(1)]; }); list.forEach(function (sp, k) { var n = String(r.cards[+sp.id.slice(1)]).length, nx = list[k + 1], dy = pile(ids(z)) === '?' ? k * 2.2 - 2 : 0; skin(+sp.id.slice(1), nx ? Math.min(n, String(r.cards[+nx.id.slice(1)]).length) * (dy ? 0 : 1) : 0); sp.moveTo(right - n * C / 2 + 1.3, yy + H / 2 + dy); sp.el.style.zIndex = 12 + k; }); };
              cards.forEach(function (sp, i) { if (!sp.zoneRef) { skin(i, 0, true); sp.moveTo(spots[i].x, spots[i].y); sp.el.style.zIndex = 11; } });
              lay(A, ax); var m = d.b.length ? String(d.b[0]).length : 0; lay(B, ax + 1 + m * C);
              if (X.started()) { s += D.rect(ax - L * C - 0.6, yy - 0.8, L * C + 1.4, H + 1.6, 'rgba(255,255,255,.35)', 1.6, 'stroke="' + INK + '" stroke-width=".5" stroke-dasharray="1.6 1.4" opacity=".7"'); for (var u = 0; u < L; u++) s += D.text(ax - (u + 0.5) * C, 51.4, ['ones', 'tens', 'hundreds', 'thousands'][u], L > 3 ? 2.4 : 3.1, INK, 'middle', '#ffffff'); if (helpOn()) s += D.line(ax + 0.6, 49, ax + 0.6, 72.8, '#ff3d71', 0.6, 'stroke-dasharray="1.6 1.6"') + D.text(ax + 2.6, 72.4, 'line up here', 3.4, '#c21e52', 'start', '#ffffff'); }
              if (X.won()) { var z = String(r.make); s += P.glow(ax - L * C / 2, yy + H / 2, 21, '#fff6c0', 0.9); for (var i = 0; i < z.length; i++) if (z.charAt(i) === '0') s += '<g class="k-glow">' + D.rect(ax - (L - i) * C, yy - 1.4, C, H + 2.8, 'none', 2, 'stroke="#ff3d71" stroke-width="1"') + '</g>'; }
              return s;
            },
            point: function () { for (var i = 0; i < r.want.length; i++) if (d.a.indexOf(r.want[i]) < 0) { var k = r.cards.indexOf(r.want[i]); return [cards[k].x + 3, cards[k].y + 6]; } return null; },
            miss: function () { var t = READ.stack(r, d); return t.indexOf('?') >= 0 ? 'Two cards want the same spot!' : t.length > String(r.make).length ? 'That reads ' + comma(t) + '. Way too long!' : 'That reads ' + comma(t) + '. Check the words.'; }
          };
        }
        if (r.kind === 'tape') {
          var isD = dec(r.talk), ws = r.chips.map(function (t) { return Math.max(11, t.length * 2.42 + 5); }), T = st.zone({ id: 'tape', x: 4, y: 75, w: 92, h: 15, look: 'ghost', showLabel: false, layout: 'row', capacity: 6, gap: 0.8, pad: 1, label: 'The voice tape' }), at = K.flow(r.chips, { widths: ws, x0: 4, x1: 96, y: 0, rowH: 13, gap: 2 }), lift = at.rows > 1 ? 101.4 : 107.6;
          var chips = r.chips.map(function (t, i) { at[i].y += lift; return X.g(st.sprite({ id: 'c' + i, html: K.tile(t, false, 4.4), w: ws[i], h: 10.8, x: at[i].x, y: at[i].y, drag: true, kind: 'word', z: 11, label: t })); });
          follow(function () { return { t: T.sprites.map(function (s) { return r.chips[+s.id.slice(1)]; }) }; });
          var unitBox = function (x, y, z, m, u, col) { var s = D.rect(x, y, z, z, '#ffffff', 0.3), i, k = Math.min(1000, m), full = Math.floor(k / 100), q = Math.floor((k % 100) / 10), b = k % 10, c = z / 10; s += D.rect(x, y, full * c, z, col) + D.rect(x + full * c, y, c, q * c, col); if (b) s += D.rect(x + full * c, y + q * c, c * b / 10, c, P.dark(col, 0.3)); for (i = 1; i < 10; i++) { s += D.line(x + i * c, y, x + i * c, y + z, INK, 0.16, 'opacity=".5"'); if (u < 100) s += D.line(x, y + i * c, x + z, y + i * c, INK, 0.12, 'opacity=".4"'); } return s + D.rect(x, y, z, z, 'none', 0.3, 'stroke="' + INK + '" stroke-width=".5"'); };
          kit = {
            num: function () { return comma(r.talk); },
            draw: function () {
              var s = tray(93.2, 29.6, at.map(function (q, i) { return { x: q.x, y: q.y, w: ws[i], h: 10.8 }; })), i, roll = X.won() || scan ? 'class="k-spin" style="animation-duration:1.6s"' : '', a, w, x, c;
              s += D.rect(2, 73.6, 96, 18, '#131b31', 2.4, 'stroke="#ff7d9c" stroke-width=".7"') + D.rect(5, 76, 90, 13, '#3a2a24', 1.2); for (i = 0; i < 15; i++) s += D.rect(6 + i * 6, 74.4, 2.6, 0.9, '#48568a', 0.4) + D.rect(6 + i * 6, 89.9, 2.6, 0.9, '#48568a', 0.4);
              if (X.started() && !d.t.length) s += K.txt(50, 84, '▶  ' + (X.solo ? 'voice tape' : 'drop words here'), 4, '#c9a99a');
              if (X.step() < 2) return s;
              if (isD) {
                var m = d.t.length ? hearDec(d.t) : null, u = UNIT[d.t[d.t.length - 1]] || 1000, show = helpOn() || X.teach >= 1 || scan || X.won();
                if (show) s += unitBox(18, 49.4, 18.6, milli(r.talk) % 1000, 1, '#6cb8ff') + D.text(27.3, 71.4, comma(r.talk), 3.4, INK, 'middle', '#ffffff') + (milli(r.talk) >= 1000 ? D.text(12.4, 60, Math.floor(+r.talk) + ' and', 3.6, INK, 'middle', '#ffffff') : '');
                x = show ? 58 : 40; var wh = m == null ? 0 : Math.floor(m / 1000);
                if (m == null) s += D.text(show ? 67 : 50, 60, d.t.length ? '. . . ?' : 'What does it say?', 3.8, '#54719c', 'middle', '#ffffff');
                else if (wh > 9) { for (i = 0; i < 84; i++) s += D.rect(x - 14 + (i % 14) * 3.6, 48.8 + Math.floor(i / 14) * 3.5, 3, 3, i % 3 ? '#ff7d9c' : '#ffa7bb', 0.4, 'stroke="#fff" stroke-width=".2"'); s += D.text(x + 9, 71.4, comma(wh) + ' whole ones!', 3.6, '#c21e52', 'middle', '#ffffff'); }
                else s += unitBox(x, 49.4, 18.6, m % 1000 || (m ? 1000 : 0), u, '#ff7d9c') + (wh ? D.text(x - 6, 60, wh + ' and', 3.6, INK, 'middle', '#ffffff') : '') + D.text(x + 9.3, 71.4, String(m / 1000), 3.4, '#c21e52', 'middle', '#ffffff');
                return s;
              }
              a = hear(d.t); w = a.join('').length + (a.length - 1) * 0.7; c = Math.min(10.4, 82 / Math.max(1, w)); x = 50 - w * c / 2;
              if (!a.length) s += D.text(50, 61, 'What does the tape say?', 4, '#54719c', 'middle', '#ffffff');
              a.forEach(function (t, k) { var n = t.length, v = +t, list = []; if (!v) list = [t]; else for (i = 0; i < n; i++) if (t.charAt(i) !== '0') list.push(t.charAt(i) + '00000'.slice(0, n - 1 - i)); list.forEach(function (q, j) { s += '<g class="k-pop">' + card(x + (n - q.length) * c, 60 - c * 0.72, c, c * 1.4, q, j < list.length - 1 ? list[j + 1].length : 0, !v ? '#aab6cf' : null) + '</g>'; }); x += (n + 0.7) * c; });
              return s;
            },
            point: function () { for (var i = 0; i < r.want.length; i++) if (d.t[i] !== r.want[i]) { for (var k = 0; k < chips.length; k++) if (r.chips[k] === r.want[i] && !chips[k].zoneRef) return [chips[k].x + 3, chips[k].y + 5]; return null; } return null; },
            miss: function () { if (isD) { var m = hearDec(d.t); return m == null ? 'The tape got tangled. Try a new order.' : m > milli(r.talk) ? 'Whoa! That is ' + (m >= 10000 ? m / 1000 + ' whole ones!' : 'too much.') : 'That is ' + m / 1000 + '. Too small!'; } var a = hear(d.t); return a.length > 1 ? 'It says ' + a.join(', ') + '. Who is that?' : 'It says ' + comma(a[0]) + '. Not our agent!'; }
          };
        }
        if (r.kind === 'pull') {
          var isP = dec(r.split), ds = String(r.split).replace('.', '').split(''), n = ds.length, q = parts(r.split), c = n <= 3 ? 14 : n === 4 ? 13 : 11.6, x0 = 56 - n * c / 2, x1 = x0 + n * c, top = 64.4, hh = Math.min(15, 44.4 / q.length), ch = hh - 1.8, zcap = isP ? 4 : Math.min(6, n + 1);
          q.forEach(function (p, i) {
            var y = top + i * hh + ch / 2, set = function (z) { d.z[i] = z; d.moved = true; if (helpOn() && z === p.need) sound('ding'); };
            X.key('pull' + i, d.z[i] < 0 ? '⬇' : '+0', 9, 11, false, 'Pull card ' + p.d + ' longer', function () { var m = isP ? p.i + 1 : zcap - p.i; fresh(); set(d.z[i] >= Math.max(p.need + 1, Math.min(m, 4)) ? 0 : d.z[i] + 1); sound('tick'); }, 4.6, y, Math.min(12, ch));
            K.touch(st, { x: 16, y: y - hh / 2, w: 82, h: hh, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return isP ? [x0 + (p.i - Math.max(0, d.z[i])) * c - 2, y] : [x0 + (p.i + 1 + Math.max(0, d.z[i])) * c + 2, y]; }, value: function () { return d.z[i]; },
              want: function (px) { var z = isP ? Math.round((x0 + (p.i + 1) * c - px) / c - 0.7) : Math.round((px - x0 - p.i * c) / c - 0.7); return Math.max(0, Math.min(p.need + 1, z)); }, set: function (z) { fresh(); set(z); sound('tick'); X.draw(); st.changed(); } });
          });
          kit = {
            num: function () { return comma(r.split); },
            draw: function () {
              var s = '', i, j, show = helpOn(), all = d.z.every(function (z) { return z >= 0; });
              if (X.step() < 2) return s;
              for (i = 0; i < n; i++) s += D.rect(x0 + i * c, 48.6, c, 59.4, i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(16,35,63,.05)') + D.rect(x0 + i * c + 0.8, 54.4, c - 1.6, 8.6, +ds[i] ? INK : '#8fa6c4', 1.6) + K.txt(x0 + (i + 0.5) * c, 61.5, ds[i], 7.6, +ds[i] ? '#ffffff' : '#dfeaff');
              var nm = isP ? ['ones', 'tenths', 'hundredths', 'thousandths'] : (n > 4 ? ['1', '10', '100', '1,000', '10,000', '100,000'] : ['ones', 'tens', 'hundreds', 'thousands']).slice(0, n).reverse(); for (i = 0; i < n; i++) s += D.text(x0 + (i + 0.5) * c, n === 4 ? (i % 2 ? 50.4 : 53.4) : 52.6, nm[i], n > 4 ? 2.9 : 3.1, INK, 'middle', '#ffffff');
              if (isP) s += D.circ(x0 + c, 62, 1.2, '#ff3d71'); else if (n > 3) s += K.txt(x1 - 3 * c, 62.6, ',', 8, '#ff3d71');
              if (show) s += D.line(isP ? x0 - 0.6 : x1 + 0.6, 49, isP ? x0 - 0.6 : x1 + 0.6, 108, '#ff3d71', 0.7, 'stroke-dasharray="1.8 1.6"');
              q.forEach(function (p, i) {
                var y = top + i * hh, z = d.z[i], col = FILM[isP ? [3, 2, 1, 0][p.i] : Math.min(5, n - 1 - p.i)], px = x0 + p.i * c;
                st.sprites['pull' + i].set({ html: K.tile(z < 0 ? '⬇' : isP ? '0+' : '+0', z < 0, 4.8), w: 11, h: Math.min(12, ch) });
                if (z < 0) { s += D.rect(px + 0.6, y + 0.2, c - 1.2, ch - 0.4, 'none', 1.4, 'stroke="' + INK + '" stroke-width=".4" stroke-dasharray="1.4 1.4" opacity=".5"'); return; }
                if (!isP) s += card(px, y, c, ch, p.d + '000000'.slice(0, z), 0, col);
                else { var w = (z + 1) * c, l = px - z * c; s += '<path d="M' + (px + c - 1.4) + ' ' + y + 'H' + l + 'l-2 ' + ch / 2 + 'l2 ' + ch / 2 + 'H' + (px + c - 1.4) + 'q1.4 0 1.4 -1.4v' + (2.8 - ch) + 'q0 -1.4 -1.4 -1.4z" fill="' + col + '" fill-opacity=".72" stroke="#fff" stroke-width=".7"/>'; for (j = 0; j <= z; j++) s += K.txt(l + (j + 0.5) * c, y + ch * 0.79, j === z ? p.d : 0, Math.min(10.6, ch * 0.8), INK); if (z) s += D.circ(l + c, y + ch * 0.78, 1, INK); }
              });
              // what the pulled cards add up to, printed on a strip
              s += D.rect(3, 111, 94, 11.4, '#fffdf2', 1.4) + D.line(3, 113, 97, 113, '#d9d2bd', 0.3, 'stroke-dasharray="1 1"');
              var t = q.map(function (p, i) { return partText(r.split, p, d.z[i]); }).join(' + '); if (all && (show || X.won())) { var sum = q.reduce(function (a, p, i) { return a + Math.round((isP ? p.d / Math.pow(10, d.z[i]) : p.d * Math.pow(10, d.z[i])) * 1e4); }, 0) / 1e4; t += ' = ' + comma(sum); }
              return s + K.txt(50, 119.4, t, Math.min(5.6, 150 / t.length), INK);
            },
            point: function () { for (var i = 0; i < q.length; i++) if (d.z[i] !== q[i].need) return [13, top + i * hh + ch * 0.8]; return null; },
            miss: function () { var i, sum = q.reduce(function (a, p, i) { return a + (d.z[i] < 0 ? 0 : isP ? Math.round(p.d * 1000 / Math.pow(10, d.z[i])) / 1000 : p.d * Math.pow(10, d.z[i])); }, 0); for (i = 0; i < q.length; i++) if (d.z[i] < 0) return 'A card is still tucked in. Pull it out!'; return 'Those add up to ' + comma(isP ? String(K.nice(sum)) : sum) + ', not ' + comma(r.split) + '!'; }
          };
        }
        if (r.kind === 'plug') {
          var N = r.n, isW = dec(r.make), W = N === 4 ? 17.6 : 21, G2 = 4.4, wx = 50 - (N * W + (N - 1) * G2) / 2, cx = function (i) { return wx + W / 2 + i * (W + G2); }, zs = [], i, names = isW ? ['ones', 'tenths', 'hundredths', 'thousandths'] : ['thousands', 'hundreds', 'tens', 'ones'].slice(4 - N);
          for (i = 0; i < N; i++) zs.push(st.zone({ id: 'win' + i, x: cx(i) - W / 2, y: 49, w: W, h: 19.6, look: 'ghost', showLabel: false, layout: 'grid', cols: 1, rows: 1, capacity: 1, swap: true, label: 'The ' + names[i] + ' window' }));
          var home = K.flow(r.tiles, { widths: r.tiles.map(function () { return 13; }), x0: r.tiles.length === 5 ? 20 : 5, x1: r.tiles.length === 5 ? 80 : 95, y: 0, rowH: 18.4, gap: 3.4 }), lift2 = home.rows > 1 ? 90.6 : 99.8, tiles = r.tiles.map(function (v, k) { return X.g(st.sprite({ id: 'c' + k, html: '<div class="lk-key" style="font-size:9.600cqw;border-radius:2cqw;background:linear-gradient(#33507a,#1a2c4d);color:#fff;--kd:#0c1834"><span>' + v + '</span></div>', w: 13, h: 15, x: home[k].x, y: (home[k].y += lift2), drag: true, kind: 'digit', z: 11, label: 'The digit ' + v })); });
          follow(function () { return { w: zs.map(function (z) { return z.sprites.length ? r.tiles[+z.sprites[0].id.slice(1)] : null; }) }; });
          kit = {
            num: function () { return comma(READ.plug(r, d)); },
            draw: function () {
              var s = tray(77.4, 44.8, home.map(function (q) { return { x: q.x, y: q.y, w: 13, h: 15 }; })), k;
              if (X.step() < 2) return s;
              for (k = 0; k < N; k++) {
                var on = d.w[k] == null && !(X.won()); s += (on ? P.beam(cx(k), 52, cx(k) + (k - (N - 1) / 2) * 7, 100, 20, '#fff2a0') : '') + D.rect(cx(k) - W / 2 - 1, 48.4, W + 2, 21, '#22314f', 2) + D.rect(cx(k) - W / 2, 49.4, W, 19, on ? '#fff9d0' : '#0f1c36', 1.4) + (on ? P.glow(cx(k), 59, 12, '#fff2a0', 0.95) : '');
                s += D.text(cx(k), 73.2, names[k], N === 4 && isW ? 3 : 3.2, INK, 'middle', '#ffffff');
              }
              s += isW ? D.circ(cx(0) + W / 2 + G2 / 2, 67.6, 1.7, '#ff3d71') : N === 4 ? K.txt(cx(0) + W / 2 + G2 / 2, 69.4, ',', 11, '#ff3d71') : '';
              return s;
            },
            point: function () { var w = String(r.make).replace('.', ''), i, k; for (i = 0; i < N; i++) if (String(d.w[i]) !== w.charAt(i)) for (k = 0; k < tiles.length; k++) if (String(r.tiles[k]) === w.charAt(i) && !tiles[k].zoneRef) return [tiles[k].x + 3, tiles[k].y + 7]; return null; },
            // empty windows cannot hold their place: the tiles slide together, and the child reads what is left
            miss: function () { var full = [], t = comma(READ.plug(r, d)), hole = d.w.indexOf(null) >= 0; d.w.forEach(function (v, i) { if (v != null && !(isW && i === 0)) full.push(i); }); if (hole) { var a = isW ? 1 : (N - full.length) / 2; full.forEach(function (i, k) { zs[i].sprites[0].moveTo(cx(a + k), 59); }); X.later(3400, function () { zs.forEach(function (z) { z._layout(); }); }); } return hole ? 'Light got out! It slid shut and reads ' + t + '.' : 'That reads ' + t + '. Check each place.'; }
          };
        }
        if (r.kind === 'dial') {
          var xs = [0, 1, 2, 3, 4, 5].map(function (i) { return 14.2 + i * 13.2 + (i > 2 ? 5.6 : 0); });
          xs.forEach(function (x, i) {
            var turn = function (dv) { return function () { var v = d.w[i]; d.w[i] = v == null ? (dv > 0 ? 0 : 9) : v + dv > 9 || v + dv < 0 ? null : v + dv; fresh(); sound('tick'); }; };
            K.hot(X, 'up' + i, x, 66, 12.6, 12, 'Wheel ' + (i + 1) + ', one up', turn(1)); K.hot(X, 'dn' + i, x, 80, 12.6, 12, 'Wheel ' + (i + 1) + ', one down', turn(-1));
            K.touch(st, { x: x - 6.4, y: 60, w: 12.8, h: 27, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (px, py) { return (py < 73 ? 'up' : 'dn') + i; }, scrub: { y: ['dn' + i, 'up' + i] }, per: 7 });
          });
          kit = {
            num: function () { return comma(READ.dial(r, d)); },
            draw: function () {
              var on = X.won(), g = P.grad(['#7a4a34', '#4c2a20']), m = P.grad(['#f4f7ff', '#c3cfe6', '#8fa0c4']), s = '', w = String(r.make), show = X.teach >= 1 || X.help;
              if (X.step() < 2) return s;
              s += g.def + m.def + D.path('M40 52v-3q0 -2 2 -2h16q2 0 2 2v3', 'none', 'stroke="#2b1812" stroke-width="2.200"') + (on ? P.glow(50, 74, 32, '#ffe27a', 0.9) : '') + D.rect(4, 51.4, 92, 45, g.url, 4, 'stroke="#2b1812" stroke-width="1"') + D.rect(6, 53.4, 88, 41, 'none', 3, 'stroke="#c98a5e" stroke-width=".5" stroke-dasharray="1.600 1.200"');
              [0, 1].forEach(function (k) { var a = xs[k * 3] - 7.4, b = xs[k * 3 + 2] + 7.4; s += D.rect(a, 58, b - a, 31, '#1a1116', 2.400) + D.text((a + b) / 2, 92.3, k ? 'ones side' : 'thousands side', 3, '#ffe2b8', 'middle', '#4c2a20'); });
              s += K.txt(50 + 0.1, 80, ',', 13, '#ffd23f') + D.rect(26, 50, 6, 4.4, m.url, 0.8, on ? 'transform="rotate(-38 26 54)"' : '') + D.rect(68, 50, 6, 4.4, m.url, 0.8, on ? 'transform="rotate(38 74 54)"' : '');
              xs.forEach(function (x, i) { var v = d.w[i], nx = v == null ? 0 : v === 9 ? '-' : v + 1, pv = v == null ? 9 : v === 0 ? '-' : v - 1; s += D.rect(x - 6, 60, 12, 27, m.url, 1.6) + D.rect(x - 6, 66.6, 12, 13.8, v == null ? '#fff2a0' : '#ffffff', 0.8) + K.txt(x, 65, nx, 4.6, '#7285ab') + K.txt(x, 77.2, v == null ? '' : v, 10.5, INK) + K.txt(x, 85.6, pv, 4.6, '#7285ab') + D.poly([[x - 1.6, 61.6], [x + 1.6, 61.6], [x, 60.4]], '#ff3d71') + D.poly([[x - 1.6, 85.8 + 0.4], [x + 1.6, 86.2], [x, 87.4]], '#ff3d71', 'opacity=".6"'); });
              // what each half has to say, on a paper note under the case
              s += D.rect(4, 100, 92, 20, '#fffdf2', 1.6) + D.pic('🔎', 90, 117, 9);
              if (show && r.from !== 'parts') { var hi = Math.floor(r.make / 1000), lo = r.make % 1000; s += K.txt(27.4, 109.4, words(hi), hi > 99 ? 3.4 : 4.2, '#c21e52') + K.txt(27.4, 114.4, 'thousand', 3.6, '#6a7fa6') + K.txt(70, 109.4, lo ? words(lo) : 'nothing', lo > 99 ? 3.4 : 4.2, '#1f6fc2') + D.arrow(27.4, 100.2, 27.4, 97.4, '#c21e52', 0.7) + D.arrow(70, 100.2, 70, 97.4, '#1f6fc2', 0.7) + D.line(49.6, 102, 49.6, 118, '#d9d2bd', 0.4); }
              else if (show) parts(r.make).forEach(function (p, k) { s += K.txt(16 + (k % 4) * 21, 111.5 + (k > 3 ? 7 : 0), partText(r.make, p, p.need), 4.4, FILM[w.length - 1 - p.i] === '#ffd23f' ? '#a87500' : P.dark(FILM[w.length - 1 - p.i], 0.35)); });
              else s += K.txt(48, 112, 'Every place needs a digit.', 4, '#6a7fa6');
              return s;
            },
            point: function () { var w = ('      ' + r.make).slice(-6), i; for (i = 0; i < 6; i++) if ((d.w[i] == null ? ' ' : String(d.w[i])) !== w.charAt(i)) return [xs[i] + 2, 70]; return null; },
            miss: function () { var t = READ.dial(r, d), full = d.w.map(function (v) { return v == null ? ' ' : v; }).join('').replace(/^ +/, ''); return full.indexOf(' ') >= 0 ? 'An empty wheel! The case reads ' + comma(t) + '.' : 'Click, clunk. ' + comma(t) + ' does not open it.'; }
          };
        }
        return {
          draw: function () {
            var s = '';
            if (!X.started()) { s += P.glow(50, 62, 40, glass, 0.55) + D.oval(50, 91, 24, 3.4, 'rgba(120,210,255,.35)') + agent(50, 90, 2.1 + tries * 0.06, mine, X.step() === 1 ? X.pick() : '', ['happy', 'wow', 'happy', 'wow'][tries]); if (tries > 1) s += D.pic('🔎', 68, 74, 12); }
            else s += wall(kit.num()) + table() + kit.draw();
            V.set(s);
          },
          point: function () { return X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved) ? kit.point() : null; },
          miss: function () { scan = 1; X.say(kit.miss()); fx.shake(st, 1.3); fx.flash(st, 'rgba(255,61,113,.45)'); fx.boom(st, 'smoke', 12, 40, { n: 10 }); X.later(4600, function () { scan = 0; X.say(X.askFor()); }); },
          win: function () {
            crowd[X.index] = comma(goal(r)); fx.flash(st, 'rgba(190,241,255,.8)'); fx.boom(st, 'ring', 12, 36, { colors: ['#43e0b1'], size: 1.4 }); fx.boom(st, 'spark', 12, 36, { n: 30, colors: [CREW[mine], '#ffffff', '#ffd23f'] }); fx.fly(st, X.pick(), [50, 118], [12, 32], { size: 12, high: 20, spin: 360, ms: 700 });
            X.say(X.index === X.total - 1 ? 'The whole team is in. Case closed!' : ['Cleared! Agent ' + comma(goal(r)) + ' is in.', 'A perfect match. Welcome in!', 'Beep! That is our agent.', 'Cleared! Nice hat, too.'][X.index % 4]);
            // the disguise is off: the agent steps out, with the hat on
            var spot = { stack: [50, 99, 34], tape: [86, 104, 22], pull: [88, 92, 22], plug: [50, 100, 34], dial: [89, 109, 21] }[r.kind], out = st.sprite({ html: '<svg viewBox="-10 -26 20 27" style="width:100%;height:100%;overflow:visible"><g class="k-bob" style="animation-duration:1.1s">' + agent(0, 0, 1, mine, X.pick(), 'happy') + '</g></svg>', w: spot[2] * 0.74, h: spot[2], x: spot[0], y: spot[1], z: 24, label: 'The agent' }); out.el.style.pointerEvents = 'none'; out.hide();
            X.sk.after(620, function () { out.show(); out.pop(); sound('toot'); fx.boom(st, 'smoke', spot[0], spot[1] + 6, { n: 16 }); });
            if (X.index === X.total - 1) fx.finale(X, ['#6fd3ff', '#ffd23f', '#ff7d9c', '#43e0b1']);
          }
        };
      }
    });
  });
})();
