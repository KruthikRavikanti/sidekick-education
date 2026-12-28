/* Sidekick game shell: hotel. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ hotel
     Hotel Elevator, for tens and ones. A hotel has ten floors with ten rooms on each: rooms 0 to 99, a hundred
     chart. A bellhop carries a snack. The elevator goes up or down a floor (ten rooms), a step down the hall is one.

       to: 47                    "Take the snack to room 47!" (starts at room 0, or at `from`)
       from: 36, add: 10         "10 more than 36!"   add: -10 is "10 less"
       from: 23, add: 20         "23 + 20!"           any add that stays in the hotel
       lobby: true               with `add`: the bellhop starts in the lobby (room 0), so the child has to work
                                 out the answer room and then find it. Good for the last round.

     A miss plays out: the bellhop knocks on the door he is at and a sleepy guest answers ("This is room 74!").
     The game starts with play: pick a bellhop and ring the desk bell three times (`play: false` skips it).
     Teaching fades: rounds 1 and 2 number every room; after that only the floors (tens) and the hall (ones) are
     marked, plus the room the bellhop is at.

     Round keys: to, or from and add; trap (a room that is not the answer); teach, ask, why, win, say, hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), bellhops (six emoji). */
  S.shell.add('hotel', function (spec) {
    return K.build('hotel', spec, {
      picks: ['🐻', '🐸', '🦊', '🐼', '🐱', '🐶'], pickKey: 'bellhops', pickLabel: 'Pick this bellhop', lines: ['Pick a bellhop!', 'Ring the desk bell! Tap 3 times.'], intro: 'Pick a bellhop. Ring the bell!',
      ear: true, host: '🧑‍🍳', hostLabel: 'The hotel cook', bg: 'linear-gradient(#fdeeda 0%, #f6d9b3 100%)', emoji: '🔔', done: 'Every snack was delivered!', last: 'Last room. You can do it!',
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, from = o.from == null ? 0 : o.from, to = o.to != null ? o.to : from + o.add;
        if (!int(from) || !int(to) || from < 0 || from > 99 || to < 0 || to > 99 || to === from) fail('hotel', name + ' needs `to`, or `from` and `add`, with rooms from 0 to 99');
        if (!int(o.trap) || o.trap < 0 || o.trap > 99 || o.trap === to || o.trap === (o.lobby && o.to == null ? 0 : from)) fail('hotel', name + ' needs a `trap`: a room that is not the answer or the start');
        return { kind: o.to != null ? 'find' : o.add > 0 ? 'more' : 'less', from: from, to: to, add: o.to != null ? null : o.add, trap: o.trap, start: o.lobby && o.to == null ? 0 : from };
      },
      data: function (G) { return { at: G.r.start }; },
      say: function (G) { return G.r.add == null ? 'Swipe up or down to ride. Swipe sideways to walk. Stop at the right room.' : 'Up one floor is 10 more. One door along is 1 more. Swipe to the answer room.'; },
      ask: function (G) { var r = G.r; return r.add == null ? 'Take the snack to room ' + r.to + '!' : 'The hungry guest is at ' + (r.add === 10 ? '10 more than ' + r.from : r.add === -10 ? '10 less than ' + r.from : r.from + (r.add > 0 ? ' + ' + r.add : ' − ' + (-r.add))) + '!'; }, action: 'Knock!',
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r, t = Math.floor(r.to / 10), z = r.to % 10, up = Math.abs(t - Math.floor(r.start / 10));
        if (r.add == null || r.start !== r.from) return ['Each floor has ten rooms. The ▲ key rides up one floor.', { at: up, say: z ? 'Now walk along the hall to door ' + z + '.' : 'Door 0 is right here. Knock!' }];
        return ['We are at room ' + r.from + '. One floor ' + (r.add > 0 ? 'up is 10 more.' : 'down is 10 less.'), { at: up, say: 'New floor, same door. Knock!' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, t = Math.floor(r.to / 10), z = r.to % 10, t0 = Math.floor(r.from / 10), n = Math.abs(r.add || 0) / 10, up = r.add > 0, fl = function (k) { return k + (k === 1 ? ' floor' : ' floors'); }, tens = function (k) { return k + (k === 1 ? ' ten' : ' tens'); }, i, list = [];
        if (r.add == null) return ['A floor is ten rooms. ' + r.to + ' has ' + tens(t) + ': ride up ' + t + '.', z ? { at: t, say: 'That is ' + t * 10 + '. Now the ones: walk ' + z + (z === 1 ? ' door.' : ' doors.') } : { at: t, say: 'That is ' + r.to + '. No ones, so no walking!' }].concat(z ? [{ at: t + z, say: t * 10 + ' and ' + z + ' make ' + r.to + '.' }] : []);
        if (r.start !== r.from) return ['Tens first: ' + tens(t0) + (up ? ' and ' + n + ' more is ' : ', take ' + n + ' away, is ') + tens(t) + '.', { at: t, say: z ? 'The ones stay the same. Walk ' + z + (z === 1 ? ' door.' : ' doors.') : 'No ones, so no walking!' }];
        for (i = 1; i <= n; i++) list.push(r.from + (up ? 10 : -10) * i);
        return [n * 10 + ' is ' + tens(n) + ', and a floor is one ten. ' + (up ? 'Up ' : 'Down ') + fl(n) + '!'].concat(n > 1 ? [{ at: 1, say: 'Count the floors: ' + list.join(', ') + '.' }] : [], [{ at: n, say: 'The tens changed. The ones stayed ' + z + '.' }]);
      },
      win: function (G) { var r = G.r; return r.add == null ? 'Yes! Room ' + r.to + ': floor ' + Math.floor(r.to / 10) * 10 + ', door ' + r.to % 10 + '.' : 'Yes! ' + r.from + (r.add > 0 ? ' + ' + r.add : ' − ' + (-r.add)) + ' = ' + r.to + '.'; },
      why: function (G) { return G.r.add == null ? 'The first digit is the floor (tens). The last digit is the door (ones).' : 'Tens change the floor. Ones change the door. Which do you need here?'; },
      steps: function (G, slip) {
        var r = G.r, goal = slip ? r.trap : r.to, dt = Math.floor(goal / 10) - Math.floor(r.start / 10), dz = goal % 10 - r.start % 10, out = [];
        if (dt) out.push({ tap: dt > 0 ? 'north' : 'south', times: Math.abs(dt) }); if (dz) out.push({ tap: dz > 0 ? 'east' : 'west', times: Math.abs(dz) });
        return out;
      },
      check: function (r, d) { return d.at === r.to; }, trap: function (r, d) { return d.at === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, X0 = 11, CW = 8.4, Y0 = 29, CH = 5.6, guest = null, open = -1;
        var cx = function (n) { return X0 + (n % 10 + 0.5) * CW; }, cy = function (n) { return Y0 + (9 - Math.floor(n / 10) + 0.5) * CH; };
        var grid = X.g(st.sprite({ html: '', w: 100, h: 66, x: 50, y: 58, z: 3, label: 'The hotel: ten floors of ten rooms' })); grid.el.style.pointerEvents = 'none';
        var hop = X.g(st.sprite({ emoji: X.pick(), size: 5.6, x: cx(r.start), y: cy(r.start), z: 8, label: 'The bellhop' })); hop.el.style.pointerEvents = 'none';
        var go = function (dv, edge) { return function () { if (edge(d.at)) { sound('no'); hop.shake(); return; } d.at += dv; d.moved = true; open = -1; sound(Math.abs(dv) === 10 ? 'pop' : 'tick'); }; };
        X.key('west', '◀ 1', 13, 21, false, 'One door back', go(-1, function (n) { return n % 10 === 0; }), 4.6, 104); X.key('east', '1 ▶', 37, 21, true, 'One door along', go(1, function (n) { return n % 10 === 9; }), 4.6, 104);
        X.key('south', '▼ 10', 63, 21, false, 'Down one floor', go(-10, function (n) { return n < 10; }), 4.6, 104); X.key('north', '▲ 10', 87, 21, true, 'Up one floor', go(10, function (n) { return n >= 90; }), 4.6, 104);
        K.touch(st, { x: 10, y: 25, w: 86, h: 70, z: 8, on: function () { return X.started() && !X.won(); }, left: 'west', right: 'east', up: 'north', down: 'south' });
        X.play({ emoji: '🔔', size: 16, x: 50, y: 62, label: 'The desk bell', onTap: function () { sound('ding'); st.burst(50, 50, ['🎵']); } });
        return {
          picked: function () { hop.set({ emoji: X.pick() }); },
          draw: function () {
            var out = '', n, all = X.teach >= 1 || X.help;
            for (n = 0; n < 100; n++) {
              var x = X0 + (n % 10) * CW, y = Y0 - 25 + (9 - Math.floor(n / 10)) * CH, here = n === d.at;
              out += '<rect x="' + (x + 0.3) + '" y="' + (y + 0.3) + '" width="' + (CW - 0.6) + '" height="' + (CH - 0.6) + '" rx=".9" fill="' + (n === open ? '#ffd45c' : here ? '#fff3c4' : '#fffdf7') + '" stroke="' + K.LINE + '" stroke-width="' + (here ? '.55' : '.25') + '"/>';
              if ((all && !here) || n === open) out += K.txt(x + CW / 2, y + CH / 2 + 1.2, n, 3.2, n === open ? INK : '#6b7a70');
            }
            for (n = 0; n < 10; n++) { out += K.txt(X0 - 1.2, Y0 - 25 + (9 - n) * CH + CH / 2 + 1.2, n * 10, 2.9, INK, 'end'); out += K.txt(X0 + n * CW + CW / 2, Y0 - 25 + 10 * CH + 3.6, n, 2.9); }
            grid.set({ html: X.started() ? '<svg viewBox="0 0 100 66" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 66 });
            hop.moveTo(cx(d.at), cy(d.at));
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            var dt = Math.floor(r.to / 10) - Math.floor(d.at / 10), dz = r.to % 10 - d.at % 10;
            return dt > 0 ? [90, 111] : dt < 0 ? [66, 111] : dz > 0 ? [40, 111] : dz < 0 ? [16, 111] : null;
          },
          miss: function () { open = d.at; st.burst(cx(d.at), cy(d.at) - 4, ['😴']); hop.shake(); X.say(X.solo ? 'This is room ' + d.at + '. Not the one!' : 'This is room ' + d.at + '. ' + (r.add == null ? 'The snack is for ' + r.to + '!' : 'Count again!')); X.later(4600, function () { open = -1; X.say(X.askFor()); }); },
          win: function () { open = d.at; st.burst(cx(d.at), cy(d.at) - 4, ['😋', '✨']); hop.spin(); X.say('Room ' + r.to + '! Thank you!'); }
        };
      }
    });
  });
})();
