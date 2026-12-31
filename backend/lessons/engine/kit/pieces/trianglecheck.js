KIT.piece('trianglecheck', {
  spec: { what: 'Three sticks of given lengths. The longest lies along the bottom, and the other two swing up from its ends. If the two short sticks together are longer than the long one, they meet in a triangle; if not, they lie flat and cannot reach each other.', use: 'Whether three side lengths make a triangle (the triangle inequality), why the two shorter sides must add to more than the longest.', params: { sides: 'three lengths, 1 to 20' }, ops: { swing: 'show: lay the long stick down and swing the two short ones up from its ends', sum: 'show: write the two short sticks added up beside the long one, and the verdict' }, parts: 'sticks, sum', sample: { params: { sides: [3, 4, 9] }, ops: [{ op: 'swing' }, { op: 'sum' }] }, group: 'Geometry', version: 1 },
  init(p) { const L = (p.sides || [3, 4, 5]).map(Number); need(L.length === 3 && L.every((v) => isFinite(v) && v >= 1 && v <= 20), 'trianglecheck: three lengths from 1 to 20'); const o = L.slice().sort((x, y) => x - y); return { L, a: o[0], b: o[1], c: o[2], up: false, sum: false }; },
  width() { return 620; },
  kind(s) { const t = +(s.a + s.b).toFixed(6); return t > s.c ? 'yes' : t === s.c ? 'flat' : 'no'; },
  draw(s) {
    const COLS = [C.orange, C.lime, C.sun], u = 460 / Math.max(s.c, s.a + s.b), x0 = 80, y0 = 236, fx = (v) => +v.toFixed(1); let h = '';
    if (!s.up) {
      s.L.forEach((v, i) => { const y = 70 + i * 62; h += `<rect x="${x0}" y="${y}" width="${fx(v * u)}" height="20" rx="10" fill="${COLS[[s.a, s.b, s.c].indexOf(v) >= 0 ? [s.a, s.b, s.c].indexOf(v) : i]}"/>` + TX(x0 - 24, y + 17, fnum(v), 'b r'); });
    } else {
      const P = [x0, y0], Q = [x0 + s.c * u, y0]; h += LN(P[0], y0, Q[0], y0, C.sun, 16, 'stroke-linecap="round"') + TX((P[0] + Q[0]) / 2, y0 + 44, fnum(s.c), 'b sun');
      if (this.kind(s) === 'yes') {
        const x = (s.a * s.a - s.b * s.b + s.c * s.c) / (2 * s.c), ht = Math.sqrt(Math.max(0, s.a * s.a - x * x)), A = [x0 + x * u, y0 - ht * u];
        h += LN(P[0], P[1], fx(A[0]), fx(A[1]), C.orange, 16, 'stroke-linecap="round"') + LN(Q[0], Q[1], fx(A[0]), fx(A[1]), C.lime, 16, 'stroke-linecap="round"') + TX(fx((P[0] + A[0]) / 2 - 26), fx((P[1] + A[1]) / 2), fnum(s.a), 'b') + TX(fx((Q[0] + A[0]) / 2 + 26), fx((Q[1] + A[1]) / 2), fnum(s.b), 'b');
      } else {
        const ya = y0 - 30, ea = P[0] + s.a * u, eb = Q[0] - s.b * u;
        h += LN(P[0], ya, fx(ea), ya, C.orange, 16, 'stroke-linecap="round"') + LN(Q[0], ya, fx(eb), ya, C.lime, 16, 'stroke-linecap="round"') + TX(fx((P[0] + ea) / 2), ya - 22, fnum(s.a), 'b') + TX(fx((Q[0] + eb) / 2), ya - 22, fnum(s.b), 'b');
        if (this.kind(s) === 'no') h += LN(fx(ea + 10), ya - 50, fx(ea + 10), ya + 4, C.cream, 3, 'stroke-dasharray="6 5"') + LN(fx(eb - 10), ya - 50, fx(eb - 10), ya + 4, C.cream, 3, 'stroke-dasharray="6 5"') + TX(fx((ea + eb) / 2), ya - 64, "can't reach", 's');
        else h += TX(fx(ea), ya - 64, 'they meet lying flat', 's');
      }
    }
    if (s.sum) { const t = fnum(+(s.a + s.b).toFixed(6)), k = this.kind(s); h += `<g data-part="sum">` + TX(310, 32, k === 'yes' ? `${fnum(s.a)} + ${fnum(s.b)} = ${t}, more than ${fnum(s.c)}: a triangle` : k === 'flat' ? `${fnum(s.a)} + ${fnum(s.b)} = ${t}, the same as ${fnum(s.c)}: no triangle` : `${fnum(s.a)} + ${fnum(s.b)} = ${t}, less than ${fnum(s.c)}: no triangle`, 'b sun') + '</g>'; }
    return SVG(620, 290, `<g data-part="sticks">${h}</g>`);
  },
  ops: { swing(s, a) { s.up = a.show !== false; }, sum(s, a) { s.sum = a.show !== false; } }
});
