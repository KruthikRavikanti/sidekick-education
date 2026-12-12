KIT.piece('tally', {
  spec: { what: 'Tally marks in bundles of five, one row per thing counted.', use: 'Counting by fives, recording data, reading a tally chart.', params: { rows: 'list of {label, n}' }, ops: { add: 'row, n', set: 'row, n' }, parts: 'r<index>', sample: { params: { rows: [{ label: 'Red', n: 7 }, { label: 'Blue', n: 4 }] }, ops: [{ op: 'add', row: 1, n: 3 }, { op: 'set', row: 0, n: 12 }] }, group: 'Data and chance', version: 1 },
  init(p) { return { rows: (p.rows || [{ label: '', n: 0 }]).map((r) => ({ label: r.label || '', n: r.n || 0 })) }; },
  width() { return 470; },
  draw(s) { let h = ''; s.rows.forEach((r, ri) => { const y = 10 + ri * 58; h += `<g data-part="r${ri}">` + TX(100, y + 32, r.label, 'r'); rng(r.n).forEach((i) => { const b = Math.floor(i / 5), j = i % 5, x = 122 + b * 62 + j * 11; h += j < 4 ? LN(x, y + 6, x, y + 42, C.sand, 4, `data-k="t${ri}_${i}"`) : LN(x - 52, y + 38, x - 4, y + 10, C.sun, 4, `data-k="t${ri}_${i}"`); }); h += TX(448, y + 32, r.n, 'sun') + '</g>'; }); return SVG(470, s.rows.length * 58 + 10, h); },
  ops: { add(s, a) { const r = s.rows[a.row || 0]; need(r, 'tally.add: no such row'); r.n += a.n || 1; need(r.n <= 25, 'tally: at most 25 in a row'); }, set(s, a) { need(s.rows[a.row || 0] && a.n >= 0 && a.n <= 25, 'tally.set: row or count out of range'); s.rows[a.row || 0].n = a.n; } }
});
