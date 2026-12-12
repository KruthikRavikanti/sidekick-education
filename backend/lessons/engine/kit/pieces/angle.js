KIT.piece('angle', {
  spec: { what: 'An angle: two rays from one point, with an optional protractor.', use: 'Naming angles as acute, right, obtuse or straight, measuring with a protractor, adding angles.', params: { deg: 'size in degrees, 0 to 180', protractor: 'true shows the protractor', label: 'text at the angle, or "deg" to show the number' }, ops: { set: 'deg', protractor: 'show', label: 'text', split: 'deg: a dashed ray inside the angle (0 removes it)' }, knobs: 'open or close the angle by 5 degrees; the value is its size', parts: 'arc, ray', sample: { params: { deg: 60, label: 'deg' }, ops: [{ op: 'protractor' }, { op: 'set', deg: 90 }, { op: 'set', deg: 135 }, { op: 'split', deg: 45 }] }, group: 'Geometry', version: 1 },
  init(p) { return { d: lim(p.deg === undefined ? 45 : p.deg, 0, 180), pro: !!p.protractor, label: p.label === undefined ? '' : String(p.label), split: 0 }; },
  width() { return 440; },
  draw(s) { const cx = 220, cy = 236, ray = (deg, r) => PT(cx, cy, r, 90 - deg); let h = '';
    if (s.pro) { h += `<path d="M${cx - 190} ${cy} A190 190 0 0 1 ${cx + 190} ${cy}Z" fill="${C.soft}"/>`; rng(19).forEach((i) => { const a = ray(i * 10, 190), b = ray(i * 10, i % 3 === 0 ? 168 : 178), t = ray(i * 10, 152); h += LN(a[0], a[1], b[0], b[1], C.sand, 2); if (i % 3 === 0) h += TX(t[0], t[1] + 5, i * 10, 'xs'); }); }
    const e = ray(s.d, 200), r0 = ray(0, 200), a0 = ray(0, 54), a1 = ray(s.d, 54), m = ray(s.d / 2, 92);
    h += s.d === 90 ? `<rect data-part="arc" x="${cx}" y="${cy - 44}" width="44" height="44" fill="${C.sun}"/>` : `<path data-part="arc" d="M${cx} ${cy} L${a0[0]} ${a0[1]} A54 54 0 0 0 ${a1[0]} ${a1[1]}Z" fill="${C.sun}"/>`;
    h += LN(cx, cy, r0[0], r0[1], C.sand, 6) + `<g data-part="ray">${LN(cx, cy, e[0], e[1], C.orange, 6)}</g>`;
    if (s.split) { const sp = ray(s.split, 200); h += LN(cx, cy, sp[0], sp[1], C.lime, 4, 'stroke-dasharray="8 7"'); }
    const lab = s.label === 'deg' ? s.d + '°' : s.label;
    return SVG(440, 262, h + `<circle cx="${cx}" cy="${cy}" r="8" fill="${C.cream}"/>` + (lab ? TX(m[0], m[1] + 8, lab, 'b') : '')); },
  ops: { set(s, a) { need(a.deg >= 0 && a.deg <= 180, 'angle.set: 0 to 180'); s.d = a.deg; }, protractor(s, a) { s.pro = a.show !== false; }, label(s, a) { s.label = String(a.text === undefined ? '' : a.text); }, split(s, a) { need(a.deg >= 0 && a.deg <= s.d, 'angle.split: must sit inside the angle'); s.split = a.deg; } },
  knobs(s) { return [{ t: 'Open', f() { s.d = lim(s.d + 5, 0, 180); } }, { t: 'Close', f() { s.d = lim(s.d - 5, 0, 180); } }]; },
  value(s) { return s.d; }
});
