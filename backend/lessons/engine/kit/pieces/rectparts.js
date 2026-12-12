KIT.piece('rectparts', {
  spec: { what: 'A shape made of rectangles on a grid, like an L or a T, that can be pulled apart into its rectangles.', use: 'Area of a shape made of rectangles, adding areas, splitting a shape in different ways.', params: { rects: 'list of {x, y, w, h} in grid squares (they should touch and not overlap)', labels: 'true writes each rectangle\'s side lengths once it is pulled apart' }, ops: { cut: 'show: pull the rectangles a little apart and colour them', areas: 'show: write the area inside each rectangle', total: 'show' }, taps: 'rects', parts: 'r<index>, total', sample: { params: { rects: [{ x: 0, y: 0, w: 3, h: 5 }, { x: 3, y: 3, w: 4, h: 2 }], labels: true }, ops: [{ op: 'cut' }, { op: 'areas' }, { op: 'total' }] }, group: 'Geometry', version: 1 },
  init(p) { const R = (p.rects || [{ x: 0, y: 0, w: 3, h: 2 }]).map((r) => ({ x: r.x || 0, y: r.y || 0, w: r.w, h: r.h })); need(R.length >= 1 && R.length <= 4 && R.every((r) => r.w >= 1 && r.h >= 1), 'rectparts: 1 to 4 rectangles'); const W = Math.max.apply(null, R.map((r) => r.x + r.w)), H = Math.max.apply(null, R.map((r) => r.y + r.h)); need(W <= 14 && H <= 10, 'rectparts: at most 14 wide and 10 tall'); return { R, W, H, labels: !!p.labels, cut: false, areas: false, total: false, x: {} }; },
  u(s) { return Math.min(40, 440 / s.W, 230 / s.H); },
  width(s) { return Math.round(s.W * this.u(s) + 70 + (s.total ? 110 : 0)); },
  draw(s) { const u = this.u(s), cols = [C.orange, C.sun, C.lime, C.cream], f = (v) => v.toFixed(1); let h = '';
    s.R.forEach((r, i) => { const g = s.cut ? 7 * i : 0, x = 34 + r.x * u + g, y = 26 + r.y * u + g * .5; h += `<g data-part="r${i}" data-k="r${i}" data-tap="rects:${i}"><rect x="${f(x)}" y="${f(y)}" width="${f(r.w * u)}" height="${f(r.h * u)}" fill="${s.cut ? cols[i] : C.orange}" stroke="${s.x[i] ? C.cream : C.forest}" stroke-width="${s.x[i] ? 5 : 2}"/>`;
      rng(r.w - 1).forEach((c) => { h += LN(f(x + (c + 1) * u), f(y), f(x + (c + 1) * u), f(y + r.h * u), C.forest, 1); }); rng(r.h - 1).forEach((c) => { h += LN(f(x), f(y + (c + 1) * u), f(x + r.w * u), f(y + (c + 1) * u), C.forest, 1); });
      if (s.areas) h += TX(f(x + r.w * u / 2), f(y + r.h * u / 2 + 8), r.w * r.h, 'b dk'); if (s.labels && s.cut) h += TX(f(x + r.w * u / 2), f(y - 6), r.w, 's sun') + TX(f(i ? x + r.w * u + 12 : x - 12), f(y + r.h * u / 2 + 5), r.h, 's sun'); h += '</g>'; });
    if (s.total) h += TX(s.W * u + 110, 60, s.R.reduce((a, r) => a + r.w * r.h, 0), 'b sun', 'data-part="total"') + TX(s.W * u + 110, 82, 'squares', 'xs');
    return SVG(this.width(s), Math.round(s.H * u + 56), h); },
  ops: { cut(s, a) { s.cut = a.show !== false; }, areas(s, a) { s.areas = a.show !== false; }, total(s, a) { s.total = a.show !== false; } },
  tap: PICK.tap, picked: PICK.picked
});
