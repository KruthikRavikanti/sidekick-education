KIT.piece('boxdiagonal', {
  spec: { what: 'A see-through box with its length, width and height marked (a thin box is drawn fuller than to scale, so every part stays easy to see). The piece finds the long diagonal from one corner to the opposite corner in two right triangles: first across the floor (length and width make the floor diagonal), then standing up (the floor diagonal and the height make the long diagonal). It shades each triangle and writes the working beside the box.', use: 'The Pythagorean theorem in three dimensions, the longest stick that fits in a box, finding the right triangle inside a solid.', params: { l: 'length along the front, 1 to 20', w: 'width going back, 1 to 20', h: 'height, 1 to 20', unit: 'like cm (optional)', labels: '{l, w, h, d, D}: texts for the edges, the floor diagonal d and the long diagonal D (default: the numbers for l, w and h)' }, ops: { floor: 'show: draw the floor diagonal and shade the floor triangle', space: 'show: draw the long diagonal and shade the standing triangle', label: 'l, w, h, d, D: texts ("?" draws a blank)', work: 'what: floor | space | none: write the working for that triangle (space also keeps the floor working)' }, slots: 'd, D', parts: 'box, floor, space, work', sample: { params: { l: 4, w: 3, h: 12, unit: 'in' }, ops: [{ op: 'floor' }, { op: 'work', what: 'floor' }, { op: 'label', d: '5' }, { op: 'space' }, { op: 'work', what: 'space' }, { op: 'label', D: '13' }] }, group: 'Geometry', version: 1 },
  init(p) {
    const L = +p.l, W = +p.w, H = +p.h; need([L, W, H].every((v) => v >= 1 && v <= 20), 'boxdiagonal: l, w and h from 1 to 20');
    const lab = { l: fnum(L), w: fnum(W), h: fnum(H), d: '', D: '' }; Object.keys(p.labels || {}).forEach((k) => { need(k in lab, 'boxdiagonal: labels are l, w, h, d and D'); lab[k] = String(p.labels[k]); });
    return { L, W, H, u: p.unit ? String(p.unit) : '', lab, fl: false, sp: false, wk: 'none' };
  },
  width() { return 620; },
  root(v) { const r = Math.sqrt(v); return Math.abs(r - Math.round(r)) < 1e-9 ? fnum(Math.round(r)) : '≈ ' + fnum(r); },
  draw(s) {
    const M = Math.max(s.L, s.W, s.H), L = Math.max(s.L, 0.6 * M), W = Math.max(s.W, 0.6 * M), H = Math.max(s.H, 0.6 * M), kx = 0.6 * Math.cos(Math.PI / 6), ky = 0.6 * Math.sin(Math.PI / 6), u = Math.min(270 / (L + W * kx), 240 / (H + W * ky)), ox = 30 + (270 - (L + W * kx) * u) / 2, oy = 266;
    const pt = (x, y, z) => [+(ox + (x + y * kx) * u).toFixed(1), +(oy - (z + y * ky) * u).toFixed(1)], P = (q) => q.join(','), E = (a, b, col, w, more) => { const A = pt(...a), B = pt(...b); return LN(A[0], A[1], B[0], B[1], col, w, more); };
    const T = (k, q, cls) => { const v = s.lab[k]; if (!v) return ''; if (v === '?') return `<rect x="${q[0] - 19}" y="${q[1] - 23}" width="38" height="32" rx="8" fill="${C.forest}" stroke="${C.sun}" stroke-width="3" stroke-dasharray="6 5"/>` + TX(q[0], q[1], '?', 'sun'); return TX(q[0], q[1], v, cls); };
    let h = '<g data-part="box">';
    h += `<polygon points="${[pt(0, 0, 0), pt(L, 0, 0), pt(L, W, 0), pt(L, W, H), pt(0, W, H), pt(0, 0, H)].map(P).join(' ')}" fill="${C.soft}"/>`;
    [[[0, W, 0], [L, W, 0]], [[0, W, 0], [0, W, H]], [[0, W, 0], [0, 0, 0]]].forEach((e) => { h += E(e[0], e[1], C.sand, 2, 'stroke-dasharray="6 6" opacity="0.7"'); });
    if (s.fl) h += `<polygon data-part="floor" points="${[pt(0, 0, 0), pt(L, 0, 0), pt(L, W, 0)].map(P).join(' ')}" fill="${C.lime}" fill-opacity="0.5"/>`;
    if (s.sp) h += `<polygon data-part="space" points="${[pt(0, 0, 0), pt(L, W, 0), pt(L, W, H)].map(P).join(' ')}" fill="${C.sun}" fill-opacity="0.35"/>`;
    [[[0, 0, 0], [L, 0, 0]], [[L, 0, 0], [L, W, 0]], [[L, W, 0], [L, W, H]], [[0, 0, 0], [0, 0, H]], [[L, 0, 0], [L, 0, H]], [[0, 0, H], [L, 0, H]], [[L, 0, H], [L, W, H]], [[0, 0, H], [0, W, H]], [[0, W, H], [L, W, H]]].forEach((e) => { h += E(e[0], e[1], C.sand, 3); });
    if (s.fl) h += E([0, 0, 0], [L, W, 0], C.lime, 5);
    if (s.sp) h += E([0, 0, 0], [L, W, H], C.sun, 5);
    h += E([L, W, 0], [L, W, H], s.sp ? C.sun : C.sand, s.sp ? 5 : 3);
    const fb = pt(L / 2, 0, 0), rb = pt(L, W / 2, 0), rv = pt(L, W, H / 2), fd = pt(L * 0.62, W * 0.62, 0), sd = pt(L * 0.38, W * 0.38, H * 0.38);
    h += T('l', [fb[0], fb[1] + 26], 's') + T('w', [rb[0] + 18, rb[1] + 16], 's l') + T('h', [rv[0] + 14, rv[1] + 6], 's l');
    if (s.fl) h += T('d', [fd[0] - 12, fd[1] - 8], 's r lm');
    if (s.sp) h += T('D', [sd[0] - 14, sd[1]], 's r sun');
    h += '</g>';
    if (s.wk !== 'none') {
      const d2 = s.L * s.L + s.W * s.W, D2 = d2 + s.H * s.H, dt = this.root(d2), rows = [['floor', `${fnum(s.L)}² + ${fnum(s.W)}² = ${fnum(d2)}`, `floor diagonal = √${fnum(d2)} ${dt.indexOf('≈') === 0 ? dt : '= ' + dt}`, 'lm']];
      if (s.wk === 'space') { const Dt = this.root(D2), ds = dt.indexOf('≈') === 0 ? '(√' + fnum(d2) + ')' : dt; rows.push(['space', `${ds}² + ${fnum(s.H)}² = ${fnum(D2)}`, `long diagonal = √${fnum(D2)} ${Dt.indexOf('≈') === 0 ? Dt : '= ' + Dt}`, 'sun']); }
      h += '<g data-part="work">'; rows.forEach((r, i) => { const y = 80 + i * 100; h += `<text x="330" y="${y}" class="kt l ${r[3]}">${esc(r[1])}</text><text x="330" y="${y + 34}" class="kt l ${r[3]}">${esc(r[2])}${s.u ? ' ' + esc(s.u) : ''}</text>`; }); h += '</g>';
    }
    return SVG(620, 290, h);
  },
  ops: {
    floor(s, a) { s.fl = a.show !== false; },
    space(s, a) { s.sp = a.show !== false; if (s.sp) s.fl = true; },
    label(s, a) { ['l', 'w', 'h', 'd', 'D'].forEach((k) => { if (a[k] !== undefined) s.lab[k] = String(a[k]); }); },
    work(s, a) { need(['floor', 'space', 'none'].indexOf(a.what) >= 0, 'boxdiagonal.work: what is floor, space or none'); s.wk = a.what; }
  },
  fill(s, slot, v) { need(slot === 'd' || slot === 'D', 'boxdiagonal.fill: slot is d or D'); s.lab[slot] = String(v); }
});
