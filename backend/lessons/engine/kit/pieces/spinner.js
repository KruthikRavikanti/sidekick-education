KIT.piece('spinner', {
  spec: { what: 'A spinner: a circle of coloured sections with an arrow.', use: 'Chance and probability, likely and unlikely, fair and unfair, counting outcomes, recording results.', params: { sections: 'list of labels, or {label, share} for sections of different sizes; sections with the same label share a colour', on: 'which section the arrow points at (default 0)' }, ops: { spin: 'to: the section the arrow lands on', tally: 'label, n: count results in a running list', clear: '' }, taps: 'sections', parts: 's<index>', sample: { params: { sections: ['red', 'blue', 'red', 'green'] }, ops: [{ op: 'spin', to: 1 }, { op: 'tally', label: 'blue' }, { op: 'spin', to: 2 }, { op: 'tally', label: 'red' }] }, group: 'Data and chance', version: 1 },
  init(p) { const sec = (p.sections || ['A', 'B']).map((x) => typeof x === 'object' ? { label: String(x.label), share: x.share || 1 } : { label: String(x), share: 1 }); need(sec.length >= 2 && sec.length <= 10, 'spinner: 2 to 10 sections'); return { sec, on: lim(p.on || 0, 0, sec.length - 1), n: 0, tally: {}, x: {} }; },
  width(s) { return Object.keys(s.tally).length ? 440 : 264; },
  draw(s) { const tot = s.sec.reduce((a, x) => a + x.share, 0), cols = [C.orange, C.sun, C.lime, C.cream, C.tint, C.sand], uniq = []; let a = 0, h = '', mid = 0;
    s.sec.forEach((x, i) => { if (uniq.indexOf(x.label) < 0) uniq.push(x.label); const a1 = a + 360 * x.share / tot, m = PT(132, 130, 72, (a + a1) / 2); if (i === s.on) mid = (a + a1) / 2; h += `<path data-part="s${i}" data-tap="sections:${i}" d="${PIECES.pie.arc(132, 130, 112, a, a1)}" fill="${cols[uniq.indexOf(x.label) % 6]}" stroke="${s.x[i] ? C.orange : C.forest}" stroke-width="${s.x[i] ? 7 : 3}"/>` + TX(m[0], m[1] + 6, x.label, 's dk'); a = a1; });
    const tip = PT(132, 130, 88, mid); h += `<g data-k="arrow${s.n}">${LN(132, 130, tip[0], tip[1], C.forest, 8)}<circle cx="132" cy="130" r="12" fill="${C.forest}"/></g>`;
    Object.keys(s.tally).forEach((k, i) => { h += TX(290, 44 + i * 34, k, 'l') + TX(410, 44 + i * 34, s.tally[k], 'sun'); });
    return SVG(this.width(s), 262, h); },
  ops: { spin(s, a) { need(s.sec[a.to], 'spinner.spin: no such section'); s.on = a.to; s.n++; }, tally(s, a) { need(Object.keys(s.tally).length < 6 || s.tally[String(a.label)], 'spinner.tally: at most 6 rows'); s.tally[String(a.label)] = (s.tally[String(a.label)] || 0) + (a.n || 1); }, clear(s) { s.tally = {}; s.x = {}; } },
  tap(s, g, i) { s.x[i] = !s.x[i]; },
  picked(s) { return Object.keys(s.x).filter((k) => s.x[k]).map(Number); }
});
