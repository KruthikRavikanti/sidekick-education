/* Sidekick game shell: reader. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, D = K.D, P = K.P, fx = K.fx;

  /* ------------------------------------------------------------------ reader
     Robot Reader, for capital letters and punctuation. A sentence hangs over a small theater, and the reader on the stage
     ACTS it exactly as it is written. The child pulls first letters up until they stand tall, and drags a period, a question
     mark or a comma to the place after a word. Then the show begins, word by word.

       want:  'Where is my hat?'        the sentence written right
       start: 'where is my hat'         how it starts (default: all small letters and no marks)
       marks: ['.', '?']                the marks that lie on the tray. [] means the marks are already there and only
                                        capitals are in play. [','] is a comma round.
       trap:  'Where is my hat.'        the sentence as the known slip leaves it

     A miss plays out on the stage, at the word where it happens: no stop and the reader runs out of breath and falls over;
     a period on a question and nobody answers, only a cricket; a question mark on a telling sentence and the whole crowd
     says Huh?; no comma and a "catadog" walks in; a small i and the reader is tiny. The crowd grows with every show.
     The game starts with play: pick a reader and wind it up with three taps (`play: false` skips it).

     Round keys: want, start, marks, trap, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), readers (six emoji).
     Keep sentences to 9 words or fewer so the words stay big enough to touch. */
  var ENDS = { '.': 1, '?': 1, '!': 1 }, NAME = { '.': 'period', '?': 'question mark', ',': 'comma', '!': 'big feeling' }, INK = '#2b1d4a', TALL = '#e4473c', LOW = '#1c7ed6', SW = 9.8, ROW = 12.6, TOP = 35.500;
  function parse(text) { return String(text).trim().split(/\s+/).map(function (t) { var m = /[.?!,]$/.test(t) ? t.slice(-1) : '', w = m ? t.slice(0, -1) : t; return { low: w.toLowerCase(), cap: w.charAt(0) !== w.charAt(0).toLowerCase(), mark: m }; }); }
  var show = function (tok, cap) { return cap ? tok.low.charAt(0).toUpperCase() + tok.low.slice(1) : tok.low; };
  // where every word and every place for a mark is. The steps need it too, so the hand can pull a letter up
  var lay = function (r) {
    var slots = r.cyc.length > 1, ww = r.want.map(function (t) { return Math.max(r.caps ? 11.5 : 6, (t.low.length + (slots ? 0 : t.mark.length)) * 2.750 + (r.caps ? 4.600 : 2)); }), pair = K.flow(r.want, { y: TOP, widths: ww.map(function (w) { return slots ? w + SW : w; }), rowH: ROW, gap: slots ? 0.600 : 1.8, x0: 7, x1: 93 }), w = [], s = [];
    pair.forEach(function (p, i) { w[i] = { x: slots ? p.x - SW / 2 : p.x, y: p.y, w: ww[i] }; s[i] = slots ? { x: p.x + p.w / 2 - SW / 2, y: p.y } : null; }); return { w: w, s: s, rows: pair.rows, slots: slots };
  };

  K.look('reader', { world: 'none|none|0||chip|4', host: '🧑‍🏫', fx: 'zing', art: function (p) {
    var a = P.grad(['#2f2257', '#5b3a86', '#8a4f93']), c = P.grad(['#8f1d3a', '#d8334a', '#a3233f', '#e2485a', '#8f1d3a'], 'flat'), i, s = a.def + c.def + D.rect(0, 0, 100, p.T, a.url);
    for (i = 0; i < 24; i++) s += D.circ((i * 37) % 100, (i * 23) % 60 + 6, 0.35, '#ffe9a8', 'opacity=".5"');
    s += D.poly([[50, 20], [18, p.T - 22], [82, p.T - 22]], '#fff3c4', 'opacity=".13"') + D.path('M0 0H9Q12 ' + p.T * 0.5 + ' 5 ' + p.T + 'H0Z', c.url) + D.path('M100 0H91Q88 ' + p.T * 0.5 + ' 95 ' + p.T + 'H100Z', c.url);
    for (i = 0; i < 6; i++) s += D.path('M' + (i * 16.700 - 0.2) + ' 22q8.350 12 16.900 0v-10h-16.900z', c.url, 'stroke="#ffd166" stroke-width=".7"'); return s;
  } });

  S.shell.add('reader', function (spec) {
    return K.build('reader', spec, {
      picks: ['🤖', '🦜', '🦉', '🐸', '🦊', '🐻'], pickKey: 'readers', pickLabel: 'Pick this reader', lines: ['Pick a reader for the show!', 'Wind it up! Tap 3 times.'], intro: 'Pick a reader. Wind it up!',
      host: '🧑‍🏫', hostLabel: 'The teacher', emoji: '🎭', done: 'What a show! They want to hear it again.', last: 'Last show. You can do it!', cheerAt: [50, 30],
      read: function (o, name) {
        var want = parse(o.want || ''), start = parse(o.start || String(o.want || '').toLowerCase().replace(/[.?!,]/g, '')), trap = parse(o.trap || ''), marks = Array.isArray(o.marks) ? o.marks : ['.', '?'], same = function (a, b) { return a.length === b.length && a.every(function (t, i) { return t.low === b[i].low; }); };
        if (want.length < 2 || want.length > 9) fail('reader', name + ' needs `want`: a sentence of 2 to 9 words');
        if (!same(want, start) || !same(want, trap)) fail('reader', name + ': `start` and `trap` must use the same words as `want`');
        var cyc = [''].concat(marks), key = function (l) { return l.map(function (t) { return (t.cap ? 'C' : 'c') + t.mark; }).join('|'); };
        want.forEach(function (t, i) { [t, start[i], trap[i]].forEach(function (q) { if (q.mark !== start[i].mark && cyc.indexOf(q.mark) < 0) fail('reader', name + ' uses a mark that `marks` does not offer: ' + q.mark); }); if (cyc.indexOf(start[i].mark) < 0 && (t.mark !== start[i].mark || trap[i].mark !== start[i].mark)) fail('reader', name + ': a mark outside `marks` cannot change'); });
        if (key(trap) === key(want) || key(start) === key(want)) fail('reader', name + ' needs a `start` and a `trap` that differ from `want`');
        var r = { kind: cyc.length > 1 ? (marks[0] === ',' ? 'comma' : 'marks') : want.some(function (t, i) { return t.low === 'i' && t.cap !== start[i].cap && i && !ENDS[want[i - 1].mark]; }) ? 'me' : 'first', want: want, start: start, trap: trap, cyc: cyc, key: key, wantKey: key(want), trapKey: key(trap) };
        r.caps = cyc.length < 2 || want.some(function (t, i) { return t.cap !== start[i].cap || t.cap !== trap[i].cap; });   // letters are only made of rubber when a letter has to change
        r.at = lay(r); return r;
      },
      data: function (G) { return { key: G.r.key(G.r.start) }; },
      say: function (G) { var r = G.r; return r.kind === 'comma' ? 'Drag a comma to every spot that needs a tiny breath.' : r.at.slots ? (r.caps ? 'Pull first letters up. Drag a mark to each end.' : 'Drag a mark to the end of each sentence.') : 'Pull a first letter up to make it big.'; },
      ask: function (G) { var r = G.r, n = r.want.filter(function (t) { return ENDS[t.mark]; }).length; return r.kind === 'comma' ? 'It is a list! Where are the tiny breaths?' : r.at.slots ? (n > 1 ? 'Show time! How does each sentence end?' : 'Show time! How does the sentence end?') : 'Show time! Which words start big?'; }, action: 'Read it!',
      win: function (G) { return 'Yes! "' + G.r.want.map(function (t) { return show(t, t.cap) + t.mark; }).join(' ') + '"'; },
      why: function (G) { return G.r.kind === 'comma' ? 'A comma goes after each thing in a list, so the reader can take a tiny breath.' : G.r.at.slots ? 'A telling sentence ends with a period. An asking sentence ends with a question mark.' : 'The first word, names and the word I get a big letter.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) {
        var r = G.r, many = r.want.filter(function (t, i) { return t.cap !== r.start[i].cap || t.mark !== r.start[i].mark; }).length > 1;
        return r.kind === 'comma' ? ['Drag a comma to the spot after a word.', { at: 1, say: many ? 'And the next one.' : 'Then let me read it.' }] : r.at.slots && !r.caps ? ['Does it tell or does it ask?', { at: 1, say: many ? 'Now the end of the next sentence.' : 'Then I read it just like that.' }] : r.at.slots ? ['Pull a first letter up. It stands tall.', { at: 1, say: 'Then drag a mark to the end.' }] : ['Pull a first letter up. Now it is big.', { at: 1, say: many ? 'And the next one.' : 'Then I read it just like that.' }];
      },
      lesson: function (G) {   // one line for each fix, in the order of the steps
        var r = G.r, out = [], at = 0, from = 0, comma = r.kind === 'comma', things = 1 + r.want.filter(function (t) { return t.mark === ','; }).length;
        r.want.forEach(function (t, i) {
          var s = r.start[i], first = i === from, w = show(t, true), said;
          if (t.cap !== s.cap) { out.push({ at: at, say: first ? '“' + w + '” starts the sentence, so big ' + w.charAt(0) + '.' : t.low === 'i' ? 'The word I is always big, even in the middle.' : '“' + w + '” is a name, so big ' + w.charAt(0) + '.' }); at += 1; }
          if (t.mark !== s.mark) {
            said = '“' + r.want.slice(from, i + 1).map(function (q) { return show(q, q.cap); }).join(' ') + '”';
            out.push({ at: at, say: comma ? (at ? 'Next thing, next comma. It goes before the “and” too.' : 'This is a list of ' + things + ' things. A comma keeps them apart.') : t.mark === '?' ? 'You can answer ' + said + '. So it asks: ?' : said + ' needs no answer. It just tells: a period.' }); at += 1;
          }
          if (ENDS[t.mark]) from = i + 1;
        });
        var asks = r.want.some(function (t) { return t.mark === '?'; }), tells = r.want.some(function (t) { return t.mark === '.'; });
        out.push({ at: at, say: comma ? 'Now you see ' + things + ' things, not one long mush.' : r.cyc.length < 2 ? (r.kind === 'me' ? 'First word: big. The word I: big. The rest stay small.' : 'The word I is always big too.') : asks && tells ? 'Asking: ? Telling: a period.' : asks ? 'If it only tells you something, it gets a period.' : 'If you could answer it, it would get a ?' });
        return out;
      },
      steps: function (G, slip) {
        var r = G.r, goal = slip ? r.trap : r.want, out = [];
        goal.forEach(function (t, i) {
          var p = r.at.w[i], x = p.x - p.w / 2 + 3.6; if (t.cap !== r.start[i].cap) out.push({ tap: 'w' + (i + 1), show: t.cap ? [x, p.y + 4, x, p.y - 4] : [x, p.y - 2, x, p.y + 6] });
          if (t.mark !== r.start[i].mark) out.push(t.mark ? { drag: 'm' + r.cyc.indexOf(t.mark), to: 's' + (i + 1) } : { tap: 'r' + (i + 1) });
        });
        return out;
      },
      check: function (r, d) { return d.key === r.wantKey; }, trap: function (r, d) { return d.key === r.trapKey; },
      scene: function (X) {
        var r = X.r, st = X.stage, A = r.at, now = r.start.map(function (t) { return { low: t.low, cap: t.cap, mark: t.mark }; }), n = now.length, floor = A.slots ? 91 : 104, bot = TOP + (A.rows - 1) * ROW + 8.200, size = Math.min(A.slots ? 30 : 38, floor - bot - 3.4), V = K.view(X, 0, 24, 100, 100, 3), words = [], lifts = [], open = r.start.map(function (t) { return A.slots && r.cyc.indexOf(t.mark) >= 0; });   // open: a place where a mark can go
        var run = null, now1 = -1, gag = null, cheer = 0, free = function () { return X.started() && !X.won() && !X.busy; }, stop = function () { run = null; now1 = -1; gag = null; cheer = 0; X.d.flag = ''; };
        X.play({ emoji: X.pick(), size: 32, x: 50, y: 62, keep: true, label: 'Your reader', onTap: function (k, sp) { sound('tick'); sp.turn([-14, 14, 0][k - 1]); fx.note(st, 72, 44, ['Crrk!', 'Crrrk!', 'Ding!'][k - 1], '#ffd166'); fx.boom(st, 'spark', 50, 62, { n: 8 + k * 6 }); } });
        var hero = st.sprites.play;
        var act = function (fn) { return X.act(function (sp) { stop(); fn(sp); }); };
        // the words. A letter that can change is made of rubber: pull it up, push it down, or tap the word
        now.forEach(function (t, i) {
          var p = A.w[i], mine = false, swallow = false, sp = X.g(st.sprite({ id: 'w' + (i + 1), html: '', w: p.w, h: r.caps ? 11 : 9, x: p.x, y: p.y, z: 8, label: 'Word ' + (i + 1) + ': ' + t.low, tap: r.caps ? act(function (q) { if (swallow && !mine) return; t.cap = !t.cap; X.d.moved = true; sound(t.cap ? 'pop' : 'tick'); q.pop(); if (t.cap) fx.boom(st, 'spark', p.x - p.w / 2 + 3.6, p.y - 3, { n: 8 }); }) : null })); words.push(sp); if (!r.caps) return;
          var from = null, unit = function () { return st.el.getBoundingClientRect().width / 100; }, rub = function (v) { var l = sp.el.querySelector('.rl'); if (l) l.style.transform = 'scaleY(' + Math.max(0.6, Math.min(1.9, 1 + v / 7)) + ')'; }; sp.el.style.touchAction = 'none';
          sp.el.addEventListener('pointerdown', function (e) { if (!free()) return; from = e.clientY; swallow = false; try { sp.el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } });
          sp.el.addEventListener('pointermove', function (e) { if (from == null) return; rub((from - e.clientY) / unit()); });
          sp.el.addEventListener('pointerup', function (e) {   // a pull is done here: a finger that moved gives no click of its own
            if (from == null) return; var dy = (from - e.clientY) / unit(); from = null; rub(0); if (Math.abs(dy) <= 2.5) return;
            if ((dy > 0) !== t.cap) { mine = true; sp.el.click(); mine = false; } else sound('no'); swallow = true; setTimeout(function () { swallow = false; }, 350);
          });
          sp.el.addEventListener('pointercancel', function () { from = null; rub(0); });
        });
        // the marks on the tray, and a place for one after every word
        var put = function (i, m) { X.wave += 1; stop(); X.say(X.askFor()); now[i].mark = m; X.d.moved = true; sound(m ? 'pop' : 'tick'); fx.boom(st, 'spark', A.s[i].x, A.s[i].y + 2, { n: 8 }); X.draw(); };
        if (A.slots) {
          now.forEach(function (t, i) {
            if (!open[i]) { lifts.push(null); return; } var q = A.s[i];
            var z = st.zone({ id: 's' + (i + 1), x: q.x - SW / 2, y: q.y - 5.5, w: SW, h: 11, look: 'ghost', showLabel: false, label: 'After word ' + (i + 1) + ', ' + t.low, layout: 'free', accepts: 'mark', onDrop: function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); if (free()) put(i, sp.value); } }); z.el.style.boxShadow = 'none'; z.el.style.zIndex = 7;
            lifts.push(X.g(st.sprite({ id: 'r' + (i + 1), html: '<div class="lk-hot"></div>', w: SW, h: 10.5, x: q.x, y: q.y, z: 9, hidden: true, label: 'Take the mark off after ' + t.low, tap: X.act(function () { var hold = st.picked; if (hold && hold.kind === 'mark') { st._pick(null); put(i, hold.value); } else put(i, ''); }) })));
          });
          r.cyc.slice(1).forEach(function (m, j, all) { X.g(st.sprite({ id: 'm' + (j + 1), html: '<svg viewBox="-9 -9 18 18" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 7.4, 6.4, 1.2, 'rgba(20,8,40,.35)') + D.circ(0, 0, 7.6, '#ffd166', 'stroke="#c98a1d" stroke-width=".8"') + D.oval(-2, -4, 3.4, 1.5, '#ffffff', 'opacity=".6"') + (m === '.' ? D.circ(0, 1.6, 2, INK) : K.txt(0, m === ',' ? 2.6 : 4.5, m, m === ',' ? 15 : 12.500, INK)) + '</svg>', w: 15, h: 15, x: 50 + (j - (all.length - 1) / 2) * 34, y: 109, z: 14, drag: true, kind: 'mark', value: m, label: 'A ' + NAME[m] })); });
        }
        // what is off, in the order a reader would trip over it: [word, place, what the reader says, what happens on the stage]
        var trouble = function () {
          var i, j, w = r.want, mash;
          for (i = 0; i < n; i++) {
            var first = i === 0 || ENDS[w[i - 1].mark];
            if (w[i].cap && !now[i].cap) return first ? [i, 'w', 'Nobody heard me start! Start with a big letter.', 'tiny'] : now[i].low === 'i' ? [i, 'w', 'Now I am tiny! The word I is always big.', 'tiny'] : [i, 'w', 'That is a name! A name starts big.', 'tiny'];
            if (!w[i].cap && now[i].cap) return [i, 'w', 'Why am I shouting? That word stays small.', 'shout'];
            if (w[i].mark === ',' && !now[i].mark) { mash = now[i].low; for (j = i + 1; j < n; j++) { mash += now[j].low; if (w[j].mark) break; } return [i, 's', (/^[aeiou]/.test(mash) ? 'An ' : 'A ') + mash + '?! They need a comma between them.', 'mash', mash]; }
            if (w[i].mark && !now[i].mark) return [i, 's', 'No stop! I ran out of breath.', 'faint'];
            if (!w[i].mark && now[i].mark) return [i, 's', 'Whoa! I stopped too soon.', 'brake'];
            if (w[i].mark !== now[i].mark) return w[i].mark === '?' ? [i, 's', 'I asked, but nobody knew. It needs a question mark.', 'cricket'] : w[i].mark === '.' ? [i, 's', 'Huh? I was only telling. It needs a period.', 'huh'] : [i, 's', 'That mark does not fit there.', 'brake'];
          }
          return null;
        };
        // the show: word after word lights up and the reader acts every mark. `last` is the word where it ends
        var perform = function (last, then) {
          var me = run = {}, k = 0; if (fx.calm) { now1 = -1; then(); return; }
          var beat = function () {
            if (run !== me) return; if (k > last) { X.sk.after(120, function () { if (run === me) { now1 = -1; then(); X.draw(); st.changed(); } }); return; }
            var t = now[k], m = k < last || X.won() ? t.mark : ''; now1 = k; cheer = m === '?' ? 1 : 0; sound(k % 2 ? 'tick' : 'pop');
            if (m === '?') { fx.note(st, 50 + size * 0.5, floor - size - 1, '?', '#ffd166'); sound('ding'); } else if (m === ',') fx.boom(st, 'smoke', 50 + size * 0.4, floor - size * 0.5, { n: 5, size: 0.6 }); else if (m) { fx.boom(st, 'dust', 50, floor, { n: 8 }); sound('chop'); }
            if (t.low === 'i' && t.cap) fx.boom(st, 'star', 50, floor - size * 0.6, { n: 8 });
            X.draw(); k += 1; X.sk.after(m ? (m === ',' ? 420 : 620) : 230, beat);
          }; beat();
        };
        var seats = ['🐭', '🐰', '🐼', '🐨', '🐯', '🐷', '🐸'];
        return {
          picked: function () { hero.set({ emoji: X.pick() }); }, begin: function () { hero.hide(); },
          draw: function () {
            if (!X.started()) { V.set(''); return; } hero.hide(); var s = '', i, won = X.won(), g = gag && gag[3], e = X.pick(), up = cheer || (won && !run), many = Math.min(7, 3 + X.index), c = P.grad(['#c98a4a', '#8a5a32']), y = floor, tall = now1 >= 0 && now[now1].low === 'i' && now[now1].cap;
            // the board with the sentence, on two ropes
            s += D.line(24, 24, 24, 30, '#ffd166', 0.8) + D.line(76, 24, 76, 30, '#ffd166', 0.8) + D.rect(4.600, 28.600, 90.800, bot - 28, '#b5703c', 3) + D.rect(6, 29.8, 88, bot - 30.600, '#fff9ea', 2.2);
            if (A.slots) A.s.forEach(function (q, k) { if (!open[k]) return; if (!now[k].mark) s += D.circ(q.x, q.y + 1, 2.5, 'rgba(120,90,190,.08)', 'stroke="#9a86c9" stroke-width=".5" stroke-dasharray="1.1 1"'); else { var hot = X.d.flag === 's' + k; s += D.circ(q.x, q.y + 1, 4.1, hot ? '#ff8a7a' : '#ffd166', 'stroke="' + (hot ? '#c92a2a' : '#c98a1d') + '" stroke-width=".5"') + (now[k].mark === '.' ? D.circ(q.x, q.y + 2.200, 1.250, INK) : K.txt(q.x, q.y + (now[k].mark === ',' ? 2.200 : 3.500), now[k].mark, now[k].mark === ',' ? 9 : 7, INK)); } if (X.d.flag === 's' + k && !now[k].mark) s += D.circ(q.x, q.y + 1, 3.6, 'none', 'class="k-glow" stroke="#ff5d3c" stroke-width="1"'); });
            // the stage, roses from the shows before, and the reader
            s += c.def + D.oval(50, y, 27, 4, '#fff3c4', 'opacity=".35"') + D.rect(8, y, 84, 5, c.url, 1.2) + D.rect(8, y, 84, 1, '#ffd9a0', 0.5); for (i = 0; i < X.index + (won ? 1 : 0); i++) s += D.pic('🌹', [18, 27, 78, 87, 13, 83][i], y - 2, 7);
            var k0 = g === 'tiny' ? 0.34 : g === 'shout' ? 1.22 : tall ? 1.16 : 1, tilt = g === 'faint' ? 86 : g === 'brake' ? -20 : g === 'huh' ? 10 : now1 >= 0 ? (now1 % 2 ? 4 : -4) : 0, hop = now1 >= 0 ? (now1 % 2 ? 1.6 : 0) : 0, h = size * k0;
            s += '<g transform="translate(' + (g === 'faint' ? 50 - h / 2 : 50) + ' ' + (y + 0.6 - hop - (g === 'faint' ? h * 0.44 : 0)) + ') rotate(' + tilt + ')"><g class="' + (won && !run ? 'k-bob' : g === 'shout' ? 'k-shake' : g ? 'k-pop' : '') + '">' + D.pic(e, 0, -h / 2, h) + '</g></g>';
            if (g === 'faint') s += D.pic('💨', 24, y - 8, 9) + D.pic('💨', 80, y - 11, 7);
            if (g === 'cricket') s += '<g class="k-bob">' + D.pic('🦗', 78, y - 5, 10) + '</g>' + D.text(79, y - 13, 'chirp', 4.6, '#ffffff', 'middle', INK);
            if (g === 'mash') s += '<g class="k-pop">' + P.monster(79, y + 0.4, Math.min(1.15, size / 20), '#ff8fab', 'wow', 2) + D.rect(63, y - size - 1, 33, 6.4, '#ffffff', 2, 'stroke="#e4473c" stroke-width=".5"') + K.txt(79.500, y - size + 3.500, gag[4], Math.min(5, 29 / gag[4].length / 0.56), '#c92a2a') + '</g>';
            if (g === 'tiny') s += D.text(66, y - 6, 'pssst...', 4.4, '#ffffff', 'middle', INK);
            // the crowd in the front row
            for (i = 0; i < many; i++) { var x = 50 + (i - (many - 1) / 2) * 12.500, yy = y + 5.4 - (up ? 1.6 + (i % 2) : 0); if (up) s += D.line(x - 3, yy, x - 4.600, yy - 5, '#ffe0c2', 1.3) + D.line(x + 3, yy, x + 4.600, yy - 5, '#ffe0c2', 1.3); s += D.pic(seats[i], x, yy + 1, 8.200) + (g === 'huh' ? D.text(x + 1, yy - 4, '?', 6, '#ffd166', 'middle', INK) : ''); }
            if (A.slots) { s += D.rect(12, 101.500, 76, 21, 'rgba(30,14,60,.55)', 4); r.cyc.slice(1).forEach(function (m, j, all) { s += K.txt(50 + (j - (all.length - 1) / 2) * 34, 121, NAME[m], 3.500, '#ffe9c4'); }); }
            V.set(s);
            now.forEach(function (t, i) { var hot = X.d.flag === 'w' + i, on = now1 === i, w = show(t, t.cap), len = t.low.length; words[i].set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;white-space:nowrap;font:700 ' + (len > 7 ? 4.300 : 5.100) + 'cqw/1 Fredoka,sans-serif;color:' + INK + ';border-radius:2.2cqw;' + (on ? 'background:#ffe27a;' : hot ? 'background:#ffd3c9;' : r.caps ? 'background:#f1ecff;' : '') + (r.caps ? 'box-shadow:inset 0 0 0 .35cqw ' + (hot ? '#e8590c' : '#cdbff0') + ';cursor:ns-resize;' : '') + '"><span>' + (r.caps ? '<b class="rl" style="display:inline-block;transform-origin:50% 86%;transition:transform .12s;color:' + (t.cap ? TALL : LOW) + ';font-size:' + (t.cap ? 1.360 : 1) + 'em">' + w.charAt(0) + '</b>' + w.slice(1) : w) + (open[i] ? '' : t.mark) + '</span></div>', w: A.w[i].w, h: r.caps ? 11 : 9 }); if (lifts[i]) { if (t.mark && !won) lifts[i].show(); else lifts[i].hide(); } });
            X.d.key = r.key(now);
          },
          point: function () {
            var t = run || gag ? null : trouble(); if (!t || !(X.teach >= 2 || (X.teach >= 1 && !X.d.moved))) return null;
            if (t[1] === 'w') return [A.w[t[0]].x - A.w[t[0]].w / 2 + 6, A.w[t[0]].y + 6]; var m = r.want[t[0]].mark; if (!m) return [A.s[t[0]].x + 3, A.s[t[0]].y + 7];
            var all = r.cyc.length - 1, j = r.cyc.indexOf(m) - 1; return [50 + (j - (all - 1) / 2) * 34 + 4, 117];
          },
          miss: function () {
            var t = trouble(); stop(); if (!t) return; X.say('Shh! The show begins...');
            perform(t[3] === 'faint' ? n - 1 : t[0], function () {
              gag = t; X.d.flag = X.solo ? '' : t[1] + t[0]; X.say(X.solo ? ['Oh no! That is not how it goes.', 'Hmm. That did not sound right.'][X.sk.round && X.sk.round.attempts > 1 ? 1 : 0] : t[2]);
              sound(t[3] === 'cricket' ? 'tick' : t[3] === 'mash' ? 'toot' : 'no'); if (t[3] === 'faint') { fx.shake(st, 1.4); fx.boom(st, 'smoke', 50, floor - 6, { n: 20 }); fx.note(st, 50, floor - size, 'Gasp!', '#ff8a7a'); } if (t[3] === 'shout') { fx.shake(st, 1.6); fx.note(st, 50, floor - size - 4, now[t[0]].low.toUpperCase() + '!!', '#ff8a7a'); } if (t[3] === 'brake') { fx.shake(st, 0.8); fx.note(st, 60, floor - size, 'Eeek!', '#ffd166'); } if (t[3] === 'huh') fx.note(st, 50, floor + 1, 'Huh?', '#ffd166'); if (t[3] === 'mash') fx.boom(st, 'smoke', 79, floor - 8, { n: 14 });
              X.later(5200, function () { stop(); X.say(X.askFor()); });
            });
          },
          win: function () {
            stop(); X.say('Shh! The show begins...'); perform(n - 1, function () { run = null; X.say(['That sounds just right!', 'Bravo! Again, again!', 'You could hear every mark.', 'They threw a rose!', 'The best show in town!'][X.index % 5]); sound('yes'); fx.boom(st, 'confetti', 50, floor, { n: 40 }); fx.fly(st, '🌹', [50, floor + 14], [[18, 27, 78, 87, 13, 83][X.index % 6], floor - 2], { size: 8, high: 30, ms: 700, spin: 360 }); if (X.index === X.total - 1) fx.finale(X, ['#ffd166', '#ff5d73', '#ffffff', '#b388eb']); });
          }
        };
      }
    });
  });
})();
