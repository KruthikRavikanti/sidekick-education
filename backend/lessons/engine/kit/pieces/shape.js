KIT.piece('shape', {
  spec: {"what": "A rectangle or right triangle on a unit grid, with labelled sides.", "use": "Area by counting squares, perimeter by walking the sides, area versus perimeter, half of a rectangle.", "params": {"kind": "rect | tri", "w": "1 to 12", "h": "1 to 10", "w_label": "", "h_label": "", "grid": "false hides the unit squares"}, "ops": {"count": {"n": "light up the first n squares"}, "trace": {"sides": "walk this many sides, 0 to 4"}, "label": {"w": "", "h": ""}}, "parts": "label.w, label.h", "sample": {"params": {"kind": "rect", "w": 5, "h": 3, "w_label": "5", "h_label": "3"}, "ops": [{"op": "trace", "sides": 4}, {"op": "trace", "sides": 0}, {"op": "count", "n": 5}, {"op": "count", "n": 15}]}, "group": "Geometry", "version": 1},
  init(p) { need(p.w >= 1 && p.h >= 1 && p.w <= 12 && p.h <= 10, 'shape: w 1 to 12, h 1 to 10'); return { kind: p.kind || 'rect', w: p.w, h: p.h, on: 0, lab: { w: p.w_label || '', h: p.h_label || '' }, trace: 0, grid: p.grid !== false }; },
  u(s) { return Math.max(22, Math.min(44, Math.floor(420 / s.w), Math.floor(230 / s.h))); },
  width(s) { return s.w * this.u(s) + 130; },
  draw(s) {
    const u = this.u(s), W = s.w * u, H = s.h * u, ox = 80, oy = 50;
    let h = `<svg viewBox="0 0 ${W + 130} ${H + 80}" width="${W + 130}" height="${H + 80}">`;
    if (s.kind === 'tri') h += `<polygon points="${ox},${oy + H} ${ox + W},${oy + H} ${ox},${oy}" fill="#fde3d3" stroke="#f79256" stroke-width="5" stroke-linejoin="round"/>`;
    else {
      h += `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" rx="4" fill="#fde3d3"/>`;
      rng(s.on).forEach((i) => { h += `<rect data-k="sq${i}" class="sq" x="${ox + (i % s.w) * u + 2}" y="${oy + Math.floor(i / s.w) * u + 2}" width="${u - 4}" height="${u - 4}" rx="5" fill="#ffd45c"/>`; });
      if (s.grid) { rng(s.w - 1).forEach((i) => { h += `<line x1="${ox + (i + 1) * u}" y1="${oy}" x2="${ox + (i + 1) * u}" y2="${oy + H}" stroke="#f79256" stroke-width="2"/>`; }); rng(s.h - 1).forEach((i) => { h += `<line x1="${ox}" y1="${oy + (i + 1) * u}" x2="${ox + W}" y2="${oy + (i + 1) * u}" stroke="#f79256" stroke-width="2"/>`; }); }
      h += `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" rx="4" fill="none" stroke="#f79256" stroke-width="5"/>`;
      const sides = [[ox, oy, ox + W, oy], [ox + W, oy, ox + W, oy + H], [ox + W, oy + H, ox, oy + H], [ox, oy + H, ox, oy]];
      rng(Math.min(4, s.trace)).forEach((i) => { h += `<line class="trace" data-k="tr${i}" pathLength="1" x1="${sides[i][0]}" y1="${sides[i][1]}" x2="${sides[i][2]}" y2="${sides[i][3]}" stroke="#b7ce63" stroke-width="9" stroke-linecap="round"/>`; });
    }
    return h + `<text class="shl" data-part="label.w" x="${ox + W / 2}" y="${oy - 16}" text-anchor="middle">${esc(s.lab.w)}</text><text class="shl" data-part="label.h" x="${ox - 14}" y="${oy + H / 2 + 8}" text-anchor="end">${esc(s.lab.h)}</text></svg>`;
  },
  ops: { count(s, a) { need(a.n >= 0 && a.n <= s.w * s.h, 'shape.count: more squares than the shape has'); s.on = a.n; }, trace(s, a) { need(a.sides >= 0 && a.sides <= 4, 'shape.trace: 0 to 4 sides'); s.trace = a.sides; }, label(s, a) { if (a.w !== undefined) s.lab.w = a.w; if (a.h !== undefined) s.lab.h = a.h; } }
});
