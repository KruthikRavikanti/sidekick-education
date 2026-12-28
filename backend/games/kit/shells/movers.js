/* Sidekick game shell: movers. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, mix = K.mix, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ movers
     Moving day. Toys travel in boxes of ten and as loose toys. The same number of toys can be packed in more
     than one way, and that idea is what trading a ten rests on.

       count: a truck pulls up with boxes AND ten or more loose toys (3 boxes, 14 loose). The child sets how many
              toys that is on three digit dials (three, so "314" can be dialled and caught). "Pack 10" puts ten
              loose toys into a box, so the truck can be tidied before answering.
       match: Sam's truck is packed the usual way (5 boxes, 2 loose). The child's truck fits fewer boxes (one fewer,
              or two with `cap`), and has to carry the same number of toys, so ten or twenty toys ride loose. Loose toys go on one at a
              time or ten at a time, because a box that did not fit is ten loose toys.

     Teaching fades. `teach: 2` (the default for round 1): every pile is counted on the truck and the totals show.
     `teach: 1` (round 2): counts only. After that nothing is counted until a miss, when the toys are lined up
     in rows of ten so the two amounts can be compared by eye.
     Tapping the mover changes the toy and tapping the house changes where the toys are moving to. Those are the
     child's own choices. A dog chases every truck that drives off, and a run of first-try trucks gets a cheer.

     Round keys: count [boxes, loose] (loose from 10 to 19), trap (default: the two numbers written side by side,
                 3 and 14 -> 314),
                 match n (a two-digit number, 20 or more), cap (boxes that fit on the child's truck: default one
                 fewer than n has tens; may be two fewer), trap is always "fewer boxes, same loose toys",
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, friend (the name on the other truck), rounds (3 to 6).
                 To re-theme: toys [['ball', 'balls', '#e2543f'], ...] (drawn as ball, block, duck or ring by name;
                 any other name is drawn as a ball in its color, or give an emoji as a fourth item), homes ['🏠', '🏡', ...].
     The last round is the solo job and may be { alt: [...] }. */
  function movers(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('movers', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], toy = 0, home = 0, FRIEND = str(spec.friend || 'Sam'), LOOSE = 29;
    var TOYS = K.themed(spec.toys, [['ball', 'balls', '#e2543f'], ['block', 'blocks', '#3f93d2'], ['duck', 'ducks', '#f6b93b'], ['ring', 'rings', '#8a5bd6']], function (v) { return Array.isArray(v) && (v.length === 3 || v.length === 4) && v[0] && v[1] && /^#[0-9a-f]{6}$/i.test(v[2]); });
    var HOMES = K.themed(spec.homes, ['🏠', '🏡', '🏰', '⛺', '🏫']);
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };

    function read(o, name) {
      if (Array.isArray(o.count)) {
        var b = o.count[0], l = o.count[1], n = b * 10 + l, trap = o.trap != null ? +o.trap : +(String(b) + String(l));
        if (!whole(b) || !whole(l) || b < 0 || b > 8 || l < 10 || l > 19 || n > 99) fail('movers', name + ' needs `count`: [boxes, loose] with 0 to 8 boxes and 10 to 19 loose toys');
        if (!whole(trap) || trap === n || trap < 1 || trap > 999) fail('movers', name + ' needs a `trap` from 1 to 999 that is not the answer');
        return { job: 'count', boxes: b, loose: l, n: n, trap: trap };
      }
      if (o.match != null) {
        var m = o.match, tens = Math.floor(m / 10), ones = m % 10;
        if (!whole(m) || m < 20 || m > 99) fail('movers', name + ' needs `match`: a number from 20 to 99');
        var cap = o.cap == null ? tens - 1 : o.cap;
        if (!whole(cap) || cap < 1 || cap >= tens || m - cap * 10 > LOOSE) fail('movers', name + ' needs a `cap` of fewer boxes than ' + tens + ', leaving at most ' + LOOSE + ' loose toys');
        return { job: 'match', boxes: tens, loose: ones, n: m, cap: cap, fewer: tens - cap, trap: cap * 10 + ones };
      }
      fail('movers', name + ' needs `count`: [boxes, loose] or `match`: a number');
    }
    // the robot presses a button at most 20 times in one step, so a long run of taps is split
    var taps = function (id, n) { var out = []; while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } return out; };
    // turns of the three digit dials from 000 to a number. A dial wraps, so the short way round is used.
    var dialTo = function (n) { var d = [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10]; return d.map(function (v, k) { return v === 0 ? null : v <= 5 ? { tap: 'up' + 'HTO'.charAt(k), times: v } : { tap: 'down' + 'HTO'.charAt(k), times: 10 - v }; }).filter(Boolean); };
    function build(o, index, solo, name, example) {
      var r = read(o, name), count = r.job === 'count', onDone = null, onMissed = null;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('movers', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var again = false, T10 = Math.floor(r.n / 10), ONE = r.n % 10;
      // what the hand says while it plays: `easy` is the example that opens the game (what to do), else the lesson (why it works)
      var talk = function (easy) {
        if (count) return [{ tap: 'pack', say: easy ? 'Ten loose toys fill one box. Tap Pack 10.' : r.loose + ' loose toys! Ten of them fill one box.' }]
          .concat({ tap: 'upT', times: T10, say: easy ? 'Count the boxes. Turn the tens dial to ' + T10 + '.' : T10 === 1 ? '1 box is 1 ten. So the tens dial says 1.' : 'Now ' + T10 + ' boxes: ' + T10 + ' tens. The tens dial says ' + T10 + '.' }, ONE ? { tap: 'upO', times: ONE, say: easy ? 'Count the loose toys. Turn the ones dial to ' + ONE + '.' : ONE === 1 ? '1 toy is still loose. That is 1 one.' : ONE + ' toys are still loose. Those are the ones.' } : [], { wait: 200, say: easy ? 'The dials say ' + r.n + '. That many!' : T10 + (T10 === 1 ? ' ten and ' : ' tens and ') + ONE + (ONE === 1 ? ' one' : ' ones') + ': ' + r.n + ' toys.' });
        return [{ tap: 'moreBox', times: r.cap, say: easy ? 'Tap + under Boxes until your truck is full.' : FRIEND + ' has ' + r.boxes + ' boxes. Only ' + r.cap + (r.cap === 1 ? ' fits' : ' fit') + ' on our truck.' }, { tap: 'moreTen', times: r.fewer, say: easy ? 'The middle + loads ten loose toys at once.' : r.fewer === 1 ? 'One box stays here. Its 10 toys ride loose!' : 'Two boxes stay here. Their 20 toys ride loose!' }]
          .concat(r.loose ? { tap: 'moreToy', times: r.loose, say: easy ? 'The last + loads one loose toy.' : 'And ' + FRIEND + '’s ' + r.loose + ' loose ' + (r.loose === 1 ? 'toy comes too.' : 'toys come too.') } : [], { wait: 200, say: easy ? 'Both trucks carry the same. Drive off!' : r.cap + (r.cap === 1 ? ' ten and ' : ' tens and ') + (r.n - r.cap * 10) + ' ones. Still ' + r.n + ' toys!' });
      };
      var askFor = function () {
        var t = TOYS[toy][1];
        return str(o.ask || (count && !r.boxes ? r.loose + ' loose ' + t + ' roll around! Pack ten. How many tens and ones is that?' : count ? 'This truck has ' + r.boxes + (r.boxes === 1 ? ' box' : ' boxes') + ' of ten and ' + r.loose + ' loose ' + t + '. How many ' + t + ' is that?'
          : FRIEND + ' packed ' + (teach >= 1 ? r.n + ' ' + t + ': ' : '') + r.boxes + (r.boxes === 1 ? ' box' : ' boxes') + ' and ' + r.loose + ' loose. Your truck fits only ' + r.cap + (r.cap === 1 ? ' box' : ' boxes') + '. Load the same number of ' + t + '.'));
      };
      return {
        id: 'move' + (index + 1), phase: solo ? 'solo' : 'guided', action: count ? 'That many!' : 'Drive off!', scene: 'paper', height: count ? 100 : 116,
        say: o.say || (solo ? 'Last truck, all by yourself.' + (count ? ' Pack a box if it helps, then set how many.' : ' Same number of toys, fewer boxes.')
          : count ? (teach === 2 ? 'There are more than ten loose toys. Tap Pack 10 to put ten of them in a box. Then count the boxes and what is still loose, and set the dials.'
            : teach === 1 ? 'Boxes hold ten. If ten or more toys are loose, pack a box first. Then set the dials to how many toys there are.'
            : 'Nothing is counted for you now. Pack a box if it helps, then set the dials.')
          : (teach === 2 ? 'Your truck has room for ' + (r.fewer === 1 ? 'one box' : r.fewer + ' boxes') + ' fewer. Those toys still have to come along. Load boxes and loose toys until both trucks carry the same.'
            : teach === 1 ? 'Same number of toys, ' + (r.fewer === 1 ? 'one box' : r.fewer + ' boxes') + ' fewer. How many have to ride loose?'
            : 'Nothing is counted for you now. Load your truck so it carries just as many toys.')),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (count && !r.boxes ? 'Yes! ' + r.n + ' is 1 ten and ' + (r.loose - 10) + (r.loose === 11 ? ' one.' : ' ones.') : count ? r.boxes + ' boxes and ' + r.loose + ' loose is ' + r.n + '. Ten of the loose toys make one more box.' : r.n + ' is ' + r.boxes + ' tens and ' + r.loose + ' ones. It is also ' + r.cap + ' tens and ' + (r.n - r.cap * 10) + ' ones.')),
        talk: talk, askNow: function () { return count ? askFor() : FRIEND + ' packed ' + r.n + ' ' + TOYS[toy][1] + '. Load just as many, with ' + (r.fewer === 1 ? 'one box' : 'two boxes') + ' fewer.'; }, comeBack: function () { again = this.back = true; },   // after a lesson: no opening step again, and the help stays on
        setup: function (stage, sk) {
          var H = count ? 100 : 116, A = { b: r.boxes, l: r.loose }, B = { b: 0, l: 0 }, num = [0, 0, 0], won = false, wave = 0, counted = teach >= 1 || again, lineup = false, askText = askFor(), k;
          stage.block({ x: 0, y: 0, w: 100, h: H, color: 'linear-gradient(#bfe6ff 0%, #e6f6ff 30%, #a7d99a 30%, #8fcf86 100%)', round: 0, z: 1 });
          stage.block({ x: 0, y: H - 10, w: 100, h: 10, color: '#8d99ae', round: 0, z: 1 });
          stage.sprite({ id: 'home', emoji: HOMES[home], size: 11, x: 10, y: 10.6, z: 2, label: 'Where the toys are going. Tap to change it.', tap: function (sp) { if (won) return; home = (home + 1) % HOMES.length; sp.set({ emoji: HOMES[home] }).pop(); sound('pop'); } }); stage.sprite({ emoji: '🌳', size: 8, x: 25, y: 12, z: 2 }); stage.sprite({ emoji: '🎈', size: 7, x: 46, y: 9, z: 2, float: true }); stage.sprite({ emoji: '🌳', size: 6.4, x: 63, y: 12.8, z: 2 });
          stage.block({ x: 3, y: 19, w: 94, h: 16.4, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var mover = stage.sprite({ id: 'mover', emoji: '👷', size: 9.6, x: 11, y: 27.2, z: 6, float: true, label: 'The mover. Tap to change the toys.', tap: function (s) { if (won) return; toy = (toy + 1) % TOYS.length; s.pop(); askText = askFor(); ask.set(askText); draw(); sound('pop'); } });
          var ask = stage.label({ id: 'ask', text: askText, x: 58, y: 27.2, w: 72, size: 3.3, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 3600, function () { if (mine !== wave || won) return; ask.set(askText); }); };
          var job = stage.sprite({ id: 'job', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { ab: A.b, al: A.l, bb: 0, bl: 0, pick: null } }); job.el.style.pointerEvents = 'none';

          // toys, boxes and trucks
          var toyHtml = function (s, ghost) {
            var t = TOYS[toy], c = t[2], base = 'width:' + s + 'cqw;height:' + s + 'cqw;box-sizing:border-box;flex:none;display:block';
            if (ghost) return '<span style="' + base + ';border-radius:50%;border:.3cqw dashed #c9c0aa"></span>';
            if (t[3]) return '<span style="' + base + ';display:grid;place-items:center;font-size:' + (s * 0.86).toFixed(2) + 'cqw;line-height:1">' + t[3] + '</span>';
            if (t[0] === 'block') return '<span style="' + base + ';border-radius:.7cqw;background:' + c + ';border:.4cqw solid ' + K.EDGE + ';box-shadow:inset 0 .6cqw 0 rgba(255,255,255,.35)"></span>';
            if (t[0] === 'ring') return '<span style="' + base + ';border-radius:50%;border:1cqw solid ' + c + ';outline:.25cqw solid ' + INK + ';outline-offset:-.1cqw"></span>';
            if (t[0] === 'duck') return '<svg viewBox="0 0 20 20" style="' + base + '"><ellipse cx="9.5" cy="13" rx="8" ry="5.4" fill="' + c + '" stroke="' + K.LINE + '" stroke-width="1"/><circle cx="14" cy="6.4" r="4.2" fill="' + c + '" stroke="' + K.LINE + '" stroke-width="1"/><path d="M17.6 6.2l2.2 1-2.2 1z" fill="#e8590c"/><circle cx="14.8" cy="5.6" r=".8" fill="' + INK + '"/></svg>';
            return '<span style="' + base + ';border-radius:50%;border:.4cqw solid ' + K.EDGE + ';background:linear-gradient(180deg,' + c + ' 0 38%,#fff 38% 62%,' + c + ' 62%)"></span>';
          };
          var boxHtml = function (s, ghost) { return ghost ? '<span style="width:' + s + 'cqw;height:' + s + 'cqw;box-sizing:border-box;flex:none;border-radius:1cqw;border:.4cqw dashed #b8ae96"></span>' : '<span style="width:' + s + 'cqw;height:' + s + 'cqw;box-sizing:border-box;flex:none;border-radius:1cqw;border:.4cqw solid ' + K.EDGE + ';background:linear-gradient(90deg,transparent 42%,#e9c98a 42% 58%,transparent 58%),#d9a25f;display:grid;place-items:center;font:700 ' + (s * 0.42).toFixed(2) + 'cqw/1 Fredoka,sans-serif;color:' + INK + '">10</span>'; };
          var strip = function (b, l) { var out = '', i; for (i = 0; i < b; i++) out += '<span style="width:8cqw;height:2.2cqw;flex:none;box-sizing:border-box;border-radius:.5cqw;background:#d9a25f;border:.25cqw solid ' + INK + '"></span>'; for (i = 0; i < l; i++) out += '<span style="width:.8cqw;height:2cqw;flex:none;box-sizing:border-box;background:' + TOYS[toy][2] + ';border:.15cqw solid ' + INK + '"></span>'; return '<div style="display:flex;gap:.15cqw;align-items:center;overflow:hidden;width:100%">' + out + '</div>'; };
          var truckHtml = function (t, color, name, slots, shown) {
            var boxes = '', toys = '', i, n = t.b * 10 + t.l;
            var bs = count ? 7.2 : 6, ts = count ? 4.4 : t.l > 20 ? 3.1 : 3.7;
            for (i = 0; i < Math.max(t.b, slots || 0); i++) boxes += boxHtml(bs, i >= t.b);
            for (i = 0; i < t.l; i++) toys += toyHtml(ts);
            return '<div style="width:100%;height:100%;display:flex;align-items:flex-end;gap:.8cqw;position:relative">'
              + '<div style="flex:1;height:calc(100% - 4.6cqw);margin-bottom:4.6cqw;box-sizing:border-box;border:.4cqw solid ' + K.EDGE + ';border-radius:2.6cqw;background:#fffdf7;padding:.7cqw 1.4cqw;display:flex;flex-direction:column;justify-content:center;gap:.7cqw;position:relative;overflow:hidden">'
              + '<div style="display:flex;align-items:center;justify-content:space-between;font:600 2.7cqw/1 Fredoka,sans-serif;color:#6b6252"><span>' + name + '</span>' + (shown != null ? '<span style="background:#ffd45c;border:.35cqw solid ' + INK + ';border-radius:99px;padding:.2cqw 1.6cqw;font:700 3.2cqw/1.2 Fredoka,sans-serif;color:' + INK + '">' + shown + '</span>' : '') + '</div>'
              + '<div style="display:flex;gap:.6cqw;align-items:center;min-height:' + bs + 'cqw">' + boxes + (counted ? '<span style="margin-left:auto;font:700 2.8cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + t.b + (t.b === 1 ? ' box' : ' boxes') + '</span>' : '') + '</div>'
              + '<div style="display:flex;gap:1cqw;align-items:center;min-height:' + ts + 'cqw"><div style="display:grid;grid-template-columns:repeat(10,' + ts + 'cqw);gap:.35cqw">' + (toys || toyHtml(ts, true)) + '</div>' + (counted ? '<span style="margin-left:auto;font:700 2.8cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + t.l + ' loose</span>' : '') + '</div>'
              + (lineup ? strip(t.b, t.l) : '') + '</div>'
              + '<div style="width:12cqw;height:56%;box-sizing:border-box;margin-bottom:4.6cqw;background:' + color + ';border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw 3.6cqw 1.2cqw 1.2cqw;position:relative"><span style="position:absolute;left:1.6cqw;top:1.4cqw;right:1.4cqw;height:38%;background:#dff3ff;border:.4cqw solid ' + K.EDGE + ';border-radius:1cqw 2cqw .6cqw .6cqw"></span></div>'
              + [10, 62, 88].map(function (x) { return '<span style="position:absolute;left:' + x + '%;bottom:0;width:5.6cqw;height:5.6cqw;box-sizing:border-box;border-radius:50%;background:#2b2f36;border:1.2cqw solid #5b6470"></span>'; }).join('') + '</div>';
          };
          var AY = count ? 54.6 : 51.6, AH = count ? 31 : 27, BY = 82.6, BH = 31;
          var ta = stage.sprite({ html: '', w: 94, h: AH, x: 50, y: AY, z: 4, label: count ? 'The truck' : FRIEND + "'s truck" }); ta.el.style.pointerEvents = 'none';
          var tb = count ? null : stage.sprite({ html: '', w: 94, h: BH, x: 50, y: BY, z: 4, label: 'Your truck' }); if (tb) tb.el.style.pointerEvents = 'none';
          var dialBox = [], keys = [];
          var draw = function () {
            var showA = count ? null : (teach >= 1 || lineup ? r.n + ' ' + TOYS[toy][1] : null), showB = teach === 2 || lineup || won ? (B.b * 10 + B.l) + ' ' + TOYS[toy][1] : teach === 1 ? '? ' + TOYS[toy][1] : null;
            ta.set({ html: truckHtml(A, '#3fb6a8', count ? 'The truck' : FRIEND + "'s truck", 0, count && won ? r.n + ' ' + TOYS[toy][1] : showA), w: 94, h: AH });
            if (tb) tb.set({ html: truckHtml(B, '#ff8a5c', 'Your truck · room for ' + r.cap + ' boxes', r.cap, showB), w: 94, h: BH });
dialBox.forEach(function (sp, k) { var lead = num.slice(0, k + 1).every(function (v) { return v === 0; }) && k < 2; sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border:.4cqw solid ' + K.EDGE + ';border-radius:2cqw;background:#fffdf7;font:700 6.4cqw/1 Fredoka,sans-serif;color:' + (lead ? '#c9c0aa' : INK) + '">' + num[k] + '</div>', w: 10, h: 10.6 }); });
            keys.forEach(function (q) { q.sp.set({ html: tile(q.text, q.live(), q.size), w: q.w, h: 10.4 }); });
            job.data.ab = A.b; job.data.al = A.l; job.data.bb = B.b; job.data.bl = B.l; job.data.pick = +num.join('');
          };
          var key = function (id, text, x, w, size, live, label, fn) { keys.push({ text: text, w: w, size: size, live: live, sp: stage.sprite({ id: id, html: '', w: w, h: 10.4, x: x, y: count ? 76.6 : 108.4, z: 9, label: label, tap: function () { if (won) return; fn(); } }) }); };
          var did = function (sp) { wave += 1; ask.set(askText); draw(); if (sp) sp.pop(); };
          if (count) {
            key('pack', 'Pack 10 into a box', 27, 44, 3, function () { return !won && A.l >= 10; }, 'Pack ten loose toys into one box', function () {
              if (A.l < 10) { ta.shake(); sound('no'); tell(solo ? 'There are not ten loose toys to pack.' : 'A box holds ten. Only ' + A.l + ' toys are loose.'); return; }
              A.l -= 10; A.b += 1; did(ta); sound('chop'); stage.burst(30, AY - 4, ['✨']);
            });
            key('unpack', 'Unpack a box', 74, 40, 3, function () { return false; }, 'Unpack one box into ten loose toys', function () {
              if (A.b < 1 || A.l + 10 > LOOSE) { ta.shake(); sound('no'); tell(A.b < 1 ? 'There is no box to unpack.' : 'There is no room for ten more loose toys.'); return; }
              A.b -= 1; A.l += 10; did(ta); sound('chop');
            });
[18.5, 50, 81.5].forEach(function (x, k) {
              var turn = function (d) { if (won) return; num[k] = (num[k] + d + 10) % 10; did(dialBox[k]); sound('tick'); }, L = 'HTO'.charAt(k), name = ['hundreds', 'tens', 'ones'][k];
              stage.sprite({ id: 'down' + L, html: tile('▼', false, 3.8), w: 10.4, h: 10.6, x: x - 10.6, y: 90.4, z: 9, label: 'Turn the ' + name + ' digit down', tap: function () { turn(-1); } });
              stage.sprite({ id: 'up' + L, html: tile('▲', true, 3.8), w: 10.4, h: 10.6, x: x + 10.6, y: 90.4, z: 9, label: 'Turn the ' + name + ' digit up', tap: function () { turn(1); } });
              var box = stage.sprite({ html: '', w: 10, h: 10.6, x: x, y: 90.4, z: 5, label: 'How many toys: the ' + name + ' digit' }); box.el.style.pointerEvents = 'none'; dialBox.push(box); stage.label({ text: name, x: x, y: 97.7, size: 3.1, z: 6 }).el.style.textShadow = '0 0 .5cqw #ffffff, 0 0 .5cqw #ffffff';   // the name of each place, big enough to read
            });
          } else {
            var step = function (what, d) {
              var nv = B[what] + d, max = what === 'b' ? r.cap : LOOSE;
              if (nv < 0) { tb.shake(); return; }
              if (nv > max) { tb.shake(); sound('no'); tell(what === 'b' ? 'Your truck has room for only ' + r.cap + ' boxes. The rest of the toys have to ride loose.' : 'That is a lot of loose toys. Check the number again.'); return; }
              if (what === 'l' && Math.abs(d) === 10) stage.burst(40, BY, ['✨']);
              B[what] = nv; did(tb); sound(what === 'b' ? 'chop' : 'tick');
            };
// three pairs: a box, ten loose toys at once (a box that did not fit is ten loose toys), one loose toy
            [['Boxes', 18.5], ['Ten loose', 50], ['One loose', 81.5]].forEach(function (c) { stage.label({ text: c[0], x: c[1], y: 100.4, size: 2.6, card: true, z: 6 }); });
            key('lessBox', '−', 10.9, 14.4, 5, function () { return false; }, 'Take a box off your truck', function () { step('b', -1); });
            key('moreBox', '+', 26.1, 14.4, 5, function () { return !won && B.b < r.cap; }, 'Put a box on your truck', function () { step('b', 1); });
            key('lessTen', '−', 42.4, 14.4, 5, function () { return false; }, 'Take ten loose toys off your truck', function () { step('l', -10); });
            key('moreTen', '+', 57.6, 14.4, 5, function () { return !won && B.l + 10 <= LOOSE; }, 'Put ten loose toys on your truck', function () { step('l', 10); });
            key('lessToy', '−', 73.9, 14.4, 5, function () { return false; }, 'Take a loose toy off your truck', function () { step('l', -1); });
            key('moreToy', '+', 89.1, 14.4, 5, function () { return !won; }, 'Put a loose toy on your truck', function () { step('l', 1); });
          }
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '📦' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.6, z: 6, label: 'Truck ' + (k + 1) });
          var mark = function (good) { if (example) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '📦' }).pop(); };
          draw();
          onMissed = function () {
            if (won) return;
            mark(false); sound('no'); mover.shake();
            if (count) {
              if (solo) { draw(); tell('Hmm. That is not how many toys are on the truck.', 4200); return; }
              // ten of the loose toys are packed in front of the child, and the piles are counted
              counted = true; if (A.l >= 10) { A.l -= 10; A.b += 1; sound('chop'); stage.burst(30, AY - 4, ['✨']); } draw(); ta.pop();
              tell('Ten of the loose toys just went into a box. Count the boxes by tens, then add the loose toys.', 5600);
            } else {
              var mine = B.b * 10 + B.l, off = r.n - mine;
              if (solo) { tb.shake(); tell('Hmm. The two trucks do not carry the same yet.', 4200); return; }
              // the toys are lined up in rows of ten under each truck, so the two amounts can be compared by eye
              counted = true; lineup = true; draw(); tb.shake();
              tell(off > 0 ? 'Your truck has ' + mine + '. ' + FRIEND + ' has ' + r.n + '. Look at the two lines: yours is ' + off + ' short.' + (off === 10 * r.fewer ? (r.fewer === 1 ? ' That is the box that did not fit.' : ' Those are the boxes that did not fit.') : '')
                : 'Your truck has ' + mine + '. ' + FRIEND + ' has ' + r.n + '. Yours has ' + (-off) + ' too many.', 6000);
            }
          };
          onDone = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); sound('yes'); counted = true; if (!count) lineup = true; draw();
            ask.set(index === total - 1 ? 'That was the last truck!' : count ? 'Yes! ' + r.n + ' ' + TOYS[toy][1] + '.' : 'Same number, packed a new way: ' + r.cap + ' boxes and ' + (r.n - r.cap * 10) + ' loose.');
            // the wow moment: the truck honks and drives off down the road
            sk.after(900, function () { sound('toot'); (tb || ta).moveTo(170, count ? AY : BY); stage.burst(20, count ? AY + 8 : BY + 8, ['💨']); K.cheer(stage, sk, K.streak(tally, index), 62, 11); });
            sk.after(1250, function () { var dog = stage.sprite({ emoji: '🐕', size: 9, x: -8, y: (count ? AY : BY) + 7, z: 30 }); [24, 56, 88, 122].forEach(function (x, i) { sk.after(i * 420, function () { dog.moveTo(x, (count ? AY : BY) + 7); }); }); sk.after(2200, function () { dog.remove(); }); });
            if (index === total - 1) sk.after(2200, function () {
              var first = tally.filter(function (x) { return x === true; }).length;
              ask.set('Every truck is on its way! ' + first + ' of ' + total + ' right the first time.'); stage.burst(50, 56, ['🎉', '⭐', '📦']); sk.confetti();
            });
          };
        },
        check: function (stage) { var j = stage.get('job'); return !!j && (count ? j.data.pick === r.n : j.data.bb * 10 + j.data.bl === r.n); },
        solution: function () { var l = r.n - r.cap * 10; return count ? [{ tap: 'pack' }].concat(dialTo(r.n)) : [{ tap: 'moreBox', times: r.cap }].concat(l >= 10 ? [{ tap: 'moreTen', times: Math.floor(l / 10) }] : [], l % 10 ? [{ tap: 'moreToy', times: l % 10 }] : []); },
        mistakes: [{ tag: tag, when: function (stage) { var j = stage.get('job'); return !!j && (count ? j.data.pick === r.trap : j.data.bb * 10 + j.data.bl === r.trap); },
          say: str(o.why || (count ? 'Those are two numbers side by side. Ten of the loose toys make one more box, so count that box with the tens.' : (r.fewer === 1 ? 'One box did not fit, and it held ten toys. Those ten still have to ride along, loose.' : 'Two boxes did not fit, and each held ten toys. Those twenty still have to ride along, loose.'))),
          steps: function () { return count ? dialTo(r.trap) : [{ tap: 'moreBox', times: r.cap }].concat(r.loose ? [{ tap: 'moreToy', times: r.loose }] : []); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var j = stage.get('job'); return !!j && (count ? j.data.pick > 0 : j.data.bb + j.data.bl > 0); }
      };
    }
    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && !x.count === !used[i].count && !x.cap === !used[i].cap; })[0] || used[i], P = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🚚', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('movers', movers);
})();
