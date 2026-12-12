KIT.piece('oddeven', {
  spec: { what: 'Dots lined up two by two. If every dot has a partner the number is even; if one is left over it is odd. The piece decides.', use: 'Even and odd numbers, pairing up, an even number as a double, why adding one flips even to odd.', params: { n: 'how many dots (1 to 30)' }, ops: { pair: 'show: ring each pair', verdict: 'show: write whether the number is even or odd, with its doubles sentence', add: 'n: more dots', take: 'n: fewer dots', set: 'n' }, knobs: 'one more, one less; the value is how many dots', taps: 'dots', parts: 'd<index>, verdict', sample: { params: { n: 8 }, ops: [{ op: 'pair' }, { op: 'verdict' }, { op: 'add', n: 1 }, { op: 'add', n: 4 }] }, group: 'Counting and number', version: 1 },
  init(p) { return { n: lim(Math.round(p.n || 8), 1, 30), pr: false, vd: false, x: {} }; },
  width(s) { return Math.max(s.vd ? 330 : 200, Math.ceil(s.n / 2) * 40 + 24); },
  draw(s) { const W = this.width(s), cols = Math.ceil(s.n / 2), x0 = (W - cols * 40) / 2 + 20, k = Math.floor(s.n / 2); let h = '';
    rng(cols).forEach((c) => { const full = 2 * c + 1 < s.n; if (s.pr && full) h += `<rect x="${x0 + c * 40 - 17}" y="14" width="34" height="78" rx="17" fill="none" stroke="${C.lime}" stroke-width="3"/>`; });
    rng(s.n).forEach((i) => { const c = Math.floor(i / 2), lone = s.n % 2 === 1 && i === s.n - 1; h += `<circle data-k="d${i}" data-part="d${i}" data-tap="dots:${i}" cx="${x0 + c * 40}" cy="${i % 2 ? 73 : 33}" r="13" fill="${lone && s.pr ? C.sun : C.orange}" ${s.x[i] ? `stroke="${C.cream}" stroke-width="4"` : ''}/>`; });
    if (s.vd) h += `<g data-part="verdict" data-k="vd">${TX(W / 2, 128, s.n % 2 ? (s.n === 1 ? '1 is odd. One is left over.' : s.n + ' is odd. ' + k + ' + ' + k + ' + 1 = ' + s.n) : s.n + ' is even. ' + k + ' + ' + k + ' = ' + s.n, 'sun')}</g>`;
    return SVG(W, 142, h); },
  ops: { pair(s, a) { s.pr = a.show !== false; }, verdict(s, a) { s.vd = a.show !== false; }, add(s, a) { const n = a.n || 1; need(n >= 1 && s.n + n <= 30, 'oddeven.add: 30 dots at most'); s.n += n; }, take(s, a) { const n = a.n || 1; need(n >= 1 && s.n - n >= 1, 'oddeven.take: one dot must stay'); s.n -= n; s.x = {}; }, set(s, a) { need(a.n >= 1 && a.n <= 30, 'oddeven.set: 1 to 30'); s.n = Math.round(a.n); s.x = {}; } },
  knobs(s) { return [{ t: 'One more', f() { if (s.n < 30) s.n++; } }, { t: 'One less', f() { if (s.n > 1) s.n--; } }]; },
  value(s) { return s.n; },
  tap: PICK.tap, picked: PICK.picked
});
