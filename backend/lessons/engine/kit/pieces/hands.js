KIT.piece('hands', {
  spec: { what: 'Two hands holding up fingers.', use: 'Counting to ten, five and some more, finger patterns, adding within ten, how many more to make ten.', params: { up: 'how many fingers are up, 0 to 10', numbers: 'true shows the number' }, ops: { show: 'n: how many fingers are up', numbers: 'show' }, knobs: 'one more finger, one less; the value is how many are up', parts: 'left, right, total', sample: { params: { up: 3 }, ops: [{ op: 'show', n: 5 }, { op: 'show', n: 7 }, { op: 'numbers' }, { op: 'show', n: 10 }] }, group: 'Counting and number', version: 1 },
  init(p) { return { up: fits(p.up || 0, 0, 10, 'hands: up'), numbers: !!p.numbers }; },
  width() { return 420; },
  hand(s, x0, from, name) { const hts = [52, 78, 88, 78, 60]; let h = `<g data-part="${name}"><rect x="${x0}" y="120" width="130" height="82" rx="26" fill="${C.cream}"/>`; rng(5).forEach((i) => { const up = s.up > from + i, ht = up ? hts[i] : 14; h += `<rect data-k="f${from + i}${up ? 'u' : 'd'}" x="${x0 + 6 + i * 25}" y="${132 - ht}" width="19" height="${ht + 12}" rx="9.5" fill="${up ? C.orange : C.cream}"/>`; }); return h + '</g>'; },
  draw(s) { return SVG(420, 216, this.hand(s, 40, 0, 'left') + this.hand(s, 250, 5, 'right') + (s.numbers ? TX(210, 80, s.up, 'h sun', 'data-part="total"') : '')); },
  ops: { show(s, a) { need(a.n >= 0 && a.n <= 10, 'hands.show: 0 to 10'); s.up = a.n; }, numbers(s, a) { s.numbers = a.show !== false; } },
  knobs(s) { return [{ t: 'One more', f() { s.up = lim(s.up + 1, 0, 10); } }, { t: 'One less', f() { s.up = lim(s.up - 1, 0, 10); } }]; },
  value(s) { return s.up; }
});
