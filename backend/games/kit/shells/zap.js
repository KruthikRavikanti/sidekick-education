/* Sidekick game shell: zap. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ zap
     A grow and shrink lab, for multiplying and dividing by 10, 100 and 1000. A pet wears a size tag (3.2). Its digits
     sit in place value slots, from thousands to thousandths, with the decimal point fixed between ones and tenths.
     The child slides all the digits one slot left or right, then zaps the pet, which grows or shrinks by what was
     made. The point never moves: the digits do.

       start: 3.2, times: 10        "Make it 10 times bigger!"  (times: 10, 100 or 1000)
       start: 45,  divide: 100      "Make it 100 times smaller!"
       show: 'power'                writes the 100 as 10² ("Times 10²!")

     Every round has a reason. Growing: a cookie sits on a high shelf and the pet must get big enough to reach it.
     Shrinking: the pet must get small enough to fit through the door of a tiny house.
     A miss plays out: the pet takes the size the child made, so sliding the wrong way shrinks a pet that should grow
     and it cannot reach, and one slide too many makes it bonk its head.
     The game starts with play: pick a pet and tap the lamp three times to see it grow and shrink (`play: false`
     skips it). Something to keep: the pet goes on the row at the top for every round.

     Teaching fades. `teach: 2` (round 1): the slots are named and the pet changes size while the digits slide.
     `teach: 1` (round 2): the slots are named. After that nothing is written until a miss.

     Round keys: start (up to 3 digits, between 0.001 and 9990), times or divide (10, 100, 1000), show ('power'),
                 trap (the number made in the known slip: `start` with its digits slid some other way),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6).
                 To re-theme: pets ['🐸', ...] (six).
     Both the answer and the trap have to fit the slots (thousands to thousandths).
     The last round is the solo one and may be { alt: [...] }. Use 1000 there so a lucky tap is not enough. */
  var SUP = { 1: '¹', 2: '²', 3: '³' };
  function zap(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('zap', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], kind = 0, PETS = K.themed(spec.pets, ['🐸', '🐢', '🐱', '🐶', '🦖', '🐻']);
    // a number as digits (most significant first) and the power of ten of its last digit
    var parse = function (v) {
      if (typeof v !== 'number' || !(v > 0)) return null;
      var s = v.toFixed(3).replace(/0+$/, '').replace(/\.$/, ''), dec = s.indexOf('.') < 0 ? 0 : s.length - s.indexOf('.') - 1, m = s.replace('.', '').replace(/^0+/, ''), e = -dec;
      while (m.length > 1 && m.charAt(m.length - 1) === '0') { m = m.slice(0, -1); e += 1; }
      return { m: m, e: e };
    };
    var fits = function (p, e) { return e >= -3 && e + p.m.length - 1 <= 3; };
    var write = function (p, e) { var s; if (e >= 0) return p.m + new Array(e + 1).join('0'); s = p.m; while (s.length <= -e) s = '0' + s; return s.slice(0, s.length + e) + '.' + s.slice(s.length + e); };

    function read(o, name) {
      var p = parse(o.start), by = o.times != null ? o.times : o.divide, k = by === 10 ? 1 : by === 100 ? 2 : by === 1000 ? 3 : 0, t = parse(o.trap), ts;
      if (!p || p.m.length > 3 || !fits(p, p.e)) fail('zap', name + ' needs a `start` of up to 3 digits that fits the slots');
      if (!k) fail('zap', name + ' needs `times` or `divide`: 10, 100 or 1000');
      if (o.divide != null) k = -k;
      if (!fits(p, p.e + k)) fail('zap', name + ' has an answer that does not fit the slots');
      ts = t && t.m === p.m ? t.e - p.e : NaN;
      if (!(ts === ts) || ts === k || ts === 0 || !fits(p, p.e + ts)) fail('zap', name + ' needs a `trap`: the start with its digits slid another way (not the answer, and it must fit the slots)');
      return { p: p, k: k, by: by, trap: ts, power: o.show === 'power' };
    }
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate = index === 0 && !solo && !demo && spec.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('zap', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), startText = write(r.p, r.p.e), bys = r.power ? '10' + SUP[Math.abs(r.k)] : String(r.by);
      var askFor = function () { return str(o.ask || ((r.k > 0 ? 'Cookie time! ' : 'Tiny door! ') + (r.power ? (r.k > 0 ? 'Times ' : 'Divide by ') + bys + '!' : bys + ' times ' + (r.k > 0 ? 'bigger!' : 'smaller!')))); };
      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      var n0 = Math.abs(r.k), up = r.k > 0, made0 = write(r.p, r.p.e + r.k), tens = new Array(n0 + 1).join(' × 10').slice(3);
      var how = ['The pet is ' + startText + ' big. ' + (up ? 'Slide left and it grows!' : 'Slide right and it shrinks!'), { at: n0, say: 'One slide is 10 times ' + (up ? 'bigger' : 'smaller') + '. The dot stays put!' }];
      var lines = r.power ? [bys + ' means ' + tens + '. That is ' + r.by + '.', { at: 1, say: 'Every 10 is one slide. That was the first!' }, { at: n0, say: 'The little ' + n0 + ' counts the slides. Now it is ' + made0 + '.' }]
        : [up ? 'Each slot is worth 10 times the slot on its right.' : 'Each slot is worth 10 times less than the one on its left.', { at: 1, say: 'One slide ' + (up ? 'left is times 10.' : 'right is 10 times smaller.') + (n0 > 1 ? ' We need more!' : ' ' + startText + ' is now ' + made0 + '.') }, { at: n0, say: n0 > 1 ? n0 + ' slides: ' + tens + ' = ' + r.by + '. So ' + startText + ' is now ' + made0 + '.' : 'The dot did not move. The digits did!' }];
      var steps = function (slip) { var n = slip ? r.trap : r.k; return (gate && !again ? [{ tap: 'pick1' }, { tap: 'play', times: 3 }] : []).concat([{ tap: n > 0 ? 'west' : 'east', times: Math.abs(n) }]); };
      return {
        how: how, lines: lines, askNow: askFor, gated: gate, comeBack: function () { again = true; this.back = true; },   // after a lesson: no opening step this time, and the help stays on
        id: 'zap' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Zap!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last zap. You can do it!' : (gate ? 'Pick a pet. Tap the lamp! Then slide' : 'Slide') + ' the digits so your pet can ' + (r.k > 0 ? 'reach the cookie.' : 'fit through the door.')),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || 'Yes! ' + startText + (r.k > 0 ? ' × ' : ' ÷ ') + bys + ' = ' + write(r.p, r.p.e + r.k) + '.'),
        setup: function (stage, sk) {
          var open = gate && !again, step = open ? 0 : 2, lit = 0, s = 0, moved = false, won = false, wave = 0, help = again, shown = 0, k;
          var started = function () { return step === 2; };
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#efe6ff 0%, #dccdfb 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🤖', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The lab robot' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick a pet!', 'Tap the lamp 3 times!'];
          var ask = stage.label({ id: 'ask', text: started() ? askFor() : LINES[step], x: 58, y: 15.5, w: 72, size: 4.4, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { s: 0, moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var view = stage.sprite({ html: '', w: 100, h: 40, x: 50, y: 72, z: 3, label: 'The place value slots' }); view.el.style.pointerEvents = 'none';
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : PETS[kind], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Round ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };
          var XS = { 3: 12, 2: 24, 1: 36, 0: 48, '-1': 63, '-2': 75, '-3': 87 }, NAMES = { 3: '1000s', 2: '100s', 1: '10s', 0: '1s', '-1': '10ths', '-2': '100ths', '-3': '1000ths' };
          var size = function (n) { return Math.max(5, Math.min(24, 13 * Math.pow(1.36, n))); };
          var PX = 22, PY = 42, GX = 84, GY = r.k > 0 ? 31 : 44;
          if (r.k > 0) stage.block({ x: 73, y: 36.5, w: 23, h: 1.6, color: '#8a5a2b', round: 1, z: 3 });
          var goal = stage.sprite({ emoji: r.k > 0 ? '🍪' : '🏠', size: r.k > 0 ? 8 : 11, x: GX, y: GY, z: 5, hidden: open, label: r.k > 0 ? 'A cookie on a high shelf' : 'A tiny house' }); goal.el.style.pointerEvents = 'none';
          var pet = stage.sprite({ id: 'pet', emoji: PETS[kind], size: 13, x: PX, y: PY, z: 7, hidden: open, label: 'Your pet' }); pet.el.style.pointerEvents = 'none';
          var tagc = stage.sprite({ html: '', w: 22, h: 9, x: 52, y: 44, z: 8, hidden: open, label: 'The size tag' }); tagc.el.style.pointerEvents = 'none';
          var digits = r.p.m.split('').map(function (ch, j) { var sp = stage.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#ffd45c;border:.4cqw solid ' + K.EDGE + ';border-radius:2.2cqw;box-shadow:0 .7cqw 0 ' + K.EDGE + ';font:700 7cqw/1 Fredoka,sans-serif;color:' + INK + '">' + ch + '</div>', w: 10, h: 12.5, x: XS[r.p.e + r.p.m.length - 1 - j], y: 70, z: 6, hidden: open, label: 'Digit ' + ch }); sp.el.style.pointerEvents = 'none'; return sp; });
          var keys = [], key = function (id, text, x, label, dv) { keys.push(stage.sprite({ id: id, html: tile(text, true, 4.6), w: 40, h: 12, x: x, y: 106, z: 9, hidden: open, label: label, tap: function () {
            if (won || !started()) return;
            if (!fits(r.p, r.p.e + s + dv)) { view.shake(); sound('no'); return; }
            s += dv; moved = true; wave += 1; shown = teach >= 2 ? s : 0; ask.set(askFor()); draw(); sound(dv > 0 ? 'pop' : 'tick');
          } })); };
          key('west', '◀ Slide', 27, 'Slide every digit one slot to the left', 1); key('east', 'Slide ▶', 73, 'Slide every digit one slot to the right', -1);
          var grab = 0, held = 0; K.touch(stage, { x: 3, y: 56, w: 94, h: 34, z: 8, relative: true, on: function () { return started() && !won; }, start: function (p) { grab = p[0]; held = s; }, value: function () { return s; }, inc: 'west', dec: 'east',   // the digits follow the finger, slot by slot, as far as there are slots
            want: function (x) { var n = held - Math.round((x - grab) / 12.5), lo = -3 - r.p.e, hi = 4 - r.p.m.length - r.p.e; return Math.max(lo, Math.min(hi, n)); } });
          var lamp = stage.sprite({ id: 'play', emoji: '💡', size: 12, x: 50, y: 100, z: 9, hidden: true, label: 'The zap lamp', tap: function (sp) {
            if (step !== 1) return; lit += 1; sp.pop(); sound('ding'); shown = lit % 2 ? 2 : -2; stage.burst(PX, 34, ['✨']);
            if (lit >= 3) { step = 2; shown = 0; sp.hide(); sp.el.classList.remove('lk-big'); feel('😍'); keys.forEach(function (q) { q.show(); }); digits.forEach(function (q) { q.show(); }); tagc.show(); goal.show(); ask.set(askFor()); if (made[index].started) made[index].started(); } draw();
          } });
          lamp.el.classList.add('lk-big');   // big until it has been tapped three times
          var dots = [];
          if (open) PETS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 106, z: 12, label: 'Pick this pet', tap: function () {
              if (step !== 0) return; kind = i; step = 1; dots.forEach(function (dd) { dd.hide(); }); pet.set({ emoji: PETS[kind] }); pet.show(); pet.pop(); lamp.show(); sound('ding'); ask.set(LINES[1]); draw();
            } }));
          });
          var draw = function () {
            var out = '', e = r.p.e + s, top = e + r.p.m.length - 1, lab = teach >= 1 || help, pw, txt = function (x, y, t, size, fill, op) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="middle" fill="' + (fill || INK) + '" opacity="' + (op || 1) + '" font-family="Fredoka,sans-serif">' + t + '</text>'; };
            if (started()) {
              for (pw = 3; pw >= -3; pw--) {
                out += '<rect x="' + (XS[pw] - 5.5) + '" y="10.5" width="11" height="15" rx="2" fill="#fffdf7" stroke="' + K.LINE + '" stroke-width=".45"/>';
                if (lab) out += txt(XS[pw], pw % 2 ? 8.8 : 5.2, NAMES[pw], 3.3);
                if ((pw < e && pw >= 0) || (pw > top && pw <= 0)) out += txt(XS[pw], 21, '0', 7.4, '#7a6aa8', 0.9);     // zeros that hold the places
              }
              out += '<circle cx="55.5" cy="24" r="1.5" fill="' + INK + '"/>';
              out += txt(50, 36, write(r.p, e), 6.4);
            }
            view.set({ html: '<svg viewBox="0 0 100 40" style="width:100%;height:100%">' + out + '</svg>', w: 100, h: 40 });
            digits.forEach(function (sp, j) { sp.moveTo(XS[top - j], 70); });
            pet.set({ size: size(shown) });
            tagc.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.8cqw/1 Fredoka,sans-serif;color:#ffd45c">' + (shown && started() ? write(r.p, r.p.e + shown) : startText) + '</div>', w: 22, h: 9 });
            state.data.s = s; state.data.moved = moved; state.data.started = started();
            var at = null;
            if (!solo && !won) {
              if (step === 0) at = [15, 113]; else if (step === 1) at = [56, 106];
              else if (teach >= 2) { if (s !== r.k) at = [s < r.k ? 30 : 76, 113]; } else if (!moved) at = [XS[r.p.e + r.p.m.length - 1] + 3, 79];
            }
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), made = write(r.p, r.p.e + s);
            mark(false); sound('no'); help = true; feel('🤔'); host.shake(); shown = s; draw(); pet.pop(); stage.burst(PX, 36, ['✨']);
            var way = s > 0 === r.k > 0 && s !== 0, over = way && Math.abs(s) > Math.abs(r.k);
            if (over) pet.shake();
            if (solo) ask.set(!way ? 'Oh! It went the other way!' : r.k > 0 ? (over ? 'Bonk! Too big!' : 'Still too short!') : (over ? 'Too tiny! It got lost.' : 'Still too big for the door!'));
            else if (s === 0) ask.set('Nothing changed! Slide the digits.');
            else if (!way) ask.set('Oh! It ' + (s > 0 ? 'grew' : 'shrank') + '! ' + startText + ' became ' + made + '.');
            else ask.set((r.k > 0 ? (over ? 'Bonk! Too big. ' : 'Still too short. ') : (over ? 'Too tiny! ' : 'Still too big. ')) + 'That is ' + Math.pow(10, Math.abs(s)) + ' times, not ' + r.by + '.');
            sk.after(4600, function () { if (mine !== wave || won) return; shown = teach >= 2 ? s : 0; draw(); ask.set(askFor()); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; shown = s; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: PETS[kind] }).pop();
            draw(); pet.pop(); stage.burst(PX, 36, ['✨', '⭐', '✨']);
            sk.after(600, function () { pet.el.style.transition = 'left .7s ease-in-out, top .7s ease-in-out'; pet.moveTo(r.k > 0 ? GX - 12 : GX, r.k > 0 ? PY - 2 : GY + 1); });
            sk.after(1350, function () { if (r.k > 0) { goal.hide(); stage.burst(GX - 6, GY, ['😋', '🍪']); pet.pop(); } else { pet.hide(); goal.pop(); stage.burst(GX, GY - 6, ['💖', '💤']); } sound('pop'); });
            ask.set(startText + (r.k > 0 ? ' × ' : ' ÷ ') + bys + ' = ' + write(r.p, r.p.e + r.k) + '!');
            if (!demo) K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('Lab day done! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', PETS[kind], '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.s === r.k); },
        solution: function () { return steps(false); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.s === r.trap); },
          say: str(o.why || 'Bigger: every digit slides left. Smaller: every digit slides right. One slot for every 10.'),
          steps: function () { return steps(true); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
    }
    // a sister round for the opening example and for "Let's do one together": the same kind of problem with other numbers, full help, and nothing in it is counted
    var used = [], sort = function (x) { return (x.times ? 'up' : 'down') + x.show; }, sister = function (i, easy) {
      var me = used[i], list = rounds.slice(0, last), back = list.slice(0, i).reverse(), on = list.slice(i + 1), pool = easy ? on.concat(back) : back.concat((rounds[last].alt || []).filter(function (x) { return x !== me; }), on);
      var best = pool.filter(function (x) { return sort(x) === sort(me); })[0], D = build(Object.assign({}, best || me, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = !best; return D;
    };
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { read(x, 'the last round, variant ' + (j + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    return { demo: sister, title: spec.title, emoji: spec.emoji || '💡', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '💡', rounds: made };
  }
  S.shell.add('zap', zap);
})();
