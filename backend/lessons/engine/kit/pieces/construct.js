KIT.piece('construct', {
  spec: { what: 'A compass and straightedge drawing that builds up one step at a time.', use: 'Constructions: the perpendicular bisector of a segment, an angle bisector, an equilateral triangle, a regular hexagon inside a circle.', params: { kind: 'bisector | anglebisector | equilateral | hexagon', step: 'how many steps are already drawn' }, ops: { step: 'n: draw the next n steps (default 1)', back: 'n: undo steps (default 1)', all: 'draw every step' }, knobs: 'next step, back a step; the value is how many steps are drawn', parts: 'given, s<step>', sample: { params: { kind: 'bisector' }, ops: [{ op: 'step' }, { op: 'step' }, { op: 'step' }, { op: 'step' }] }, group: 'Geometry', version: 1 },
  N: { bisector: 4, anglebisector: 4, equilateral: 4, hexagon: 3 },
  init(p) { const kind = p.kind || 'bisector'; need(this.N[kind], 'construct: no construction called ' + kind); return { kind, step: lim(p.step || 0, 0, this.N[kind]) }; },
  width() { return 500; },
  arc(c, r, d1, d2, col) { const a = PT(c[0], c[1], r, d1), b = PT(c[0], c[1], r, d2); return `<path d="M${a[0]} ${a[1]} A${r} ${r} 0 ${Math.abs(d2 - d1) > 180 ? 1 : 0} 1 ${b[0]} ${b[1]}" fill="none" stroke="${col || C.lime}" stroke-width="3" stroke-linecap="round"/>`; },
  dot(p, col, r) { return `<circle cx="${p[0]}" cy="${p[1]}" r="${r || 6}" fill="${col || C.cream}"/>`; },
  dir(a, b) { return Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI; },
  steps(s) { const P = this, seg = (a, b, col, w) => LN(a[0], a[1], b[0], b[1], col || C.sand, w || 4);
    if (s.kind === 'bisector') { const A = [150, 150], B = [350, 150], r = 130, hh = Math.sqrt(r * r - 100 * 100), U = [250, +(150 - hh).toFixed(1)], D = [250, +(150 + hh).toFixed(1)];
      return [seg(A, B) + P.dot(A) + P.dot(B) + TX(138, 178, 'A', 's') + TX(362, 178, 'B', 's'), P.arc(A, r, 25, 155), P.arc(B, r, 205, 335), P.dot(U, C.sun) + P.dot(D, C.sun), seg([250, 38], [250, 262], C.sun) + `<rect x="250" y="136" width="14" height="14" fill="none" stroke="${C.sun}" stroke-width="3"/>` + P.dot([250, 150], C.orange)]; }
    if (s.kind === 'anglebisector') { const V = [110, 240], r1 = 120, r2 = 90, Pt = PT(V[0], V[1], r1, 90), Q = PT(V[0], V[1], r1, 46), b = 2 * r1 * Math.cos(22 * Math.PI / 180), d = (b + Math.sqrt(b * b - 4 * (r1 * r1 - r2 * r2))) / 2, X = PT(V[0], V[1], d, 68), dp = P.dir(Pt, X), dq = P.dir(Q, X);
      return [seg(V, [430, 240]) + seg(V, PT(V[0], V[1], 300, 46)) + P.dot(V), P.arc(V, r1, 34, 102) + P.dot(Pt, C.sun) + P.dot(Q, C.sun), P.arc(Pt, r2, dp - 24, dp + 24), P.arc(Q, r2, dq - 24, dq + 24) + P.dot(X, C.orange), seg(V, PT(V[0], V[1], 330, 68), C.sun)]; }
    if (s.kind === 'equilateral') { const A = [160, 240], B = [340, 240], Cc = [250, +(240 - 180 * Math.sqrt(3) / 2).toFixed(1)];
      return [seg(A, B) + P.dot(A) + P.dot(B) + TX(148, 266, 'A', 's') + TX(352, 266, 'B', 's'), P.arc(A, 180, 10, 92), P.arc(B, 180, 268, 350), P.dot(Cc, C.orange), seg(A, Cc, C.sun) + seg(B, Cc, C.sun)]; }
    const O = [250, 150], r = 110, V = rng(6).map((i) => PT(O[0], O[1], r, i * 60));
    return [P.dot(O), `<circle cx="250" cy="150" r="110" fill="none" stroke="${C.lime}" stroke-width="3"/>`, V.map((v, i) => { const prev = V[(i + 5) % 6], dd = P.dir(prev, v); return P.arc(prev, r, dd - 9, dd + 9, C.cream) + P.dot(v, C.sun, 5); }).join(''), `<polygon points="${V.map((v) => v.join(',')).join(' ')}" fill="none" stroke="${C.sun}" stroke-width="4" stroke-linejoin="round"/>`]; },
  draw(s) { const L = this.steps(s); return SVG(500, 290, `<g data-part="given">${L[0]}</g>` + rng(s.step).map((i) => `<g data-part="s${i + 1}" data-k="s${i + 1}">${L[i + 1]}</g>`).join('')); },
  ops: { step(s, a) { const n = s.step + (a.n || 1); need(n <= PIECES.construct.N[s.kind], 'construct.step: this construction has only ' + PIECES.construct.N[s.kind] + ' steps'); s.step = n; }, back(s, a) { s.step = Math.max(0, s.step - (a.n || 1)); }, all(s) { s.step = PIECES.construct.N[s.kind]; } },
  knobs(s) { const N = this.N[s.kind]; return [{ t: 'Next step', f() { if (s.step < N) s.step++; } }, { t: 'Back a step', f() { if (s.step > 0) s.step--; } }]; },
  value(s) { return s.step; }
});
