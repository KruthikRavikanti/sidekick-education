KIT.piece('angle', {
  spec: { what: 'An angle: two rays from one point, with an optional protractor. The protractor can carry both scales, the way a real one does, and the piece can mark the two numbers where the ray crosses them. A dashed ray can split the angle into two labelled parts that add up.', use: 'Naming angles as acute, right, obtuse or straight, measuring with a protractor, reading the right scale, sketching an angle of a given size, adding angles side by side.', params: { deg: 'size in degrees, 0 to 180', protractor: 'true shows the protractor; "two" shows both scales (inside counts up from the right, outside counts up from the left)', label: 'text at the angle, or "deg" to show the number' }, ops: { set: 'deg', protractor: 'show; two: true for both scales', label: 'text', split: 'deg: a dashed ray inside the angle (0 removes it); labels: true writes each part\'s size', read: 'show: mark the inside and outside numbers where the ray crosses the protractor; pick: in | out lights the one to use', sum: 'show: write the angle under it, as its parts added when it is split (30° + 45° = 75°)' }, knobs: 'open or close the angle by 5 degrees; the value is its size', parts: 'arc, ray, read, sum', sample: { params: { deg: 60, protractor: 'two' }, ops: [{ op: 'read' }, { op: 'read', pick: 'in' }, { op: 'set', deg: 75 }, { op: 'protractor', show: false }, { op: 'split', deg: 30, labels: true }, { op: 'sum' }] }, group: 'Geometry', version: 2 },
  init(p) { return { d: fits(p.deg === undefined ? 45 : p.deg, 0, 180, 'angle: deg'), pro: p.protractor === 'two' ? 2 : p.protractor ? 1 : 0, label: p.label === undefined ? '' : String(p.label), split: 0, slab: false, read: false, pick: '', sum: false }; },
  width() { return 440; },
  draw(s) { const cx = 220, cy = 236, ray = (deg, r) => PT(cx, cy, r, 90 - deg), sector = (a, b, r, col, part) => { const p0 = ray(a, r), p1 = ray(b, r); return `<path ${part ? `data-part="${part}"` : ''} d="M${cx} ${cy} L${p0[0]} ${p0[1]} A${r} ${r} 0 0 0 ${p1[0]} ${p1[1]}Z" fill="${col}"/>`; }; let h = '';
    if (s.pro) { h += `<path d="M${cx - 190} ${cy} A190 190 0 0 1 ${cx + 190} ${cy}Z" fill="${C.soft}"/>`;
      rng(19).forEach((i) => { const big = i % 3 === 0, a = ray(i * 10, 190), b = ray(i * 10, s.pro === 2 ? (big ? 170 : 179) : (big ? 168 : 178)); h += LN(a[0], a[1], b[0], b[1], C.sand, 2);
        if (big) { const dy = i === 0 || i === 18 ? -14 : 5; if (s.pro === 2) { const o = ray(i * 10, 156), n = ray(i * 10, 124); h += TX(o[0], o[1] + dy, 180 - i * 10, 's') + TX(n[0], n[1] + dy, i * 10, 's'); } else { const t = ray(i * 10, 152); h += TX(t[0], t[1] + dy, i * 10, 'xs'); } } }); }
    const e = ray(s.d, 200), r0 = ray(0, 200), a0 = ray(0, 54), a1 = ray(s.d, 54), m = ray(s.d / 2, 92);
    if (s.split && s.slab) h += `<g data-part="arc">${sector(0, s.split, 62, C.sun)}${sector(s.split, s.d, 62, C.lime)}</g>`;
    else h += s.d === 90 ? `<rect data-part="arc" x="${cx}" y="${cy - 44}" width="44" height="44" fill="${C.sun}"/>` : `<path data-part="arc" d="M${cx} ${cy} L${a0[0]} ${a0[1]} A54 54 0 0 0 ${a1[0]} ${a1[1]}Z" fill="${C.sun}"/>`;
    h += LN(cx, cy, r0[0], r0[1], C.sand, 6) + `<g data-part="ray">${LN(cx, cy, e[0], e[1], C.orange, 6)}</g>`;
    if (s.split) { const sp = ray(s.split, 200); h += LN(cx, cy, sp[0], sp[1], C.lime, 4, 'stroke-dasharray="8 7"');
      if (s.slab) { const q0 = ray(s.split / 2, 116), q1 = ray((s.split + s.d) / 2, 116); h += TX(q0[0], q0[1] + 9, s.split + '°', 'b sun') + TX(q1[0], q1[1] + 9, (s.d - s.split) + '°', 'b lm'); } }
    if (s.pro && s.read) { const chip = (r, v, on) => { const c = ray(s.d, r); return `<rect x="${c[0] - 25}" y="${c[1] - 14}" width="50" height="28" rx="9" fill="${on ? C.sun : C.forest}" stroke="${C.sun}" stroke-width="${on ? 0 : 2}"/>` + TX(c[0], c[1] + 6, v, on ? 's dk' : 's'); };
      h += `<g data-part="read">` + (s.pro === 2 ? chip(156, 180 - s.d, s.pick === 'out') + chip(126, s.d, s.pick === 'in') : chip(152, s.d, s.pick === 'in')) + '</g>'; }
    const lab = s.split && s.slab ? '' : s.label === 'deg' ? s.d + '°' : s.label;
    const H = s.sum ? 300 : 262, sum = s.sum ? `<g data-part="sum">${TX(cx, 290, s.split ? s.split + '° + ' + (s.d - s.split) + '° = ' + s.d + '°' : s.d + '°', 'b sun')}</g>` : '';
    return SVG(440, H, h + `<circle cx="${cx}" cy="${cy}" r="8" fill="${C.cream}"/>` + (lab ? TX(m[0], m[1] + 8, lab, 'b') : '') + sum); },
  ops: { set(s, a) { need(a.deg >= 0 && a.deg <= 180, 'angle.set: 0 to 180'); s.d = a.deg; if (s.split > s.d) s.split = 0; },
    protractor(s, a) { s.pro = a.show === false ? 0 : (a.two || s.pro === 2) ? 2 : 1; },
    label(s, a) { s.label = String(a.text === undefined ? '' : a.text); },
    split(s, a) { need(a.deg >= 0 && a.deg <= s.d, 'angle.split: must sit inside the angle'); s.split = a.deg; if (a.labels !== undefined) s.slab = !!a.labels; },
    read(s, a) { need(s.pro, 'angle.read: show the protractor first'); s.read = a.show !== false; s.pick = a.pick === 'in' || a.pick === 'out' ? a.pick : ''; need(!(s.pick === 'out' && s.pro !== 2), 'angle.read: pick out needs the two-scale protractor'); },
    sum(s, a) { s.sum = a.show !== false; } },
  knobs(s) { return [{ t: 'Open', f() { s.d = lim(s.d + 5, 0, 180); } }, { t: 'Close', f() { s.d = lim(s.d - 5, 0, 180); } }]; },
  value(s) { return s.d; }
});
