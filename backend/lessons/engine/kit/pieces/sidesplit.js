KIT.piece('sidesplit', {
  spec: { what: 'A triangle cut by a line parallel to its bottom side. The cut splits the two slanted sides into a top part and a bottom part, each labelled. The piece can mark the parallel lines, shade the small triangle on top, light the parts of one side, and write the proportion top over bottom on each side.', use: 'The side-splitter (triangle proportionality) theorem, a line parallel to one side of a triangle, finding a missing part with a proportion, why the small triangle on top is similar to the whole.', params: { left: '[top part, bottom part] on the left side: numbers or short texts like "x"', right: '[top part, bottom part] on the right side', t: 'where the cut sits, 0.25 to 0.6 of the way down (default: worked out from the numbers)' }, ops: { cut: 'show: draw the parallel cut with arrow marks on it and on the bottom side', small: 'show: shade the small triangle above the cut', color: 'side: left | right | none: light both parts of one side', ratio: 'show: write top ÷ bottom on the left = top ÷ bottom on the right', clear: 'back to the plain triangle' }, parts: 'tri, cut, small, left, right, ratio', sample: { params: { left: [3, 6], right: [4, 'x'] }, ops: [{ op: 'cut' }, { op: 'color', side: 'left' }, { op: 'ratio' }] }, group: 'Geometry', version: 1 },
  init(p) {
    const L = list(p.left).map(String), R = list(p.right).map(String); need(L.length === 2 && R.length === 2 && L.concat(R).every((v) => v.length >= 1 && v.length <= 5), 'sidesplit: left and right are [top, bottom], each 1 to 5 letters');
    const num = (a) => a.every((v) => /^\d+(\.\d+)?$/.test(v)) ? +a[0] / (+a[0] + +a[1]) : null; let t = p.t !== undefined ? +p.t : num(L) !== null ? num(L) : num(R) !== null ? num(R) : 0.4; t = lim(t, 0.25, 0.6);
    if (num(L) !== null && num(R) !== null) need(Math.abs(num(L) - num(R)) < 1e-9, 'sidesplit: with every part known, top ÷ whole must match on both sides');
    return { L, R, t, ct: false, sm: false, col: 'none', rt: false };
  },
  width() { return 560; },
  draw(s) {
    const A = [280, 36], B = [80, 262], Cc = [480, 262], at = (P, Q, f) => [+(P[0] + (Q[0] - P[0]) * f).toFixed(1), +(P[1] + (Q[1] - P[1]) * f).toFixed(1)], D = at(A, B, s.t), E = at(A, Cc, s.t);
    const side = (k) => s.col === k ? C.sun : C.sand, cls = (k) => s.col === k ? 'b sun' : 'b';
    const arrow = (P, Q) => { const m = at(P, Q, 0.5); return `<path d="M${m[0] - 8} ${m[1] - 7}L${m[0] + 4} ${m[1]}L${m[0] - 8} ${m[1] + 7}" fill="none" stroke="${C.lime}" stroke-width="3" stroke-linecap="round"/>`; };
    let h = `<g data-part="tri"><polygon points="${A} ${B} ${Cc}" fill="${C.soft}"/></g>`;
    if (s.sm) h += `<g data-part="small"><polygon points="${A} ${D} ${E}" fill="${C.orange}" opacity="0.55"/></g>`;
    h += `<g data-part="left">${LN(A[0], A[1], D[0], D[1], side('left'), 5)}${LN(D[0], D[1], B[0], B[1], side('left'), 5)}${TX(+((A[0] + D[0]) / 2 - 22).toFixed(1), +((A[1] + D[1]) / 2 + 4).toFixed(1), s.L[0], (cls('left')) + ' r')}${TX(+((D[0] + B[0]) / 2 - 22).toFixed(1), +((D[1] + B[1]) / 2 + 4).toFixed(1), s.L[1], (cls('left')) + ' r')}</g>`;
    h += `<g data-part="right">${LN(A[0], A[1], E[0], E[1], side('right'), 5)}${LN(E[0], E[1], Cc[0], Cc[1], side('right'), 5)}${TX(+((A[0] + E[0]) / 2 + 22).toFixed(1), +((A[1] + E[1]) / 2 + 4).toFixed(1), s.R[0], (cls('right')) + ' l')}${TX(+((E[0] + Cc[0]) / 2 + 22).toFixed(1), +((E[1] + Cc[1]) / 2 + 4).toFixed(1), s.R[1], (cls('right')) + ' l')}</g>`;
    h += LN(B[0], B[1], Cc[0], Cc[1], C.sand, 5);
    if (s.ct) h += `<g data-part="cut">${LN(D[0], D[1], E[0], E[1], C.lime, 5)}${arrow(D, E)}${arrow(B, Cc)}</g>`;
    [A, B, Cc].forEach((P) => { h += `<circle cx="${P[0]}" cy="${P[1]}" r="5" fill="${C.sand}"/>`; }); if (s.ct) [D, E].forEach((P) => { h += `<circle cx="${P[0]}" cy="${P[1]}" r="5" fill="${C.lime}"/>`; });
    if (s.rt) h += `<g data-part="ratio" data-k="ratio">${TX(280, 306, s.L[0] + '/' + s.L[1] + ' = ' + s.R[0] + '/' + s.R[1], 'b sun')}</g>`;
    return SVG(560, 320, h);
  },
  ops: { cut(s, a) { s.ct = a.show !== false; }, small(s, a) { s.sm = a.show !== false; if (s.sm) s.ct = true; }, color(s, a) { need(['left', 'right', 'none'].indexOf(a.side) >= 0, 'sidesplit.color: side is left, right or none'); s.col = a.side; }, ratio(s, a) { s.rt = a.show !== false; }, clear(s) { s.ct = false; s.sm = false; s.col = 'none'; s.rt = false; } }
});
