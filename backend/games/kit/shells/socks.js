/* Sidekick game shell: socks. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ socks
     Laundry Day, for odd and even. Things come out of the wash and go on the line in PAIRS.

       socks: 9       the child hangs up 9 socks with "+ pair" and "+ 1 sock" (so 9 is built as 4 pairs and one more),
                      then says what the line shows: EVEN (every sock has a partner) or ODD (one is left over).
                      The count is always on screen: counting is not what this game is about.
       twins: 12      12 socks for two twins, the same for each. The child deals them out with a "+ sock" key under
                      each twin: 6 + 6 = 12. An even number is two equal groups. trap: [left, right] of the slip
                      (default: one twin gets two more than the other).

     A miss plays out: the line or the twins say what they hold ("One sock has no partner!").
     The game starts with play: pick what is in the wash and shake the basket three times (`play: false` skips it).
     Teaching fades: round 1 counts the pairs and the left-over sock under the line and the two answer keys say
     what odd and even mean; round 2 keeps the words on the keys; after that nothing until a miss.

     Round keys: socks (3 to 19) or twins (an even number from 4 to 20); trap (twins only); teach, ask, why, win,
                 say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), things (six emoji). */
  S.shell.add('socks', function (spec) {
    return K.build('socks', spec, {
      picks: ['🧦', '🧤', '👟', '🥾', '🥿', '🩴'], pickKey: 'things', pickLabel: 'Wash these', lines: ['Pick what is in the wash!', 'Shake the basket! Tap 3 times.'], intro: 'Pick something. Shake the basket!',
      ear: true, host: '🦝', hostLabel: 'A raccoon doing the laundry', bg: 'linear-gradient(#dff3ff 0%, #c7ecc0 100%)', emoji: '🧦', done: 'All the washing is hung up!', last: 'Last basket. You can do it!',
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, n, t;
        if (o.twins != null) {
          n = o.twins; t = Array.isArray(o.trap) ? o.trap : [n / 2 + 1, n / 2 - 1];
          if (!int(n) || n < 4 || n > 20 || n % 2 || t.length !== 2 || !t.every(function (v) { return int(v) && v >= 0; }) || t[0] + t[1] !== n || t[0] === t[1]) fail('socks', name + ' needs `twins`: an even number from 4 to 20 (and a `trap`: [left, right] that uses them all but is not equal)');
          return { twins: true, n: n, trap: t };
        }
        n = o.socks;
        if (!int(n) || n < 3 || n > 19) fail('socks', name + ' needs `socks` (3 to 19) or `twins`');
        return { twins: false, n: n, par: n % 2 ? 'odd' : 'even' };
      },
      data: function () { return { n: 0, par: '', h: [], l: 0, r: 0 }; },
      say: function (G) { return G.r.twins ? 'Hand out all ' + G.r.n + ' socks. Both twins must get the same.' : 'Hang the socks up in pairs. Even means every sock has a partner. Odd means one sock is left over.'; },
      ask: function (G) { return G.r.twins ? G.r.n + ' for two twins. The same for each!' : 'Hang up ' + G.r.n + '. Is ' + G.r.n + ' odd or even?'; }, action: 'Done!',
      win: function (G) { var r = G.r, p = Math.floor(r.n / 2); return r.twins ? 'Yes! ' + p + ' + ' + p + ' = ' + r.n + '. An even number is two equal groups.' : r.n % 2 ? 'Yes! ' + r.n + ' is odd: ' + p + ' pairs and one left over.' : 'Yes! ' + r.n + ' is even: ' + p + ' pairs and none left over.'; },
      why: function (G) { return G.r.twins ? 'Hand out every sock. Then look: do both twins have the same number?' : 'Look at the line. Does every sock have a partner? Then it is even. Is one left over? Then it is odd.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r, p = Math.floor(r.n / 2); return r.twins ? ['Tap + sock. One sock hops to that twin.', { at: 2, say: 'Go on until the basket is empty. Same for both!' }] : ['Hang them two by two with + pair.', { at: p, say: r.n % 2 ? 'One is left. Hang it all alone with + 1 sock.' : 'Now look: is any sock alone?' }, { at: p + r.n % 2, say: 'Then tap what you see: even or odd.' }]; },
      lesson: function (G) {
        var r = G.r, p = Math.floor(r.n / 2);
        if (r.twins) return ['One for you, one for you. That is how you share fair!', { at: 4, say: 'Keep going, turn by turn. No fighting!' }, { at: r.n, say: 'Two groups of ' + p + '. Even numbers split in two like that.' }];
        return r.n % 2 ? ['Every sock wants a partner. So we go two by two.', { at: p, say: 'Oh no! One sock has nobody.' }, { at: p + 1, say: 'One left over means odd. Big or small, no matter.' }] : ['Every sock wants a partner. So we go two by two.', { at: p, say: 'Look, nobody is alone! That is even.' }, { at: p + 1, say: 'Not because ' + r.n + ' is big or small. Because all have a partner.' }];
      },
      steps: function (G, slip) {
        var r = G.r, t = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };
        if (r.twins) return slip ? t('moreL', r.trap[0]).concat(t('more', r.trap[1])) : t('moreL', 1).concat(t('more', 1), t('moreL', 1), t('more', 1), t('moreL', r.n / 2 - 2), t('more', r.n / 2 - 2));   // turn by turn first, then the rest
        return t('pair', Math.floor(r.n / 2)).concat(t('one', r.n % 2), [{ tap: slip ? (r.par === 'odd' ? 'even' : 'odd') : r.par }]);
      },
      check: function (r, d) { return r.twins ? d.l === d.r && d.l + d.r === r.n : d.n === r.n && d.par === r.par; },
      trap: function (r, d) { return r.twins ? d.l === r.trap[0] && d.r === r.trap[1] : d.n === r.n && !!d.par && d.par !== r.par; },
      ready: function (r, d) { return r.twins ? d.l + d.r > 0 : d.n > 0 && !!d.par; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, wordy = X.teach >= 1 && !X.solo;
        var pic = X.g(st.sprite({ html: '', w: 92, h: 50, x: 50, y: 52, z: 5, label: r.twins ? 'The twins and their socks' : 'The washing line' })); pic.el.style.pointerEvents = 'none';
        var note = X.g(st.sprite({ html: '', w: 90, h: 11, x: 50, y: 85, z: 6 })); note.el.style.pointerEvents = 'none';
        var no = function () { sound('no'); pic.shake(); };
        if (r.twins) {
          var give = function (side, dv) { return function () { var v = d[side] + dv; if (v < 0 || (dv > 0 && d.l + d.r >= r.n)) { no(); return; } d[side] = v; d.moved = true; sound(dv > 0 ? 'pop' : 'tick'); }; };
          X.key('lessL', '−', 9, 13, false, 'Take one sock back from the left twin', give('l', -1), 7, 106); X.key('moreL', '+ sock', 30, 26, true, 'One more sock for the left twin', give('l', 1), 4.4, 106);
          X.key('less', '−', 59, 13, false, 'Take one sock back from the right twin', give('r', -1), 7, 106); X.key('more', '+ sock', 80, 26, true, 'One more sock for the right twin', give('r', 1), 4.4, 106);
        } else {
          var add = function (k) { return function () { if (d.n + k > 19) { no(); return; } d.n += k; d.h.push(k); d.moved = true; sound('pop'); }; };
          X.key('pair', '+ pair', 20, 30, true, 'Hang up two more socks, as a pair', add(2), 4.4, 99.5, 11); X.key('one', '+ 1 sock', 53, 30, true, 'Hang up one more sock', add(1), 4.4, 99.5, 11);
          X.key('undo', '↩', 84, 16, false, 'Take the last socks back down', function () { if (!d.h.length) { no(); return; } d.n -= d.h.pop(); sound('tick'); }, 5.6, 99.5, 11);
          var pickPar = function (p) { return function () { d.par = p; d.moved = true; sound('tick'); }; };
          var EV = wordy ? 'EVEN: all in pairs' : 'EVEN', OD = wordy ? 'ODD: one left over' : 'ODD', kf = wordy ? 3.5 : 4.6;
          var evenKey = X.key('even', EV, 27, 44, false, 'Say the number is even', pickPar('even'), kf, 113, 11);
          var oddKey = X.key('odd', OD, 73, 44, false, 'Say the number is odd', pickPar('odd'), kf, 113, 11);
        }
        X.play({ emoji: '🧺', size: 18, x: 50, y: 60, label: 'The laundry basket', onTap: function () { st.burst(50, 48, ['🫧']); } });
        var sock = function (x, y, size) { return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 7.8) + '" text-anchor="middle">' + (X.pick() || '🧦') + '</text>'; };
        var line = function () {
          var out = '', pairs = Math.floor(d.n / 2), lone = d.n % 2, slots = pairs + lone, i, cx, row, y, show = X.teach >= 2 || X.help;
          out += '<path d="M2 5 H88 M2 24 H88" stroke="#8d6e4a" stroke-width=".7" stroke-linecap="round"/>';
          for (i = 0; i < slots; i++) {
            row = i < 5 ? 0 : 1; cx = 9 + (i % 5) * 18; y = (row ? 24 : 5) + 11;
            if (i < pairs) out += '<rect x="' + (cx - 7.7) + '" y="' + (y - 9) + '" width="15.4" height="11.6" rx="3" fill="rgba(255,255,255,.6)" stroke="#9bb8c9" stroke-width=".3"/><path d="M' + (cx - 3.5) + ' ' + (y - 11) + ' v2 M' + (cx + 3.5) + ' ' + (y - 11) + ' v2" stroke="#c0392b" stroke-width="1"/>' + sock(cx - 3.5, y) + sock(cx + 3.5, y);
            else out += '<path d="M' + cx + ' ' + (y - 11) + ' v2" stroke="#c0392b" stroke-width="1"/>' + sock(cx, y) + (show ? '<circle cx="' + cx + '" cy="' + (y - 3.2) + '" r="6.6" fill="none" stroke="#e8590c" stroke-width=".6" stroke-dasharray="1.6 1.2"/>' : '');
          }
          return '<svg viewBox="0 0 90 44" style="width:100%;height:100%">' + out + '</svg>';
        };
        var twins = function () {
          var out = '', left = r.n - d.l - d.r, i, row = function (n, x0) { var s = ''; for (i = 0; i < n; i++) s += sock(x0 + (i % 5) * 6.6, 23 + Math.floor(i / 5) * 9.5, 6.6); return s; };
          out += '<text x="17" y="10" font-size="9" text-anchor="middle">🧒</text><text x="73" y="10" font-size="9" text-anchor="middle">👧</text>';
          out += row(d.l, 4.2) + row(d.r, 59.4);
          out += '<text x="45" y="16" font-size="9" text-anchor="middle">🧺</text>' + K.txt(45, 26, left ? left + ' left' : 'empty', 3.6, left ? INK : '#2f9e44');
          return '<svg viewBox="0 0 90 44" style="width:100%;height:100%">' + out + '</svg>';
        };
        return {
          draw: function () {
            var txt = '', sub = '', pairs = Math.floor(d.n / 2), show = X.teach >= 2 || X.help;
            pic.set({ html: X.started() ? (r.twins ? twins() : line()) : '', w: 92, h: 50 });
            if (evenKey) { evenKey.set({ html: K.tile(EV, d.par === 'even', kf), w: 44, h: 11 }); oddKey.set({ html: K.tile(OD, d.par === 'odd', kf), w: 44, h: 11 }); }   // the pressed one lights up
            if (r.twins) txt = show ? d.l + ' + ' + d.r + ' = ' + (d.l + d.r) : X.teach >= 1 ? '? + ? = ' + r.n : d.l + ' and ' + d.r;
            else { txt = 'socks: ' + d.n + (d.par ? '   →   ' + d.par.toUpperCase() : ''); sub = show && d.n ? pairs + (pairs === 1 ? ' pair' : ' pairs') + (d.n % 2 ? ' and 1 left over' : ', none left over') : ''; }
            note.set({ html: X.started() ? '<div style="width:100%;height:100%;display:grid;place-items:center;text-align:center;font:700 4.6cqw/1.1 Fredoka,sans-serif;color:' + INK + '"><div>' + txt + (sub ? '<div style="font:600 3.3cqw/1.2 Fredoka,sans-serif;color:#5a6b7b">' + sub + '</div>' : '') + '</div></div>' : '', w: 90, h: 11 });
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (r.twins) { if (d.l + d.r >= r.n) return null; return d.l <= d.r ? [30, 113] : [80, 113]; }
            if (d.n > r.n) return [84, 105];
            if (d.n < r.n) return r.n - d.n >= 2 ? [20, 105] : [53, 105];
            return d.par === r.par ? null : X.teach >= 2 ? (r.par === 'even' ? [27, 119] : [73, 119]) : null;
          },
          miss: function () {
            var left = r.n - d.l - d.r, p = Math.floor(d.n / 2);
            if (r.twins) X.say(left > 0 ? left + ' still in the basket. Hand them all out!' : 'One twin has ' + Math.max(d.l, d.r) + '. The other has ' + Math.min(d.l, d.r) + '. Not the same!');
            else if (d.n !== r.n) X.say('That is ' + d.n + ' on the line. I washed ' + r.n + '!');
            else X.say(X.solo ? 'Look at the line again. Does every one have a partner?' : d.n % 2 ? p + ' pairs, and one has no partner!' : p + ' pairs, and none is left over!');
            pic.shake(); X.later(4600, function () { X.say(X.askFor()); });
          },
          win: function () { pic.pop(); st.burst(50, 40, ['🫧', '✨']); X.say(r.twins ? d.l + ' and ' + d.r + '. The same for both!' : r.n % 2 ? 'One left over. ' + r.n + ' is odd!' : 'All in pairs. ' + r.n + ' is even!'); }
        };
      }
    });
  });
})();
