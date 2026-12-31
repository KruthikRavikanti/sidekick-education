KIT.piece('revolve', {
  spec: { what: 'A flat shape standing against an up-and-down line, which spins all the way round that line. The faint path it sweeps shows the solid it makes: a rectangle makes a cylinder, a right triangle spun on a leg makes a cone, and a half circle makes a sphere.', use: 'Solids of revolution, naming the solid a flat shape sweeps out when it spins round a line, linking flat shapes to cylinders, cones and spheres.', params: { shape: 'rectangle | triangle | half circle', w: 'how far the shape reaches from the line, 1 to 4 (default 3); 2.5 at most for a half circle', h: 'how tall it is, 1 to 5 (default 4); a half circle uses w for its radius' }, ops: { spin: 'show: sweep the shape round the line and draw the solid it makes', name: 'show: write the solid\'s name', clear: 'back to the flat shape' }, parts: 'shape, axis, solid', sample: { params: { shape: 'triangle' }, ops: [{ op: 'spin' }, { op: 'name' }] }, group: 'Geometry', version: 1 },
  NAMES: { rectangle: 'cylinder', triangle: 'cone', 'half circle': 'sphere' },
  init(p) { const shape = p.shape || 'rectangle'; need(this.NAMES[shape], 'revolve: shape is rectangle, triangle or half circle'); const w = p.w === undefined ? 3 : +p.w, h = p.h === undefined ? 4 : +p.h; need(w >= 1 && w <= 4 && h >= 1 && h <= 5, 'revolve: w from 1 to 4 and h from 1 to 5'); need(shape !== 'half circle' || w <= 2.5, 'revolve: a half circle needs w of 2.5 or less'); return { shape, w, h, sp: false, nm: false }; },
  width() { return 560; },
  draw(s) {
    const u = 44, ax = 220, base = 250, W = s.w * u, H = s.shape === 'half circle' ? s.w * u : s.h * u, top = s.shape === 'half circle' ? base - 2 * H : base - H, ry = Math.max(10, W * 0.22);
    let flat = '';
    if (s.shape === 'rectangle') flat = `<rect x="${ax}" y="${top}" width="${W}" height="${H}" fill="${C.orange}"/>`;
    else if (s.shape === 'triangle') flat = `<polygon points="${ax},${top} ${ax},${base} ${ax + W},${base}" fill="${C.orange}"/>`;
    else flat = `<path d="M${ax} ${base} A${W} ${W} 0 0 0 ${ax} ${base - 2 * W} Z" fill="${C.orange}"/>`;
    let solid = '';
    if (s.sp) {
      const dash = `fill="none" stroke="${C.lime}" stroke-width="3"`, back = `fill="none" stroke="${C.lime}" stroke-width="3" stroke-dasharray="7 6"`;
      if (s.shape === 'rectangle') solid = `<path d="M${ax - W} ${base} A${W} ${ry} 0 0 0 ${ax + W} ${base}" ${dash}/><path d="M${ax - W} ${base} A${W} ${ry} 0 0 1 ${ax + W} ${base}" ${back}/><ellipse cx="${ax}" cy="${top}" rx="${W}" ry="${ry}" ${dash}/>${LN(ax - W, top, ax - W, base, C.lime, 3)}${LN(ax + W, top, ax + W, base, C.lime, 3)}`;
      else if (s.shape === 'triangle') solid = `<path d="M${ax - W} ${base} A${W} ${ry} 0 0 0 ${ax + W} ${base}" ${dash}/><path d="M${ax - W} ${base} A${W} ${ry} 0 0 1 ${ax + W} ${base}" ${back}/>${LN(ax, top, ax - W, base, C.lime, 3)}${LN(ax, top, ax + W, base, C.lime, 3)}`;
      else solid = `<circle cx="${ax}" cy="${base - W}" r="${W}" ${dash}/><ellipse cx="${ax}" cy="${base - W}" rx="${W}" ry="${ry}" ${back}/>`;
      solid += `<path d="M${ax + W * 0.55} ${top - 14} a${W * 0.55} 10 0 1 1 -14 3" fill="none" stroke="${C.sun}" stroke-width="3"/><polygon points="${ax + W * 0.55 - 14},${top - 11} ${ax + W * 0.55 - 26},${top - 8} ${ax + W * 0.55 - 18},${top - 1}" fill="${C.sun}"/>`;
    }
    const axis = `<g data-part="axis">${LN(ax, top - 30, ax, base + 24, C.sun, 3, 'stroke-dasharray="10 7"')}</g>`;
    const name = s.nm ? TX(470, 160, this.NAMES[s.shape], 'b sun') : '';
    const from = TX(280, 306, s.shape + ' spun round the line', 's');
    return SVG(560, 320, `<g data-part="solid">${solid}</g><g data-part="shape">${flat}</g>${axis}${s.sp ? from : ''}${name}`);
  },
  ops: { spin(s, a) { s.sp = a.show !== false; }, name(s, a) { s.nm = a.show !== false; if (s.nm) s.sp = true; }, clear(s) { s.sp = false; s.nm = false; } }
});
