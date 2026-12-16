KIT.piece('determinant', {
  spec: { what: 'A 2 by 2 matrix with its two diagonals: multiply down, multiply up, then subtract. The answer is the determinant, and the piece can say whether the matrix has an inverse.', use: 'The determinant of a 2 by 2 matrix, when a matrix has an inverse, the determinant as how much area grows.', params: { a: '2 by 2 matrix: a list of two rows of whole numbers', name: 'a letter shown before it, like A (optional)' }, ops: { down: 'show: multiply down the main diagonal', up: 'show: multiply up the other diagonal', result: 'show: subtract to get the determinant (shows both diagonals)', inverse: 'show: say whether the matrix has an inverse', clear: '' }, parts: 'matrix, down, up, result, inverse', sample: { params: { a: [[2, 3], [1, 4]], name: 'A' }, ops: [{ op: 'down' }, { op: 'up' }, { op: 'result' }, { op: 'inverse' }] }, group: 'Algebra and functions', version: 1 },
  init(p) { const A = (p.a || [[2, 3], [1, 4]]).map((r) => r.map(Number)); need(A.length === 2 && A.every((r) => r.length === 2 && r.every((v) => Number.isInteger(v) && Math.abs(v) <= 99)), 'determinant: a is two rows of two whole numbers'); return { A, name: p.name ? String(p.name) : '', dn: false, upp: false, res: false, inv: false }; },
  det(s) { return s.A[0][0] * s.A[1][1] - s.A[0][1] * s.A[1][0]; },
  width() { return 600; },
  draw(s) { const A = s.A, n = (v) => v < 0 ? '(' + neg(v) + ')' : String(v), x0 = s.name ? 96 : 30, y0 = 50, cw = 70, ch = 60, cx = (c) => x0 + 10 + c * cw + cw / 2 - 5, cy = (r) => y0 + r * ch + ch / 2; let h = '';
    if (s.name) h += TX(50, y0 + ch + 10, s.name + ' =', 'b');
    h += `<g data-part="matrix"><path d="M${x0 + 10} ${y0}h-10v${2 * ch}h10M${x0 + 2 * cw + 10} ${y0}h10v${2 * ch}h-10" fill="none" stroke="${C.sand}" stroke-width="4" stroke-linejoin="round"/>`;
    if (s.dn) h += LN(cx(0) - 20, cy(0) - 20, cx(1) + 20, cy(1) + 20, C.orange, 6, 'stroke-linecap="round"');
    if (s.upp) h += LN(cx(1) + 20, cy(0) - 20, cx(0) - 20, cy(1) + 20, C.lime, 6, 'stroke-linecap="round"');
    rng(2).forEach((r) => rng(2).forEach((c) => { const main = r === c, on = main ? s.dn : s.upp; h += `<circle cx="${cx(c)}" cy="${cy(r)}" r="23" fill="${on ? (main ? C.orange : C.lime) : C.soft}"/>` + TX(cx(c), cy(r) + 9, neg(A[r][c]), 'b' + (on ? ' dk' : '')); }));
    h += '</g>';
    const tx = x0 + 2 * cw + 56, d = this.det(s), p1 = A[0][0] * A[1][1], p2 = A[0][1] * A[1][0];
    if (s.dn) h += `<g data-part="down">${TX(tx, 66, 'down: ' + n(A[0][0]) + ' × ' + n(A[1][1]) + ' = ' + neg(p1), 'l or')}</g>`;
    if (s.upp) h += `<g data-part="up">${TX(tx, 112, 'up: ' + n(A[0][1]) + ' × ' + n(A[1][0]) + ' = ' + neg(p2), 'l lm')}</g>`;
    if (s.res) h += `<g data-part="result">${TX(tx, 168, 'det = ' + neg(p1) + ' − ' + n(p2) + ' = ' + neg(d), 'l b sun')}</g>`;
    if (s.inv) h += `<g data-part="inverse">${TX(tx, 214, d ? neg(d) + ' is not 0: it has an inverse' : 'det is 0: no inverse', 'l s')}</g>`;
    return SVG(600, 236, h); },
  ops: { down(s, a) { s.dn = a.show !== false; }, up(s, a) { s.upp = a.show !== false; }, result(s, a) { s.res = a.show !== false; if (s.res) { s.dn = true; s.upp = true; } }, inverse(s, a) { s.inv = a.show !== false; if (s.inv) { s.res = true; s.dn = true; s.upp = true; } }, clear(s) { s.dn = false; s.upp = false; s.res = false; s.inv = false; } },
  value(s) { return this.det(s); }
});
