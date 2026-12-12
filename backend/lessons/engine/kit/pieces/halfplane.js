KIT.piece('halfplane', {
  spec: { what: 'A line that splits a grid in two, for an inequality such as y > 2x − 1. A test point is put into the inequality by the piece, which says whether it holds and shades the side that works. The line is solid when points on it count and dashed when they do not.',
    use: 'Graphing a linear inequality in two variables, choosing a test point, why one whole side is the answer, solid and dashed boundary lines, getting ready for systems of inequalities.',
    params: { m: 'slope of the line: a whole number or a fraction like "1/2"', b: 'where it crosses the y axis', sign: '> < ≥ or ≤ (">=" and "<=" work too)', points: 'up to 6 test points [x, y] with whole numbers from −6 to 6' },
    ops: { test: 'i: put test point i into the inequality and say whether it holds (leave i out to use the point the kid tapped)', shade: 'show: shade the side where the inequality holds', clear: 'take the test and the shading away' },
    taps: 'points', parts: 'line, shade, point<index>, test',
    sample: { params: { m: 2, b: -1, sign: '>', points: [[0, 0], [3, 1], [-2, 4]] }, ops: [{ op: 'test', i: 0 }, { op: 'shade' }, { op: 'test', i: 1 }] }, group: 'Algebra and functions' },
  init(p) { const sign = { '>=': '≥', '<=': '≤' }[p.sign] || String(p.sign || '>'); need(['>', '<', '≥', '≤'].indexOf(sign) >= 0, 'halfplane: sign is > < ≥ or ≤');
    const pts = (p.points || [[0, 0], [3, 1], [-2, 4]]).map((q) => [+q[0], +q[1]]); need(pts.length >= 1 && pts.length <= 6 && pts.every((q) => Number.isInteger(q[0]) && Number.isInteger(q[1]) && Math.abs(q[0]) <= 6 && Math.abs(q[1]) <= 6), 'halfplane: 1 to 6 test points with whole numbers from −6 to 6');
    return { m: RAT.of(p.m === undefined ? 1 : p.m), b: RAT.of(p.b === undefined ? 0 : p.b), sign, pts, t: null, pk: null, sh: false }; },
  /* the right-hand side at x, as an exact fraction, and whether a point makes the inequality true */
  rhs(s, x) { return RAT.add(RAT.mul(s.m, [x, 1]), s.b); },
  holds(s, q) { const r = PIECES.halfplane.rhs(s, q[0]), d = q[1] * r[1] - r[0]; return s.sign === '>' ? d > 0 : s.sign === '<' ? d < 0 : s.sign === '≥' ? d >= 0 : d <= 0; },
  rule(s) { return LINEEQ(s.m, s.b).replace('=', s.sign); },
  width() { return 640; },
  draw(s) { const P = PIECES.halfplane, u = 21, G = AXES(8, 8, u, -6, 6, -6, 6, 2), X = G.X, Y = G.Y, f = (x) => RAT.val(s.m) * x + RAT.val(s.b), strict = s.sign === '>' || s.sign === '<', up = s.sign === '>' || s.sign === '≥'; let h = G.h;
    if (s.sh) { const px = (x) => ((x + 6) * u).toFixed(1), py = (y) => ((6 - y) * u).toFixed(1), far = up ? 60 : -60; h += `<svg data-part="shade" x="8" y="8" width="${12 * u}" height="${12 * u}"><polygon points="${px(-6)},${py(f(-6))} ${px(6)},${py(f(6))} ${px(6)},${py(far)} ${px(-6)},${py(far)}" fill="${C.lime}" opacity=".3"/></svg>`; }
    h += `<g data-part="line" data-k="line">` + PLOT(8, 8, u, -6, 6, -6, 6, f, C.sand, strict ? 'stroke-dasharray="9 7"' : '') + '</g>';
    s.pts.forEach((q, i) => { const on = s.t === i || s.pk === i; h += `<g data-part="point${i}" data-tap="points:${i}"><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="15" fill="rgba(0,0,0,0)"/><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="${on ? 9 : 7}" fill="${on ? C.orange : C.sun}" stroke="${C.forest}" stroke-width="2"/></g>`; });
    h += `<text x="290" y="44" class="kt b l">${esc(P.rule(s))}</text>`;
    if (s.t !== null) { const q = s.pts[s.t], r = P.rhs(s, q[0]), ok = P.holds(s, q); h += `<g data-part="test"><text x="290" y="92" class="kt l or">test (${neg(q[0])}, ${neg(q[1])})</text><text x="290" y="132" class="kt l">${neg(q[1])} ${esc(s.sign)} ${RAT.str(s.m)} × ${neg(q[0])} ${s.b[0] < 0 ? '−' : '+'} ${RAT.str([Math.abs(s.b[0]), s.b[1]])}</text><text x="290" y="176" class="kt b l sun">${neg(q[1])} ${esc(s.sign)} ${RAT.str(r)} is ${ok ? 'true' : 'not true'}</text>`
      + (s.sh ? `<text x="290" y="216" class="kt l lm">${ok ? 'this point is on the shaded side' : 'this point is on the other side'}</text>` : '') + '</g>'; }
    return SVG(640, 270, h); },
  ops: { test(s, a) { const i = a.i === undefined ? s.pk : +a.i; need(i !== null && s.pts[i], 'halfplane.test: no such test point'); s.t = i; s.pk = null; }, shade(s, a) { s.sh = a.show !== false; }, clear(s) { s.t = null; s.pk = null; s.sh = false; } },
  tap(s, group, i) { if (s.pts[i]) s.pk = s.pk === i ? null : i; },
  picked(s) { return s.pk === null ? [] : [s.pk]; }
});
