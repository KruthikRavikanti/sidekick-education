const SHAPES = {
  triangle: [[50, 8], [94, 90], [6, 90]], right: [[12, 10], [12, 90], [92, 90]], isosceles: [[50, 6], [80, 92], [20, 92]], scalene: [[22, 16], [94, 90], [6, 90]], obtuse: [[4, 34], [96, 88], [38, 88]],
  square: [[12, 12], [88, 12], [88, 88], [12, 88]], rectangle: [[4, 24], [96, 24], [96, 76], [4, 76]], rhombus: [[50, 6], [88, 50], [50, 94], [12, 50]], parallelogram: [[26, 22], [96, 22], [74, 78], [4, 78]], trapezoid: [[28, 22], [72, 22], [94, 78], [6, 78]], kite: [[50, 4], [80, 36], [50, 96], [20, 36]],
  pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8, decagon: 10, circle: 0, oval: -1,
  star: [[50, 4], [61, 36], [96, 36], [68, 57], [79, 92], [50, 71], [21, 92], [32, 57], [4, 36], [39, 36]], arrow: [[4, 36], [56, 36], [56, 14], [96, 50], [56, 86], [56, 64], [4, 64]], lshape: [[10, 10], [50, 10], [50, 50], [90, 50], [90, 90], [10, 90]]
};
KIT.piece('polygon', {
  spec: { what: 'Flat shapes by name, with side labels, equal-side marks, square corners, corner dots and a fold line.', use: 'Naming and sorting shapes, counting sides and corners, kinds of triangles and quadrilaterals, lines of symmetry, perimeter from side lengths.', params: { shapes: 'list of names, or {kind, label, color, sides: [texts], corners, ticks, square: [corner indexes], fold: v | h, size (0.4 to 1), turn (degrees: a turned shape keeps its name)}. Names: triangle, right, isosceles, scalene, obtuse, square, rectangle, rhombus, parallelogram, trapezoid, kite, pentagon, hexagon, heptagon, octagon, decagon, circle, oval, star, arrow, lshape', big: 'true for bigger shapes and labels (young readers, small screens; best with 1 to 3 shapes)' }, ops: { color: 'i, style', label: 'i, text', sides: 'i, labels: list of texts, one for each side', corners: 'i, show', ticks: 'i, show: equal-side marks', square: 'i, corner: list of corners that get a square-corner mark', fold: 'i, line: v | h | none', turn: 'i, by: degrees to turn the shape (it keeps its name)', add: 'shape: a name or an object' }, taps: 'shapes', parts: 's<index>', sample: { params: { shapes: ['triangle', 'rectangle', 'hexagon', 'trapezoid'] }, ops: [{ op: 'corners', i: 0 }, { op: 'sides', i: 1, labels: ['6', '3', '6', '3'] }, { op: 'square', i: 1, corner: [0, 1, 2, 3] }, { op: 'fold', i: 2, line: 'v' }, { op: 'color', i: 3, style: 'lime' }] }, group: 'Geometry', version: 1 },
  pts(kind, turn) { const d = SHAPES[kind]; const P = Array.isArray(d) ? d : d > 2 ? rng(d).map((i) => PT(50, 50, 46, i * 360 / d)) : null; if (!P || !turn) return P;
    // Turned about the middle of its box, then shrunk only if a corner would poke out of the box.
    const r = turn * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), R = P.map((p) => [(p[0] - 50) * c - (p[1] - 50) * n, (p[0] - 50) * n + (p[1] - 50) * c]), m = Math.max(46, ...R.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1])))), f = 46 / m;
    return R.map((p) => [50 + p[0] * f, 50 + p[1] * f]); },
  mk(x) { const o = typeof x === 'object' && x !== null ? x : { kind: x }; need(o.kind in SHAPES, 'polygon: no shape called ' + o.kind); return { kind: o.kind, label: o.label || '', color: o.color || 'orange', sides: (o.sides || []).slice(), corners: !!o.corners, fold: o.fold || '', square: (o.square || []).slice(), ticks: !!o.ticks, size: lim(o.size || 1, .4, 1), turn: +(o.turn || 0) % 360 }; },
  init(p) { const sh = (p.shapes || ['triangle']).map((x) => this.mk(x)); need(sh.length >= 1 && sh.length <= 6, 'polygon: 1 to 6 shapes'); return { sh, x: {}, big: !!p.big }; },
  cell(s) { const n = s.sh.length; return s.big ? (n <= 1 ? 300 : n <= 2 ? 260 : n <= 3 ? 200 : n <= 4 ? 152 : 104) : n <= 2 ? 210 : n <= 4 ? 152 : 104; },
  width(s) { return s.sh.length * this.cell(s); },
  get(s, a) { const o = s.sh[a.i || 0]; need(o, 'polygon: no shape number ' + (a.i || 0)); return o; },
  draw(s) { const u = this.cell(s), k0 = (u - 44) / 100, fs = s.big ? 'style="font-size:22px"' : ''; let h = '';
    s.sh.forEach((o, i) => { const k = k0 * o.size, ox = i * u + (u - 100 * k) / 2, oy = 22 + (100 * k0 - 100 * k) / 2, P = this.pts(o.kind, o.turn), X = (p) => +(ox + p[0] * k).toFixed(1), Y = (p) => +(oy + p[1] * k).toFixed(1), col = COL(o.color); let g = '';
      if (P) { g += `<polygon points="${P.map((p) => X(p) + ',' + Y(p)).join(' ')}" fill="${col}" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`;
        P.forEach((p, j) => { const q = P[(j + 1) % P.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dx = m[0] - 50, dy = m[1] - 50, L = Math.hypot(dx, dy) || 1, nx = dx / L, ny = dy / L;
          if (o.sides[j] !== undefined && o.sides[j] !== '') g += TX(ox + m[0] * k + nx * 15, oy + m[1] * k + ny * 15 + 6, o.sides[j], 's sun', fs);
          if (o.ticks) g += LN(ox + m[0] * k - nx * 7, oy + m[1] * k - ny * 7, ox + m[0] * k + nx * 7, oy + m[1] * k + ny * 7, C.forest, 3); });
        o.square.forEach((j) => { const p = P[j]; if (!p) return; const a = P[(j + P.length - 1) % P.length], b = P[(j + 1) % P.length], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), ua = [(a[0] - p[0]) / la * 14, (a[1] - p[1]) / la * 14], ub = [(b[0] - p[0]) / lb * 14, (b[1] - p[1]) / lb * 14]; g += `<path d="M${X([p[0] + ua[0], p[1] + ua[1]])} ${Y([p[0] + ua[0], p[1] + ua[1]])} L${X([p[0] + ua[0] + ub[0], p[1] + ua[1] + ub[1]])} ${Y([p[0] + ua[0] + ub[0], p[1] + ua[1] + ub[1]])} L${X([p[0] + ub[0], p[1] + ub[1]])} ${Y([p[0] + ub[0], p[1] + ub[1]])}" fill="none" stroke="${C.forest}" stroke-width="3"/>`; });
        if (o.corners) P.forEach((p) => { g += `<circle cx="${X(p)}" cy="${Y(p)}" r="7" fill="${C.cream}"/>`; });
      } else g += o.kind === 'circle' ? `<circle cx="${(ox + 50 * k).toFixed(1)}" cy="${(oy + 50 * k).toFixed(1)}" r="${(46 * k).toFixed(1)}" fill="${col}"/>` : `<ellipse cx="${(ox + 50 * k).toFixed(1)}" cy="${(oy + 50 * k).toFixed(1)}" rx="${(48 * k).toFixed(1)}" ry="${(30 * k).toFixed(1)}" fill="${col}"/>`;
      if (o.fold) g += o.fold === 'h' ? LN(ox - 6, oy + 50 * k, ox + 100 * k + 6, oy + 50 * k, C.cream, 3, 'stroke-dasharray="7 6"') : LN(ox + 50 * k, oy - 6, ox + 50 * k, oy + 100 * k + 6, C.cream, 3, 'stroke-dasharray="7 6"');
      if (s.x[i]) g += `<rect x="${i * u + 3}" y="3" width="${u - 6}" height="${(100 * k0 + 40).toFixed(1)}" rx="14" fill="none" stroke="${C.cream}" stroke-width="4"/>`;
      h += `<g data-part="s${i}" data-k="s${i}${o.kind}" data-tap="shapes:${i}">${g}</g>` + TX(i * u + u / 2, 100 * k0 + 66, o.label, 's', fs); });
    return SVG(s.sh.length * u, 100 * k0 + 76, h); },
  ops: {
    color(s, a) { PIECES.polygon.get(s, a).color = a.style || 'sun'; },
    label(s, a) { PIECES.polygon.get(s, a).label = String(a.text); },
    sides(s, a) { PIECES.polygon.get(s, a).sides = (a.labels || []).slice(); },
    corners(s, a) { PIECES.polygon.get(s, a).corners = a.show !== false; },
    ticks(s, a) { PIECES.polygon.get(s, a).ticks = a.show !== false; },
    square(s, a) { PIECES.polygon.get(s, a).square = list(a.corner).slice(); },
    fold(s, a) { PIECES.polygon.get(s, a).fold = a.line === 'none' ? '' : (a.line || 'v'); },
    turn(s, a) { const o = PIECES.polygon.get(s, a); o.turn = ((o.turn + (+a.by || 0)) % 360 + 360) % 360; },
    add(s, a) { need(s.sh.length < 6, 'polygon.add: at most 6 shapes'); s.sh.push(PIECES.polygon.mk(a.shape)); }
  },
  tap(s, g, i) { s.x[i] = !s.x[i]; },
  picked(s) { return Object.keys(s.x).filter((k) => s.x[k]).map(Number); }
});
