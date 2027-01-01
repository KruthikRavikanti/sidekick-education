KIT.piece('fracarea', {
  spec: { what: 'A square cut one way for the first fraction and the other way for the second. Where the two shadings overlap is their product.', use: 'Multiplying two fractions, a fraction of a fraction, area with fraction sides, the chance of two things both happening.', params: { a: 'first fraction, like "2/3" (shaded in columns)', b: 'second fraction, like "1/2" (shaded in rows)' }, ops: { show: 'what: a | b | both | none', label: 'show: write the product' }, taps: 'cells', parts: 'overlap, label', sample: { params: { a: '2/3', b: '1/2' }, ops: [{ op: 'show', what: 'a' }, { op: 'show', what: 'both' }, { op: 'label' }] }, group: 'Fractions, decimals, percent', version: 1 },
  fr(t) { const m = /^(\d+)\/(\d+)$/.exec(String(t)); need(m && +m[2] >= 1 && +m[2] <= 10 && +m[1] <= +m[2], 'fracarea: fractions like 2/3, with bottoms up to 10'); return [+m[1], +m[2]]; },
  init(p) { return { a: this.fr(p.a || '1/2'), b: this.fr(p.b || '1/2'), show: 'none', lab: false, x: {} }; },
  width() { return 500; },
  draw(s) { const S = 220, cw = S / s.a[1], rh = S / s.b[1], ox = 74, oy = 60, sa = s.show === 'a' || s.show === 'both', sb = s.show === 'b' || s.show === 'both'; let h = '';
    rng(s.b[1]).forEach((r) => rng(s.a[1]).forEach((c) => { const ina = sa && c < s.a[0], inb = sb && r < s.b[0], i = r * s.a[1] + c; h += `<rect data-tap="cells:${i}" x="${(ox + c * cw + 1.5).toFixed(1)}" y="${(oy + r * rh + 1.5).toFixed(1)}" width="${(cw - 3).toFixed(1)}" height="${(rh - 3).toFixed(1)}" rx="5" fill="${ina && inb ? C.lime : ina ? C.sun : inb ? C.orange : C.soft}" ${ina && inb ? 'data-part="overlap"' : ''} ${s.x[i] ? `stroke="${C.cream}" stroke-width="4"` : ''}/>`; }));
    h += TX(ox + S / 2, 34, s.a[0] + '/' + s.a[1], 'b sun') + TX(ox - 36, oy + S / 2 + 9, s.b[0] + '/' + s.b[1], 'b or');
    if (s.lab) h += TX(398, 150, `${s.a[0]}/${s.a[1]} × ${s.b[0]}/${s.b[1]}`, 'b', 'data-part="label"') + TX(398, 206, '= ' + s.a[0] * s.b[0] + '/' + s.a[1] * s.b[1], 'b lm');
    return SVG(500, 290, h); },
  ops: { show(s, a) { need(['a', 'b', 'both', 'none'].indexOf(a.what) >= 0, 'fracarea.show: a, b, both or none'); s.show = a.what; }, label(s, a) { s.lab = a.show !== false; } },
  tap: PICK.tap, picked: PICK.picked
});
