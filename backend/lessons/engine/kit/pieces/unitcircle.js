KIT.piece('unitcircle', {
  spec: { what: 'The unit circle: a point that goes round a circle of radius 1, with its triangle and its coordinates. The piece works the values out itself.', use: 'Sine and cosine as coordinates, special angles, signs in each quarter, degrees and radians.', params: { deg: 'the angle in degrees, a multiple of 15', triangle: 'true draws the triangle under the point', coords: 'true writes the coordinates', radians: 'true writes the angle in radians as well' }, ops: { set: 'deg', triangle: 'show', coords: 'show', radians: 'show' }, knobs: 'turn 15 degrees more or less; the value is the angle in degrees', parts: 'point, cos, sin, coords', sample: { params: { deg: 30 }, ops: [{ op: 'triangle' }, { op: 'coords' }, { op: 'set', deg: 135 }, { op: 'radians' }, { op: 'set', deg: 240 }] }, group: 'Algebra and functions', version: 1 },
  ok(d) { need(Number.isInteger(d / 15) && d >= 0 && d <= 360, 'unitcircle: a multiple of 15 from 0 to 360'); return d; },
  init(p) { return { deg: this.ok(p.deg === undefined ? 30 : p.deg), tri: !!p.triangle, co: !!p.coords, rad: !!p.radians }; },
  exact(v) { const a = Math.abs(v), sg = v < -1e-9 ? '−' : '', T = [[0, '0'], [.5, '1/2'], [Math.SQRT1_2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1']], hit = T.filter((t) => Math.abs(t[0] - a) < 1e-6)[0]; return hit ? (hit[1] === '0' ? '0' : sg + hit[1]) : sg + a.toFixed(2); },
  rads(d) { if (d === 0) return '0'; const g = (a, b) => b ? g(b, a % b) : a, k = g(d, 180), n = d / k, m = 180 / k; return (n === 1 ? '' : n) + 'π' + (m === 1 ? '' : '/' + m); },
  width() { return 520; },
  draw(s) { const cx = 160, cy = 150, r = 112, t = s.deg * Math.PI / 180, co = Math.cos(t), si = Math.sin(t), px = +(cx + r * co).toFixed(1), py = +(cy - r * si).toFixed(1), a0 = [cx + 30, cy], a1 = [+(cx + 30 * co).toFixed(1), +(cy - 30 * si).toFixed(1)];
    let h = LN(20, cy, 300, cy, '#2e7d57', 2) + LN(cx, 10, cx, 290, '#2e7d57', 2) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.lime}" stroke-width="3"/>` + TX(cx + r + 14, cy + 20, '1', 'xs') + TX(cx - r - 14, cy + 20, '−1', 'xs');
    if (s.deg % 360) h += `<path d="M${a0[0]} ${a0[1]} A30 30 0 ${s.deg > 180 ? 1 : 0} 0 ${a1[0]} ${a1[1]}" fill="none" stroke="${C.sand}" stroke-width="3"/>`;
    if (s.tri) h += `<g data-part="cos">${LN(cx, cy, px, cy, C.sun, 6)}</g><g data-part="sin">${LN(px, cy, px, py, C.orange, 6)}</g>`;
    h += LN(cx, cy, px, py, C.cream, 4, 'data-k="rad"') + `<circle data-part="point" data-k="pt" cx="${px}" cy="${py}" r="9" fill="${C.cream}"/>`;
    h += TX(410, 70, s.deg + '°' + (s.rad ? '  =  ' + this.rads(s.deg) : ''), 'b');
    if (s.co) h += `<g data-part="coords">${TX(336, 132, 'cos', 's l sun')}${TX(390, 134, this.exact(co), 'b l sun')}${TX(336, 180, 'sin', 's l or')}${TX(390, 182, this.exact(si), 'b l or')}</g>`;
    return SVG(520, 300, h); },
  ops: { set(s, a) { s.deg = PIECES.unitcircle.ok(a.deg); }, triangle(s, a) { s.tri = a.show !== false; }, coords(s, a) { s.co = a.show !== false; }, radians(s, a) { s.rad = a.show !== false; } },
  knobs(s) { return [{ t: '+15°', f() { s.deg = (s.deg + 15) % 360; } }, { t: '−15°', f() { s.deg = (s.deg + 345) % 360; } }]; },
  value(s) { return s.deg; }
});
