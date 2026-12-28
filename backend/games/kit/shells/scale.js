/* 29 Dec, Lifter 13b is rebuilding this world right now (see tools/m8/log/lift-13b.md). Please leave this file to them until this line is gone. */
/* Sidekick game shell: scale. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ scale
     A balance scale with mystery chests. Every chest holds the same number of coins, and the two sides
     balance. The child finds how many coins are in one chest.
     The scale is a tool the child can use: take a coin off both sides and it stays level, take one off just
     one side and it tips. When the chests sit alone on their side, the coins on the other side line up in
     equal shares under them. The child sets the number with the dial and opens the chest.
     A miss plays out: the scale shows what would happen if each chest really held that many.

     The idea lives in the picture, not in a line of text. A sign under each pan says what is on that pan, and the
     equals sign sits on the post between them, so the number sentence IS the scale. Take a coin off and the sign under
     that pan changes. If the scale tips the equals sign turns into "not equal". The answer is set on a big copy of the
     chest ("chest = 5", with five coins shown), and on a win the name tag on the signs turns into the number it hid.
     While teaching (rounds 1 and 2) a hand points at the one thing to tap next.

     The unknown fades IN. `show: 'box'` (the default for round 1) is just a mystery chest, and the signs draw the chest.
     `show: 'letter'` (round 2) drops a name tag with the letter onto the chest while the child watches, and the chest on
     the signs turns into the same tag. `show: 'equation'` (after that) has the tag from the start.
     Tapping the parrot swaps the treasure. That is the child's own choice.

     Round keys: boxes (how many chests on the left, default 1), extra (loose coins beside them, default 0),
                 total (coins on the right), rboxes (chests on the right too, default 0: x on both sides, and a
                 "Chest -1" button takes one chest off both). The answer is (total - extra) / (boxes - rboxes), a whole number.
                 trap (the number set in the known slip), show, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, letter (default 'x', use '?' for young children), rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
  function scale(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('scale', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], LETTER = str(spec.letter || 'x'), LOOT = ['🪙', '💎', '🍪', '⭐'], loot = 0, MAX = 20;

    function read(o, name) {
      var a = o.boxes == null ? 1 : +o.boxes, b = o.rboxes == null ? 0 : +o.rboxes, c = o.extra == null ? 0 : +o.extra, t = +o.total, x = (t - c) / (a - b), trap = +o.trap;
      if (!(b >= 0 && b <= 2) || b % 1 || b >= a) fail('scale', name + ' needs fewer chests on the right (`rboxes`) than on the left');
      if (!(a >= 1 && a <= 3) || a % 1 || !(c >= 0 && c <= 10) || c % 1 || !(t >= 2 && t <= 20) || t % 1) fail('scale', name + ' needs 1 to 3 `boxes`, 0 to 10 `extra` and a `total` of 2 to 20');
      if (!(x >= 1) || x % 1 || x > MAX) fail('scale', name + ' must give a whole number of coins in each chest, got ' + x);
      if (!(trap >= 1) || trap % 1 || trap > MAX || trap === x) fail('scale', name + ' needs a `trap` from 1 to ' + MAX + ' that is not the answer');
      return { a: a, b: b, c: c, t: t, x: x, trap: trap };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson. Full help, and nothing in it is counted
      var r = read(o, name), show = str(o.show || (solo ? 'equation' : index === 0 ? 'box' : index === 1 ? 'letter' : 'equation')), onOpen = null, onMissed = null;
      var side = function (n, k) { return (n ? (n > 1 ? n : '') + LETTER : '') + (k ? (n ? ' + ' : '') + k : (n ? '' : '0')); }, eq = function (la, cl, ra, cr) { return side(la, cl) + ' = ' + side(ra, cr); };
      var askText = str(o.ask || (r.b ? 'There are chests on both sides, and every chest holds the same. How many coins are in one chest?' : r.a === 1 ? 'The two sides balance. How many coins are hiding in the chest?' : 'Every chest holds the same number of coins. How many are in one chest?'));
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('scale', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var made = function (stage) { var d = stage.get('dial'); return d ? d.data.n : null; };
      var path = function (n) { return [{ tap: 'more', times: n }]; }, off = r.b + r.c, left1 = r.a - r.b, named0 = LETTER !== '?' && show !== 'box';
      // the hand works on the scale first, the way a person would: chests off both sides, loose coins off both sides, and only then the number
      var worked = [r.b ? { tap: 'offchest', times: r.b } : null, r.c ? { tap: 'offboth', times: r.c } : null, { tap: 'more', times: r.x }].filter(Boolean);
      var tale = !!o.ask && LETTER !== '?', found = left1 > 1 ? left1 + ' chests balance ' + left1 * r.x + '. Shared by ' + left1 + ', that is ' + r.x + ' each.' : 'The chest is alone and ' + r.x + ' balance it. So ' + (named0 ? LETTER + ' = ' + r.x + '.' : r.x + ' are inside!');
      return {
        demo: !!demo, askNow: function () { return o.ask && askText.length < 63 ? askText : 'How many coins are in ' + (r.a > 1 ? 'one chest?' : 'the chest?'); },
        // the words of the opening example (how: what to do) and of "Let's do one together" (lines: why it works)
        how: r.b ? ['Take one chest off BOTH sides. It stays level.', { at: r.b, say: 'Now one coin off both sides, again and again.' }, { at: off, say: left1 > 1 ? 'Share what is left between the chests.' : 'Now count what balances one chest.' }]
          : ['Take one coin off BOTH sides. It stays level.', { at: off, say: left1 > 1 ? 'Only chests are left. Share the coins between them.' : 'The chest is alone. Count what balances it.' }],
        lines: [r.b ? 'Level means both sides are equal. Take ' + (r.b > 1 ? r.b + ' chests' : 'a chest') + ' off both.' : tale ? 'The chest is the part the story does not tell: ' + LETTER + '.' : 'Level means both sides hold the same.', { at: r.b || Math.min(1, r.c), say: r.b ? 'Still level! Now take the loose coins off both.' : 'Take the same off both, and it stays level.' }, { at: off, say: found }],
        id: 'chest' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Open the chest!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last one, all by yourself. Find what is in the chest, then open it.'
          : r.b ? 'Chests on both sides now. Take a chest off BOTH sides and it stays level, just like the coins.'
          : index === 0 ? 'Take a coin off BOTH sides and the scale stays level. Do it until the chest is alone, then count what balances it.'
          : show === 'letter' ? 'Watch the chest. It gets a name tag: ' + LETTER + '. The tag stands for the number hiding inside.'
          : 'The signs under the scale say what is on each side. Watch them change as you take coins off.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || (LETTER === '?' || show === 'box' ? 'Yes! ' : 'Yes! ' + LETTER + ' = ' + r.x + '. ') + (r.b ? 'Both sides hold ' + (r.a * r.x + r.c) + '.' : (r.a > 1 ? r.a + ' chests of ' + r.x : r.x) + (r.c ? ' and ' + r.c + ' more' : '') + ' makes ' + r.t + '.')),
        setup: function (stage, sk) {
          var cl = r.c, cr = r.t, la = r.a, ra = r.b, n = 0, won = false, wave = 0, opened = false, pretend = null, k, PX = 50, PY = 37, ARM = 25, CY = 71;
          // the unknown gets its name where the child can see it happen: in a 'letter' round the tag drops onto the chest
          var named = show === 'equation', many = r.a + r.b > 1, teach = !solo && index < 2 && !demo;
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#bfe9f5 0%, #dff5fb 52%, #f2dfae 52%, #ecd292 100%)', round: 0, z: 1 });
          stage.sprite({ emoji: '☁️', size: 9, x: 13, y: 30, z: 2, float: true }); stage.sprite({ emoji: '⛵', size: 6, x: 88, y: 33, z: 2, float: true });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 4 });
          var bird = stage.sprite({ id: 'parrot', emoji: '🦜', size: 9.6, x: 11, y: 15.5, z: 6, float: true, label: 'The parrot. Tap to change the treasure.', tap: function (s) { if (won) return; loot = (loot + 1) % LOOT.length; s.pop(); draw(); sound('pop'); } });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 58, y: 15.5, w: 72, size: 3.6, z: 5 });
          // the scale: a post, a beam that tilts, and a pan hanging from each end
          stage.sprite({ html: '<svg viewBox="0 0 20 44"><rect x="8.6" y="2" width="2.8" height="36" rx="1.2" fill="#8a5a2b"/><path d="M2 42h16l-3-5H5Z" fill="#6b4226"/><circle cx="10" cy="3" r="2.6" fill="#d8a400"/></svg>', w: 20, h: 44, x: PX, y: PY + 20, z: 3 });
          var beam = stage.sprite({ html: '<svg viewBox="0 0 56 4"><rect x="0" y="1" width="56" height="2" rx="1" fill="#6b4226"/></svg>', w: 56, h: 4, x: PX, y: PY, z: 4, turn: 0 });
          // the name tag: the same yellow tag on the chest, on the signs under the scale and on the answer chest
          var nameTag = function (box, font) { return '<span style="width:' + box + 'cqw;height:' + box + 'cqw;flex:none;border-radius:' + (box * 0.22).toFixed(2) + 'cqw;background:#ffd45c;border:.35cqw solid ' + INK + ';display:inline-flex;align-items:center;justify-content:center;font:italic 700 ' + font + 'cqw/1 Georgia,serif;color:' + INK + ';padding-bottom:' + (box * 0.1).toFixed(2) + 'cqw;box-sizing:border-box">' + LETTER + '</span>'; };
          var chest = function () { return '<div style="position:relative;width:8.6cqw;height:8.6cqw;flex:none;display:flex;align-items:center;justify-content:center;font-size:7.6cqw;line-height:1">' + (opened ? '🧺' : '🧰') + (named && !opened ? '<span style="position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);display:flex">' + nameTag(4.8, 4.2) + '</span>' : '') + '</div>'; };
          var coins = function (m, per, small) {
            var out = '', i, one = '<span style="font-size:' + (small ? 2.5 : 3.5) + 'cqw;line-height:1;margin:0 .1cqw">' + LOOT[loot] + '</span>';
            if (!per) { for (i = 0; i < m; i++) out += one; return out; }
            // equal shares: one dashed ring of coins for each chest
            for (i = 0; i < m / per; i++) out += '<span style="display:flex;flex-wrap:wrap;justify-content:center;max-width:' + (Math.min(per, 4) * 3.8 + 0.8) + 'cqw;margin:.3cqw .5cqw;padding:.3cqw;border:.35cqw dashed #8a5a2b;border-radius:1.6cqw">' + new Array(per + 1).join(one) + '</span>';
            return out;
          };
          var pan = function (inner) { return '<svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 40 24" preserveAspectRatio="none"><path d="M20 0L1.5 21.4M20 0L38.5 21.4" stroke="#8a5a2b" stroke-width=".35" fill="none"/></svg><div style="position:relative;width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end"><div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;align-content:flex-end;padding:0 1cqw .6cqw;min-height:13cqw">' + inner + '</div><div style="height:2.4cqw;border-radius:0 0 4cqw 4cqw;background:#c9902f;border:.4cqw solid #8a5a2b"></div></div>'; };
          var left = stage.sprite({ html: '', w: 40, h: 24, x: PX - ARM, y: PY + 13, z: 5, label: 'The left side of the scale' }), right = stage.sprite({ html: '', w: 40, h: 24, x: PX + ARM, y: PY + 13, z: 5, label: 'The right side of the scale' });
          // The number sentence is not a line of its own. It is a sign under each pan, saying what is on that pan, with the
          // equals sign on the post between them. Take a coin off and the sign under that pan changes with it.
          var capL = stage.sprite({ html: '', w: 46, h: 9, x: PX - ARM, y: CY, z: 6, label: 'What is on the left side' }), capR = stage.sprite({ html: '', w: 46, h: 9, x: PX + ARM, y: CY, z: 6, label: 'What is on the right side' });
          var sign = stage.sprite({ html: '', w: 9, h: 9, x: PX, y: CY, z: 7, label: 'Equal or not equal' });
          capL.el.style.pointerEvents = capR.el.style.pointerEvents = sign.el.style.pointerEvents = 'none';
          var num = function (v, hot) { return hot ? '<span style="min-width:4.6cqw;padding:0 .7cqw .1cqw;height:5.4cqw;box-sizing:border-box;border-radius:1.2cqw;background:#ffd45c;border:.35cqw solid ' + INK + ';display:inline-flex;align-items:center;justify-content:center">' + v + '</span>' : '<span>' + v + '</span>'; };
          var op = function (c) { return '<span style="margin:0 1cqw">' + c + '</span>'; };
          var mini = '<span style="font-size:5cqw;line-height:1">🧰</span>';
          var words = function (m, loose, val) {     // one pan, said three ways: with the chest drawn, with its name, or with a number in its place
            var out = '', i;
            if (m) {
              if (val != null) out = (m > 1 ? num(m) + op('×') : '') + num(val, true);
              else if (named) out = (m > 1 ? num(m) : '') + nameTag(5.4, 4.6);
              else for (i = 0; i < m; i++) out += mini;
            }
            if (loose || !m) out += (m ? op('+') : '') + num(loose);
            return '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center"><div style="display:inline-flex;align-items:center;white-space:nowrap;height:7.6cqw;padding:0 2cqw;box-sizing:border-box;background:#fff8e1;border:.45cqw solid #8a5a2b;border-radius:2cqw;box-shadow:0 .6cqw 0 #8a5a2b;font:600 5cqw/1 Fredoka,sans-serif;color:' + INK + '">' + out + '</div></div>';
          };
          // the answer is set on a big copy of the chest: its name, an equals sign, the number, and that many coins
          var dial = stage.sprite({ id: 'dial', html: '', w: 66, h: 23, x: 50, y: 109, z: 9, label: 'How many in each chest', data: { n: 0, moved: false } });
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var BW = r.b ? 18.2 : 22.4, BX = function (i) { return r.b ? 10.6 + i * 19.7 : 13 + i * 24; }, BF = r.b ? 2.8 : 3.3, BY = 88, btn = {};
          var face = function (id) { var c = LOOT[loot]; return id === 'offleft' ? 'Left −' + c : id === 'offboth' ? 'Both −' + c : id === 'offright' ? 'Right −' + c : 'Both −🧰'; };
          var point = function () {
            // while teaching, a hand shows the one thing to tap next: take from both until the chests are alone, then fill the answer chest
            if (!teach || won || pretend != null) { hand.hide(); return; }
            var lw = la * r.x + cl, rw = ra * r.x + cr, at = lw !== rw ? [BX(r.b ? 4 : 3) + 6, BY + 8.4] : ra ? [BX(3) + 6, BY + 8.4] : cl ? [BX(1) + 6, BY + 8.4] : n === 0 ? [95, 118] : null;
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          var draw = function () {
            var i, inside = opened ? r.x : pretend, chests = function (m) { var out = ''; for (i = 0; i < m; i++) out += chest() + (inside != null ? '<span style="display:flex;flex-wrap:wrap;max-width:11.4cqw;margin-right:.8cqw">' + coins(Math.min(inside, 20), 0, true) + '</span>' : ''); return out; }, boxes = chests(la);
            var alone = cl === 0 && ra === 0 && la > 0 && cr === la * r.x;   // the chests sit alone and the scale is level: show the equal shares
            left.set({ html: pan(boxes + coins(cl)), w: 40, h: 24 }); right.set({ html: pan(chests(ra) + coins(cr, alone && la > 1 ? r.x : 0)), w: 40, h: 24 });
            var each = pretend != null ? pretend : r.x, lw = la * each + cl, rw = ra * each + cr, tilt = lw === rw ? 0 : lw > rw ? -9 : 9, dy = Math.sin(-tilt * Math.PI / 180) * ARM;
            beam.turn(tilt); left.moveTo(PX - ARM, PY + 13 + dy); right.moveTo(PX + ARM, PY + 13 - dy);
            capL.set({ html: words(la, cl, inside), w: 46, h: 9 }); capR.set({ html: words(ra, cr, inside), w: 46, h: 9 });
            sign.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;padding-bottom:.5cqw;background:' + (tilt ? '#ff8a5c' : opened ? '#8fd694' : '#ffffff') + ';border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .6cqw 0 ' + K.EDGE + ';font:700 6cqw/1 Fredoka,sans-serif;color:' + (tilt ? '#ffffff' : INK) + '">' + (tilt ? '≠' : '=') + '</div>', w: 9, h: 9 });
            Object.keys(btn).forEach(function (id) { btn[id].set({ html: tile(face(id), id === 'offboth' || id === 'offchest', BF), w: BW, h: 10.6 }); });
            var big = '<div style="position:relative;width:11.6cqw;height:10.4cqw;flex:none;display:flex;align-items:center;justify-content:center;font-size:10cqw;line-height:1">' + (opened ? '🧺' : '🧰') + (named && !opened ? '<span style="position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);display:flex">' + nameTag(6.2, 5.4) + '</span>' : '') + '</div>';
            dial.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:3.2cqw;box-shadow:0 .9cqw 0 ' + K.EDGE + '">'
              + '<div style="display:flex;align-items:center;justify-content:center">' + big + '<span style="margin:0 2cqw;font:700 7cqw/1 Fredoka,sans-serif;color:' + INK + '">=</span><div style="min-width:15cqw;height:10cqw;padding:0 1.4cqw;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:2.2cqw;color:#ffd45c;font:700 7cqw/1 Fredoka,sans-serif">' + (n || '?') + '</div></div>'
              + '<div style="height:4cqw;margin-top:.6cqw;display:flex;align-items:center;justify-content:center;white-space:nowrap;font:600 2.9cqw/1 Fredoka,sans-serif;color:#8a5a2b">' + (n ? coins(n, 0, true) : 'Tap + to fill ' + (many ? 'one chest' : 'the chest')) + '</div></div>', w: 66, h: 23 });
            point();
            return tilt;
          };
          var fly = function (dl, dr) { if (dl) stage.burst(PX - ARM + 6, PY + 20, [LOOT[loot]]); if (dr) stage.burst(PX + ARM, PY + 20, [LOOT[loot]]); };
          var take = function (dl, dr) {
            if (won) return;
            if ((dl && cl < 1) || (dr && cr < 1)) { (dl && cl < 1 ? left : right).shake(); ask.set('There are no loose coins left to take there.'); return; }
            cl -= dl; cr -= dr; pretend = null; wave += 1; var tilt = draw(); fly(dl, dr); feel('👀'); sound(tilt ? 'no' : 'tick'); (dl ? capL : capR).pop(); if (dl && dr) capR.pop(); if (tilt) sign.shake();
            ask.set(tilt ? 'It tipped! The sides are not equal now. Put it back and take from both.' : cl === 0 && ra === 0 ? (la > 1 ? 'The chests are alone. ' + la + ' chests balance ' + cr + '. Share them out equally.' : 'The chest is alone. It balances ' + cr + '.') : ra ? 'Still level. Now get the chests onto one side only.' : 'Still level. Keep going until the chest is alone.');
          };
          [['offleft', 1, 0], ['offboth', 1, 1], ['offright', 0, 1]].forEach(function (b, i) {
            btn[b[0]] = stage.sprite({ id: b[0], html: '', w: BW, h: 10.6, x: BX(i), y: BY, z: 9, label: 'Take one coin off: ' + ['left', 'both', 'right'][i], tap: function () { take(b[1], b[2]); } });
          });
          if (r.b) btn.offchest = stage.sprite({ id: 'offchest', html: '', w: BW, h: 10.6, x: BX(3), y: BY, z: 9, label: 'Take one chest off both sides', tap: function () {
            if (won) return;
            if (ra < 1) { right.shake(); ask.set('There is no chest left on the right to take.'); return; }
            la -= 1; ra -= 1; pretend = null; wave += 1; draw(); stage.burst(PX - ARM, PY + 20, ['🧰']); stage.burst(PX + ARM, PY + 20, ['🧰']); capL.pop(); capR.pop(); feel('👀'); sound('tick');
            ask.set(ra ? 'Still level. Take another chest off both sides.' : cl ? 'Still level. Now take the loose coins off both sides.' : (la > 1 ? 'The chests are alone. ' + la + ' chests balance ' + cr + '.' : 'The chest is alone. It balances ' + cr + '.'));
          } });
          stage.sprite({ id: 'reset', html: tile('Put back', false, BF), w: BW, h: 10.6, x: BX(r.b ? 4 : 3), y: BY, z: 9, label: 'Put everything back', tap: function () { if (won) return; cl = r.c; cr = r.t; la = r.a; ra = r.b; pretend = null; wave += 1; draw(); ask.set(askText); sound('pop'); } });
          var turn = function (d) { if (won) return; var next = Math.max(0, Math.min(MAX, n + d)); if (next === n) { dial.shake(); return; } n = next; dial.data.n = n; dial.data.moved = true; pretend = null; wave += 1; draw(); sound('tick'); };
          stage.sprite({ id: 'less', html: tile('−', false, 5.6), w: 13, h: 13, x: 9, y: 109, z: 9, label: 'One fewer', tap: function () { turn(-1); } });
          stage.sprite({ id: 'more', html: tile('+', true, 5.6), w: 13, h: 13, x: 91, y: 109, z: 9, label: 'One more', tap: function () { turn(1); } });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🗝️' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Chest ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🗝️' }).pop(); };
          draw();
          // the naming happens in the picture: the tag drops onto the chest, and the chest on each sign turns into the same tag
          if (show === 'letter') sk.after(900, function () { if (named) return; named = true; draw(); left.pop(); capL.pop(); dial.pop(); stage.burst(PX - ARM - 6, PY + 16, ['✨']); sound('ding'); });
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), guess = n;
            mark(false); feel('🤔'); sound('no');
            // the miss plays out: every coin goes back, each chest is filled with the child's number, and the scale shows it.
            // The signs say it too: the number takes the chest's place, and the equals sign turns into "not equal".
            cl = r.c; cr = r.t; la = r.a; ra = r.b; pretend = guess; var tilt = draw(); bird.shake(); capL.pop(); if (tilt) sign.shake();
            ask.set(solo ? 'Hmm. The scale does not balance with that.' : 'With ' + guess + ' in ' + (many ? 'each chest' : 'the chest') + ', the left side holds ' + (r.a * guess + r.c) + '. The right holds ' + (r.b * guess + r.t) + '. ' + (r.b ? 'Not level!' : tilt < 0 ? 'Too many!' : 'Too few!'));
            sk.after(4200, function () { if (mine !== wave || won) return; pretend = null; draw(); ask.set(askText); });
          };
          onOpen = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes');
            // the wow moment: every coin goes back, the chests open and the treasure inside is laid out. Still level.
            // On the signs the name tag turns into the number that was hiding behind it.
            cl = r.c; cr = r.t; la = r.a; ra = r.b; pretend = null; opened = true; named = named || show !== 'box'; draw(); left.pop(); capL.pop(); sign.pop(); stage.burst(PX - ARM, PY + 6, ['✨', LOOT[loot], '⭐']);
            ask.set(index === total - 1 ? 'Every chest is open! The treasure is yours.' : r.x + ' in ' + (many ? 'every chest' : 'the chest') + '. Perfectly level!');
            if (index === total - 1) sk.after(1700, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              ask.set('Treasure found! ' + first + ' of ' + total + ' right the first time.'); stage.burst(50, 40, ['🎉', '⭐', LOOT[loot]]); sk.confetti();
            });
          };
        },
        check: function (stage) { return made(stage) === r.x; },
        solution: function () { return demo ? worked : path(r.x); },
        mistakes: [{ tag: tag, when: function (stage) { return made(stage) === r.trap; }, say: str(o.why || 'Put ' + r.trap + ' in ' + (r.a + r.b > 1 ? 'each chest' : 'the chest') + ' and the left side holds ' + (r.a * r.trap + r.c) + ', but the right holds ' + (r.b * r.trap + r.t) + '. Take the same off both sides first.'), steps: function () { return path(r.trap); } }],
        onWin: function () { if (onOpen) onOpen(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('dial'); return !!(d && d.data.moved && d.data.n > 0); }
      };
    }
    var used = [], last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for a lesson: other numbers, and as many steps as the child's own round (chests on both sides, more chests than one)
    var demo = function (i, easy) {
      var kind = function (o) { var r = read(o, 'a lesson'); return (r.b > 0) + '|' + (r.a - r.b > 1); }, mine = used[i], before = rounds.slice(0, Math.min(i, last)).reverse(), after = rounds.slice(i + 1, last), pool = (easy ? after.concat(before) : before.concat(after)).concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }));
      var best = pool.filter(function (o) { return kind(o) === kind(mine); })[0], D = build(Object.assign({}, best || mine, { show: used[i].show }), Math.min(i, last - 1), false, 'a lesson', true); D.same = !best; return D;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '⚖️', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('scale', scale);
})();
