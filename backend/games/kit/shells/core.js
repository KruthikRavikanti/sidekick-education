/* Sidekick game shells (kit-1): the core.
   A shell is a whole small game loop, built once and reused for many skills. A game picks a shell and
   supplies only its content: the questions, the right answers and the known slip. The shell supplies the
   world, what the child does, how the world reacts, the rule for winning, a worked solution and the mistakes.

   Sidekick.game(Sidekick.shell({ shell: 'kitchen', ... }))

   Every shell is its own file beside this one. The frame adds this file and only the shell a game names.
   This file holds what the shells share. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var S = root.Sidekick; if (!S) return;
  var INK = '#054a29';

  var fail = function (shell, text) { throw new Error('shell ' + shell + ': ' + text); };
  var str = function (v) { return String(v == null ? '' : v); };
  var isNum = function (v) { return typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(str(v).trim()); };
  var nice = function (x) { return Number(Number(x).toFixed(6)); };
  // a stable shuffle for guided rounds, so a round looks the same every time it is played
  function mix(list, key) {
    var a = 2166136261, i, out = list.slice();
    for (i = 0; i < key.length; i++) { a ^= key.charCodeAt(i); a = Math.imul(a, 16777619); }
    a >>>= 0;
    var r = function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (i = out.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }
  // a pill or round button face: yellow when it is the one picked
  var chip = function (on, round) {
    return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:' + (round ? '50%' : '3cqw') + ';background:' + (on ? '#ffd45c' : '#ffffff') + ';border:.6cqw solid ' + (on ? INK : '#d9d2bd') + ';box-shadow:0 .8cqw 0 ' + (on ? INK : '#d9d2bd') + '"></div>';
  };
  // a tile with words or a number on it
  var tile = function (text, on, size) {
    return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;font-family:Fredoka,sans-serif;font-weight:600;font-size:' + size + 'cqw;color:' + INK + ';background:' + (on ? '#ffd45c' : '#ffffff')
      + ';border:.6cqw solid ' + INK + ';border-radius:2.6cqw;box-shadow:0 .9cqw 0 ' + INK + ';cursor:pointer">' + text + '</div>';
  };
  // which of the numbers in `list` add up to `sum`, as their positions, or null
  function subset(list, sum) {
    for (var mask = 1; mask < (1 << list.length); mask++) { var t = 0, pick = [], i; for (i = 0; i < list.length; i++) if (mask & (1 << i)) { t += list[i]; pick.push(i); } if (Math.abs(t - sum) < 1e-9) return pick; }
    return null;
  }

  // clock time is kept as minutes after 12:00, from 0 to 719
  var toMin = function (text) { var m = /^(\d{1,2}):(\d{2})$/.exec(str(text).trim()); if (!m || +m[1] < 1 || +m[1] > 12 || +m[2] > 59) return null; return (+m[1] % 12) * 60 + (+m[2]); };
  var hm = function (mins) { mins = ((Math.round(mins) % 720) + 720) % 720; var h = Math.floor(mins / 60) || 12, m = mins % 60; return h + ':' + (m < 10 ? '0' : '') + m; };
  // a clock face showing `mins`. The short hand creeps between the numbers as the long hand goes round, like a real one.
  function clock(mins, r, rim) {
    var out = '<circle r="' + r + '" fill="' + (rim || INK) + '"/><circle r="' + (r * 0.88).toFixed(2) + '" fill="#fffdf7"/>', i, a, x, y;
    for (i = 0; i < 60; i++) { a = i * 6 * Math.PI / 180; out += '<line x1="' + (Math.sin(a) * r * (i % 5 ? 0.82 : 0.77)).toFixed(2) + '" y1="' + (-Math.cos(a) * r * (i % 5 ? 0.82 : 0.77)).toFixed(2) + '" x2="' + (Math.sin(a) * r * 0.86).toFixed(2) + '" y2="' + (-Math.cos(a) * r * 0.86).toFixed(2) + '" stroke="' + INK + '" stroke-width="' + (i % 5 ? r * 0.012 : r * 0.03).toFixed(2) + '"/>'; }
    for (i = 1; i <= 12; i++) { a = i * 30 * Math.PI / 180; x = Math.sin(a) * r * 0.64; y = -Math.cos(a) * r * 0.64; out += '<text x="' + x.toFixed(2) + '" y="' + (y + r * 0.075).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="' + (r * 0.2).toFixed(2) + '" fill="' + INK + '">' + i + '</text>'; }
    var ha = (mins / 720) * 2 * Math.PI, ma = ((mins % 60) / 60) * 2 * Math.PI;
    out += '<line x1="0" y1="0" x2="' + (Math.sin(ha) * r * 0.42).toFixed(2) + '" y2="' + (-Math.cos(ha) * r * 0.42).toFixed(2) + '" stroke="#d6453c" stroke-width="' + (r * 0.075).toFixed(2) + '" stroke-linecap="round"/>'
      + '<line x1="0" y1="0" x2="' + (Math.sin(ma) * r * 0.72).toFixed(2) + '" y2="' + (-Math.cos(ma) * r * 0.72).toFixed(2) + '" stroke="#3f93d2" stroke-width="' + (r * 0.05).toFixed(2) + '" stroke-linecap="round"/><circle r="' + (r * 0.06).toFixed(2) + '" fill="' + INK + '"/>';
    return '<svg viewBox="' + [-r - 1, -r - 1, 2 * r + 2, 2 * r + 2].join(' ') + '">' + out + '</svg>';
  }

  // tiny built-in sounds, made in the browser (no files, no network). Silent if the device will not play them.
  var actx = null, TUNES = { tick: [[700, 0.04]], pop: [[540, 0.07]], no: [[233, 0.14], [196, 0.2]], yes: [[523, 0.09], [659, 0.09], [784, 0.2]], ding: [[1319, 0.45]], toot: [[784, 0.14], [1047, 0.3]], chop: [[180, 0.06]] };
  function sound(kind) {
    try {
      var A = window.AudioContext || window.webkitAudioContext, tune = TUNES[kind]; if (!A || !tune) return;
      actx = actx || new A(); if (actx.state === 'suspended' && actx.resume) actx.resume();
      var t = actx.currentTime;
      tune.forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'chop' || kind === 'no' ? 'triangle' : 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1] * 0.85;
      });
    } catch (e) { /* no sound on this device */ }
  }

  // how many rounds in a row, ending with this one, were right on the first try
  var streak = function (tally, index) { var n = 0, i; for (i = index; i >= 0 && tally[i] === true; i--) n += 1; return n; };
  // a badge that pops up for a run of first-try wins
  var cheer = function (stage, sk, n, x, y) {
    if (n < 2) return;
    var sp = stage.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#ff8a5c;border:.6cqw solid ' + INK + ';border-radius:99px;box-shadow:0 .8cqw 0 ' + INK + ';transform:rotate(-4deg);font:700 3.8cqw/1 Fredoka,sans-serif;color:#fff;white-space:nowrap">' + n + ' in a row!</div>', w: 34, h: 9, x: x, y: y, z: 45 });
    sp.el.style.pointerEvents = 'none'; sp.pop(); sound('ding'); sk.after(2400, function () { sp.remove(); });
  };
  // a game may bring its own list for a theme (flavors, toys, crew...). A list that is not usable falls back to the shell's own.
  var themed = function (list, fallback, ok) { return Array.isArray(list) && list.length && list.every(ok || function (v) { return typeof v === 'string' && v; }) ? list.slice() : fallback; };

  var SHELLS = {};
  S.shell = function (spec) {
    spec = spec || {};
    var make = SHELLS[spec.shell];
    if (!make) fail(str(spec.shell || '?'), 'unknown shell. Shells here: ' + (Object.keys(SHELLS).join(', ') || 'none'));
    return make(spec);
  };
  S.shell.add = function (name, make) { SHELLS[name] = make; };
  // read a line aloud with the device's own voice (no files, no network). Does nothing where there is no voice.
  function speak(text) {
    try {
      var w = window, u; if (!w.speechSynthesis || !w.SpeechSynthesisUtterance) return false;
      w.speechSynthesis.cancel(); u = new w.SpeechSynthesisUtterance(String(text).replace(/\{(\d+)\/(\d+)\}/g, '$1 over $2').replace(/[^\x20-\x7E]/g, ' ')); u.rate = 0.9; w.speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  }
  // a speaker button for the ask card: tap it to hear the line again. `say` returns the line to read.
  function ear(stage, say, hidden) { return stage.sprite({ id: 'ear', emoji: '🔊', size: 8.8, x: 90, y: 15.5, z: 8, hidden: !!hidden, label: 'Hear it read aloud', tap: function (sp) { sp.pop(); speak(say()); } }); }

  // ------------------------------------------------------------------ the common frame of the newer shells
  // A shell written with `build` supplies only what is its own: how to read a round, the picture, what a miss and a
  // win look like, the worked steps and the checks. The frame carries the rest: the pick step and the play step that
  // open round 1, the ask card with its host, the pointing hand, the sticker row, teaching that fades (teach 2, 1, 0),
  // the solo last round with { alt: [...] }, first-try streaks, and the finale.
  //   cfg: picks, pickKey, pickLabel, lines [pick line, play line], intro, playTaps, ear, host, hostLabel, bg, done,
  //        read(o, name, spec) -> r,  data(G) -> start state,  scene(X) -> { draw, point, miss, win, begin, picked },
  //        say(G), ask(G), win(G), action(G), height(G), why(G), steps(G, slip), check(r, d), trap(r, d), ready(r, d), star(G, k)
  //   The state lives in X.d, a plain object kept on a hidden sprite, so check and trap read exactly what the scene wrote.
  var txt = function (x, y, s, size, fill, anchor, extra) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="' + (anchor || 'middle') + '" fill="' + (fill || INK) + '" font-family="Fredoka,sans-serif"' + (extra || '') + '>' + s + '</text>'; };
  // lay word chips out in rows: returns [{x, y, w}] for each word, centered rows between x0 and x1
  function flow(words, o) {
    var x0 = o.x0 == null ? 6 : o.x0, x1 = o.x1 == null ? 94 : o.x1, k = o.k || 2.3, pad = o.pad == null ? 3.4 : o.pad, minW = o.minW || 10, gap = o.gap == null ? 1.6 : o.gap, rowH = o.rowH || 12.5, rows = [[]], wsum = 0, out = [], i, w;
    for (i = 0; i < words.length; i++) { w = o.widths ? o.widths[i] : Math.max(minW, String(words[i]).length * k + pad); if (rows[rows.length - 1].length && wsum + w > x1 - x0) { rows.push([]); wsum = 0; } rows[rows.length - 1].push({ i: i, w: w }); wsum += w + gap; }
    rows.forEach(function (row, ri) { var tot = row.reduce(function (a, b) { return a + b.w + gap; }, -gap), x = (x0 + x1) / 2 - tot / 2; row.forEach(function (c) { out[c.i] = { x: x + c.w / 2, y: o.y + ri * rowH, w: c.w, row: ri }; x += c.w + gap; }); });
    out.rows = rows.length; return out;
  }
  function build(name, spec, cfg) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail(name, 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, last = total - 1, tally = [], memo = { kind: 0, wins: 0 };
    var PICKS = themed(spec[cfg.pickKey || 'picks'], cfg.picks), val = function (v, G) { return typeof v === 'function' ? v(G) : v; };
    var made = rounds.map(function (o0, index) {
      var solo = index === last, nm = solo ? 'the last round' : 'round ' + (index + 1);
      if (solo && Array.isArray(o0.alt)) o0.alt.forEach(function (x, j) { cfg.read(x, 'the last round, variant ' + (j + 1), spec); });
      var o = solo && Array.isArray(o0.alt) && o0.alt.length ? S.pick(o0.alt) : o0, r = cfg.read(o, nm, spec);
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate = index === 0 && !solo && spec.play !== false && cfg.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail(name, nm + ' is a guided round with no hint');
      var G = { r: r, o: o, spec: spec, index: index, total: total, solo: solo, teach: teach, gate: gate, memo: memo, PICKS: PICKS, tally: tally };
      var pre = function () { return gate ? [{ tap: 'pick1' }, { tap: 'play', times: cfg.playTaps || 3 }] : []; };
      var askFor = function () { return str(o.ask || val(cfg.ask, G)); }, task = str(val(cfg.say, G)), hooks = {}, won = false, X = null, lines = cfg.lines || ['Pick one!', 'Tap 3 times!'];
      return {
        id: name + (index + 1), phase: solo ? 'solo' : 'guided', action: val(cfg.action, G) || 'Check', scene: 'paper', height: val(cfg.height, G) || 124,
        say: o.say || (solo ? (cfg.last || 'Last one. You can do it!') : gate ? cfg.intro + ' Then ' + task.charAt(0).toLowerCase() + task.slice(1) : task),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || val(cfg.win, G)),
        setup: function (stage, sk) {
          var step = gate ? 0 : 2, taps = 0, gated = [], k, d, playSp = null, playAt = null, pickY = cfg.pickY || 106; won = false;
          stage.block({ x: 0, y: 0, w: 100, h: 160, color: val(cfg.bg, G) || '#fffaf0', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: val(cfg.host, G) || '🤖', size: 9, x: 11, y: 15.5, z: 6, float: true, label: cfg.hostLabel || 'Your helper' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var line = function () { return step === 2 ? askFor() : lines[step]; };
          var ask = stage.label({ id: 'ask', text: line(), x: cfg.ear || cfg.playTaps ? 53 : 58, y: 15.5, w: cfg.ear || cfg.playTaps ? 62 : 72,   // room at the right for the speaker, or for a lesson shell's replay key
            size: cfg.askSize || 4.4, z: 5 });
          if (cfg.ear) ear(stage, line);
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: {} }); state.el.style.pointerEvents = 'none'; d = state.data;
          var init = cfg.data ? cfg.data(G) : {}; Object.keys(init).forEach(function (key) { d[key] = init[key]; }); d.started = step === 2; d.moved = false;
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var starOf = function (j) { return cfg.star ? cfg.star(G, j) : PICKS[memo.kind]; };
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : starOf(k), size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Round ' + (k + 1) });
          X = { stage: stage, sk: sk, G: G, r: r, d: d, teach: teach, solo: solo, gate: gate, index: index, total: total, memo: memo, PICKS: PICKS, wave: 0, busy: false, help: false,
            started: function () { return step === 2; }, step: function () { return step; }, won: function () { return won; }, pick: function () { return PICKS[memo.kind]; },
            ask: ask, say: function (t) { ask.set(t); }, askFor: askFor, feel: feel, host: host, hand: hand,
            // a sprite that only shows once the play step is done
            g: function (sp) { gated.push(sp); if (step < 2) sp.hide(); return sp; },
            // a tap handler with the usual guards: nothing before the round starts or after a win; the ask line goes back to the question
            act: function (fn) { return function (sp) { if (won || step < 2 || X.busy) return; X.wave += 1; ask.set(askFor()); fn(sp); X.draw(); }; },
            key: function (id, text, x, w, hot, label, fn, size, y, h) { var sp = stage.sprite({ id: id, html: tile(text, hot, size || 4.6), w: w, h: h || 12, x: x, y: y || 106, z: 9, label: label, tap: X.act(fn) }); return X.g(sp); },
            // the thing tapped in the play step of round 1. keep: true leaves it on the stage afterwards
            play: function (opts) {
              playAt = opts.hand || [opts.x + 4, opts.y + 8];
              playSp = stage.sprite({ id: 'play', emoji: opts.emoji, html: opts.html, size: opts.size, w: opts.w, h: opts.h, x: opts.x, y: opts.y, z: opts.z || 9, hidden: gate ? step !== 1 : !opts.keep, label: opts.label || 'Tap me', tap: function (sp) {
                if (step !== 1) { if (opts.after && !won) opts.after(sp); return; }
                taps += 1; sp.pop(); sound('pop'); if (opts.onTap) opts.onTap(taps, sp);
                if (taps >= (cfg.playTaps || 3)) { step = 2; sound('ding'); feel('😍'); if (!opts.keep) sp.hide(); gated.forEach(function (q) { q.show(); }); ask.set(askFor()); if (cfg.ear) speak(askFor()); if (hooks.begin) hooks.begin(); }
                X.draw();
              } });
              return playSp;
            },
            later: function (ms, fn) { var mine = X.wave; sk.after(ms, function () { if (mine !== X.wave || won) return; fn(); X.draw(); }); },
            draw: function () {}
          };
          var dots = [];
          if (gate) PICKS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.6cqw solid ' + INK + ';box-shadow:0 .8cqw 0 ' + INK + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: pickY, z: 12, label: cfg.pickLabel || 'Pick this one', tap: function () {
              if (step !== 0) return; memo.kind = i; step = 1; dots.forEach(function (q) { q.hide(); }); if (playSp) { playSp.show(); playSp.pop(); } sound('ding'); ask.set(lines[1]); if (hooks.picked) hooks.picked(); X.draw();
            } }));
          });
          hooks = cfg.scene(X) || {};
          if (gate && !playSp) fail(name, 'the scene made no play step');
          X.draw = function () {
            if (hooks.draw) hooks.draw(); d.started = step === 2;
            var at = null;
            if (!solo && !won && !X.busy) { if (step === 0) at = [15, pickY + 7]; else if (step === 1) at = playAt; else if (hooks.point) at = hooks.point(); }
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          X.draw(); if (step === 2 && cfg.ear) speak(askFor());
          X.mark = function (good) { if (tally[index] === undefined) tally[index] = good; };
        },
        check: function (stage) { var s = stage.get('state'); return !!(s && s.data.started && cfg.check(r, s.data)); },
        solution: function () { return pre().concat(cfg.steps(G, false)); },
        mistakes: [{ tag: str(o.tag || spec.tag || 'known_slip'), when: function (stage) { var s = stage.get('state'); return !!(s && s.data.started && cfg.trap(r, s.data)); }, say: str(o.why || val(cfg.why, G)), steps: function () { return pre().concat(cfg.steps(G, true)); } }],
        onWin: function () {
          if (!X) return; won = true; X.wave += 1; X.help = true; var firstTry = X.sk.round.attempts <= 1; X.mark(firstTry); if (firstTry) memo.wins += 1;
          X.feel('🎉'); sound('yes'); X.hand.hide(); var st = X.stage.get('star' + index); if (st) st.set({ emoji: cfg.star ? cfg.star(G, index) : PICKS[memo.kind] }).pop();
          if (hooks.win) hooks.win(); if (hooks.draw) hooks.draw(); X.hand.hide();
          var at = cfg.cheerAt || [50, 30]; cheer(X.stage, X.sk, streak(tally, index), at[0], at[1]);
          if (index === total - 1) X.sk.after(cfg.finale || 2200, function () { var n1 = tally.filter(function (v) { return v === true; }).length; X.say((cfg.done || 'All done!') + ' ' + n1 + ' of ' + total + ' first try.'); X.stage.burst(72, 6, ['🎉', '⭐', '✨']); X.sk.confetti(); });
        },
        onMiss: function () { if (!X || won) return; X.wave += 1; X.help = true; X.mark(false); sound('no'); X.feel('🤔'); X.host.shake(); if (hooks.miss) hooks.miss(); X.draw(); },
        ready: function (stage) { var s = stage.get('state'); return !!(s && s.data.started && (cfg.ready ? cfg.ready(r, s.data) : s.data.moved)); }
      };
    });
    return { title: spec.title, emoji: spec.emoji || cfg.emoji || '🎮', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || cfg.emoji || '🎉', rounds: made };
  }
  // ---- lesson helpers, for shells that teach an idea before the game
  // watch(X, caps): the play step of round 1 becomes a short picture lesson. There is one caption per picture; a fixed
  // "Next" button steps through them and its last tap starts the round. Set `playTaps` to caps.length. The scene draws
  // picture number W.at() while W.on() is true, and calls W.show() at the end of every draw.
  function watch(X, caps, y) {
    var n = 0, cap = X.stage.sprite({ html: '', w: 94, h: 14, x: 50, y: y || 93, z: 12, label: 'What the picture shows' }); cap.el.style.pointerEvents = 'none';
    var face = function (last) { return tile(last ? 'Got it! ▶' : 'Next ▶', true, 5); };
    X.play({ html: face(caps.length === 1), w: 46, h: 12, x: 50, y: 109, label: 'Next picture', hand: [58, 116], onTap: function (k, sp) { n = k; sp.set({ html: face(k >= caps.length - 1), w: 46, h: 12 }); } });
    // from round 2 on a small key shows the lesson again, one picture a tap, and then goes back to the round
    var again = 0, live = function () { return X.gate && X.step() === 1; };
    if (X.teach < 2 && !X.gate) X.g(X.stage.sprite({ id: 'again', emoji: '🎬', size: 8.8, x: 90, y: 15.5, z: 8, label: 'See the trick again, one picture a tap', tap: X.act(function (sp) { again = again >= caps.length ? 0 : again + 1; sound('tick'); sp.pop(); }) }));
    return { at: function () { return again ? again - 1 : Math.min(n, caps.length - 1); }, on: function () { return live() || again > 0; },
      show: function () { var k = again ? again - 1 : Math.min(n, caps.length - 1); cap.set({ html: live() || again ? '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:0 2cqw;background:#fffdf2;border:.5cqw solid ' + INK + ';border-radius:2.6cqw;font:600 ' + (again ? 3.9 : 4.3) + 'cqw/1.15 Fredoka,sans-serif;color:' + INK + '"><span><b style="color:#e8590c">' + (k + 1) + ' of ' + caps.length + '. </b>' + caps[k] + (again ? ' <b style="color:#868e96">(🎬 ' + (again >= caps.length ? 'done' : 'next') + ')</b>' : '') + '</span></div>' : '', w: 94, h: 14 }); } };
  }
  // dial(X, opts): the usual three keys that build a number in X.d.n: undo, + big, + small. opts: big (10), small (1), cap (99), y (108), after (fn)
  // padNote(X, y, big, small): one quiet line under a number pad that says what its keys do
  function padNote(X, y, big, small) { var sp = X.g(X.stage.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;text-align:center;font:600 3.1cqw/1 Fredoka,sans-serif;color:#5c6b78">Build your number: +' + big + ' and +' + small + ' add on. ↩ takes the last tap back.</div>', w: 98, h: 4.6, x: 50, y: y + 9.6, z: 6, label: 'How the number keys work' })); sp.el.style.pointerEvents = 'none'; return sp; }
  function dial(X, opts) {
    opts = opts || {}; var hist = [], d = X.d, big = opts.big || 10, small = opts.small || 1, cap = opts.cap || 99, y = opts.y || 108, after = opts.after || function () {};
    var bump = function (dv) { return function () { if (d.n + dv > cap) { sound('no'); return; } hist.push(d.n); d.n += dv; d.moved = true; sound('pop'); after(); }; };
    X.key('undo', '↩', 12, 16, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } d.n = hist.pop(); d.moved = d.n > 0; sound('tick'); after(); }, 5, y);
    X.key('ten', '+' + big, 44, 34, true, big + ' more', bump(big), 5, y); X.key('one', '+' + small, 81, 30, true, small + ' more', bump(small), 5, y); padNote(X, y, big, small);
    return { point: function (ans) { return d.n === ans ? null : d.n > ans ? [15, y + 7] : ans - d.n >= big ? [48, y + 7] : [85, y + 7]; } };
  }
  function dialSteps(v, big, small) { big = big || 10; small = small || 1; var out = []; if (v >= big) out.push({ tap: 'ten', times: Math.floor(v / big) }); if (v % big) out.push({ tap: 'one', times: Math.round((v % big) / small) }); return out; }
  S.shell.kit = { fail: fail, str: str, isNum: isNum, nice: nice, mix: mix, chip: chip, tile: tile, subset: subset, clock: clock, hm: hm, toMin: toMin, sound: sound, streak: streak, cheer: cheer, themed: themed, speak: speak, ear: ear, build: build, txt: txt, flow: flow, INK: INK, watch: watch, dial: dial, dialSteps: dialSteps, padNote: padNote };
})();
