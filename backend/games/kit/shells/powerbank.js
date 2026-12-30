/* Sidekick game shell: powerbank. Power Bank, a charging studio that looks like a magazine (grades 6 and 7). It sits on core.js, look.js, pieces.js.
   One battery is always 100%. Five jobs, picked by the keys of the round:
     part: 15, is: 30, what: 'songs'             15 songs is 30%. Pull the battery until the charge fills exactly 30% of it.   trap: 5 (30% of 15)
     guess: 50, real: 40                         plug the ring into a battery, then turn it: how big is the miss in percent?   trap: 20
     plus: 5  or  minus: 20 (split: true)        p + 0.05p as ONE battery, 1.05p. split: take 1.12p apart again.               trap: 5
     packs: 3, tiles: ['12', '3'], see: 'pack'   sort parts into cases: one case each, or one kind each (see: 'kind', kinds: 1). forms: [pack, kind]  trap: the other one
     base: 12, unit: 12, of: [1, 10], as: '10%', times: 5     slide the converter to what 10% is in dollars, then set how many. trap: 0.1
                       cut: 4 in place of times cuts the total into equal pieces. off: true takes the piece away.
   Round keys: the job, max, step, big, trap, sign (such as '$'); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), colors (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, INK = '#14181f', HOT = '#ff5c2b';
  var T = K.look('powerbank', { sound: 'chip|0', fx: 'zing', host: '🔋', sleek: { bg: ['#fbf7ec', '#dff1dc'], acc: '#ffd60a', acc2: '#00b368', light: true, pattern: 'none', crew: { style: 'bun', gear: 'phones', skin: '#c68a5e', hair: '#26202e', top: '#00b368' } }, art: function (p) {
    var y = p.top, s = '<rect y="' + (y + 98) + '" width="100" height="60" fill="#ffd60a"/><rect y="' + (y + 98) + '" width="100" height="1.2" fill="#14181f"/>', i, x;
    s += '<g font-family="Lexend,Fredoka,sans-serif" font-weight="700"><text x="50" y="' + (y - 3.4) + '" font-size="13.2" letter-spacing="-.7" text-anchor="middle" fill="#14181f">' + (p.H < 90 ? '' : 'POWER BANK') + '</text><text x="104" y="' + (y + 97.4) + '" font-size="62" letter-spacing="-5" text-anchor="end" fill="#14181f" opacity=".035">100</text></g>';
    s += '<path d="M-4 ' + (y + 116) + 'C20 ' + (y + 128) + ' 34 ' + (y + 104) + ' 60 ' + (y + 118) + 'S96 ' + (y + 126) + ' 106 ' + (y + 108) + '" fill="none" stroke="#14181f" stroke-width="1.6" opacity=".85"/>';
    for (i = 0, x = 82; x < 96; i++) { var w = 0.4 + (i * 7 % 5) * 0.22; s += '<rect x="' + x + '" y="' + (y + 119) + '" width="' + w + '" height="5" fill="#14181f"/>'; x += w + 0.7; }
    return s;
  } });
  var COL = ['#19c37d', '#ff8a3d', '#4d9dff', '#a77bf3', '#ff5d73', '#ffc928'], fmt = function (v) { return String(nice(v)); }, num = function (v) { return typeof v === 'number' && isFinite(v); };
  var cash = function (sg, v) { return sg === '$' ? '$' + (Math.abs(v % 1) > 1e-9 ? v.toFixed(2) : v) : fmt(v) + (sg || ''); };
  // 10% alone is 0.1. It is 10% OF something that is not, so the lines about a slip always say of what: "10% of $12"
  var share = function (r) { return r.W === 1 ? r.as : r.as + ' of ' + cash(r.sign, r.W); };
  // a battery lying down. fw: how wide the charge is. n: how many cells to mark
  var batt = function (x, y, w, h, fw, c, n, more) {
    var g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.08)]), s = g.def + D.rect(x + w + 0.5, y + h * 0.3, 2.4, h * 0.4, INK, 0.9) + D.rect(x, y, w, h, '#ffffff', 2.2), i; s += D.rect(x + 1, y + 1, Math.max(0, Math.min(w, fw) - 2), h - 2, g.url, 1.5);
    for (i = 1; i < (n || 0); i++) s += D.line(x + w * i / n, y + 1.4, x + w * i / n, y + h - 1.4, 'rgba(20,24,31,.34)', 0.35, 'stroke-dasharray="1.2 .9"');
    return '<g ' + (more || '') + '>' + s + D.rect(x, y, w, h, 'none', 2.2, 'stroke="' + INK + '" stroke-width="1"') + '</g>';
  };
  var span = function (x1, x2, y, c) { return D.line(x1, y, x2, y, c, 0.6) + D.line(x1, y - 1.3, x1, y + 1.3, c, 0.6) + D.line(x2, y - 1.3, x2, y + 1.3, c, 0.6); };
  var big = function (x, y, t, size, c, a) { return K.txt(x, y, t, size, c || INK, a || 'start', ' letter-spacing="' + (-size * 0.05).toFixed(2) + '"'); };
  // the toaster. Nobody invited it. up: the toast is out
  var toaster = function (x, y, s, up) { return P.at(x, y, s, (up ? '<g class="k-pop">' + D.rect(-3.4, -11.4, 3, 6, '#e0a25a', 1) + D.rect(0.500, -11.4, 3, 6, '#e0a25a', 1) + '</g>' : '') + D.rect(-6, -7.6, 12, 7, '#ff5d73', 2.2, 'stroke="#14181f" stroke-width=".7"') + D.rect(-4, -7.9, 8, 1, INK, 0.5) + D.circ(-2, -4.6, 0.7, INK) + D.circ(2, -4.6, 0.7, INK) + D.path(up ? 'M-1.300 -3q1.300 1.700 2.600 0' : 'M-1 -2.700h2', 'none', 'stroke="#14181f" stroke-width=".6"') + D.line(-4, -0.4, -4, 0.3, INK, 0.9) + D.line(4, -0.4, 4, 0.3, INK, 0.9)); };
  // a number that slams in like a cover line
  var slam = function (X, text, c) { var st = X.stage; if (fx.calm || !st.el.animate) return; var e = document.createElement('div'); e.textContent = text; e.style.cssText = 'left:0;right:0;top:44cqw;z-index:36;pointer-events:none;text-align:center;font:700 38cqw/1 Lexend,sans-serif;letter-spacing:-.07em;color:' + INK + ';text-shadow:1.4cqw 1.4cqw 0 ' + c; st.el.appendChild(e); e.animate([{ transform: 'scale(3) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.94) rotate(-5deg)', opacity: 1, offset: 0.28 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1, offset: 0.86 }, { transform: 'scale(1.1) rotate(-6deg)', opacity: 0 }], { duration: 2400, easing: 'ease-out' }).onfinish = function () { e.remove(); }; X.sk.after(560, function () { fx.shake(st, 1.4); sound('chop'); }); };

  // Every job: read(o, no), data(r), say, ask(r), action, win(r), why(r), steps(r, slip), check(r, d), trap(r, d), ready(r, d), scene(X, V) -> { draw(show), point, miss, at }
  var taps = function (v, bigStep, step, ids) { var n = Math.round(Math.abs(v) / step), b = Math.round(bigStep / step), out = []; if (Math.floor(n / b)) out.push({ tap: v > 0 ? ids[3] : ids[0], times: Math.floor(n / b) }); if (n % b) out.push({ tap: v > 0 ? ids[2] : ids[1], times: n % b }); return out; }, IDS = ['lessBig', 'less', 'more', 'moreBig'];
  // four keys for the number d.n
  var pad = function (X, r, lo, hi, f) { var d = X.d; [-r.big, -r.step, r.step, r.big].forEach(function (v, j) { X.key(IDS[j], (v < 0 ? '− ' : '+ ') + f(Math.abs(v)), 14 + j * 24, 21, false, (v < 0 ? 'less by ' : 'more by ') + fmt(Math.abs(v)), function () { var n = nice(d.n + v); if (n < lo - 1e-9 || n > hi + 1e-9) { sound('no'); return; } d.n = n; d.moved = true; sound(Math.abs(v) === r.big ? 'pop' : 'tick'); }, 4.2, 109); }); };
  var toward = function (v, r) { return !v ? null : v >= r.big ? [88, 114] : v > 0 ? [64, 114] : v <= -r.big ? [16, 114] : [40, 114]; };
  var slide = function (X, a, value, want) { K.touch(X.stage, { x: a[0], y: a[1], w: a[2], h: a[3], z: 8, dir: a[4] || 'h', on: function () { return X.started() && !X.won() && (!a[6] || a[6]()); }, at: a[5], value: value, want: want, set: function (v) { X.d.n = v; X.d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); X.stage.changed(); } }); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var JOBS = {
    // the part is known: pull the battery until the charge is the right percent of it
    stretch: {
      is: function (o) { return num(o.part) && num(o.is); },
      read: function (o, no) { var r = { part: o.part, pc: o.is, ans: nice(o.part / o.is * 100), what: o.what || '', step: o.step || 1, big: o.big || (o.step || 1) * 10, trap: o.trap }; r.max = o.max || r.ans * 1.3; if (Math.abs(r.ans / r.step - Math.round(r.ans / r.step)) > 1e-6 || r.ans > r.max) no('the whole is ' + r.ans + ': it must be steps of `step` and at most `max`'); return r; },
      data: function (r) { return { n: r.part }; }, say: 'Pull the end of the battery. The full battery is 100%.', action: 'Seal it',
      ask: function (r) { return r.part + ' ' + r.what + ' use ' + r.pc + '% of the battery. How many does a full one give?'; },
      win: function (r) { return r.part + ' is ' + r.pc + '% of ' + r.ans + '. The whole is ' + r.ans + ' ' + r.what + '.'; }, why: function (r) { return 'That is ' + r.pc + '% of ' + r.part + '. But ' + r.part + ' is only the part, so the whole is bigger.'; },
      how: function (r) { return ['The green part never changes: ' + r.part + ' ' + r.what + '.', 'Pull the battery. The green becomes a smaller share.', 'Stop when it is ' + r.pc + '% of the battery.']; },
      lesson: function (r) { var n = 100 / r.pc, g = r.pc, h = 100, t; while (h) { t = g % h; g = h; h = t; } var m = r.pc / g, one = nice(r.part / m), all = 100 / g; return ['The ' + r.part + ' ' + r.what + ' are only a part, ' + r.pc + '% of the battery.'].concat(n % 1 ? [r.pc + '% is ' + m + ' pieces of ' + g + '%. ' + r.part + ' ÷ ' + m + ' = ' + one + ' in each piece.', all + ' pieces fill it up: ' + all + ' × ' + one + ' = ' + r.ans + '.'] : [r.pc + '% fits into 100% ' + n + ' times.', n + ' × ' + r.part + ' = ' + r.ans + '. That is the full battery.']); },
      steps: function (r, slip) { return taps((slip ? r.trap : r.ans) - r.part, r.big, r.step, IDS); }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, d = X.d, x0 = 5, u = 84 / r.max, by = 50, H = 20; pad(X, r, r.step, r.max, fmt);
        slide(X, [1, by - 4, 98, H + 9, 'h', function () { return [Math.min(95, x0 + d.n * u + 1.4), by + H / 2]; }], function () { return d.n; }, function (px) { return clamp(nice(Math.round((px - 1.4 - x0) / u / r.step) * r.step), r.step, r.max); });
        return {
          draw: function (show, done, c) {
            var w = d.n * u, fw = r.part * u, live = r.part / d.n * 100, s = big(4, 44, r.pc + '%', 17, P.dark(c, 0.2)) + K.txt(r.pc < 10 ? 31 : 41.5, 36.6, 'of a full charge is', 3.8, T.soft, 'start') + big(r.pc < 10 ? 31 : 41.5, 43.6, r.part + ' ' + r.what, 6.6);
            s += batt(x0, by, w, H, fw, live > 100.01 ? HOT : c, X.solo && !show ? 2 : 10, d.n < r.part ? 'class="k-shake"' : '');
            if (d.n < r.part) s += D.rect(x0 + w + 1, by + 2, fw - w - 1, H - 4, HOT, 1.5, 'opacity=".55"') + D.pic('⚡', Math.min(92, x0 + fw + 4), by + 4, 8);
            if (show && d.n >= r.part && fw > 21) s += K.txt(x0 + Math.max(fw / 2, 7), by + H / 2 + 2, Math.round(live) + '%', Math.min(6, Math.max(3.8, fw / 3.2)), INK);
            if (!d.moved && w < 60) s += D.line(x0 + w + 9, by + H / 2, 82, by + H / 2, INK, 0.7, 'stroke-dasharray="1.6 1.4"') + D.poly([[86, by + H / 2], [82, by + H / 2 - 2.2], [82, by + H / 2 + 2.2]], INK) + K.txt((x0 + w + 9 + 82) / 2, by + H / 2 - 2.4, 'pull', 4, INK);
            s += span(x0, x0 + fw, by + H + 4.6, INK) + K.txt(x0 + fw + 1.6, by + H + 6, r.part + ' ' + r.what + (show && d.n >= r.part ? ' = ' + (live < 10 ? nice(live.toFixed(1)) : Math.round(live)) + '%' : ''), 4, show && d.n === r.ans ? '#0a8a50' : INK, 'start') + span(x0, x0 + w, by + H + 11, P.dark(c, 0.3)) + big(x0, by + H + 19.4, 'Full: ' + fmt(d.n) + ' ' + r.what, 7);
            return s;
          },
          point: function () { return toward(r.ans - d.n, r); }, at: function () { return [x0 + d.n * u / 2, by + H / 2]; },
          miss: function () { return d.n < r.part ? 'Pop! A battery of ' + fmt(d.n) + ' cannot hold ' + r.part + '. Pull it longer.' : 'In a battery of ' + fmt(d.n) + ', ' + r.part + ' is ' + Math.round(r.part / d.n * 100) + '%. We want ' + r.pc + '%.'; }
        };
      }
    },
    // percent error: how big is the miss, next to the REAL number
    miss: {
      is: function (o) { return num(o.guess) && num(o.real); },
      read: function (o, no) { var r = { g: o.guess, a: o.real, ans: nice(Math.abs(o.guess - o.real) / o.real * 100), what: o.what || '', step: 1, big: o.big || 10, trap: o.trap }; if (r.ans % 1 || r.ans > 100) no('needs a whole percent of error up to 100, not ' + r.ans); return r; },
      data: function () { return { n: 0, on: '' }; }, say: 'Drag the plug into a battery. Then turn the ring to the size of the miss.', action: 'Log the miss', cheer: ['The toaster calls that "close".', 'The toaster blames the road.', 'The toaster says the scale is rude.', '0% off! It will never stop talking about this.'],
      ask: function (r) { return 'The toaster guessed ' + r.g + ' ' + r.what + '. It was ' + r.a + '. Percent error?'; },
      win: function (r) { return r.g === r.a ? 'No miss at all. 0% error.' : 'The miss is ' + fmt(Math.abs(r.g - r.a)) + '. That is ' + r.ans + '% of the real ' + r.a + '.'; }, why: function () { return 'You compared the miss with the guess. Compare it with what was REAL.'; },
      how: function (r) { return ['Orange is the miss: the guess against the real one.', { at: 1, say: 'Plug into REAL. The full ring is ' + r.a + ' now.' }, 'Turn the ring to the end of the orange: ' + r.ans + '%.']; },
      lesson: function (r) { var m = fmt(Math.abs(r.g - r.a)); return r.g === r.a ? ['The guess and the real number are the same.', 'The miss is 0. Nothing out of ' + r.a + ' is 0%.'] : ['The guess was off by ' + m + '. That is the miss.', { at: 1, say: 'Plug into REAL. Now the full ring is ' + r.a + '.' }, m + ' out of ' + r.a + ' is ' + r.ans + '%. Turn the ring there.']; },
      steps: function (r, slip) { return [{ drag: 'plug', to: slip ? 'zGuess' : 'zReal' }].concat(taps(slip ? r.trap : r.ans, r.big, r.step, IDS)); },
      check: function (r, d) { return !!d.on && d.n === r.ans; }, trap: function (r, d) { return !!d.on && d.n === r.trap; }, ready: function (r, d) { return !!d.on; },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, zs = {}, cx = 71, cy = 56, R = 20, u = 38 / Math.max(r.g, r.a), base = 77, live = function () { return X.started() && !X.won(); }; pad(X, r, 0, 100, function (v) { return v + '%'; });
        [['zGuess', 5, 'guess'], ['zReal', 25, 'real']].forEach(function (z) { zs[z[2]] = st.zone({ id: z[0], x: z[1], y: 40, w: 18, h: 58, look: 'ghost', layout: 'stack', pad: 0, capacity: 1, accepts: 'plug', showLabel: false, label: 'The ' + z[2] + ' battery', z: 4, onDrop: function (sp) { sound('ding'); sp.pop(); X.sk.after(20, function () { sp.moveTo(z[1] + 9, 85); }); } }); });
        X.g(st.sprite({ id: 'plug', html: '<svg viewBox="0 0 12 12"><path d="M4 .8v3.400M8 .8v3.400" stroke="#14181f" stroke-width="1.500" stroke-linecap="round"/><rect x="2" y="3.600" width="8" height="5.600" rx="1.800" fill="#ffd60a" stroke="#14181f" stroke-width=".9"/><path d="M6 9.200v2.600" stroke="#14181f" stroke-width="1.700" stroke-linecap="round"/></svg>', w: 12, h: 12, x: 53, y: 89, z: 12, drag: true, kind: 'plug', label: 'The plug' }));
        st.on('change', function () { if (!live()) return; var on = zs.real.count ? 'real' : zs.guess.count ? 'guess' : ''; if (on !== d.on) { d.on = on; d.moved = true; X.say(X.askFor()); X.draw(); } });
        var last = 0; slide(X, [cx - R - 5, cy - R - 5, 2 * R + 10, 2 * R + 10, 'turn', function () { var a = d.n / 100 * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; }, function () { return !!d.on; }], function () { return d.n; }, function (px, py) { var v = Math.round((Math.atan2(py - cy, px - cx) + Math.PI / 2) / (Math.PI * 2) * 100); v = ((v % 100) + 100) % 100; last = d.n; if (last > 75 && v < 25) v = 100; else if (last < 25 && v > 75) v = 0; return v; });
        var arc = function (k, c, w, rr, more) { if (k <= 0.0005) return ''; if (k >= 0.9995) return D.circ(cx, cy, rr, 'none', 'stroke="' + c + '" stroke-width="' + w + '"'); var a = k * Math.PI * 2 - Math.PI / 2; return '<path d="M' + cx + ' ' + (cy - rr) + 'A' + rr + ' ' + rr + ' 0 ' + (k > 0.5 ? 1 : 0) + ' 1 ' + (cx + Math.cos(a) * rr).toFixed(2) + ' ' + (cy + Math.sin(a) * rr).toFixed(2) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" ' + (more || '') + '/>'; };
        return {
          draw: function (show, done, c) {
            var s = done ? '' : toaster(14, 31, 0.56, true), lo = Math.min(r.g, r.a), mis = Math.abs(r.g - r.a), i, px = d.on === 'guess' ? 14 : d.on === 'real' ? 34 : 53, py = d.on ? 90 : 94;
            [['GUESS', r.g, 14, 'guess'], ['REAL', r.a, 34, 'real']].forEach(function (b) { var h = b[1] * u, on = d.on === b[3], real = b[3] === 'real', g = P.grad(real ? [P.light(c, 0.3), c] : ['#e9e6da', '#cfcab9']); s += g.def + D.rect(b[2] - 3, base - h - 2, 6, 2.4, INK, 0.7) + D.rect(b[2] - 7.5, base - h, 15, h, g.url, 1.8, 'stroke="' + INK + '" stroke-width="' + (on ? 1.2 : 0.7) + '"') + (b[1] > lo && mis ? D.rect(b[2] - 6.6, base - h + 0.9, 13.2, mis * u - 0.9, HOT, 1.2) : '') + big(b[2], base - 3.4, fmt(b[1]), 6.4, INK, 'middle') + K.txt(b[2], base - Math.max(r.g, r.a) * u - 4.4, b[0], 3.6, on ? INK : T.soft); if (!d.on) s += D.rect(b[2] - 6.5, 79.6, 13, 11.6, 'none', 2, 'stroke="' + INK + '" stroke-width=".4" stroke-dasharray="1.3 1"'); });
            if (mis) s += D.line(6, base - lo * u, 42, base - lo * u, HOT, 0.4, 'stroke-dasharray="1.2 1"');
            s += '<path d="M' + px + ' ' + py + 'C' + px + ' 101 ' + cx + ' 101 ' + cx + ' ' + (cy + R + 2.6) + '" fill="none" stroke="' + INK + '" stroke-width="1.3"/>';
            s += D.circ(cx, cy, R + 4.4, '#ffffff', 'stroke="' + INK + '" stroke-width=".9"') + D.circ(cx, cy, R, 'none', 'stroke="#ece8dc" stroke-width="6.4"'); for (i = 0; i < 20; i++) { var a = i / 20 * Math.PI * 2; s += D.line(cx + Math.sin(a) * (R + 3.6), cy - Math.cos(a) * (R + 3.6), cx + Math.sin(a) * (R + (i % 5 ? 2.6 : 1)), cy - Math.cos(a) * (R + (i % 5 ? 2.6 : 1)), INK, i % 5 ? 0.25 : 0.6); }
            if (d.on) s += arc(mis / (d.on === 'real' ? r.a : r.g), HOT, 6.2, R, fx.calm ? '' : 'class="k-draw"') + arc(d.n / 100, INK, 1.5, R - 4.4);
            s += big(cx, cy + 1.6, d.on ? d.n + '%' : '?', 9.6, d.on ? INK : T.soft, 'middle') + K.txt(cx, cy + 7.4, d.on ? 'full ring = ' + fmt(d.on === 'real' ? r.a : r.g) : 'plug me in', 3.2, T.soft);
            s += K.txt(cx, 29.8, mis ? 'off by ' + fmt(mis) : 'off by nothing', 4.6, HOT);
            return s;
          },
          point: function () { return d.on !== 'real' ? (d.on ? [18, 92] : [56, 96]) : toward(r.ans - d.n, r); }, at: function () { return [cx, cy]; }, seat: [91, 96.5],
          miss: function () { return d.on === 'guess' ? 'The ring is plugged into the guess. The REAL number is the 100%.' : 'The orange arc is the miss. Turn the ring to its end.'; }
        };
      }
    },
    // two pieces or one battery: p + 0.05p is 1.05p
    fuse: {
      is: function (o) { return num(o.plus) || num(o.minus); },
      read: function (o, no) { var up = num(o.plus), k = up ? o.plus : o.minus, r = { up: up, k: k, one: up ? 100 + k : 100 - k, split: !!o.split, v: o.letter || 'p', step: 1, big: 10, trap: o.trap }; r.ans = r.split ? k : r.one; r.top = Math.max(115, Math.ceil((up ? r.one : 100) * 1.12)); if (r.split && up && o.trap > r.top - 100) r.top = 102 + o.trap; if (!(k > 0 && k <= 100)) no('needs `plus` or `minus` from 1 to 100'); return r; },
      data: function (r) { return { n: r.split ? 0 : 100, p: 0 }; }, action: function (r) { return r.split ? 'Split it' : 'Fuse it'; }, say: function (r) { return r.split ? 'Pull the orange until both rows match.' : 'Pull until both rows match.'; }, cheer: ['Works for any p. Even a billion.', 'Works for any p. The toaster tried it with 7.', 'The boost was hiding in there all along.', 'The toaster now wants 100% off.'],
      ask: function (r) { var w = nice(r.k / 100), v = r.v; return r.split ? 'The price is ' + nice(r.one / 100) + v + '. How big is the ' + (r.up ? 'boost on' : 'cut from') + ' ' + v + '?' : v + (r.up ? ' + ' : ' − ') + w + v + '. Make it in one battery.'; },
      win: function (r) { var v = r.v; return v + (r.up ? ' + ' : ' − ') + nice(r.k / 100) + v + ' = ' + nice(r.one / 100) + v + '. ' + (r.up ? 'Up ' : 'Down ') + r.k + '% in one move, for any ' + v + '.'; }, why: function (r) { return r.split ? nice(r.one / 100) + r.v + ' is the whole new price. The ' + (r.up ? 'boost is only the extra.' : 'cut is what is missing.') : nice(r.k / 100) + r.v + ' is only the ' + (r.up ? 'boost' : 'cut') + '. The battery still has ' + r.v + ' in it.'; },
      how: function (r) { return r.split ? ['The top battery is the whole new price.', 'Pull the orange piece until both rows end together.'] : ['The top row is ' + r.v + ' and its ' + (r.up ? 'boost' : 'cut') + '.', 'Pull the one battery until both rows end together.', 'Its label is the short way to write it.']; },
      lesson: function (r) { var v = r.v, k = nice(r.k / 100), o = nice(r.one / 100); return r.split ? ['All of ' + v + ' is 1' + v + '. The price is ' + o + v + '.', r.up ? 'What is extra? ' + o + ' − 1 = ' + k + '.' : 'What is missing? 1 − ' + o + ' = ' + k + '.', 'So the ' + (r.up ? 'boost' : 'cut') + ' is ' + k + v + '. That is ' + r.k + '%.'] : ['All of ' + v + ' is 1' + v + '.', r.k + '% of ' + v + ' is ' + k + v + '. ' + (r.up ? 'Add it on.' : 'Take it off.'), '1 ' + (r.up ? '+ ' : '− ') + k + ' = ' + o + '. So one battery is ' + o + v + '.']; },
      steps: function (r, slip) { return taps((slip ? r.trap : r.ans) - (r.split ? 0 : 100), r.big, r.step, IDS); }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, d = X.d, x0 = 5, PS = [40, 100, 200], u = 86 / r.top, W = 100 * u, y1 = 46, y2 = 66, h = 13; pad(X, r, 0, r.split ? (r.up ? r.top - 100 : 100) : r.top, function (v) { return (v / 100).toFixed(2); });
        var end = function () { return r.split ? (r.up ? W + d.n * u : W - d.n * u) : d.n * u; };
        slide(X, [1, y2 - 3, 98, h + 8, 'h', function () { return [Math.min(95.5, x0 + end() + 1), y2 + h / 2]; }], function () { return d.n; }, function (px) { var v = Math.round((px - 1 - x0) / u); return r.split ? clamp(r.up ? v - 100 : 100 - v, 0, r.up ? r.top - 100 : 100) : clamp(v, 0, r.top); });
        K.hot(X, 'tryp', 50, 92, 90, 11, 'Try another ' + r.v, function () { d.p = (d.p + 1) % PS.length; sound('toot'); });
        return {
          draw: function (show, done, c) {
            var v = r.v, k = nice(r.k / 100), one = nice(r.one / 100), op = r.up ? ' + ' : ' − ', s = '', p = PS[d.p], n = nice(d.n / 100), two = function (y, kk, kc) { var g = P.grad([P.light(c, 0.35), c]), w = kk * u, o = g.def; if (r.up) return o + D.rect(x0, y, W, h, g.url, 2, 'stroke="' + INK + '" stroke-width=".9"') + (kk ? D.rect(x0 + W, y, w, h, HOT, Math.min(1.4, w / 3), 'stroke="' + INK + '" stroke-width=".7"') : '') + K.txt(x0 + W / 2, y + 8.4, v, 6.4); return o + D.rect(x0, y, W - w, h, g.url, 2, 'stroke="' + INK + '" stroke-width=".9"') + (kk ? D.rect(x0 + W - w, y, w, h, 'rgba(255,92,43,.16)', 1.2, 'stroke="' + HOT + '" stroke-width=".7" stroke-dasharray="1.4 1"') : '') + (W - w > 8 ? K.txt(x0 + (W - w) / 2, y + 8.4, kk ? 'what is left' : v, kk ? 3.8 : 6.4) : ''); };
            var solid = function (y, pc) { return pc > 2 ? batt(x0, y, pc * u, h, pc * u, c, 0) : D.rect(x0, y, 1, h, INK, 0.4); };
            s += big(5, 38.6, r.split ? one + v + ' = ' + v + op + (d.n || done ? n : '?') + v : v + op + k + v + ' = ' + (d.moved ? n : '?') + v, 9);
            s += K.txt(x0, y1 - 1.500, r.split ? 'one battery' : 'two pieces', 3.7, T.soft, 'start') + K.txt(x0, y2 - 1.500, r.split ? 'two pieces' : 'one battery', 3.7, T.soft, 'start');
            s += r.split ? solid(y1, r.one) + K.txt(x0 + r.one * u / 2, y1 + 8.4, one + v, 6) + two(y2, d.n) : two(y1, r.k) + solid(y2, d.n) + (d.n > 24 ? K.txt(x0 + d.n * u / 2, y2 + 8.4, n + v, 6) : '');
            if (!r.split || d.n) { var lx = r.split ? x0 + (r.up ? W + d.n * u / 2 : W - d.n * u / 2) : x0 + (r.up ? W + r.k * u / 2 : W - r.k * u / 2), ly = r.split ? y2 : y1; s += K.txt(Math.min(93, lx), ly - 1.500, (r.up ? '+' : '−') + (r.split ? n : k) + v, 3.8, HOT); }
            var tx = x0 + (r.split || r.up ? r.one : 100 - r.k) * u; if (show || done) s += D.line(tx, y1 - 0.4, tx, y2 + h + 1, INK, 0.5, 'stroke-dasharray="1.3 1"');
            // any p: the two rows always agree, or never do
            var a = nice(p * r.one / 100), b = nice(p * (r.split ? (r.up ? 100 + d.n : 100 - d.n) : d.n) / 100); s += D.rect(5, 86.6, 90, 10.8, '#ffffff', 2, 'stroke="' + INK + '" stroke-width=".6"') + D.rect(5, 86.6, 24, 10.8, INK, 2) + K.txt(17, 93.4, v + ' = ' + p, 4.4, '#ffffff') + K.txt(33, 93.4, 'top ' + fmt(a), 4.2, INK, 'start') + K.txt(56, 93.4, 'bottom ' + (d.moved ? fmt(b) : '?'), 4.2, d.moved && a === b && (show || done) ? '#0a8a50' : INK, 'start') + K.txt(91, 93.8, '↻', 5, T.soft);
            return s;
          },
          point: function () { return toward(r.ans - d.n, r); }, at: function () { return [x0 + end() / 2, y2 + h / 2]; },
          miss: function () { return d.n === r.trap ? (r.split ? 'That is the whole thing, not the ' + (r.up ? 'boost.' : 'cut.') : 'That is just the ' + (r.up ? 'boost' : 'cut') + '. Where did ' + r.v + ' go?') : 'The rows do not end together yet. Pull it to match.'; }
        };
      }
    },
    // the same modules, packed two ways: which way answers the question?
    pack: {
      is: function (o) { return num(o.packs) && Array.isArray(o.tiles); },
      read: function (o, no) { var r = { n: o.packs, t: o.tiles, see: o.see || 'pack', forms: o.forms || ['', ''], pics: o.pics || null, box: o.box || 'kit', pre: o.pre || '' }; if (r.see === 'kind' && !o.kinds) no('a round with see: kind also needs `kinds: 1`, so the lesson can find another one like it'); if (r.n < 2 || r.n > 3 || r.t.length !== 2) no('needs `packs` (2 or 3) and two `tiles`'); r.list = []; for (var i = 0; i < r.n; i++) r.t.forEach(function (t, j) { r.list.push(j); }); return r; },
      data: function (r) { return { at: r.list.map(function () { return -1; }) }; }, say: 'Drag the parts into the cases. Pack them so the answer shows.', action: 'Zip it up',
      ask: function (r) { return 'Pack it.'; }, win: function (r) { return r.see === 'pack' ? 'Packed by ' + r.box + ': ' + r.forms[0] + '.' : 'Packed by kind: ' + r.forms[1] + '.'; }, why: function (r) { return r.see === 'pack' ? 'Same total, but this form does not show ONE ' + r.box + '. Put one of each in every case.' : 'Same total, but this form mixes the kinds. Keep each kind together.'; },
      how: function (r) { return r.see === 'pack' ? ['We want to see ONE ' + r.box + '. So one of each goes in a case.', 'Drag them in, case by case.', 'Now every case shows what one ' + r.box + ' has.'] : ['We want each kind by itself.', 'All the same ones go in one case.', 'Now every case shows one total.']; },
      lesson: function (r) { var a = r.pre + r.t[0], b = r.pre + r.t[1]; return r.see === 'pack' ? ['The question is about ONE ' + r.box + '.', 'So every case gets one ' + a + ' and one ' + b + '.', 'Now each case shows it: ' + r.forms[0] + '.'] : ['The question is about each kind by itself.', 'So every ' + a + ' goes in one case, every ' + b + ' in the next.', 'Now each kind shows its own total: ' + r.forms[1] + '.']; },
      steps: function (r, slip) { var pk = (r.see === 'pack') !== slip; return r.list.map(function (k, i) { return { drag: 'm' + i, to: 'c' + (pk ? Math.floor(i / 2) : k) }; }); },
      kind: function (r, d) { var i, box = [], a; for (i = 0; i < r.n; i++) box.push([0, 0]); if (d.at.some(function (b) { return b < 0; })) return ''; d.at.forEach(function (b, j) { box[b][r.list[j]] += 1; }); a = box.every(function (b) { return b[0] === 1 && b[1] === 1; }); if (a) return 'pack'; return box.every(function (b) { return !(b[0] && b[1]); }) && box.some(function (b) { return b[0] === r.n; }) && box.some(function (b) { return b[1] === r.n; }) ? 'kind' : 'mix'; },
      check: function (r, d) { return JOBS.pack.kind(r, d) === r.see; }, trap: function (r, d) { return JOBS.pack.kind(r, d) === (r.see === 'pack' ? 'kind' : 'pack'); }, ready: function (r, d) { return d.at.every(function (b) { return b >= 0; }); },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, C = [COL[X.memo.kind], '#ffd60a'], cs = [], i, cw = (94 - (r.n - 1) * 3) / r.n, cxs = [], live = function () { return X.started() && !X.won(); }; if (X.memo.kind === 5) C[1] = '#4d9dff';
        for (i = 0; i < r.n; i++) { cxs.push(3 + i * (cw + 3)); cs.push(st.zone({ id: 'c' + i, x: cxs[i], y: 41, w: cw, h: 36, look: 'ghost', layout: 'flow', pad: 1.4, gap: 0.8, capacity: r.list.length, showLabel: false, label: 'Case ' + (i + 1), z: 4, onDrop: function (sp) { sp.pop(); sound('pop'); } })); }
        st.zone({ id: 'tray', x: 3, y: 100.6, w: 94, h: 17, look: 'ghost', layout: 'row', pad: 1.500, gap: 2, showLabel: false, label: 'The bench', z: 4 });
        var ord = r.n === 3 ? [0, 3, 2, 5, 4, 1] : [0, 3, 2, 1], W = r.n === 3 ? 12.6 : 17; ord.forEach(function (j) { var k = r.list[j]; X.g(st.sprite({ id: 'm' + j, html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:' + C[k] + ';border:.55cqw solid ' + INK + ';border-radius:' + (k ? '50% / 40%' : '2cqw') + ';box-shadow:0 .7cqw 0 ' + INK + ';font:700 ' + (r.pics ? 4.4 : 5.6) + 'cqw/1.05 Lexend,sans-serif;letter-spacing:-.04em;text-align:center;color:' + INK + '"><span>' + (r.pics ? '<b style="display:block;font-size:5.6cqw;line-height:1">' + r.pics[k] + '</b>' : '') + r.pre + r.t[k] + '</span></div>', w: W, h: r.pics ? 13.6 : 11.6, x: 50, y: 109, z: 12, drag: true, zone: 'tray', kind: 'mod', value: k, label: 'Module ' + r.t[k] })); });
        st.on('change', function () { if (!live()) return; var at = r.list.map(function (q, j) { for (var b = 0; b < r.n; b++) if (cs[b].has('m' + j)) return b; return -1; }); if (at.join() !== d.at.join()) { d.at = at; d.moved = true; X.say(X.askFor()); X.draw(); } });
        return {
          draw: function (show, done, c) {
            var kind = JOBS.pack.kind(r, d), s = '', sum = function (b) { var n = [0, 0]; d.at.forEach(function (q, j) { if (q === b) n[r.list[j]] += 1; }); var parts = []; r.t.forEach(function (t, k) { for (var q = 0; q < n[k]; q++) parts.push(r.pre + t); }); return { n: n, t: parts.length > 3 ? parts.length + ' things' : parts.join(' + ') || 'empty', v: r.pre && r.t.every(function (t) { return !isNaN(t); }) ? n[0] * r.t[0] + n[1] * r.t[1] : null }; };
            var form = kind === 'pack' ? r.forms[0] : kind === 'kind' ? r.forms[1] : ''; s += big(50, 36.6, form || 'same parts, your way', form ? 9.4 : 5, form ? INK : T.soft, 'middle');
            for (i = 0; i < r.n; i++) { var q = sum(i), x = cxs[i], ok = done || (kind === r.see && show); s += D.rect(x + cw / 2 - 5, 38.4, 10, 4, 'none', 1.6, 'stroke="' + INK + '" stroke-width="1"') + D.rect(x, 41, cw, 36, ok ? P.light(c, 0.72) : '#ffffff', 2.6, 'stroke="' + INK + '" stroke-width="1"') + K.txt(x + cw / 2, 82, q.t, r.n === 3 ? 3.6 : 4.4, INK) + (q.v != null && q.v ? big(x + cw / 2, 88.6, '= ' + r.pre + q.v, 5, P.dark(c, 0.4), 'middle') : ''); }
            return s + D.rect(3, 100.6, 94, 17, 'rgba(255,255,255,.5)', 2.4, 'stroke="' + INK + '" stroke-width=".4" stroke-dasharray="1.4 1.1"');
          },
          point: function () { for (var j = 0; j < r.list.length; j++) { var want = r.see === 'pack' ? Math.floor(j / 2) : r.list[j]; if (d.at[j] !== want) { var sp = st.get('m' + j); return sp ? [sp.x + 2, sp.y + 4] : null; } } return null; }, at: function () { return [50, 56]; },
          miss: function () { var k = JOBS.pack.kind(r, d); return k === 'mix' ? 'That mix answers nothing. Pick a plan and repack.' : k === 'kind' ? 'This shows the total of each kind. The question was about ONE ' + r.box + '.' : 'This shows one ' + r.box + '. The question was about one kind.'; }
        };
      }
    },
    // turn a percent or a fraction into the number you can use, then finish the job
    adapt: {
      is: function (o) { return num(o.base) && Array.isArray(o.of); },
      read: function (o, no) { var r = { base: o.base, W: o.unit || 1, of: o.of, as: o.as || o.of.join('/'), m: o.times || o.cut, cut: !!o.cut, off: !!o.off, sign: o.sign || '', step: o.step || 0.1, big: o.big || 1, trap: o.trap, end: o.end || '', each: o.each || (o.cut ? 'pieces' : 'times') }; r.ans = nice(r.W * r.of[0] / r.of[1]); if (!r.m || r.m > 6) no('needs `times` or `cut`, 1 to 6'); if (Math.abs(r.ans / r.step - Math.round(r.ans / r.step)) > 1e-6) no('the answer ' + r.ans + ' must be steps of `step`'); return r; },
      data: function () { return { n: 0, m: 1 }; }, say: function (r) { return 'Slide the converter to ' + r.as + '. Then set how many ' + r.each + '.'; }, action: 'Plug it in',
      ask: function () { return 'Convert, then finish.'; }, win: function (r) { var t = nice(r.off ? r.base - r.ans : r.base + r.ans), o = JOBS.adapt.out(r, r.ans, r.m); return r.cut ? r.as + ' is ' + fmt(r.ans) + '. Then ' + fmt(t) + ' ÷ ' + r.m + ' = ' + fmt(o) + (/inch/.test(r.end) ? ' inches.' : /foot/.test(r.end) ? ' feet.' : '.') : r.as + ' of ' + cash(r.sign, r.base) + ' is ' + cash(r.sign, r.ans) + '. Then ' + r.m + ' × ' + cash(r.sign, t) + ' = ' + cash(r.sign, o) + '.'; }, why: function (r) { return share(r) + ' is not ' + cash(r.sign, r.trap) + '. It is ' + r.of[0] + ' of ' + r.of[1] + ' equal parts of the strip.'; },
      out: function (r, n, m) { var t = r.off ? r.base - n : r.base + n; return Math.round((r.cut ? t / m : t * m) * 1000) / 1000; },
      how: function (r) { return ['The strip is ' + cash(r.sign, r.W) + r.end + '. Slide to ' + r.as + ' of it.', { at: taps(r.ans, r.big, r.step, IDS).reduce(function (a, b) { return a + (b.times || 1); }, 0), say: r.as + ' is ' + cash(r.sign, r.ans) + '. Now ' + (r.cut ? 'cut it into ' + r.m + ' pieces.' : 'set ' + r.m + ' ' + r.each + '.') }]; },
      lesson: function (r) { var part = nice(r.W / r.of[1]), n = taps(r.ans, r.big, r.step, IDS).reduce(function (a, b) { return a + (b.times || 1); }, 0); return ['Cut the strip into ' + r.of[1] + ' equal parts. Each is ' + cash(r.sign, part) + '.', r.as + ' is ' + r.of[0] + ' of them: ' + cash(r.sign, r.ans) + '.', { at: n, say: 'That makes ' + cash(r.sign, nice(r.off ? r.base - r.ans : r.base + r.ans)) + '. Now ' + (r.cut ? 'cut it into ' + r.m + '.' : 'take it ' + r.m + ' times.') }]; },
      steps: function (r, slip) { return taps(slip ? r.trap : r.ans, r.big, r.step, IDS).concat(r.m > 1 ? [{ tap: 'mUp', times: r.m - 1 }] : []); },
      check: function (r, d) { return d.n === r.ans && d.m === r.m; }, trap: function (r, d) { return d.n === r.trap && d.m === r.m; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, d = X.d, x0 = 6, W = 88, yS = 40, h = 11; pad(X, r, 0, r.W, function (v) { return fmt(v); });
        slide(X, [2, yS - 6, 96, h + 16, 'h', function () { return [x0 + d.n / r.W * W, yS + h + 3.6]; }], function () { return d.n; }, function (px) { return clamp(nice(Math.round((px - x0) / W * r.W / r.step) * r.step), 0, r.W); });
        var count = function (dv) { return function () { var v = d.m + dv; if (v < 1 || v > 6) { sound('no'); return; } d.m = v; d.moved = true; sound(dv > 0 ? 'pop' : 'tick'); }; }; X.key('mDown', '−', 60, 11, false, 'one less', count(-1), 6, 69, 10.5); X.key('mUp', '+', 90, 11, false, 'one more', count(1), 6, 69, 10.5);
        return {
          draw: function (show, done, c) {
            var s = '', i, b = r.of[1], g = P.grad([P.light(c, 0.35), c]), t = r.off ? nice(r.base - d.n) : nice(r.base + d.n), out = JOBS.adapt.out(r, d.n, d.m), ox = x0 + d.n / r.W * W; s += g.def;
            s += K.txt(x0, yS - 2.4, 'the converter', 3.6, T.soft, 'start') + big(x0 + W, yS - 1.800, r.as + ' = ' + (d.n ? cash(r.sign, d.n) : '?'), 6.4, INK, 'end');
            s += D.rect(x0, yS, W, h, '#ffffff', 1.8) + D.rect(x0, yS, d.n / r.W * W, h, g.url, 1.4); for (i = 1; i < b; i++) s += D.line(x0 + W * i / b, yS + (b > 6 ? 5 : 1), x0 + W * i / b, yS + h, 'rgba(20,24,31,.5)', 0.4); s += D.rect(x0, yS, W, h, 'none', 1.8, 'stroke="' + INK + '" stroke-width=".9"');
            if (show || X.teach >= 1) s += D.poly([[x0 + W * r.of[0] / b - 1.600, yS - 0.3], [x0 + W * r.of[0] / b + 1.600, yS - 0.3], [x0 + W * r.of[0] / b, yS + 2.6]], HOT);
            s += K.txt(x0, yS + h + 4.6, '0', 3.4, T.soft) + K.txt(x0 + W, yS + h + 4.6, cash(r.sign, r.W) + r.end, 3.8, INK, 'end') + D.line(ox, yS - 1, ox, yS + h + 1, INK, 0.9);
            // what the converted number does
            s += K.txt(6, 65.6, r.cut ? 'whole thing' : r.off ? 'after the cut' : 'after the boost', 3.7, T.soft, 'start') + big(6, 73, cash(r.sign, r.base) + (r.off ? ' − ' : ' + ') + (d.n ? cash(r.sign, d.n) : '?'), 6.6) + big(75, 71.6, String(d.m), 7.4, INK, 'middle') + K.txt(75, 61.600, (r.cut ? 'cut into ' : '') + r.each, 3.7, T.soft);
            var yb = 77.5, n = d.m; if (r.cut) { for (i = 0; i < n; i++) s += D.rect(x0 + W * i / n + (n > 1 ? 0.4 : 0), yb, W / n - (n > 1 ? 0.8 : 0), 8, g.url, 1.2, 'stroke="' + INK + '" stroke-width=".7"'); }
            else for (i = 0; i < n; i++) { var w = Math.min(28, W / n - 1.4); s += batt(x0 + i * (W / Math.max(3, n)), yb, w - 3, 8, w - 3, c, 0) + K.txt(x0 + i * (W / Math.max(3, n)) + (w - 3) / 2, yb + 5.500, r.sign === '$' && t % 1 ? t.toFixed(2) : cash('', t), Math.min(4.2, w / 4), INK); }
            return s + big(94, 95, (r.cut ? 'each piece ' : 'total ') + (d.n ? cash(r.sign, out) : '?'), 6.4, INK, 'end');
          },
          point: function () { return d.n !== r.ans ? toward(nice(r.ans - d.n), r) : d.m < r.m ? [92, 74] : d.m > r.m ? [62, 74] : null; }, at: function () { return [50, 84]; }, seat: [10, 96],
          miss: function () { return d.n === r.trap ? share(r) + ' is not ' + cash(r.sign, r.trap) + '. Find ' + r.of[0] + ' of ' + r.of[1] + ' equal parts.' : d.n !== r.ans ? 'The converter is off. Find ' + r.as + ' on the strip.' : 'Good conversion! Now check how many ' + r.each + '.'; }
        };
      }
    }
  };

  S.shell.add('powerbank', function (spec) {
    var val = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('powerbank', spec, {
      picks: ['🟢', '🟠', '🔵', '🟣', '🔴', '🟡'], pickKey: 'colors', pickLabel: 'Pick this battery', lines: ['Pick your battery.', 'Charge it up. Tap 3 times.'], intro: 'Pick your battery. Then charge it up.', host: '🔋', hostLabel: 'The studio boss', emoji: '🔋', done: 'Fully charged.', last: 'Last one. No help this time.', askSize: 4, cheerAt: [50, 28],
      read: function (o, name) { var no = function (m) { fail('powerbank', name + ' ' + m); }, k = Object.keys(JOBS).filter(function (j) { return JOBS[j].is(o); })[0]; if (!k) no('needs the keys of one job'); var r = JOBS[k].read(o, no); r.job = JOBS[k]; if (k !== 'pack' && (!num(r.trap) || r.trap === r.ans)) no('needs a `trap` that is not ' + r.ans); return r; },
      data: function (G) { return G.r.job.data(G.r); }, say: function (G) { return val(G.r.job.say, G.r); }, ask: function (G) { return G.r.job.ask(G.r); }, action: function (G) { return val(G.r.job.action, G.r); }, win: function (G) { return G.r.job.win(G.r); }, why: function (G) { return G.r.job.why(G.r); },
      how: function (G) { return G.r.job.how(G.r); }, lesson: function (G) { return G.r.job.lesson(G.r); }, steps: function (G, slip) { return G.r.job.steps(G.r, slip); }, check: function (r, d) { return r.job.check(r, d); }, trap: function (r, d) { return r.job.trap(r, d); }, ready: function (r, d) { return r.job.ready ? r.job.ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 74, 3, true), taps0 = 0, H = X.r.job.scene(X);
        var meter = st.sprite({ html: '', w: 56, h: 5, x: 37, y: 3.4, z: 6, label: 'The studio battery' }); meter.el.style.pointerEvents = 'none';
        var level = function () { var n = Math.min(X.total, X.index + (X.won() ? 1 : 0)), i, s = ''; for (i = 0; i < X.total; i++) s += '<i style="margin-right:' + (i < X.total - 1 ? .4 : 0) + 'cqw;width:3cqw;height:2.4cqw;border-radius:.5cqw;background:' + (i < n ? COL[X.memo.kind] : 'rgba(20,24,31,.12)') + '"></i>'; meter.set({ html: '<div style="font:700 3.4cqw/1 Lexend,sans-serif;color:' + INK + ';display:flex;align-items:center;height:100%"><span style="display:flex;margin-right:1.4cqw;padding:.5cqw;border:.4cqw solid ' + INK + ';border-radius:1.1cqw">' + s + '</span>' + Math.round(n / X.total * 100) + '% charged</div>', w: 56, h: 5 }); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 80, h: 34, x: 48, y: 56, label: 'The battery', hand: [56, 66], onTap: function (n) { taps0 = n; fx.boom(st, 'spark', 14 + n * 22, 56, { n: 16, colors: [COL[X.memo.kind], '#ffd60a', INK] }); } });
        return {
          draw: function () {
            var c = COL[X.memo.kind]; level();
            if (!X.started()) { V.set(batt(12, 42, 68, 28, 68 * [0.08, 0.36, 0.68, 1][taps0], c, 0) + big(46, 60, ['8', '36', '68', '100'][taps0] + '%', 14, INK, 'middle') + toaster(86, 92, 1.3, taps0 > 1) + '<path d="M78 91.500C60 97 40 84 22 92S6 84 -2 88" fill="none" stroke="' + INK + '" stroke-width="1.2"/>'); return; }
            V.set(H.draw(X.teach >= 2 || X.help || X.won(), X.won(), c) + (X.won() ? toaster(H.seat ? H.seat[0] : 91, H.seat ? H.seat[1] : 35, 0.8, true) : ''));
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !X.d.moved) ? H.point() : null; },
          miss: function () { fx.shake(st, 1); var p = H.at(); fx.boom(st, 'smoke', p[0], p[1], { n: 9, colors: ['#8b8f98', '#c4c7cd'] }); X.say(H.miss()); X.later(5200, function () { X.say(X.askFor()); }); },
          win: function () { var c = COL[X.memo.kind], p = H.at(), end = X.index === X.total - 1; fx.punch(st, p[0], p[1], 1.08); fx.boom(st, 'spark', p[0], p[1], { n: 34, colors: [c, '#ffd60a', '#ffffff'] }); fx.boom(st, 'confetti', 50, 70, { n: 40, colors: [c, INK, '#ffd60a', '#ffffff'] }); X.say(end ? 'Fully charged. Even the toaster is clapping.' : (X.r.job.cheer || ['Charged. The toaster is impressed.', 'Nobody invited the toaster. It stays.', 'The toaster wants your job.', 'The toaster is taking notes.'])[X.index % 4]); if (end) { slam(X, '100%', c); X.sk.after(900, function () { fx.finale(X, [c, '#ffd60a', '#ff5c2b']); }); } }
        };
      }
    });
  });
})();
