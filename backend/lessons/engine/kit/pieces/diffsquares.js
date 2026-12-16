KIT.piece('diffsquares', {
  spec: { what: 'The picture behind a² − b² = (a + b)(a − b). A square of side a has a small square of side b cut from its corner. The L-shape left over is cut into two strips, and one strip slides round to make a long rectangle a + b long and a − b tall, with the same area.', use: 'Factoring a difference of two squares, why a² − b² = (a + b)(a − b), seeing x⁴ − y⁴ or 9a² − 16 as a difference of squares, mental tricks like 21 × 19 = 20² − 1².', params: { a: 'the big side, 3 to 10 (sets the drawing)', b: 'the small side, 1 to a − 1', la: 'label for a, like "x" or "3a" (default the number)', lb: 'label for b, like "y" or "4"' }, ops: { cut: 'show: cut the small square out of the corner', split: 'show: mark the two strips', move: 'show: slide one strip round to make the long rectangle', write: 'show: write a² − b² = (a + b)(a − b) with the labels' }, parts: 'shape, corner, strips, rect, eq', sample: { params: { a: 6, b: 2, la: 'a', lb: 'b' }, ops: [{ op: 'cut' }, { op: 'split' }, { op: 'move' }, { op: 'write' }] }, group: 'Algebra and functions', version: 1 },
  init(p) {
    const a = +p.a, b = +p.b; need(a >= 3 && a <= 10 && b >= 1 && b <= a - 1, 'diffsquares: a from 3 to 10, b from 1 to a − 1');
    return { a, b, la: p.la === undefined ? fnum(a) : String(p.la), lb: p.lb === undefined ? fnum(b) : String(p.lb), ct: false, sp: false, mv: false, eq: false };
  },
  width() { return 560; },
  sq(t) { return /^([a-z]|\d+)$/.test(t) ? t + '²' : '(' + t + ')²'; },
  draw(s) {
    const a = s.a, b = s.b, d = a - b, u = Math.min(380 / (a + b), 206 / a), ox = +((560 - (a + b) * u) / 2).toFixed(1), oy = 40, X = (x) => +(ox + x * u).toFixed(1), Y = (y) => +(oy + y * u).toFixed(1);
    const R = (x, y, w, h, fill, more) => `<rect x="${X(x)}" y="${Y(y)}" width="${(w * u).toFixed(1)}" height="${(h * u).toFixed(1)}" fill="${fill}" ${more || ''}/>`;
    const wrap = (t) => /[+−-]/.test(t) ? '(' + t + ')' : t, amb = s.la + ' − ' + wrap(s.lb), apb = s.la + ' + ' + wrap(s.lb);
    let h = '<g data-part="shape">';
    if (!s.mv) {
      if (!s.ct) h += R(0, 0, a, a, C.orange);
      else {
        h += R(0, 0, a, d, s.sp ? C.orange : C.orange) + R(0, d, d, b, s.sp ? C.lime : C.orange);
        h += `<g data-part="corner">${R(d, d, b, b, 'none', `stroke="${C.sand}" stroke-width="3" stroke-dasharray="7 6"`)}${TX((X(d) + X(a)) / 2, (Y(d) + Y(a)) / 2 + 7, this.sq(s.lb), '')}</g>`;
        if (s.sp) h += LN(X(0), Y(d), X(d), Y(d), C.forest, 4);
      }
      h += TX((X(0) + X(a)) / 2, Y(0) - 10, s.la, 'sun') + `<text x="${X(0) - 10}" y="${(Y(0) + Y(a)) / 2 + 5}" class="kt r sun">${esc(s.la)}</text>`;
      if (s.ct) h += `<text x="${X(a) + 10}" y="${(Y(d) + Y(a)) / 2 + 5}" class="kt l sun">${esc(s.lb)}</text>` + TX((X(d) + X(a)) / 2, Y(a) + 24, s.lb, 'sun');
      if (s.sp) h += `<text x="${X(a) + 10}" y="${(Y(0) + Y(d)) / 2 + 5}" class="kt l lm">${esc(amb)}</text>`;
      if (!s.ct) h += TX((X(0) + X(a)) / 2, (Y(0) + Y(a)) / 2 + 9, this.sq(s.la), 'b dk');
    } else {
      h += `<g data-part="rect">${R(0, 0, a, d, C.orange)}${R(a, 0, b, d, C.lime)}${LN(X(a), Y(0), X(a), Y(d), C.forest, 4)}</g>`;
      h += TX((X(0) + X(a + b)) / 2, Y(0) - 10, apb, 'sun') + `<text x="${X(a + b) + 10}" y="${(Y(0) + Y(d)) / 2 + 5}" class="kt l sun">${esc(amb)}</text>` + TX((X(0) + X(a)) / 2, Y(d) + 24, s.la, '') + TX((X(a) + X(a + b)) / 2, Y(d) + 24, s.lb, '');
    }
    h += '</g>';
    if (s.eq) h += `<g data-part="eq">${TX(280, 302, this.sq(s.la) + ' − ' + this.sq(s.lb) + ' = (' + apb + ')(' + amb + ')', 'b sun')}</g>`;
    return SVG(560, 318, h);
  },
  ops: {
    cut(s, a) { s.ct = a.show !== false; },
    split(s, a) { s.sp = a.show !== false; if (s.sp) s.ct = true; },
    move(s, a) { s.mv = a.show !== false; if (s.mv) { s.ct = true; s.sp = true; } },
    write(s, a) { s.eq = a.show !== false; }
  }
});
