KIT.piece('ruler', {
  spec: { what: 'A ruler with a coloured bar lying on it to measure.', use: 'Measuring length in inches (halves, quarters, eighths) or centimetres, starting from zero or not, comparing lengths.', params: { unit: 'in | cm', length: 'how long the ruler is (default 6 in or 12 cm)', marks: 'for inches: 1, 2, 4 or 8 marks in each inch (default 4)', from: 'where the bar starts (default 0)', to: 'where the bar ends' }, ops: { bar: 'from, to: move or resize the bar', show: 'v, label: an arrow pointing at one mark', clear: '' }, knobs: 'make the bar one mark longer or shorter; the value is the bar length', parts: 'bar, arrow', sample: { params: { unit: 'in', length: 6, marks: 4, from: 0, to: 3.5 }, ops: [{ op: 'show', v: 3.5, label: '3 1/2' }, { op: 'bar', from: 1, to: 4.5 }, { op: 'clear' }, { op: 'bar', from: 0, to: 2.25 }] }, group: 'Measurement', version: 1 },
  init(p) { const cm = p.unit === 'cm', len = p.length || (cm ? 12 : 6); need(len >= 2 && len <= 15, 'ruler: length 2 to 15'); return { cm, len, per: cm ? 2 : (p.marks || 4), from: p.from || 0, to: p.to === undefined ? 1 : p.to, arrows: [] }; },
  width() { return 600; },
  draw(s) { const u = 540 / s.len, x = (v) => +(30 + v * u).toFixed(1); let h = `<rect data-part="bar" data-k="bar" x="${x(s.from)}" y="14" width="${Math.max(2, (s.to - s.from) * u).toFixed(1)}" height="34" rx="8" fill="${C.orange}"/><rect x="14" y="60" width="572" height="84" rx="12" fill="${C.sun}"/>`;
    rng(s.len * s.per + 1).forEach((i) => { const whole = i % s.per === 0, half = !whole && (i * 2) % s.per === 0; h += LN(x(i / s.per), 60, x(i / s.per), 60 + (whole ? 34 : half ? 24 : 15), C.forest, whole ? 3 : 2); if (whole) h += TX(x(i / s.per), 122, i / s.per, 'dk'); });
    h += TX(566, 138, s.cm ? 'cm' : 'in', 'xs dk');
    s.arrows.forEach((a, i) => { h += `<g data-part="arrow" data-k="ar${i}"><path d="M${x(a.v)} 150 l-9 15 h18Z" fill="${C.lime}"/>${TX(x(a.v), 188, a.label, 'lm')}</g>`; });
    return SVG(600, 198, h); },
  ops: { bar(s, a) { need(a.from >= 0 && a.to > a.from && a.to <= s.len, 'ruler.bar: the bar must sit on the ruler'); s.from = a.from; s.to = a.to; }, show(s, a) { need(a.v >= 0 && a.v <= s.len, 'ruler.show: off the ruler'); s.arrows.push({ v: a.v, label: a.label === undefined ? '' : String(a.label) }); }, clear(s) { s.arrows = []; } },
  knobs(s) { const d = 1 / s.per; return [{ t: 'Longer', f() { s.to = lim(s.to + d, s.from + d, s.len); } }, { t: 'Shorter', f() { s.to = lim(s.to - d, s.from + d, s.len); } }]; },
  value(s) { return fnum(s.to - s.from); }
});
