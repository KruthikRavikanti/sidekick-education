KIT.piece('compositearea', {
  spec: { what: 'A shape built from rectangles and triangles on a grid, maybe with a rectangle cut out of it. The parts can be pulled apart, each part gets its area (a triangle is half of the box around it), and the piece adds the parts and takes away the hole.', use: 'Area of a shape made of rectangles and triangles, a shape with a piece cut out, why a triangle counts half, not counting a part twice.', params: { parts: 'list of 1 to 4 parts {kind: rect | tri | hole, x, y, w, h, wl, hl}, in grid squares from the top left. A tri has its base along the bottom from x to x + w and its tip at the top; apex is how far along the tip sits (default half way). wl and hl are texts for the width and the height. A hole is a rectangle cut out.', grid: 'false hides the grid' }, ops: { apart: 'show: pull the parts a little apart (a hole stays where it is)', box: 'show: draw the box around each triangle, to show it is half of that box', areas: 'show: write the area in each part and list the working beside the shape, each line in its part\'s colour', total: 'show: add the parts and take away any hole' }, parts: 'p<index>, list, total', sample: { params: { parts: [{ kind: 'tri', x: 0, y: 0, w: 6, h: 3, hl: '3' }, { kind: 'rect', x: 0, y: 3, w: 6, h: 4, wl: '6', hl: '4' }] }, ops: [{ op: 'apart' }, { op: 'box' }, { op: 'areas' }, { op: 'total' }] }, group: 'Geometry', version: 1 },
  init(p) {
    const P = (p.parts || []).map((q) => ({ kind: q.kind || 'rect', x: +q.x || 0, y: +q.y || 0, w: +q.w, h: +q.h, apex: q.apex === undefined ? +q.w / 2 : +q.apex, wl: q.wl === undefined ? '' : String(q.wl), hl: q.hl === undefined ? '' : String(q.hl) }));
    need(P.length >= 1 && P.length <= 4, 'compositearea: 1 to 4 parts');
    P.forEach((q) => { need(['rect', 'tri', 'hole'].indexOf(q.kind) >= 0, 'compositearea: kind is rect, tri or hole'); need(q.w > 0 && q.h > 0 && q.x >= 0 && q.y >= 0, 'compositearea: each part needs w and h above 0'); need(q.apex >= 0 && q.apex <= q.w, 'compositearea: apex is from 0 to w'); });
    need(P.some((q) => q.kind !== 'hole'), 'compositearea: at least one part that is not a hole');
    const W = Math.max.apply(null, P.map((q) => q.x + q.w)), H = Math.max.apply(null, P.map((q) => q.y + q.h)); need(W <= 14 && H <= 12, 'compositearea: at most 14 wide and 12 tall');
    return { P, W, H, grid: p.grid !== false, apart: false, box: false, areas: false, total: false };
  },
  area(q) { return q.kind === 'tri' ? q.w * q.h / 2 : q.w * q.h; },
  u(s) { return Math.min(44, 300 / s.W, 260 / s.H); },
  width(s) { return Math.round(30 + s.W * this.u(s) + 44 + 230); },
  draw(s) {
    const u = this.u(s), f = (v) => +v.toFixed(1), cols = [C.orange, C.lime, C.sun, C.tint], ox = 30, oy = 30 + 0.6 * u;
    const off = (q, i) => !s.apart || q.kind === 'hole' ? [0, 0] : q.kind === 'tri' ? [0, -0.6] : [0, 0];
    let h = '';
    if (s.grid) { let g = ''; rng(s.W + 1).forEach((c) => { g += LN(f(ox + c * u), oy, f(ox + c * u), f(oy + s.H * u), C.sand, 1); }); rng(s.H + 1).forEach((r) => { g += LN(ox, f(oy + r * u), f(ox + s.W * u), f(oy + r * u), C.sand, 1); }); h += `<g opacity=".28">${g}</g>`; }
    let k = 0;
    s.P.forEach((q, i) => {
      const d = off(q, i), x = ox + (q.x + d[0]) * u, y = oy + (q.y + d[1]) * u, w = q.w * u, ht = q.h * u, a = this.area(q);
      let g = `<g data-part="p${i}" data-k="p${i}${s.apart ? 'a' : ''}">`;
      if (q.kind === 'hole') g += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(ht)}" fill="${C.forest}" stroke="${C.cream}" stroke-width="3" stroke-dasharray="8 6"/>`;
      else if (q.kind === 'rect') g += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(ht)}" fill="${cols[k % 4]}" stroke="${C.forest}" stroke-width="2"/>`;
      else { if (s.box) g += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(ht)}" fill="none" stroke="${C.cream}" stroke-width="3" stroke-dasharray="7 6"/>`; g += `<polygon points="${f(x)},${f(y + ht)} ${f(x + w)},${f(y + ht)} ${f(x + q.apex * u)},${f(y)}" fill="${cols[k % 4]}" stroke="${C.forest}" stroke-width="2" stroke-linejoin="round"/>`; }
      if (q.kind !== 'hole') k += 1;
      if (q.kind === 'tri' && q.hl) g += LN(f(x + q.apex * u), f(y), f(x + q.apex * u), f(y + ht), C.cream, 3, 'stroke-dasharray="6 5"') + TX(f(x + q.apex * u + 8), f(y + ht / 2 + 8), q.hl, q.apex * u + 48 < w ? 'dk l' : 'sun l');
      if (q.kind === 'rect' && q.hl) g += TX(f(x + w + 10), f(y + ht / 2 + 8), q.hl, 'sun l');
      if (q.kind === 'rect' && q.wl) g += TX(f(x + w / 2), f(y + ht + 26), q.wl, 'sun');
      if (q.kind === 'tri' && q.wl) g += TX(f(x + w / 2), f(y + ht + 26), q.wl, 'sun');
      if (q.kind === 'hole' && q.wl) g += TX(f(x + w / 2), f(y + 24), q.wl, 'sun');
      if (q.kind === 'hole' && q.hl) g += TX(f(x + 10), f(y + ht / 2 + 8), q.hl, 'sun l');
      if (s.areas) { const tx = q.kind === 'tri' ? (q.hl ? x + (q.apex * u + w) / 2 : x + (2 * q.apex * u + w) / 3) : x + w / 2, ty = q.kind === 'tri' ? y + ht * (q.hl ? 0.84 : 0.7) + 10 : y + ht / 2 + 10; g += TX(f(tx), f(ty), (q.kind === 'hole' ? '−' : '') + fnum4(a), q.kind === 'hole' ? 'b sun' : 'b dk'); }
      h += g + '</g>';
    });
    const cx = ox + s.W * u + 44, tcl = ['or', 'lm', 'sun', ''];
    if (s.areas) { let l = '<g data-part="list">', j = 0; s.P.forEach((q, i) => { const a = fnum4(this.area(q)); l += TX(cx, 64 + i * 46, `${q.kind === 'tri' ? '½ × ' : ''}${fnum4(q.w)} × ${fnum4(q.h)} = ${a}`, 'b l ' + (q.kind === 'hole' ? '' : tcl[j % 4])); if (q.kind !== 'hole') j += 1; }); h += l + '</g>'; }
    if (s.total) { let t = '', sum = 0; s.P.forEach((q, i) => { const a = this.area(q); if (q.kind === 'hole') { sum -= a; t += ' − ' + fnum4(a); } else { sum += a; t += (t ? ' + ' : '') + fnum4(a); } }); const y = 64 + s.P.length * 46 + 4; h += `<g data-part="total">` + LN(cx, y - 18, cx + 200, y - 18, C.sand, 2) + TX(cx, y + 18, t + ' = ' + fnum4(+sum.toFixed(4)), 'b sun l') + '</g>'; }
    return SVG(this.width(s), Math.round(oy + s.H * u + 40), h);
  },
  ops: { apart(s, a) { s.apart = a.show !== false; }, box(s, a) { s.box = a.show !== false; }, areas(s, a) { s.areas = a.show !== false; }, total(s, a) { s.total = a.show !== false; } }
});
