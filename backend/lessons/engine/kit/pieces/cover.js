KIT.piece('cover', {
  spec: {"what": "A rectangle to cover with unit squares (square tiles). Tiles can sit with gaps between them or overlap each other; the piece can color the bare spots or the doubled spots, snap the tiles into a cover with no gaps or overlaps, and count them.", "use": "What area means, covering a shape with no gaps or overlaps, counting unit squares, square units.", "params": {"w": "the rectangle's width in units (2 to 8)", "h": "its height in units (1 to 5)", "tiles": "list of [x, y] spots for tiles, in units from the top left corner of the rectangle; halves like 0.5 are fine (default: no tiles)", "big": "true for bigger tiles (young readers, small screens)"}, "ops": {"show": {"what": "gaps | overlaps | none: color the bare spots or the spots covered twice"}, "snap": {"n": "put this many tiles into a cover with no gaps or overlaps, row by row (default: fill the rectangle)"}, "count": {"show": "number each tile and write the total"}, "clear": {}}, "parts": "gaps, overlaps, total, t<index>", "knobs": "add a tile, take one off; the value is how many tiles there are", "sample": {"params": {"w": 4, "h": 2, "tiles": [[0, 0], [0.6, 0], [2, 0], [3, 0], [0, 1], [2.5, 1]]}, "ops": [{"op": "show", "what": "overlaps"}, {"op": "show", "what": "gaps"}, {"op": "snap"}, {"op": "count"}]}, "group": "Measurement", "version": 1},
  init(p) {
    need(p.w >= 2 && p.w <= 8 && p.h >= 1 && p.h <= 5, 'cover: w 2 to 8, h 1 to 5');
    const tiles = (p.tiles || []).map((t) => [num(t[0]), num(t[1])]);
    tiles.forEach((t) => need(t[0] >= -0.5 && t[1] >= -0.5 && t[0] <= p.w - 0.5 && t[1] <= p.h - 0.5, 'cover: a tile sits outside the rectangle'));
    need(tiles.length <= 48, 'cover: at most 48 tiles');
    return { w: p.w, h: p.h, tiles, show: 'none', count: false, big: !!p.big };
  },
  u(s) { return Math.max(30, Math.min(s.big ? 76 : 58, Math.floor((s.big ? 470 : 420) / (s.w + 1)), Math.floor((s.big ? 250 : 220) / (s.h + 0.6)))); },
  width(s) { return s.w * this.u(s) + 2 * Math.round(this.u(s) * 0.6); },
  cov(s) { // coverage on a 4 by 4 split of every unit square
    const k = 4, c = [];
    rng(s.h * k).forEach((r) => rng(s.w * k).forEach((q) => { const x = (q + 0.5) / k, y = (r + 0.5) / k; c.push([q, r, s.tiles.filter((t) => x > t[0] && x < t[0] + 1 && y > t[1] && y < t[1] + 1).length]); }));
    return c;
  },
  perfect(s) { return this.cov(s).every((c) => c[2] === 1); },
  draw(s) {
    const u = this.u(s), pad = Math.round(u * 0.6), W = s.w * u, H = s.h * u, ox = pad, oy = Math.round(pad * 0.5), k = 4, f = u / k;
    const tot = s.count ? 44 : 0;
    let h = `<svg viewBox="0 0 ${W + 2 * pad} ${H + oy * 2 + tot}" width="${W + 2 * pad}" height="${H + oy * 2 + tot}">`;
    h += `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" rx="6" fill="#fff9f0"/>`;
    rng(s.w - 1).forEach((i) => { h += `<line x1="${ox + (i + 1) * u}" y1="${oy}" x2="${ox + (i + 1) * u}" y2="${oy + H}" stroke="#f3ecdb" stroke-width="2"/>`; });
    rng(s.h - 1).forEach((i) => { h += `<line x1="${ox}" y1="${oy + (i + 1) * u}" x2="${ox + W}" y2="${oy + (i + 1) * u}" stroke="#f3ecdb" stroke-width="2"/>`; });
    const cov = this.cov(s);
    if (s.show === 'gaps') { h += '<g data-part="gaps">'; cov.filter((c) => c[2] === 0).forEach((c) => { h += `<rect x="${ox + c[0] * f}" y="${oy + c[1] * f}" width="${f + 0.5}" height="${f + 0.5}" fill="#f79256"/>`; }); h += '</g>'; }
    s.tiles.forEach((t, i) => { h += `<rect data-part="t${i}" data-k="tl${i}_${t[0]}_${t[1]}" class="cvt" x="${ox + t[0] * u + 2}" y="${oy + t[1] * u + 2}" width="${u - 4}" height="${u - 4}" rx="5" fill="#b7ce63" fill-opacity="0.92" stroke="#054a29" stroke-width="2.5"/>`; });
    if (s.show === 'overlaps') { h += '<g data-part="overlaps">'; cov.filter((c) => c[2] > 1).forEach((c) => { h += `<rect x="${ox + c[0] * f}" y="${oy + c[1] * f}" width="${f + 0.5}" height="${f + 0.5}" fill="#f79256"/>`; }); h += '</g>'; }
    if (s.count) {
      s.tiles.forEach((t, i) => { h += `<text class="cvn" x="${ox + (t[0] + 0.5) * u}" y="${oy + (t[1] + 0.5) * u + u * 0.14}" text-anchor="middle" font-size="${Math.round(u * 0.4)}">${i + 1}</text>`; });
      const n = s.tiles.length, sq = this.perfect(s);
      h += `<text class="cvtot" data-part="total" x="${ox + W / 2}" y="${oy + H + 38}" text-anchor="middle">${n} ${sq ? (n === 1 ? 'square unit' : 'square units') : (n === 1 ? 'tile' : 'tiles')}</text>`;
    }
    return h + `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" rx="6" fill="none" stroke="#f79256" stroke-width="5"/></svg>`;
  },
  css: '.cvn{font-family:Fredoka,sans-serif;font-weight:600;fill:#054a29}.cvtot{font-family:Fredoka,sans-serif;font-weight:600;font-size:28px;fill:#ffd45c}',
  next(s) { const cov = (x, y) => s.tiles.some((t) => x + 0.5 > t[0] && x + 0.5 < t[0] + 1 && y + 0.5 > t[1] && y + 0.5 < t[1] + 1); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (!cov(x, y)) return [x, y]; return null; },
  ops: {
    show(s, a) { need(['gaps', 'overlaps', 'none'].includes(a.what || 'none'), 'cover.show: what is gaps, overlaps or none'); s.show = a.what || 'none'; },
    snap(s, a) { const n = a.n === undefined ? s.w * s.h : a.n; need(n >= 0 && n <= s.w * s.h, 'cover.snap: more tiles than the rectangle holds'); s.tiles = rng(n).map((i) => [i % s.w, Math.floor(i / s.w)]); s.show = 'none'; },
    count(s, a) { s.count = a.show !== false; },
    clear(s) { s.tiles = []; s.show = 'none'; s.count = false; }
  },
  knobs(s) { const me = this; return [{ t: 'Add a tile', f() { const p = me.next(s); if (p) s.tiles.push(p); } }, { t: 'Take one off', f() { s.tiles.pop(); } }]; },
  value(s) { return String(s.tiles.length); }
});
