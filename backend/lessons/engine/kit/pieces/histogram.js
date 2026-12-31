KIT.piece('histogram', {
  spec: { what: 'A histogram: touching bars that count how many values fall in each interval.', use: 'Grouped data, the shape of a distribution, where most values fall.', params: { title: '', start: 'left edge of the first bar', size: 'how wide each interval is', counts: 'list: how tall each bar is', max: 'top of the scale', step: 'gap between scale lines' }, ops: { point: 'i: highlight one bar (also: true keeps the bars already lit)', set: 'i, v', clear: '' }, taps: 'bars', parts: 'bar<index>', sample: { params: { title: 'Minutes to get to school', start: 0, size: 10, counts: [3, 7, 9, 4, 1], max: 10, step: 2 }, ops: [{ op: 'point', i: 2 }, { op: 'set', i: 4, v: 5 }, { op: 'clear' }] }, group: 'Data and chance', version: 1 },
  init(p) { const c = (p.counts || [1, 2]).slice(); need(c.length >= 2 && c.length <= 12, 'histogram: 2 to 12 bars'); const max = p.max || Math.max.apply(null, c); return { title: p.title || '', start: p.start || 0, size: p.size || 10, c, max, step: p.step || Math.max(1, Math.ceil(max / 5)), hl: [], x: {} }; },
  width() { return 560; },
  draw(s) { const n = s.c.length, bw = 450 / n, x = (i) => +(70 + i * bw).toFixed(1), y = (v) => +(250 - v / s.max * 180).toFixed(1); let h = s.title ? TX(300, 32, s.title, 'b sun') : '';
    for (let v = 0; v <= s.max + 1e-9; v += s.step) h += LN(60, y(v), 530, y(v), v ? '#1b7044' : C.sand, v ? 2 : 4) + TX(52, y(v) + 6, fnum(v), 's r');
    s.c.forEach((v, i) => { h += `<rect data-k="b${i}" data-part="bar${i}" data-tap="bars:${i}" x="${x(i) + 1}" y="${y(v)}" width="${(bw - 2).toFixed(1)}" height="${(250 - y(v)).toFixed(1)}" fill="${s.hl.includes(i) ? C.sun : C.orange}" ${s.x[i] ? `stroke="${C.cream}" stroke-width="4"` : ''}/>`; });
    rng(n + 1).forEach((i) => { h += TX(x(i), 276, fnum(s.start + i * s.size), 's'); });
    return SVG(560, 284, h); },
  ops: { point(s, a) { need(s.c[a.i] !== undefined, 'histogram.point: no such bar'); s.hl = a.also ? s.hl.concat([a.i]) : [a.i]; }, set(s, a) { need(s.c[a.i] !== undefined && a.v >= 0 && a.v <= s.max, 'histogram.set: no such bar, or off the scale'); s.c[a.i] = a.v; }, clear(s) { s.hl = []; s.x = {}; } },
  tap(s, g, i) { s.x[i] = !s.x[i]; },
  picked(s) { return Object.keys(s.x).filter((k) => s.x[k]).map(Number); }
});
