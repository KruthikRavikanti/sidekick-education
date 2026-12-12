KIT.piece('boxplot', {
  spec: { what: 'A box plot on a number line: smallest, lower quartile, median, upper quartile, biggest.', use: 'Five-number summary, median, range and interquartile range, comparing sets of data.', params: { min: 'start of the number line', max: 'end', step: 'gap between marks', five: 'the five numbers [smallest, Q1, median, Q3, biggest]', show: 'how many of the five are drawn at the start (default 5)' }, ops: { reveal: 'n: draw the first n of the five numbers', label: 'show: write each value above its line', iqr: 'show: bracket the box' }, parts: 'box, median', sample: { params: { min: 0, max: 20, step: 2, five: [3, 6, 9, 13, 18], show: 2 }, ops: [{ op: 'reveal', n: 3 }, { op: 'reveal', n: 5 }, { op: 'label' }, { op: 'iqr' }] }, group: 'Data and chance', version: 1 },
  init(p) { const f = (p.five || [1, 2, 3, 4, 5]).slice(), min = p.min === undefined ? 0 : p.min, max = p.max === undefined ? 10 : p.max, step = p.step || 1; need(f.length === 5 && f.every((v, i) => !i || v >= f[i - 1]), 'boxplot: five numbers in order'); need(f[0] >= min && f[4] <= max && (max - min) / step <= 20, 'boxplot: the five numbers must sit on the line; at most 20 marks'); return { min, max, step, f, n: p.show === undefined ? 5 : lim(p.show, 0, 5), lab: false, iqr: false }; },
  width() { return 600; },
  draw(s) { const x = (v) => +(40 + (v - s.min) / (s.max - s.min) * 520).toFixed(1), f = s.f; let h = LN(24, 170, 576, 170, C.sand, 4);
    for (let v = s.min; v <= s.max + 1e-9; v += s.step) h += LN(x(v), 163, x(v), 177, C.sand, 3) + TX(x(v), 198, fnum(v), 's');
    if (s.n >= 4) h += `<rect data-part="box" x="${x(f[1])}" y="66" width="${(x(f[3]) - x(f[1])).toFixed(1)}" height="64" rx="8" fill="${C.orange}"/>`;
    if (s.n >= 5) h += LN(x(f[0]), 98, x(f[1]), 98, C.sand, 4) + LN(x(f[3]), 98, x(f[4]), 98, C.sand, 4);
    f.forEach((v, i) => { if (i >= s.n) return; const end = i === 0 || i === 4; h += LN(x(v), end ? 78 : 62, x(v), end ? 118 : 134, i === 2 ? C.cream : C.sand, i === 2 ? 6 : 4, `data-k="f${i}"${i === 2 ? ' data-part="median"' : ''}`); if (s.lab) h += TX(x(v), 50, fnum(v), 's sun'); });
    if (s.iqr && s.n >= 4) h += `<path d="M${x(f[1])} 30 v-8 H${x(f[3])} v8" fill="none" stroke="${C.lime}" stroke-width="3"/>` + TX((x(f[1]) + x(f[3])) / 2, 16, 'IQR ' + fnum(f[3] - f[1]), 'xs lm');
    return SVG(600, 208, h); },
  ops: { reveal(s, a) { need(a.n >= 0 && a.n <= 5, 'boxplot.reveal: 0 to 5'); s.n = a.n; }, label(s, a) { s.lab = a.show !== false; }, iqr(s, a) { s.iqr = a.show !== false; } }
});
