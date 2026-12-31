KIT.piece('beads', {
  spec: { what: 'A bead rack: rows of ten beads, five of one colour and five of another, that slide to the left.', use: 'Seeing numbers as five and some more, making ten, doubles, adding within 20.', params: { rows: '1 to 4 rows', left: 'list: how many beads start on the left in each row' }, ops: { slide: 'row, n (how many beads sit on the left)' }, knobs: 'one more or one less on each row; the value is the total on the left', parts: 'r<index>, total', sample: { params: { rows: 2, left: [5, 2] }, ops: [{ op: 'slide', row: 1, n: 5 }, { op: 'slide', row: 0, n: 8 }] }, group: 'Counting and number', version: 1 },
  init(p) { const rows = lim(p.rows || 2, 1, 4); return { left: rng(rows).map((i) => fits((p.left || [])[i] || 0, 0, 10, 'beads: left')) }; },
  width() { return 520; },
  draw(s) { let h = ''; s.left.forEach((n, r) => { const y = 30 + r * 54; h += `<g data-part="r${r}">` + LN(16, y, 504, y, C.sand, 5); rng(10).forEach((i) => { const x = i < n ? 34 + i * 34 : 486 - (9 - i) * 34; h += `<circle data-k="b${r}_${i}" cx="${x}" cy="${y}" r="16" fill="${i < 5 ? C.orange : C.cream}"/>`; }); h += '</g>'; }); return SVG(520, s.left.length * 54 + 50, h + TX(260, s.left.length * 54 + 36, this.value(s), 'b sun', 'data-part="total"')); },
  ops: { slide(s, a) { need(s.left[a.row || 0] !== undefined && a.n >= 0 && a.n <= 10, 'beads.slide: row or count out of range'); s.left[a.row || 0] = a.n; } },
  knobs(s) { return s.left.reduce((L, n, r) => { const pre = s.left.length > 1 ? 'Row ' + (r + 1) + ': ' : ''; return L.concat([{ t: pre + '+1', f() { s.left[r] = lim(s.left[r] + 1, 0, 10); } }, { t: pre + '−1', f() { s.left[r] = lim(s.left[r] - 1, 0, 10); } }]); }, []); },
  value(s) { return s.left.reduce((a, b) => a + b, 0); }
});
