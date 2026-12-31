KIT.piece('turn', {
  spec: { what: 'A shape that turns about its middle, with a faint copy left where it started and an arrow showing how far it has turned. The piece names the turn.', use: 'Quarter, half and three-quarter turns, clockwise and counterclockwise, angles as an amount of turning, rotations of a shape, a full turn as 360 degrees.', params: { shape: 'arrow (default) | flag | L | F | triangle', deg: 'how far it is already turned (clockwise is positive)', step: 'degrees for one press of a knob (default 90)' }, ops: { turn: 'deg: turn this much more; a negative number turns counterclockwise', back: 'turn back to the start', ghost: 'show: the faint copy at the start', name: 'show: write what turn it is' }, knobs: 'turn right, turn left; the value is the turn in degrees, from 0 to 359, clockwise', parts: 'shape, arc, name', sample: { params: { shape: 'F' }, ops: [{ op: 'turn', deg: 90 }, { op: 'name' }, { op: 'turn', deg: 90 }, { op: 'turn', deg: -270 }] }, group: 'Geometry', version: 1 },
  PATH: { arrow: 'M50 8L82 44H62V92H38V44H18Z', flag: 'M30 10h8v80h-8ZM38 14L84 30L38 46Z', L: 'M30 10H50V70H80V90H30Z', F: 'M28 10H78V28H48V44H70V60H48V90H28Z', triangle: 'M20 85H80V25Z' },
  init(p) { return { shape: this.PATH[p.shape] ? p.shape : 'arrow', deg: Math.round(+p.deg || 0), step: fits(Math.round(p.step || 90), 15, 180, 'turn: step'), ghost: true, nm: false }; },
  width() { return 340; },
  words(d) { const a = Math.abs(d), dir = d > 0 ? 'clockwise' : 'counterclockwise', n = { 90: 'A quarter turn', 180: 'A half turn', 270: 'A three-quarter turn', 360: 'A full turn' }[a]; return !d ? 'No turn yet' : n ? n + ' ' + dir + ': ' + a + '°' : a + '° ' + dir; },
  draw(s) { const cx = 170, cy = 150, r = 128, d = s.deg, sh = (extra) => `<path d="${this.PATH[s.shape]}" transform="rotate(${extra} ${cx} ${cy}) translate(${cx - 80} ${cy - 80}) scale(1.6)"`; let h = '';
    if (s.ghost && d % 360) h += sh(0) + ` fill="${C.sand}" opacity="0.25"/>`;
    h += `<g data-part="shape">${sh(d)} fill="${C.orange}"/></g><circle cx="${cx}" cy="${cy}" r="6" fill="${C.cream}"/>`;
    if (d) { const a = Math.abs(d) >= 360 ? (d > 0 ? 359.9 : -359.9) : d, A = PT(cx, cy, r, 0), B = PT(cx, cy, r, a), t = a * Math.PI / 180, sg = d > 0 ? 1 : -1, tx = Math.cos(t) * sg, ty = Math.sin(t) * sg, nx = Math.sin(t), ny = -Math.cos(t);
      h += `<g data-part="arc"><path d="M${A[0]} ${A[1]}A${r} ${r} 0 ${Math.abs(a) > 180 ? 1 : 0} ${d > 0 ? 1 : 0} ${B[0]} ${B[1]}" fill="none" stroke="${C.sun}" stroke-width="4" stroke-linecap="round"/><polygon points="${(B[0] + tx * 13).toFixed(1)},${(B[1] + ty * 13).toFixed(1)} ${(B[0] + nx * 8).toFixed(1)},${(B[1] + ny * 8).toFixed(1)} ${(B[0] - nx * 8).toFixed(1)},${(B[1] - ny * 8).toFixed(1)}" fill="${C.sun}"/></g>`; }
    if (s.nm) h += `<g data-part="name" data-k="nm">${TX(cx, 318, this.words(d), 'sun')}</g>`;
    return SVG(340, 330, h); },
  ops: { turn(s, a) { const d = Math.round(+a.deg); need(d && Math.abs(s.deg + d) <= 360, 'turn.turn: stay within one full turn either way'); s.deg += d; }, back(s) { s.deg = 0; }, ghost(s, a) { s.ghost = a.show !== false; }, name(s, a) { s.nm = a.show !== false; } },
  knobs(s) { return [{ t: 'Turn right', f() { if (s.deg + s.step <= 360) s.deg += s.step; } }, { t: 'Turn left', f() { if (s.deg - s.step >= -360) s.deg -= s.step; } }]; },
  value(s) { return ((s.deg % 360) + 360) % 360; }
});
