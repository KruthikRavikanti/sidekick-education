KIT.piece('circlewedges', {
  spec: { what: 'A circle cut into wedges like a pie, top half orange and bottom half lime. The wedges can be laid out in a row, pointing down and up in turn, so they make a bumpy rectangle: its long side is half the edge (pi times r) and its height is the radius. More wedges make it closer to a true rectangle.', use: 'Where the area of a circle comes from, why it is pi times r times r, how the edge and the area are linked.', params: { n: 'wedges: 8, 12, 16 or 24 (default 8)', r: 'text for the radius (default r)', value: 'a radius as a number, to work the area out with 3.14 (leave out to keep it in letters)' }, ops: { arrange: 'show: lay the wedges out in a row', more: 'n: cut into this many wedges', label: 'show: mark the radius, half the edge and the height', edge: 'show: light the edge of the circle and say it is 2 times pi times r', area: 'show: write the area as the long side times the height' }, parts: 'circle, row, labels, edge, area', sample: { params: { n: 8 }, ops: [{ op: 'label' }, { op: 'arrange' }, { op: 'more', n: 16 }, { op: 'area' }] }, group: 'Geometry', version: 1 },
  N: [8, 12, 16, 24],
  init(p) { const n = p.n === undefined ? 8 : +p.n, r = p.r === undefined ? 'r' : String(p.r); need(this.N.indexOf(n) >= 0, 'circlewedges: n is 8, 12, 16 or 24'); need(r.length >= 1 && r.length <= 8, 'circlewedges: r is a short text'); if (p.value !== undefined) need(isFinite(+p.value) && +p.value > 0 && +p.value <= 100, 'circlewedges: value is a radius from 0 to 100'); return { n, r, v: p.value === undefined ? null : +p.value, arr: false, lab: false, edge: false, area: false }; },
  width() { return 660; },
  draw(s) {
    const R = 84, cx = 108, cy = 132, t = 2 * Math.PI / s.n, f = (v) => +v.toFixed(1), at = (x, y, a, r) => [f(x + r * Math.cos(a)), f(y - r * Math.sin(a))];
    const wedge = (x, y, a0, a1, col) => { const p = at(x, y, a0, R), q = at(x, y, a1, R); return `<path d="M${f(x)} ${f(y)}L${p[0]} ${p[1]}A${R} ${R} 0 0 0 ${q[0]} ${q[1]}Z" fill="${col}" stroke="${C.forest}" stroke-width="2" stroke-linejoin="round"/>`; };
    let h = '<g data-part="circle">';
    if (!s.arr) rng(s.n).forEach((i) => { h += wedge(cx, cy, i * t, (i + 1) * t, i < s.n / 2 ? C.orange : C.lime); });
    else h += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.sand}" stroke-width="3" stroke-dasharray="8 7"/>`;
    if (s.edge) h += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.sun}" stroke-width="7" data-k="edge"/>` + TX(cx, cy + R + 34, 'edge = 2 × π × ' + s.r, 'sun', 'data-part="edge"');
    if (s.lab) h += LN(cx, cy, cx + R, cy, C.sun, 6, 'stroke-linecap="round"') + `<circle cx="${cx}" cy="${cy}" r="5" fill="${C.sun}"/>` + TX(cx + R / 2, cy - 12, s.r, 'b sun');
    h += '</g>';
    if (s.arr) {
      const c = 2 * R * Math.sin(t / 2), x0 = 250, top = 74, yb = top + R, ya = top + R * (1 - Math.cos(t / 2)), m = s.n / 2, end = x0 + c * (m + 0.5);
      h += '<g data-part="row" data-k="row' + s.n + '">';
      rng(m).forEach((k) => { const ax = x0 + c * (k + 0.5); h += wedge(ax, yb, Math.PI / 2 - t / 2, Math.PI / 2 + t / 2, C.orange); });
      rng(m).forEach((k) => { const ax = x0 + c * (k + 1), p = [f(ax - c / 2), f(yb)], q = [f(ax + c / 2), f(yb)]; h += `<path d="M${f(ax)} ${f(ya)}L${q[0]} ${q[1]}A${R} ${R} 0 0 1 ${p[0]} ${p[1]}Z" fill="${C.lime}" stroke="${C.forest}" stroke-width="2" stroke-linejoin="round"/>`; });
      h += TX(f((x0 + end) / 2), yb + 34, s.n >= 16 ? 'almost a rectangle' : 'a bumpy rectangle', '') + '</g>';
      if (s.lab) h += `<g data-part="labels">` + LN(x0, top - 14, f(x0 + c * m), top - 14, C.sun, 3) + LN(x0, top - 22, x0, top - 6, C.sun, 3) + LN(f(x0 + c * m), top - 22, f(x0 + c * m), top - 6, C.sun, 3) + TX(f(x0 + c * m / 2), top - 26, 'half the edge = π × ' + s.r, 'sun') + LN(f(end + 18), top, f(end + 18), yb, C.sun, 3) + TX(f(end + 34), f((top + yb) / 2 + 8), s.r, 'b sun l') + '</g>';
    }
    if (s.area) { const r = s.r; h += `<g data-part="area" data-k="area">` + TX(330, 250, `area = π × ${r} × ${r}`, 'b sun') + (s.v !== null ? TX(330, 284, `≈ 3.14 × ${fnum4(s.v)} × ${fnum4(s.v)} = ${fnum4(+(3.14 * s.v * s.v).toFixed(4))}`, 'sun') : '') + '</g>'; }
    return SVG(660, s.area && s.v !== null ? 296 : s.area ? 266 : 236, h);
  },
  ops: { arrange(s, a) { s.arr = a.show !== false; }, more(s, a) { need(PIECES.circlewedges.N.indexOf(+a.n) >= 0, 'circlewedges.more: n is 8, 12, 16 or 24'); s.n = +a.n; }, label(s, a) { s.lab = a.show !== false; }, edge(s, a) { s.edge = a.show !== false; }, area(s, a) { s.area = a.show !== false; } }
});
