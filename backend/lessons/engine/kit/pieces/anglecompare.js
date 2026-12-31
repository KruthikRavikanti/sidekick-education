KIT.piece('anglecompare', {
  spec: { what: 'Two angles side by side, each with its own size and its own side length, named A and B. The sides can stretch or shrink while the opening stays the same, and the two angles can be stacked on one corner to see which opens wider.', use: 'What makes an angle bigger: the opening, not the length of its sides. Comparing two angles by stacking them.', params: { angles: 'two angles, each {deg: 10 to 150, len: long | short | a number from 0.35 to 1}', names: 'two names (default ["A", "B"])' }, ops: { stretch: { i: 'which angle', len: 'long | short | a number from 0.35 to 1: new side length (the opening stays the same)' }, stack: { show: 'put both angles on one corner to compare (false puts them back side by side)' }, color: { i: 'one angle', style: 'sun | lime | orange | none: colors its opening' } }, parts: 'a<index>', taps: 'angles (in a tap turn, right is the angle\'s index)', sample: { params: { angles: [{ deg: 40, len: 'long' }, { deg: 90, len: 'short' }] }, ops: [{ op: 'stretch', i: 1, len: 'long' }, { op: 'stretch', i: 1, len: 'short' }, { op: 'stack' }, { op: 'color', i: 1, style: 'lime' }] }, group: 'Geometry', version: 1 },
  LONG: 200,
  len(v) { const f = v === undefined || v === 'long' ? 1 : v === 'short' ? 0.42 : +v; need(isFinite(f) && f >= 0.35 && f <= 1, 'anglecompare: len is long, short, or a number from 0.35 to 1'); return f; },
  fits(a) { const L = a.f * this.LONG, back = Math.max(0, -Math.cos(a.d * Math.PI / 180)) * L; return 20 + back + L <= 286; },
  init(p) {
    const A = p.angles || [{ deg: 40, len: 'long' }, { deg: 90, len: 'short' }];
    need(Array.isArray(A) && A.length === 2, 'anglecompare: give exactly two angles');
    const angs = A.map((a) => { const d = +a.deg; need(isFinite(d) && d >= 10 && d <= 150, 'anglecompare: each angle is 10 to 150 degrees'); const o = { d, f: this.len(a.len), st: null }; need(this.fits(o), 'anglecompare: a ' + d + ' degree angle that wide needs shorter sides'); return o; });
    const names = p.names || ['A', 'B']; need(Array.isArray(names) && names.length === 2, 'anglecompare: two names');
    return { angs, names: names.map(String), stack: false, sel: null };
  },
  geo(s) {
    const pad = 34, gap = 30, rad = (d) => d * Math.PI / 180, one = (a) => { const L = a.f * this.LONG; return { L, back: Math.max(0, -Math.cos(rad(a.d))) * L, rise: Math.sin(rad(a.d)) * L }; };
    const G = s.angs.map(one), R = Math.max(44, Math.max.apply(null, G.map((g) => g.rise)));
    if (!s.stack) { const w = G.map((g) => Math.max(150, g.back + g.L + 2 * pad)), cy = Math.round(26 + R); return { G, w, gap, pad, cy, W: Math.round(w[0] + gap + w[1] + 20), H: cy + 64 }; }
    const back = Math.max.apply(null, G.map((g) => g.back)), L = Math.max.apply(null, G.map((g) => g.L)), cy = Math.round(54 + R);
    return { G, back, pad, cy, W: Math.round(back + L + 2 * pad + 60), H: cy + 30 };
  },
  width(s) { return this.geo(s).W; },
  draw(s) {
    const g = this.geo(s), cy = g.cy, H = g.H, rad = (d) => d * Math.PI / 180;
    const tip = (vx, d, L) => [+(vx + L * Math.cos(rad(d))).toFixed(1), +(cy - L * Math.sin(rad(d))).toFixed(1)];
    const sector = (vx, d, r, col) => { const p = tip(vx, d, r); return `<path d="M${vx} ${cy} L${vx + r} ${cy} A${r} ${r} 0 0 0 ${p[0]} ${p[1]}Z" fill="${col}"/>`; };
    const COL = { sun: C.sun, lime: C.lime, orange: C.orange };
    let h = '';
    if (!s.stack) {
      let x0 = 10;
      s.angs.forEach((a, i) => {
        const G = g.G[i], w = g.w[i], L = G.L, vx = +(x0 + (w - G.back - L) / 2 + G.back).toFixed(1), e = tip(vx, a.d, L);
        h += `<g data-part="a${i}" data-tap="angles:${i}"><rect x="${x0}" y="4" width="${w}" height="${H - 8}" rx="18" fill="${s.sel === i ? 'rgba(255,212,92,.18)' : 'transparent'}"/>`;
        h += sector(vx, a.d, 40, a.st ? COL[a.st] : C.sun) + LN(vx, cy, vx + L, cy, C.cream, 6) + LN(vx, cy, e[0], e[1], C.cream, 6) + `<circle cx="${vx}" cy="${cy}" r="7" fill="${C.cream}"/>`;
        h += TX(x0 + w / 2, cy + 46, s.names[i], 'b') + '</g>';
        x0 += w + g.gap;
      });
    } else {
      const vx = +(g.pad + g.back + 10).toFixed(1);
      const order = [0, 1].sort((x, y) => s.angs[y].d - s.angs[x].d);
      order.forEach((i, k) => { const a = s.angs[i]; h += `<g data-part="a${i}">` + sector(vx, a.d, k === 0 ? 62 : 40, a.st ? COL[a.st] : (i === 0 ? C.sun : C.lime)) + '</g>'; });
      [0, 1].sort((x, y) => s.angs[y].f - s.angs[x].f).forEach((i) => { const a = s.angs[i], L = g.G[i].L, e = tip(vx, a.d, L), col = i === 0 ? C.orange : C.cream, n = tip(vx, a.d, L + 26);
        h += `<g data-tap="angles:${i}">` + LN(vx, cy, vx + L, cy, col, 6) + LN(vx, cy, e[0], e[1], col, 6) + TX(n[0], n[1] + 9, s.names[i], 'b' + (i === 0 ? ' or' : '')) + '</g>'; });
      h += `<circle cx="${vx}" cy="${cy}" r="7" fill="${C.cream}"/>`;
    }
    return SVG(g.W, H, h);
  },
  ops: {
    stretch(s, a) { const i = a.i || 0; need(i === 0 || i === 1, 'anglecompare.stretch: i is 0 or 1'); const o = { d: s.angs[i].d, f: PIECES.anglecompare.len(a.len) }; need(PIECES.anglecompare.fits(o), 'anglecompare.stretch: that angle is too wide for sides that long'); s.angs[i].f = o.f; },
    stack(s, a) { s.stack = a.show !== false; },
    color(s, a) { const i = a.i || 0; need(i === 0 || i === 1, 'anglecompare.color: i is 0 or 1'); s.angs[i].st = a.style === 'none' ? null : (a.style || 'sun'); }
  },
  tap(s, g, i) { s.sel = s.sel === i ? null : i; },
  picked(s) { return s.sel === null ? [] : [s.sel]; }
});
