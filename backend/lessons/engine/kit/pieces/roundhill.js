KIT.piece('roundhill', {
  spec: { what: 'The rounding hill: a number sits on a hill between two round numbers and rolls down to the nearer one. Halfway rolls forward.', use: 'Rounding to the nearest ten, hundred or thousand, the halfway number, which round numbers a number sits between.', params: { n: 'the number to round', to: '10 (default) | 100 | 1000' }, ops: { roll: 'the number rolls down to the nearer end', reset: 'back up on the hill', mid: 'show: flag the halfway number', set: 'n' }, taps: 'ends (in a tap turn use "value" with the round number it rolls to)', parts: 'ball, lo, hi, mid', sample: { params: { n: 47, to: 10 }, ops: [{ op: 'mid' }, { op: 'roll' }, { op: 'set', n: 42 }, { op: 'roll' }] }, group: 'Place value', version: 1 },
  init(p) { const to = [10, 100, 1000].indexOf(p.to) >= 0 ? p.to : 10, n = p.n === undefined ? 47 : p.n; need(n >= 0 && n <= 99999, 'roundhill: a number from 0 to 99,999'); return { n, to, rolled: false, mid: false, x: {} }; },
  lo(s) { return Math.floor(s.n / s.to) * s.to; },
  value(s) { const lo = this.lo(s); return s.n - lo >= s.to / 2 ? lo + s.to : lo; },
  width() { return 600; },
  draw(s) { const lo = this.lo(s), hi = lo + s.to, Y = (x) => 200 - 130 * (1 - Math.pow((x - 300) / 240, 2)), X = (v) => 60 + 480 * (v - lo) / s.to, big = (v) => v.toLocaleString('en-US');
    let h = `<path d="M60 200 Q300 -60 540 200 Z" fill="${C.soft}"/>`;
    rng(9).forEach((i) => { const v = lo + (i + 1) * s.to / 10, x = X(v); h += TX(x.toFixed(1), (Y(x) + 26).toFixed(1), big(v), s.to === 10 ? 's' : 'xs'); });
    if (s.mid) h += `<g data-part="mid">${LN(300, 70, 300, 22, C.sun, 4)}<polygon points="300,22 338,34 300,46" fill="${C.sun}"/></g>`;
    [lo, hi].forEach((v, i) => { h += `<g data-part="${i ? 'hi' : 'lo'}" data-tap="ends:${i}"><rect x="${i ? 480 : 0}" y="206" width="120" height="50" rx="16" fill="${s.x[i] ? C.orange : s.rolled && this.value(s) === v ? C.sun : C.soft}"/>${TX(i ? 540 : 60, 241, big(v), 'b' + (s.x[i] || (s.rolled && this.value(s) === v) ? ' dk' : ''))}</g>`; });
    const bx = s.rolled ? (this.value(s) === lo ? 60 : 540) : X(s.n), by = s.rolled ? 182 : Y(bx) - 22;
    h += `<g data-part="ball" data-k="ball"><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="24" fill="${C.orange}"/>${TX(bx.toFixed(1), (by + 6).toFixed(1), big(s.n), (String(s.n).length > 3 ? 'xs' : 's') + ' dk')}</g>`;
    return SVG(600, 262, h); },
  ops: { roll(s) { s.rolled = true; }, reset(s) { s.rolled = false; }, mid(s, a) { s.mid = a.show !== false; }, set(s, a) { need(a.n >= 0 && a.n <= 99999, 'roundhill.set: a number from 0 to 99,999'); s.n = a.n; s.rolled = false; s.x = {}; } },
  tap(s, g, i) { s.x = s.x[i] ? {} : { [i]: true }; }, picked: PICK.picked, indexOf(s, v) { return v === this.lo(s) ? 0 : 1; }
});
