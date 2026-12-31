KIT.piece('altitude', {
  spec: { what: 'A right triangle with legs in the ratio 3 to 4. A line from the square corner meets the long side at a right angle and cuts the triangle into two smaller right triangles. The piece pulls the three triangles apart and turns them to face the same way, so you can see they are the same shape in three sizes, and marks the matching angle in each.', use: 'The altitude to the hypotenuse, the three similar right triangles inside a right triangle, proving the Pythagorean theorem with similar triangles, geometric mean.', params: { labels: '{a, b, c}: texts for the short leg, long leg and longest side of the big triangle (default 3, 4, 5)' }, ops: { altitude: 'show: draw the line from the square corner to the longest side', pull: 'show: pull the three triangles apart, side by side, all facing the same way', angles: 'show: mark the matching angle in each triangle', clear: 'back to the plain triangle' }, parts: 'big, alt, small, mid, whole', sample: { params: {}, ops: [{ op: 'altitude' }, { op: 'pull' }, { op: 'angles' }] }, group: 'Geometry', version: 1 },
  init(p) { const L = p.labels || {}; need(typeof L === 'object' && Object.keys(L).every((k) => 'abc'.indexOf(k) >= 0 && k.length === 1) && Object.values(L).every((v) => String(v).length <= 6), 'altitude: labels is {a, b, c}, each 6 letters or fewer'); return { a: L.a === undefined ? '3' : String(L.a), b: L.b === undefined ? '4' : String(L.b), c: L.c === undefined ? '5' : String(L.c), al: false, pl: false, an: false }; },
  width() { return 640; },
  draw(s) {
    const u = 40, Cx = 40, Cy = 250, Bp = [Cx, Cy - 3 * u], Ap = [Cx + 4 * u, Cy], Hp = [+(Cx + 4 * u * 9 / 25).toFixed(1), +(Cy - 3 * u * 16 / 25).toFixed(1)];
    const col = [C.sun, C.lime, C.orange], arcAt = (P, dirA, dirB, r, colr) => { const e1 = [P[0] + r * Math.cos(dirA), P[1] - r * Math.sin(dirA)], e2 = [P[0] + r * Math.cos(dirB), P[1] - r * Math.sin(dirB)]; return `<path d="M${e1[0].toFixed(1)} ${e1[1].toFixed(1)}A${r} ${r} 0 0 ${dirB > dirA ? 0 : 1} ${e2[0].toFixed(1)} ${e2[1].toFixed(1)}" fill="none" stroke="${colr}" stroke-width="4"/>`; };
    const big = `${Cx},${Cy} ${Bp} ${Ap}`, sq = (x, y, dx, dy) => `<path d="M${x + dx * 14} ${y}L${x + dx * 14} ${y + dy * 14}L${x} ${y + dy * 14}" fill="none" stroke="${C.sand}" stroke-width="2"/>`;
    let h = `<g data-part="big"><polygon points="${big}" fill="${C.soft}"/></g>`;
    if (s.pl) h += `<polygon points="${Cx},${Cy} ${Bp} ${Hp}" fill="${col[0]}"/><polygon points="${Cx},${Cy} ${Hp} ${Ap}" fill="${col[1]}"/>${LN(Cx, Cy, Hp[0], Hp[1], C.forest, 3)}`;
    h += `<polygon points="${big}" fill="none" stroke="${C.sand}" stroke-width="4" stroke-linejoin="round"/>${sq(Cx, Cy, 1, -1)}`;
    h += TX(Cx - 14, Cy - 1.5 * u + 6, s.a, ('b') + ' r') + TX(Cx + 2 * u, Cy + 28, s.b, 'b') + TX(Cx + 2 * u + 16, Cy - 1.5 * u - 10, s.c, ('b') + ' l');
    if (s.al) { const dx = (Ap[0] - Bp[0]) / (5 * u), dy = (Ap[1] - Bp[1]) / (5 * u); h += `<g data-part="alt">${LN(Cx, Cy, Hp[0], Hp[1], C.cream, 4, 'stroke-dasharray="8 6"')}<path d="M${(Hp[0] - dx * 12).toFixed(1)} ${(Hp[1] - dy * 12).toFixed(1)}l${(-dy * 12).toFixed(1)} ${(dx * 12).toFixed(1)}l${(dx * 12).toFixed(1)} ${(dy * 12).toFixed(1)}" fill="none" stroke="${C.sand}" stroke-width="2"/></g>`; }
    if (s.an && !s.pl) h += arcAt(Ap, Math.PI - Math.atan2(3, 4), Math.PI, 30, C.orange);
    if (s.pl) {
      const t = 38, bases = [[240, 0.6], [346, 0.8], [481, 1]];
      ['small', 'mid', 'whole'].forEach((nm, i) => { const [x0, k] = bases[i], w = 4 * k * t * 1.0, hh = 3 * k * t, y0 = Cy; h += `<g data-part="${nm}"><polygon points="${x0},${y0} ${x0},${(y0 - hh).toFixed(1)} ${(x0 + w).toFixed(1)},${y0}" fill="${col[i]}"/>${sq(x0, y0, 1, -1)}${TX(+(x0 + w / 2).toFixed(1), y0 + 26, i === 2 ? 'big' : i === 0 ? 'small' : 'middle', 's')}`; if (s.an) h += arcAt([x0 + w, y0], Math.PI - Math.atan2(3, 4), Math.PI, 24, C.forest); h += '</g>'; });
      h += TX(436, 80, 'same shape, three sizes', 'b sun');
    }
    return SVG(640, 290, h);
  },
  ops: { altitude(s, a) { s.al = a.show !== false; }, pull(s, a) { s.pl = a.show !== false; if (s.pl) s.al = true; }, angles(s, a) { s.an = a.show !== false; }, clear(s) { s.al = false; s.pl = false; s.an = false; } }
});
