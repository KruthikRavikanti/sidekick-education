/* Sidekick game shell: planelab. Paper Plane Lab, a world cut out of paper on a green cutting mat (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Flick a plane and watch it glide. Every landing sticks in the floor, so the floor turns into the dot plot.
     kind: 'mail', zone: [18, 22], place: 'house'|'island', planes: [{ name, t: [6 test throws], s: [5 real throws] }, x3]
                          test all three planes, then give the letter to the one to trust                 trap: the plane whose first throw was a dream
     kind: 'mat', t: [5 throws, one may catch a gust], s: [5 more], gust: 4       throw them, then lay the landing mat where the next five will land    trap: the mat on the mean
   Round keys: the kind and its numbers; trap (mat only), teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), stickers (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, PC = ['#ff7a66', '#ffd54a', '#6fd3ff'], INKY = '#0b2f2a';
  var T = K.look('planelab', { sound: 'pluck|4', fx: 'whoosh', host: '✉️', sleek: { bg: ['#127060', '#0c4a40'], acc: '#ffd54a', acc2: '#ff7a66', pattern: 'none', crew: { style: 'braids', gear: 'glasses', skin: '#8d5a3b', hair: '#26202e', top: '#ff7a66' } }, art: function (p) {
    var t = p.top, s = '', i, sky = P.grad(['#9fdcf0', '#d8f3f4']), m = P.grad(['#147a68', '#0e5b4d', '#0a4239']); s += sky.def + m.def + D.rect(0, 0, 100, t + 30, sky.url);
    // layers of cut paper: every sheet throws a small shadow on the one below it
    var sheet = function (d, c) { return '<path d="' + d + '" fill="#0b2f2a" opacity=".18" transform="translate(.6 1.100)"/><path d="' + d + '" fill="' + c + '"/>'; };
    s += D.circ(83.6, 20.8, 7, '#0b2f2a', 'opacity=".15"') + D.circ(83, 20, 7, '#ffe07a') + [[20, 19, 1], [58, 15.6, 0.8], [40, 25, 0.6]].map(function (c) { return sheet('M' + (c[0] - 9 * c[2]) + ' ' + c[1] + 'q0 -4 4 -4q2 -5 7 -3q5 -1 5 4q3 0 3 3z', '#ffffff'); }).join('');
    s += sheet('M-2 ' + (t + 12) + 'L14 ' + (t - 4) + 'L30 ' + (t + 8) + 'L47 ' + (t - 1) + 'L64 ' + (t + 10) + 'L82 ' + (t - 6) + 'L104 ' + (t + 12) + 'V' + (t + 34) + 'H-2z', '#86c9b4') + sheet('M-2 ' + (t + 20) + 'Q20 ' + (t + 6) + ' 42 ' + (t + 16) + 'T104 ' + (t + 12) + 'V' + (t + 36) + 'H-2z', '#4fae93');
    s += sheet('M0 ' + (t + 25) + 'H100V' + (p.T + 4) + 'H0z', m.url); for (i = 0; i <= 20; i++) s += D.line(i * 5, t + 25, i * 5, p.T, '#d9f7a6', i % 5 ? 0.12 : 0.26, 'opacity="' + (i % 5 ? 0.35 : 0.5) + '"'); for (i = 0; i < 26; i++) s += D.line(0, t + 25 + i * 5, 100, t + 25 + i * 5, '#d9f7a6', i % 5 ? 0.12 : 0.26, 'opacity="' + (i % 5 ? 0.35 : 0.5) + '"');
    return s;
  } });
  var f2 = function (v) { return Math.round(v * 100) / 100; }, num = function (v) { return typeof v === 'number' && isFinite(v); }, mid = function (l) { var a = l.slice().sort(function (x, y) { return x - y; }), h = a.length / 2; return a.length % 2 ? a[Math.floor(h)] : nice((a[h - 1] + a[h]) / 2); }, mean = function (l) { return nice(l.reduce(function (a, b) { return a + b; }, 0) / l.length); }, lo = function (l) { return Math.min.apply(null, l); }, hi = function (l) { return Math.max.apply(null, l); };
  // a paper plane, nose to the right, folded from one sheet
  var body = function (c) { return '<path d="M-6 .6L7 -1.400L-4.600 -4.600z" fill="' + P.light(c, 0.35) + '"/><path d="M-6 .6L7 -1.400L-3.400 3.400z" fill="' + c + '"/><path d="M-6 .6L7 -1.400L-4.800 1.900z" fill="' + P.dark(c, 0.3) + '"/>'; };
  var plane = function (x, y, s, c, turn, more) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(turn || 0) + ') scale(' + s + ')"' + (more || '') + '><g opacity=".22" transform="translate(.5 1.300)"><path d="M-6 .6L7 -1.400L-4.600 -4.600zM-6 .6L7 -1.400L-3.400 3.400z" fill="' + INKY + '"/></g>' + body(c) + '</g>'; };
  // one flight, nose first along its own curve. `then` runs when it lands
  var glide = function (st, c, a, b, o) {
    o = o || {}; var done = o.then || function () {}; if (fx.calm || !st.el || !st.el.animate) { done(); return; }
    var s = o.size || 9, u = st.el.getBoundingClientRect().width / 100, el = document.createElement('div'), kf = [], i, k, n = 22, hh = o.high == null ? 9 : o.high, at = function (k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(Math.pow(k, 0.8) * Math.PI) * hh + Math.sin(k * 11) * 0.7 * (1 - k)]; };
    el.style.cssText = 'position:absolute;left:0;top:0;width:' + s + 'cqw;height:' + s + 'cqw;margin:' + (-s / 2) + 'cqw 0 0 ' + (-s / 2) + 'cqw;z-index:39;pointer-events:none'; el.innerHTML = '<svg viewBox="-7 -7 14 14" style="width:100%;height:100%;overflow:visible">' + body(c) + '</svg>'; st.el.appendChild(el);
    for (i = 0; i <= n; i++) { k = i / n; var p = at(k), q = at(Math.min(1, k + 0.02)), r = at(Math.max(0, k - 0.02)); kf.push({ transform: 'translate(' + f2(p[0] * u) + 'px,' + f2(p[1] * u) + 'px) rotate(' + f2(Math.atan2(q[1] - r[1], q[0] - r[0]) * 57.3) + 'deg)' }); }
    el.animate(kf, { duration: o.ms || 420 + Math.abs(b[0] - a[0]) * 9, easing: 'linear', fill: 'forwards' }).onfinish = function () { el.remove(); done(); };
  };
  var tape = function (px, L, y) { var s = D.rect(px(L[0]) - 3, y, px(L[1]) - px(L[0]) + 6, 6.6, '#fff6d8', 0.8) + D.rect(px(L[0]) - 3, y, px(L[1]) - px(L[0]) + 6, 0.6, '#e9d79a'), v; for (v = L[0]; v <= L[1]; v++) s += D.line(px(v), y, px(v), y + (v % 5 ? 1.1 : 2), INKY, 0.3) + (v % 5 ? '' : K.txt(px(v), y + 5.4, v, 3.3, INKY)); return s; };
  var house = function (x, y, w, mood) { return '<path d="M' + (x - w / 2 - 1.4) + ' ' + (y - 8.4) + 'L' + x + ' ' + (y - 14) + 'L' + (x + w / 2 + 1.4) + ' ' + (y - 8.400) + 'z" fill="' + INKY + '" opacity=".25" transform="translate(.6 1)"/>' + D.rect(x - w / 2 + 0.6, y - 8, w, 9, INKY, 0.3, 'opacity=".25"') + D.rect(x - w / 2, y - 9, w, 9, '#fff6e6', 0.3) + D.poly([[x - w / 2 - 1.4, y - 8.6], [x, y - 14.4], [x + w / 2 + 1.4, y - 8.6]], '#ff7a66') + D.rect(x - 3, y - 7.6, 6, 6, '#6fd3ff', 0.5, 'stroke="#ffffff" stroke-width=".7"') + P.face(x, y - 5.4, 0.62, mood || 'happy'); };

  var KIND = {
    // ---------------------------------------------------------------- which plane can you trust with the letter?
    mail: {
      read: function (o, n) {
        var q = o.planes, z = o.zone; if (!Array.isArray(q) || q.length !== 3 || !Array.isArray(z) || !q.every(function (p) { return p.name && Array.isArray(p.t) && p.t.length === 6 && Array.isArray(p.s) && p.s.length === 5 && p.t.concat(p.s).every(function (v) { return num(v) && v >= 1 && v <= 32; }); })) fail('planelab', n + ' needs `zone` and three `planes`, each with 6 test throws `t` and 5 real ones `s`, from 1 to 32');
        var hit = function (l) { return l.filter(function (v) { return v >= z[0] && v <= z[1]; }).length; }, sc = q.map(function (p) { return hit(p.s); }), tst = q.map(function (p) { return hit(p.t.slice(0, 4)); }), best = sc.indexOf(hi(sc)), bait = o.bait; if (sc[best] < 4 || sc.some(function (v, i) { return i !== best && v > 2; }) || tst.some(function (v, i) { return i !== best && v >= tst[best]; }) || !(bait >= 0 && bait < 3) || bait === best || q[bait].t[0] < z[0] || q[bait].t[0] > z[1]) fail('planelab', n + ': one plane must clearly be the best in the tests and in the real throws, and `bait` is another plane whose first throw is a hit');
        return { planes: q, zone: z, best: best, bait: bait, sc: sc, place: o.place || 'house' };
      },
      data: function () { return { n: [0, 0, 0], pick: -1 }; }, action: 'Send the letters', say: function () { return 'Flick each plane to test it. Then give the letter to the one you trust.'; },
      ask: function (r) { return 'The letter must land between ' + r.zone[0] + ' and ' + r.zone[1] + ' m. Which plane do you trust?'; },
      check: function (r, d) { return d.pick === r.best && d.n.every(function (v) { return v >= 4; }); }, trap: function (r, d) { return d.pick === r.bait; }, ready: function (r, d) { return d.pick >= 0; },
      win: function (r) { var p = r.planes[r.best]; return p.name + ' lands near ' + mid(p.t) + ' m, and never far from it. Right middle, small spread.'; }, why: function (r) { return r.planes[r.bait].name + ' had one dream throw. One throw is not the plane. Look at all of them.'; },
      steps: function (r, slip) { return [{ tap: 'all', times: slip ? 1 : 4 }, { drag: 'letter', to: 'lane' + (slip ? r.bait : r.best) }]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, L = [0, 32], px = function (v) { return 17 + v * 2.46; }, LH = 16.6, ly = function (i) { return 41.4 + i * LH; }, seen = [0, 0, 0], sent = -1, who = -1, trip = 0;
        var toss = function (i) { return function () { if (d.n[i] >= 6) { sound('no'); X.say(r.planes[i].name + ' has flown 6 times. You know it well by now.'); return false; } var v = r.planes[i].t[d.n[i]], me = ++trip; d.n[i] += 1; d.moved = true; sent = -1; who = -1; sound('pop'); glide(st, PC[i], [11, ly(i) + 7], [px(v), ly(i) + LH - 3.4], { then: function () { seen[i] = Math.min(d.n[i], seen[i] + 1); if (!fx.calm) { sound('tick'); if (v >= r.zone[0] && v <= r.zone[1]) fx.boom(st, 'spark', px(v), ly(i) + LH - 4, { n: 6, colors: [PC[i], '#ffffff'], size: 0.7 }); X.draw(); } } }); return me; }; };
        [0, 1, 2].forEach(function (i) {
          st.zone({ id: 'lane' + i, x: 2, y: ly(i), w: 96, h: LH - 0.6, look: 'ghost', layout: 'free', capacity: 1, showLabel: false, label: 'The lane of ' + r.planes[i].name, accepts: 'letter', onDrop: function (sp) { d.pick = i; d.moved = true; sent = -1; who = -1; sp.moveTo(9, ly(i) + 6); sp.pop(); sound('ding'); X.say(X.askFor()); X.draw(); } });
          K.hot(X, 'toss' + i, 9, ly(i) + LH / 2 - 0.3, 14, LH - 1, 'Throw ' + r.planes[i].name, toss(i));
          K.touch(st, { x: 2, y: ly(i), w: 96, h: LH - 0.6, z: 9, on: function () { return X.started() && !X.won() && d.pick < 0; }, right: 'toss' + i, up: 'toss' + i, left: 'toss' + i, down: 'toss' + i, tap: function (x) { return x < 17 ? 'toss' + i : null; } });
        });
        X.key('all', 'Throw one of each', 64, 64, true, 'Throw all three planes once', function () { var any = false; [0, 1, 2].forEach(function (i) { if (d.n[i] < 6) { any = true; toss(i)(); } }); if (!any) { sound('no'); X.say('All tested. Who gets the letter?'); } }, 4.3, 108);
        var home = st.zone({ id: 'desk', x: 2, y: 101.6, w: 28, h: 12.6, look: 'ghost', layout: 'free', capacity: 1, showLabel: false, label: 'The letter', accepts: 'letter', onDrop: function (sp, z) { z._layout(); d.pick = -1; X.draw(); } }); home._layout = function () { home.sprites.forEach(function (sp) { sp.moveTo(16, 108); }); };
        X.g(st.sprite({ id: 'letter', kind: 'letter', drag: true, zone: 'desk', x: 16, y: 108, z: 15, w: 14, h: 10, label: 'The letter', html: '<svg viewBox="0 0 14 10"><rect x=".5" y=".5" width="13" height="9" rx="1" fill="#ffffff" stroke="#0b2f2a" stroke-width=".5"/><path d="M.8 1l6.200 4.600l6.200 -4.600" fill="none" stroke="#0b2f2a" stroke-width=".6"/><circle cx="7" cy="5.800" r="1.700" fill="#ff7a66"/></svg>' }));
        return {
          draw: function () {
            if (!X.started()) { V.set(''); return; } var s = '', show = X.teach >= 1 || X.help || X.won(), zc = px((r.zone[0] + r.zone[1]) / 2), zw = (r.zone[1] - r.zone[0]) * 2.46 + 2.4; if (fx.calm) seen = d.n.slice();
            s += D.rect(zc - zw / 2, 39, zw, 52.4, '#ffffff', 1, 'opacity=".20"') + D.rect(zc - zw / 2, 39, zw, 52.4, 'none', 1, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.800 1.200" opacity=".9"');
            if (r.place === 'house') s += house(zc, 40, Math.min(13, zw), sent >= 0 ? (who === r.best ? 'happy' : 'sad') : 'happy'); else s += D.path('M17 40q20 -5 ' + (zc - zw / 2 - 18) + ' 0z', '#6fd3ff') + D.path('M' + (zc - zw / 2) + ' 40.400q' + zw / 2 + ' -7 ' + zw + ' 0z', '#ffe0a0') + P.tree(zc + zw * 0.24, 38.6, 0.62, '#5fc27e') + P.flag(zc - 4, 38.4, 0.62, '#ff7a66');
            r.planes.forEach(function (p, i) {
              var y = ly(i), fl = y + LH - 2.6, on = d.pick === i, k, l = p.t.slice(0, seen[i]), pile = {}, going = sent >= 0 && who === i;
              s += D.rect(2, y, 96, LH - 0.6, on ? 'rgba(255,255,255,.20)' : 'rgba(255,255,255,.07)', 1.4, 'stroke="' + (on ? '#ffffff' : 'rgba(255,255,255,.28)') + '" stroke-width="' + (on ? 0.8 : 0.3) + '"') + D.line(15.4, fl + 0.6, 97, fl + 0.6, PC[i], 0.7) + plane(9, y + 6, 0.92, PC[i], -14) + K.txt(8.8, y + LH - 2.4, p.name, 3.1, '#ffffff');
              // every landing stays in the floor. Two on one spot stand on each other
              for (k = 0; k < l.length; k++) { pile[l[k]] = (pile[l[k]] || 0) + 1; s += plane(px(l[k]), fl - 1.6 - (pile[l[k]] - 1) * 2.4, 0.36, PC[i], 62, going ? ' opacity=".35"' : ''); }
              if (l.length >= 4 && show && !going) { var a = lo(l), b = hi(l), m = mid(l); s += D.line(px(a), y + 4.4, px(b), y + 4.4, '#ffffff', 0.5) + D.line(px(a), y + 3.4, px(a), y + 5.4, '#ffffff', 0.5) + D.line(px(b), y + 3.4, px(b), y + 5.4, '#ffffff', 0.5) + D.circ(px(m), y + 4.4, 1.1, PC[i], 'stroke="#ffffff" stroke-width=".4"') + K.txt(m < 17 ? 96 : 18, y + 9.4, 'middle ' + m + ', spread ' + nice(b - a), 3, '#ffffff', m < 17 ? 'end' : 'start'); }
              else if (l.length < 4 && !going) s += K.txt(zc > 56 ? 18 : 96, y + 5.4, l.length ? l.length + ' of 4 tests' : 'flick me', 3.1, 'rgba(255,255,255,.7)', zc > 56 ? 'start' : 'end');
              if (going) { for (k = 0; k < sent; k++) { var ok = p.s[k] >= r.zone[0] && p.s[k] <= r.zone[1]; s += plane(px(p.s[k]), fl - 1.8, 0.5, ok ? '#ffffff' : '#7a6a5a', 62) + (ok ? D.circ(px(p.s[k]), fl - 6.6, 1, T.good) : ''); } s += K.txt(18, y + 5.4, sent + ' sent, ' + p.s.slice(0, sent).filter(function (v) { return v >= r.zone[0] && v <= r.zone[1]; }).length + ' in', 3.4, '#ffffff', 'start'); }
            });
            s += tape(px, L, 91.8) + K.txt(9, 96.6, 'meters', 3, T.soft); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.n.some(function (v) { return v < 4; }) ? [70, 115] : d.pick !== r.best ? [19, 114] : null; },
          run: function (i) { who = i; sent = fx.calm ? 5 : 0; if (!fx.calm) r.planes[i].s.forEach(function (v, k) { X.sk.after(200 + k * 330, function () { if (who !== i) return; glide(st, '#ffffff', [11, ly(i) + 7], [px(v), ly(i) + LH - 4], { size: 10, then: function () { if (who !== i) return; sent = Math.max(sent, k + 1); var ok = v >= r.zone[0] && v <= r.zone[1]; sound(ok ? 'pop' : 'no'); if (ok) fx.boom(st, 'spark', px(v), ly(i) + LH - 5, { n: 10, colors: [T.acc, '#ffffff'] }); else fx.boom(st, r.place === 'island' && v < r.zone[0] ? 'splash' : 'dust', px(v), ly(i) + LH - 4, { n: 10, size: 0.7 }); X.draw(); } }); }); }); },
          miss: function () { if (d.pick >= 0) this.run(d.pick); var h = r.sc[d.pick], nm = r.planes[d.pick].name; X.say(d.pick === r.best ? 'It works, but was that luck? Test every plane at least 4 times first.' : h ? nm + ' gets ' + h + ' of 5 there. The rest land in the bushes.' : nm + ' is very steady. It lands next to the strip every single time.'); },
          win: function () { this.run(r.best); X.say(r.sc[r.best] + ' of 5 letters made it! ' + r.planes[r.best].name + ' is hired.'); X.sk.after(fx.calm ? 50 : 2100, function () { fx.boom(st, 'confetti', zoneX(), 60, { n: 50, colors: PC.concat('#ffffff') }); }); function zoneX() { return px((r.zone[0] + r.zone[1]) / 2); } }
        };
      }
    },
    // ---------------------------------------------------------------- one throw catches a gust. Where will the next ones land?
    mat: {
      read: function (o, n) {
        var t = o.t, s = o.s; if (!Array.isArray(t) || t.length !== 5 || !Array.isArray(s) || s.length !== 5 || !t.concat(s).every(function (v) { return num(v) && v % 1 === 0 && v >= 1 && v <= 32; })) fail('planelab', n + ' needs `t` (5 throws) and `s` (5 more), whole meters from 1 to 32'); var m = mid(t), a = mean(t), trap = o.trap != null ? o.trap : a; if (trap % 1 || Math.abs(trap - m) < 2 || !s.every(function (v) { return Math.abs(v - m) <= 2; })) fail('planelab', n + ': the next throws must land within 2 m of the median ' + m + ', and the trap ' + trap + ' must be a whole number away from it');
        return { t: t, s: s, m: m, mean: a, trap: trap, gust: o.gust == null ? -1 : o.gust, fair: o.gust == null };
      },
      data: function () { return { n: 0, at: 0 }; }, action: 'Throw five more', say: function () { return 'Flick the plane 5 times. Then slide the mat to where the next five will land.'; },
      ask: function (r) { return r.fair ? 'Five calm throws. Where do you lay the mat for the next five?' : 'One throw will catch a gust of wind. Where do you lay the mat for the next five?'; },
      check: function (r, d) { return d.n === 5 && Math.abs(d.at - r.m) <= 1; }, trap: function (r, d) { return d.n === 5 && d.at === r.trap; }, ready: function (r, d) { return d.at > 0; },
      win: function (r) { return r.fair ? 'Nothing wild here, so mean ' + r.mean + ' and median ' + r.m + ' say the same.' : 'The median is ' + r.m + '. The gust dragged the mean to ' + r.mean + ', where hardly anything lands.'; }, why: function (r) { return r.fair ? 'That is only the last throw. Look at the middle of all five.' : 'That is the mean, and the one wild throw pulled it over. Put the mat where most of them land.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.m, out = [{ tap: 'toss', times: 5 }]; if (Math.floor(v / 5)) out.push({ tap: 'far', times: Math.floor(v / 5) }); if (v % 5) out.push({ tap: 'right', times: v % 5 }); return out; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, L = [0, 32], px = function (v) { return 14 + v * 2.56; }, fl = 82, seen = 0, sent = -1, c = PC[X.index % 3], blow = 0, slide = function (v) { d.at = v; d.moved = true; sent = -1; sound('tick'); };
        X.key('toss', 'Throw', 18, 30, true, 'Throw the plane', function () { if (d.n >= 5) { sound('no'); X.say('Five throws are down. Now slide the mat.'); return; } var k = d.n, v = r.t[k], g = k === r.gust; d.n += 1; d.moved = true; sent = -1; sound('pop'); if (g) { blow = 1; X.sk.after(1500, function () { blow = 0; if (!X.won()) X.draw(); }); } glide(st, c, [9.4, 56], [px(v), fl - 2.4], { size: 13, high: g ? 22 : 13, ms: g ? 1300 : 760, then: function () { seen = Math.min(d.n, seen + 1); if (!fx.calm) { sound(g ? 'no' : 'tick'); fx.note(st, px(v), fl - 14, v + ' m', '#ffffff'); X.draw(); } } }); }, 4.6, 108);
        X.key('left', '◀', 45, 13, false, 'Mat 1 meter back', function () { if (d.at < 1) { sound('no'); return; } slide(d.at - 1); }, 4.6, 108); X.key('right', '▶', 60, 13, false, 'Mat 1 meter on', function () { if (d.at > 31) { sound('no'); return; } slide(d.at + 1); }, 4.6, 108); X.key('far', '▶ 5', 80, 20, false, 'Mat 5 meters on', function () { if (d.at > 27) { sound('no'); return; } slide(d.at + 5); }, 4.4, 108);
        K.touch(st, { x: 2, y: 76, w: 96, h: 23, z: 8, on: function () { return X.started() && !X.won(); }, at: function () { return [px(d.at), 95.6]; }, value: function () { return d.at; }, want: function (x) { return Math.max(0, Math.min(32, Math.round((x - 14) / 2.56))); }, set: function (v) { slide(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        K.touch(st, { x: 2, y: 27, w: 96, h: 48, z: 8, on: function () { return X.started() && !X.won() && d.n < 5; }, right: 'toss', up: 'toss', left: 'toss', down: 'toss', tap: function (x, y) { return Math.hypot(x - 9.4, y - 55) < 10 ? 'toss' : null; } });
        return {
          draw: function () {
            if (!X.started()) { V.set(''); return; } var s = '', k, l, pile = {}, show = X.teach >= 2 || X.help || X.won(), done = X.won(); if (fx.calm) seen = d.n; l = r.t.slice(0, seen);
            // the launch tower, the wind and the floor
            s += D.rect(2.6, 61.6, 10.4, fl - 61, INKY, 0.4, 'opacity=".22"') + D.rect(2, 60.6, 10.4, fl - 60, '#fff6e6', 0.4) + D.rect(0.8, 59, 12.8, 2.6, '#ff7a66', 0.6) + D.rect(3.7, 66, 7, 8, '#6fd3ff', 0.4, 'stroke="#ffffff" stroke-width=".7"') + P.face(7.2, 69.4, 0.68, sent >= 0 && !done ? 'sad' : 'happy') + (d.n < 5 ? plane(9.4, 55.4, 1.1, c, -16, ' ') : '');
            if (blow) s += '<g class="k-glow" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round">' + [[36, 42], [48, 50], [58, 38]].map(function (q) { return '<path d="M' + q[0] + ' ' + q[1] + 'h16q5 0 5 -3.500t-4 -3.500"/>'; }).join('') + '</g>' + D.text(44, 36, 'WHOOSH', 5, '#ffffff', 'middle', INKY);
            s += D.rect(2, fl, 96, 2.2, '#0b3a32', 0.4) + D.rect(2, fl, 96, 0.8, '#2ea88f');
            // the landing mat: four meters of soft paper springs
            s += D.rect(px(d.at) - 5.12, fl - 2.6, 10.24, 2.2, T.acc, 0.9, 'stroke="#ffffff" stroke-width=".4"') + [-3.4, -1.1, 1.1, 3.4].map(function (q) { return D.line(px(d.at) + q, fl - 0.5, px(d.at) + q + 0.5, fl + 0.6, '#ffffff', 0.5); }).join('') + D.text(px(d.at), fl + 7, d.at ? 'mat at ' + d.at : 'mat', 3.4, T.acc, d.at < 3 ? 'start' : d.at > 29 ? 'end' : 'middle', INKY);
            for (k = 0; k < l.length; k++) { pile[l[k]] = (pile[l[k]] || 0) + 1; s += plane(px(l[k]), fl - 4.4 - (pile[l[k]] - 1) * 4, 0.6, c, 62, sent >= 0 ? ' opacity=".35"' : ''); }
            if (l.length === 5 && show) { var fm = function (v, name, col, y) { return D.line(px(v), y, px(v), fl - 0.6, col, 0.6, 'stroke-dasharray="1.400 1"') + D.rect(px(v) - 9.6, y - 5.4, 19.2, 5.8, col, 1) + K.txt(px(v), y - 1.2, name + ' ' + v, 3.3, INKY); }; s += r.fair ? fm(r.m, 'both', '#ffffff', 52) : fm(r.m, 'median', '#8df0a8', 48) + fm(r.mean, 'mean', '#ffb3a6', 57); }
            if (sent >= 0) for (k = 0; k < sent; k++) { var ok = Math.abs(r.s[k] - d.at) <= 2; s += plane(px(r.s[k]), fl - (ok ? 5 : 2), 0.7, ok ? '#ffffff' : '#7a6a5a', ok ? -8 : 62) + (ok ? '' : D.oval(px(r.s[k]), fl + 0.4, 3, 0.9, '#6fd3ff')); }
            if (sent >= 0) s += K.txt(96, 31.6, sent + ' thrown, ' + r.s.slice(0, sent).filter(function (v) { return Math.abs(v - d.at) <= 2; }).length + ' on the mat', 3.8, '#ffffff', 'end'); else if (d.n < 5) s += K.txt(96, 31.6, 'throws: ' + d.n + ' of 5', 3.8, '#ffffff', 'end');
            s += tape(px, L, 90.6).replace(/^/, ''); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.n < 5 ? [23, 115] : Math.abs(d.at - r.m) <= 1 ? null : d.at < r.m - 4 ? [84, 115] : d.at < r.m ? [64, 115] : [48, 115]; },
          run: function () { sent = fx.calm ? 5 : 0; var at = d.at; if (!fx.calm) r.s.forEach(function (v, k) { X.sk.after(200 + k * 380, function () { if (sent < 0) return; glide(st, '#ffffff', [9.4, 56], [px(v), fl - 3], { size: 13, high: 13, ms: 700, then: function () { if (sent < 0) return; sent = Math.max(sent, k + 1); var ok = Math.abs(v - at) <= 2; sound(ok ? 'pop' : 'no'); fx.boom(st, ok ? 'spark' : 'splash', px(v), fl - 3, { n: 12, size: 0.8 }); X.draw(); } }); }); }); },
          miss: function () { this.run(); var h = r.s.filter(function (v) { return Math.abs(v - d.at) <= 2; }).length; X.say(d.n < 5 ? 'You laid the mat before all 5 throws. Splat!' : h ? 'Only ' + h + ' of 5 hit the mat. The rest took a bath.' : 'Splat, splat, splat. Not one of them hit the mat!'); },
          win: function () { this.run(); X.say('Boing! The next five all come home to the mat.'); X.sk.after(fx.calm ? 50 : 2300, function () { fx.boom(st, 'confetti', px(r.m), 70, { n: 50, colors: PC.concat('#ffffff') }); }); }
        };
      }
    }
  };
  // "Watch one first": what to do, and what the parts are
  var HOW = { mail: function (r) { return ['The striped strip is where letters must land.', 'Throw every plane 4 times. The floor remembers.', { at: 4, say: 'Give the letter to the plane that keeps landing there.' }]; }, mat: function () { return ['Throw all five. Each one sticks where it lands.', { at: 5, say: 'Now slide the yellow mat to where most of them are.' }]; } };
  // "Let's do one together": what a good coach would say, with the numbers of the round
  var TEACH = {
    mail: function (r) { var a = r.planes[r.bait], b = r.planes[r.best], x = a.t.slice(0, 4); return [a.name + ' hits once. That can be luck, so keep testing.', { at: 4, say: a.name + ' lands anywhere from ' + lo(x) + ' to ' + hi(x) + ' m.' }, { at: 4, say: b.name + ' stays between ' + lo(b.t.slice(0, 4)) + ' and ' + hi(b.t.slice(0, 4)) + ' m. Trust that one.' }]; },
    mat: function (r) { var a = r.t.slice().sort(function (x, y) { return x - y; }); return r.fair ? ['No wild throw this time.', { at: 5, say: 'In order: ' + a.join(', ') + '. The middle one is ' + r.m + '.' }] : ['Watch out: one throw catches the wind.', { at: 5, say: 'In order: ' + a.join(', ') + '. The middle one is ' + r.m + '.' }, { at: 6, say: 'The mean is ' + r.mean + ', but nobody lands there.' }]; }
  };

  S.shell.add('planelab', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('planelab', spec, {
      picks: ['⭐', '🌈', '🍀', '🪶', '🎯', '🌙'], pickKey: 'stickers', pickLabel: 'Put this sticker on the paper', lines: ['Pick a sticker for your paper.', 'Fold it! Tap 3 times.'], intro: 'Pick a sticker for your paper.', emoji: '✉️', done: 'All the mail is out.', last: 'Last flight. No help this time.', askSize: 3.9, cheerAt: [50, 34],
      read: function (o, n) { if (!KIND[o.kind]) fail('planelab', n + ' needs a `kind`: mail or mat'); var r = KIND[o.kind].read(o, n); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); },
      how: function (G) { return HOW[G.r.kind](G.r); }, lesson: function (G) { return TEACH[G.r.kind](G.r); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 76, 3, true), C = K.view(X, 0, 114, 100, 11, 2, true), taps = 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 48, x: 50, y: 68, label: 'The sheet of paper', hand: [64, 80], onTap: function (k) { taps = k; sound('chop'); if (k === 3) glide(st, PC[0], [50, 68], [118, 30], { size: 34, high: 10, ms: 900 }); else fx.boom(st, 'dust', 50, 80, { n: 8 }); } });
        var H = KIND[X.r.kind].scene(X, V);
        return {
          draw: function () {
            if (!X.started()) { // one sheet, folded in three taps
              var c = PC[0], l = P.light(c, 0.35), k = P.dark(c, 0.28), f = [D.rect(30, 48, 40, 40, l, 0.6) + D.pic(X.pick(), 50, 68, 13), D.poly([[30, 88], [30, 62], [50, 46], [70, 62], [70, 88]], l) + D.poly([[30, 62], [50, 46], [50, 62]], c) + D.poly([[70, 62], [50, 46], [50, 62]], k), D.poly([[50, 42], [66, 90], [34, 90]], l) + D.poly([[50, 42], [50, 90], [34, 90]], c) + D.line(50, 42, 50, 90, k, 0.6)][Math.min(2, taps)]; V.set('<g transform="translate(1 2)" opacity=".25">' + f.replace(/fill="#[0-9a-f]{6}"/g, 'fill="' + INKY + '"') + '</g>' + f); C.set(''); return;
            }
            // the string of mail: one more note hangs there after every round
            for (var s = D.path('M0 116q50 5 100 0', 'none', 'stroke="#fff6d8" stroke-width=".5"'), i = 0, n = X.index + (X.won() ? 1 : 0); i < n; i++) { var x = 50 + (i - (n - 1) / 2) * 15; s += '<g' + (i === n - 1 && X.won() ? ' class="k-pop"' : '') + '>' + D.rect(x - 4.4, 117.8, 9, 6.6, INKY, 0.4, 'opacity=".25"') + D.rect(x - 5, 117, 9.6, 6.6, '#ffffff', 0.5) + D.path('M' + (x - 5) + ' 117.200l4.800 3.200l4.800 -3.200', 'none', 'stroke="' + PC[i % 3] + '" stroke-width=".6"') + D.pic(X.pick(), x - 0.2, 121.2, 3.4) + '</g>'; } C.set(s); H.draw();
          },
          point: H.point, miss: function () { H.miss(); }, win: function () { H.win(); if (X.index === X.total - 1) fx.finale(X, PC.concat('#ffffff')); }
        };
      }
    });
  });
})();
