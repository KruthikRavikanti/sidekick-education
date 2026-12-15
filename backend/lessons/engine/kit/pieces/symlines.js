KIT.piece('symlines', {
  spec: {"what": "A flat shape with lines drawn through its middle. Folding along a line shows whether the two halves land on each other, and the piece can draw every line of symmetry and count them.", "use": "Lines of symmetry, why a rectangle's diagonal is not a line of symmetry, how many lines of symmetry a square, triangle or hexagon has.", "params": {"kind": "square | rectangle | rhombus | parallelogram | kite | trapezoid | isosceles | triangle | pentagon | hexagon | octagon", "lines": "lines to draw at the start: v (up and down), h (across), d1 and d2 (corner to corner), or a number of degrees", "big": "true for a bigger shape"}, "ops": {"line": {"at": "v | h | d1 | d2 | degrees: draw one more line through the middle"}, "fold": {"at": "fold along that line: the flipped half is drawn on top, and the line turns lime if the halves match, orange if not"}, "all": {"show": "draw every line of symmetry and write how many there are"}, "clear": {}}, "parts": "shape, l<index> (the drawn lines in order), count", "taps": "lines (in a tap turn, right is the index of the drawn line)", "sample": {"params": {"kind": "rectangle", "lines": ["v", "d1"]}, "ops": [{"op": "fold", "at": "d1"}, {"op": "fold", "at": "v"}, {"op": "all"}]}, "group": "Geometry", "version": 1},
  pts(s) {
    const k = s.kind;
    if (k === 'square') return [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    if (k === 'rectangle') return [[-1.6, -1], [1.6, -1], [1.6, 1], [-1.6, 1]];
    if (k === 'rhombus') return [[0, -1.35], [0.95, 0], [0, 1.35], [-0.95, 0]];
    if (k === 'parallelogram') return [[-1.05, -0.9], [1.55, -0.9], [1.05, 0.9], [-1.55, 0.9]];
    if (k === 'kite') return [[0, -1.25], [0.9, -0.35], [0, 1.35], [-0.9, -0.35]];
    if (k === 'trapezoid') return [[-0.8, -0.9], [0.8, -0.9], [1.5, 0.9], [-1.5, 0.9]];
    if (k === 'isosceles') return [[0, -1.35], [0.95, 1.05], [-0.95, 1.05]];
    const n = { triangle: 3, pentagon: 5, hexagon: 6, octagon: 8 }[k];
    return rng(n).map((i) => { const t = -Math.PI / 2 + 2 * Math.PI * i / n; return [+(1.35 * Math.cos(t)).toFixed(6), +(1.35 * Math.sin(t)).toFixed(6)]; });
  },
  init(p) {
    const kinds = ['square', 'rectangle', 'rhombus', 'parallelogram', 'kite', 'trapezoid', 'isosceles', 'triangle', 'pentagon', 'hexagon', 'octagon'];
    need(kinds.includes(p.kind || 'square'), 'symlines: kind is one of ' + kinds.join(', '));
    const s = { kind: p.kind || 'square', lines: [], fold: null, all: false, big: !!p.big, sel: null };
    (p.lines || []).forEach((a) => this.ops.line(s, { at: a }));
    return s;
  },
  dir(s, at) {
    const P = this.pts(s), unit = (v) => { const L = Math.hypot(v[0], v[1]); return [v[0] / L, v[1] / L]; };
    if (at === 'v') return [0, 1];
    if (at === 'h') return [1, 0];
    if (at === 'd1') return unit(P[0]);
    if (at === 'd2') return unit(P[1]);
    const d = +at; need(isFinite(d), 'symlines: a line is v, h, d1, d2 or a number of degrees');
    return [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
  },
  flip(p, d) { const t = 2 * (p[0] * d[0] + p[1] * d[1]); return [t * d[0] - p[0], t * d[1] - p[1]]; },
  fits(s, d) { const P = this.pts(s); return P.every((p) => { const q = this.flip(p, d); return P.some((r) => Math.abs(r[0] - q[0]) < 1e-4 && Math.abs(r[1] - q[1]) < 1e-4); }); },
  sym(s) { // every line of symmetry, as directions, one per angle
    const P = this.pts(s), n = P.length, cand = [], out = [];
    P.forEach((p, i) => { const q = P[(i + 1) % n]; cand.push(p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); });
    cand.push([0, 1], [1, 0]);
    cand.forEach((v) => { const L = Math.hypot(v[0], v[1]); if (L < 1e-9) return; const d = [v[0] / L, v[1] / L]; if (!this.fits(s, d)) return; const a = ((Math.atan2(d[1], d[0]) * 180 / Math.PI) % 180 + 180) % 180; if (!out.some((o) => Math.abs(o.a - a) < 0.01 || Math.abs(Math.abs(o.a - a) - 180) < 0.01)) out.push({ a, d }); });
    return out.sort((x, y) => x.a - y.a);
  },
  u(s) { return s.big ? 92 : 72; },
  width(s) { return s.big ? 430 : 360; },
  draw(s) {
    const u = this.u(s), W = this.width(s), H = s.big ? 330 : 280, cx = W / 2, cy = (H - 40) / 2 + 6, P = this.pts(s);
    const xy = (p) => [+(cx + p[0] * u).toFixed(1), +(cy + p[1] * u).toFixed(1)], poly = (Q) => Q.map((p) => xy(p).join(',')).join(' ');
    const ext = (d) => Math.max.apply(null, P.map((p) => Math.abs(p[0] * d[0] + p[1] * d[1]))) + 0.3;
    const seg = (d, cls, col, i) => { const R = ext(d), a = xy([-d[0] * R, -d[1] * R]), b = xy([d[0] * R, d[1] * R]); return `<line ${i === undefined ? '' : `data-part="l${i}" data-tap="lines:${i}"`} x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="${s.sel === i && i !== undefined ? 9 : 6}" stroke-dasharray="14 10" stroke-linecap="round" class="${cls}"/>`; };
    let h = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><polygon data-part="shape" points="${poly(P)}" fill="#f79256" stroke="#f79256" stroke-width="4" stroke-linejoin="round"/>`;
    if (s.fold !== null) { const d = this.dir(s, s.fold), ok = this.fits(s, d); h += `<polygon data-k="fold${s.fold}" points="${poly(P.map((p) => this.flip(p, d)))}" fill="${ok ? '#ffd45c' : '#fde3d3'}" fill-opacity="${ok ? 0.55 : 0.6}" stroke="${ok ? '#ffd45c' : '#fff9f0'}" stroke-width="4" stroke-dasharray="${ok ? '0' : '9 7'}" stroke-linejoin="round"/>`; }
    if (s.all) this.sym(s).forEach((o) => { h += seg(o.d, 'syall', '#b7ce63'); });
    s.lines.forEach((at, i) => { const d = this.dir(s, at), done = s.fold !== null && String(s.fold) === String(at); h += seg(d, '', done || s.all ? (this.fits(s, d) ? '#b7ce63' : '#f79256') : '#fff9f0', i); });
    if (s.fold !== null) { const ok = this.fits(s, this.dir(s, s.fold)); h += `<text class="symt" x="${cx}" y="${H - 14}" text-anchor="middle">${ok ? 'the halves match' : 'the halves don’t match'}</text>`; }
    else if (s.all) { const n = this.sym(s).length; h += `<text class="symt" data-part="count" x="${cx}" y="${H - 14}" text-anchor="middle">${n === 0 ? 'no lines of symmetry' : n === 1 ? '1 line of symmetry' : n + ' lines of symmetry'}</text>`; }
    return h + '</svg>';
  },
  css: '.symt{font-family:Fredoka,sans-serif;font-weight:600;font-size:24px;fill:#ffd45c}',
  ops: {
    line(s, a) { const at = typeof a.at === 'number' ? a.at : String(a.at); PIECES.symlines.dir(s, at); if (!s.lines.some((x) => String(x) === String(at))) { need(s.lines.length < 6, 'symlines.line: at most 6 lines'); s.lines.push(at); } },
    fold(s, a) { const at = typeof a.at === 'number' ? a.at : String(a.at); PIECES.symlines.ops.line(s, { at }); s.fold = at; s.all = false; },
    all(s, a) { s.all = a.show !== false; if (s.all) s.fold = null; },
    clear(s) { s.lines = []; s.fold = null; s.all = false; s.sel = null; }
  },
  tap(s, g, i) { s.sel = s.sel === i ? null : i; },
  picked(s) { return s.sel === null ? [] : [s.sel]; }
});
