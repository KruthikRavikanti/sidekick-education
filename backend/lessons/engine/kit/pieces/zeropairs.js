KIT.piece('zeropairs', {
  spec: { what: 'Plus chips and minus chips. One plus and one minus make a zero pair and cancel.', use: 'Adding and subtracting integers, why a number and its opposite make zero, subtracting by adding zero pairs.', params: { pos: 'how many plus chips (up to 12)', neg: 'how many minus chips (up to 12)' }, ops: { add: 'pos, neg: put more chips on', pair: 'n: match up n zero pairs (leave n out to match every pair there is)', take: 'pos, neg: take away chips that are not in a pair', total: 'show: write what is left', clear: 'unmatch every pair' }, knobs: 'one more plus chip, one more minus chip; the value is what the chips are worth', taps: 'chips (plus chips first, then minus chips)', parts: 'pairs, total', sample: { params: { pos: 5, neg: 3 }, ops: [{ op: 'pair', n: 1 }, { op: 'pair' }, { op: 'total' }, { op: 'add', neg: 4 }, { op: 'pair' }] }, group: 'Operations', version: 1 },
  init(p) { return { p: fits(p.pos || 0, 0, 12, 'zeropairs: pos'), n: fits(p.neg || 0, 0, 12, 'zeropairs: neg'), pr: 0, tot: false, x: {} }; },
  width(s) { return Math.max(s.p, s.n, 3) * 46 + 30 + (s.tot ? 100 : 0); },
  value(s) { return s.p - s.n; },
  draw(s) { const X = (i) => 34 + i * 46, chip = (i, y, plus, k, ti) => `<g data-k="${k}" data-tap="chips:${ti}"><circle cx="${X(i)}" cy="${y}" r="18" fill="${plus ? C.sun : C.orange}" ${s.x[ti] ? `stroke="${C.cream}" stroke-width="4"` : ''}/>${TX(X(i), y + 8, plus ? '+' : '−', 'b dk')}</g>`; let h = '';
    if (s.pr) h += `<g data-part="pairs">${rng(s.pr).map((i) => `<rect x="${X(i) - 21}" y="19" width="42" height="112" rx="21" fill="${C.soft}"/>`).join('')}</g>`;
    rng(s.p).forEach((i) => { h += chip(i, 42, true, 'p' + i, i); }); rng(s.n).forEach((i) => { h += chip(i, 108, false, 'n' + i, s.p + i); });
    rng(s.pr).forEach((i) => { h += LN(X(i) - 14, 136, X(i) + 14, 136, C.sand, 3) + TX(X(i), 158, '0', 's'); });
    if (s.tot) h += TX(this.width(s) - 52, 88, (this.value(s) < 0 ? '−' : '') + Math.abs(this.value(s)), 'h sun', 'data-part="total"');
    return SVG(this.width(s), 168, h); },
  ops: { add(s, a) { need(s.p + (a.pos || 0) <= 12 && s.n + (a.neg || 0) <= 12, 'zeropairs: at most 12 of each chip'); s.p += a.pos || 0; s.n += a.neg || 0; s.x = {}; }, pair(s, a) { const max = Math.min(s.p, s.n), n = a.n === undefined ? max : s.pr + a.n; need(n <= max, 'zeropairs.pair: there are not that many pairs to match'); s.pr = n; }, take(s, a) { need((a.pos || 0) <= s.p - s.pr && (a.neg || 0) <= s.n - s.pr, 'zeropairs.take: not that many loose chips'); s.p -= a.pos || 0; s.n -= a.neg || 0; s.x = {}; }, total(s, a) { s.tot = a.show !== false; }, clear(s) { s.pr = 0; } },
  knobs(s) { return [{ t: 'One more +', f() { if (s.p < 12) s.p++; } }, { t: 'One more −', f() { if (s.n < 12) s.n++; } }]; },
  tap: PICK.tap, picked: PICK.picked
});
