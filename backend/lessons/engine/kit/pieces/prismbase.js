KIT.piece('prismbase', {
  spec: { what: 'A prism lying on its side: the base is the shape at each end, and the prism runs back from it. The piece can light the two bases, light one side face to show it is not a base, slice the prism into layers that each copy the base, and work out the volume as the base area times the length.', use: 'Volume of any right prism, finding the base (the matching ends, not a side face), volume as layers of the base, base area times height.', params: { base: 'tri | rect: the shape of the ends', B: 'the area of the base, as a number', len: 'the length (how far the prism runs back), 1 to 20', unit: 'like cm', lname: 'word for the length in the working (default length)' }, ops: { base: 'show: light both ends and name them the bases', side: 'show: light one side face and say it is not a base', layers: 'show: slice the prism into layers one unit thick, each a copy of the base (up to 20)', write: 'what: formula | plug | answer | none, the working beside the prism' }, parts: 'prism, bases, side, layers, work', sample: { params: { base: 'tri', B: 12, len: 10, unit: 'cm' }, ops: [{ op: 'base' }, { op: 'layers' }, { op: 'write', what: 'formula' }, { op: 'write', what: 'answer' }] }, group: 'Geometry', version: 1 },
  init(p) {
    const base = p.base || 'tri', B = +p.B, len = +p.len, unit = p.unit ? String(p.unit) : '', lname = p.lname ? String(p.lname) : 'length';
    need(base === 'tri' || base === 'rect', 'prismbase: base is tri or rect'); need(isFinite(B) && B > 0 && B <= 10000, 'prismbase: B is the base area, a number above 0'); need(isFinite(len) && len >= 1 && len <= 20, 'prismbase: len is 1 to 20'); need(lname.length <= 10 && unit.length <= 6, 'prismbase: a short lname and unit');
    return { base, B, len, unit, lname, bs: false, sd: false, ly: false, wr: 'none' };
  },
  width() { return 660; },
  draw(s) {
    const f = (v) => +v.toFixed(1), F = s.base === 'tri' ? [[44, 236], [196, 236], [104, 132]] : [[44, 236], [176, 236], [176, 140], [44, 140]], v = [196, -92], n = F.length;
    const cxF = F.reduce((a, q) => a + q[0], 0) / n, cyF = F.reduce((a, q) => a + q[1], 0) / n, add = (q, t) => [f(q[0] + v[0] * t), f(q[1] + v[1] * t)], pts = (L) => L.map((q) => q[0] + ',' + q[1]).join(' ');
    const sides = rng(n).map((i) => { const a = F[i], b = F[(i + 1) % n], mx = (a[0] + b[0]) / 2 - cxF, my = (a[1] + b[1]) / 2 - cyF, ex = b[0] - a[0], ey = b[1] - a[1]; let nx = ey, ny = -ex; if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; } return { a, b, vis: nx * v[0] + ny * v[1] > 0 }; });
    const vis = sides.filter((q) => q.vis), pick = vis.reduce((m, q) => (q.a[1] + q.b[1] < m.a[1] + m.b[1] ? q : m), vis[0]);
    const u = s.unit ? ' ' + s.unit : '', sq = s.unit ? ' sq ' + s.unit : '', cu = s.unit ? ' cubic ' + s.unit : ' cubic units';
    let h = '<g data-part="prism">' + `<polygon points="${pts(F.map((q) => add(q, 1)))}" fill="${C.tint}" stroke="${C.forest}" stroke-width="2"/>`;
    sides.forEach((q) => { if (!q.vis) return; const lit = s.sd && q === pick; h += `<polygon points="${pts([q.a, q.b, add(q.b, 1), add(q.a, 1)])}" fill="${lit ? C.lime : q === pick ? C.tint : C.sand}" stroke="${C.forest}" stroke-width="2" stroke-linejoin="round"${lit ? ' data-part="side" data-k="side"' : ''}/>`; });
    h += `<polygon points="${pts(F)}" fill="${s.bs ? C.sun : C.orange}" stroke="${C.forest}" stroke-width="2" stroke-linejoin="round"/></g>`;
    if (s.bs) h += `<g data-part="bases" data-k="bases"><polygon points="${pts(F.map((q) => add(q, 1)))}" fill="none" stroke="${C.sun}" stroke-width="4" stroke-dasharray="9 6" stroke-linejoin="round"/>` + TX(f(cxF), f(cyF - 4), 'base', 's dk') + TX(f(cxF), f(cyF + 22), fnum4(s.B) + sq, 'dk') + '</g>';
    if (s.sd) { const m = [(pick.a[0] + pick.b[0]) / 2 + v[0] / 2, (pick.a[1] + pick.b[1]) / 2 + v[1] / 2]; h += TX(f(m[0]), f(m[1] + 6), 'side face', 's dk'); }
    if (s.ly) { const L = Math.min(s.len, 20); let g = '<g data-part="layers" data-k="layers">'; rng(L - 1).forEach((j) => { const t = (j + 1) / L; vis.forEach((q) => { const a = add(q.a, t), b = add(q.b, t); g += LN(a[0], a[1], b[0], b[1], C.forest, 2); }); }); h += g + '</g>'; }
    const r = F[1], e = add(r, 1); h += TX(f((r[0] + e[0]) / 2 + 22), f((r[1] + e[1]) / 2 + 24), fnum4(s.len) + u, 'sun l');
    const W = { formula: [`V = base × ${s.lname}`], plug: [`V = base × ${s.lname}`, `V = ${fnum4(s.B)} × ${fnum4(s.len)}`], answer: [`V = base × ${s.lname}`, `V = ${fnum4(s.B)} × ${fnum4(s.len)}`, `V = ${fnum4(+(s.B * s.len).toFixed(4))}${cu}`], none: [] }[s.wr];
    if (W.length) { h += '<g data-part="work">'; W.forEach((t, i) => { h += TX(430, 80 + i * 44, t, i === 2 ? 'sun l' : 'l'); }); h += '</g>'; }
    return SVG(660, 270, h);
  },
  ops: { base(s, a) { s.bs = a.show !== false; }, side(s, a) { s.sd = a.show !== false; }, layers(s, a) { s.ly = a.show !== false; }, write(s, a) { need(['formula', 'plug', 'answer', 'none'].indexOf(a.what) >= 0, 'prismbase.write: formula, plug, answer or none'); s.wr = a.what; } }
});
