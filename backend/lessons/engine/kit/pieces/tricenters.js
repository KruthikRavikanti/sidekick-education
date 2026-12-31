KIT.piece('tricenters', {
  spec: { what: 'A triangle and one of its centers. The three perpendicular bisectors of the sides meet at the circumcenter, the center of the circle through all three corners. The three angle bisectors meet at the incenter, the center of the circle that touches all three sides. The piece works out where the lines meet and how big the circle is.', use: 'Circumcenter and incenter, inscribed and circumscribed circles of a triangle, why the perpendicular bisectors or the angle bisectors meet at one point, telling the two centers apart.', params: { kind: 'circum (perpendicular bisectors, circle through the corners) | in (angle bisectors, circle inside touching the sides)', pts: 'three corners [[x, y], ...] on a grid from 0 to 12 across and 0 to 7 up (default [[2, 1], [9, 1], [5, 6]]); keep the triangle close to even, or its circle runs off the board', labels: 'three corner names (default A, B, C)' }, ops: { lines: 'n: draw the first n of the three bisectors (default all)', center: 'show: mark where they meet', circle: 'show: draw the circle', check: 'show: mark the equal distances from the center (to the corners, or to the sides)' }, parts: 'tri, lines, center, circle', sample: { params: { kind: 'circum' }, ops: [{ op: 'lines' }, { op: 'center' }, { op: 'circle' }, { op: 'check' }] }, group: 'Geometry', version: 1 },
  init(p) {
    const kind = p.kind === 'in' ? 'in' : 'circum', P = (p.pts || [[2, 1], [9, 1], [5, 6]]).map((q) => [+q[0], +q[1]]);
    need(p.kind === undefined || p.kind === 'in' || p.kind === 'circum', 'tricenters: kind is circum or in');
    need(P.length === 3 && P.every((q) => q[0] >= 0 && q[0] <= 12 && q[1] >= 0 && q[1] <= 7), 'tricenters: three corners from 0 to 12 across and 0 to 7 up');
    const ar = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]);
    need(Math.abs(ar) >= 4, 'tricenters: the corners must make a proper triangle, not a thin sliver');
    return { kind, P, L: (p.labels || ['A', 'B', 'C']).map(String), n: 0, ce: false, ci: false, ck: false };
  },
  width() { return 560; },
  geo(P, kind) {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), [A, B, Cc] = P;
    if (kind === 'circum') {
      const D = 2 * (A[0] * (B[1] - Cc[1]) + B[0] * (Cc[1] - A[1]) + Cc[0] * (A[1] - B[1])), s = (q) => q[0] * q[0] + q[1] * q[1];
      const O = [(s(A) * (B[1] - Cc[1]) + s(B) * (Cc[1] - A[1]) + s(Cc) * (A[1] - B[1])) / D, (s(A) * (Cc[0] - B[0]) + s(B) * (A[0] - Cc[0]) + s(Cc) * (B[0] - A[0])) / D];
      return { O, R: d(O, A), feet: [[A, B], [B, Cc], [Cc, A]].map(([u, v]) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]) };
    }
    const a = d(B, Cc), b = d(Cc, A), c = d(A, B), t = a + b + c, O = [(a * A[0] + b * B[0] + c * Cc[0]) / t, (a * A[1] + b * B[1] + c * Cc[1]) / t];
    const foot = (q, u, v, wu, wv) => [(wv * u[0] + wu * v[0]) / (wu + wv), (wv * u[1] + wu * v[1]) / (wu + wv)];
    const near = (u, v) => { const vx = v[0] - u[0], vy = v[1] - u[1], k = ((O[0] - u[0]) * vx + (O[1] - u[1]) * vy) / (vx * vx + vy * vy); return [u[0] + k * vx, u[1] + k * vy]; };
    return { O, R: d(O, near(A, B)), feet: [foot(A, B, Cc, c, b), foot(B, Cc, A, a, c), foot(Cc, A, B, b, a)], touch: [near(A, B), near(B, Cc), near(Cc, A)] };
  },
  draw(s) {
    const g = this.geo(s.P, s.kind), u = 30, X = (x) => +(100 + x * u).toFixed(1), Y = (y) => +(240 - y * u).toFixed(1), P = s.P;
    let h = `<g data-part="tri"><polygon points="${P.map((q) => X(q[0]) + ',' + Y(q[1])).join(' ')}" fill="${C.soft}" stroke="${C.cream}" stroke-width="4" stroke-linejoin="round"/>`;
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
    P.forEach((q, i) => { const dx = q[0] - cx, dy = q[1] - cy, m = Math.hypot(dx, dy) || 1; h += TX(X(q[0] + 0.55 * dx / m), Y(q[1] + 0.55 * dy / m) + 7, s.L[i], 'sun'); });
    h += '</g><g data-part="lines">';
    for (let i = 0; i < s.n; i++) {
      if (s.kind === 'circum') { const M = g.feet[i], dx = g.O[0] - M[0], dy = g.O[1] - M[1], m = Math.hypot(dx, dy); const ex = m < 0.3 ? 0 : 1.6 / m; const E = m < 0.3 ? M : [g.O[0] + dx * ex, g.O[1] + dy * ex]; const sv = [P[(i + 1) % 3][0] - P[i][0], P[(i + 1) % 3][1] - P[i][1]], sm = Math.hypot(sv[0], sv[1]), nx = -sv[1] / sm, ny = sv[0] / sm; const S = m < 0.3 ? [M[0] - nx * 2, M[1] - ny * 2] : [M[0] - dx / m * 0.6, M[1] - dy / m * 0.6], T = m < 0.3 ? [M[0] + nx * 2, M[1] + ny * 2] : E; h += LN(X(S[0]), Y(S[1]), X(T[0]), Y(T[1]), C.orange, 3, 'stroke-dasharray="8 6"'); const k = 0.28, ux = sv[0] / sm, uy = sv[1] / sm, vx = nx, vy = ny, sg = (dx * vx + dy * vy) >= 0 ? 1 : -1; h += `<polyline points="${X(M[0] + ux * k)},${Y(M[1] + uy * k)} ${X(M[0] + ux * k + vx * k * sg)},${Y(M[1] + uy * k + vy * k * sg)} ${X(M[0] + vx * k * sg)},${Y(M[1] + vy * k * sg)}" fill="none" stroke="${C.orange}" stroke-width="2.5"/>`; }
      else { const V = P[i], F = g.feet[i]; h += LN(X(V[0]), Y(V[1]), X(F[0]), Y(F[1]), C.orange, 3, 'stroke-dasharray="8 6"'); }
    }
    h += '</g>';
    if (s.ci) h += `<g data-part="circle"><circle cx="${X(g.O[0])}" cy="${Y(g.O[1])}" r="${(g.R * u).toFixed(1)}" fill="none" stroke="${C.lime}" stroke-width="4"/></g>`;
    if (s.ck) { const to = s.kind === 'circum' ? P : g.touch; to.forEach((q) => { h += LN(X(g.O[0]), Y(g.O[1]), X(q[0]), Y(q[1]), C.sun, 3); }); }
    if (s.ce) h += `<g data-part="center"><circle cx="${X(g.O[0])}" cy="${Y(g.O[1])}" r="7" fill="${C.sun}"/></g>`;
    const circ = s.kind === 'circum', what = circ ? 'perpendicular bisectors of the sides' : 'angle bisectors of the corners';
    let side = '';
    if (s.n) side += TX(280, 298, s.ce ? (circ ? 'perpendicular bisectors meet at the circumcenter' : 'angle bisectors meet at the incenter') : what, s.ce ? 's sun' : 's');
    const l2 = [s.ci ? (circ ? 'circle through all three corners' : 'circle touching all three sides') : '', s.ck ? (circ ? 'same distance to every corner' : 'same distance to every side') : ''].filter(Boolean).join(': ');
    if (l2) side += TX(280, 324, l2, 's lm');
    return SVG(560, 336, h + side);
  },
  ops: {
    lines(s, a) { s.n = a.n === undefined ? 3 : Math.max(0, Math.min(3, Math.round(a.n))); },
    center(s, a) { s.ce = a.show !== false; if (s.ce) s.n = 3; },
    circle(s, a) { s.ci = a.show !== false; },
    check(s, a) { s.ck = a.show !== false; }
  }
});
