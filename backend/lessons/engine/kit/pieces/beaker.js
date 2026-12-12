KIT.piece('beaker', {
  spec: { what: 'A measuring cup with a liquid level and a scale on the side.', use: 'Liquid volume in millilitres, litres or cups, reading a scale between numbered marks, adding and pouring out.', params: { max: 'top of the scale', step: 'gap between numbered marks', value: 'the level', unit: 'text like mL', nudge: 'how far one press of the knob moves it' }, ops: { pour: 'to: the new level', show: 'v, label', clear: '' }, knobs: 'more, less; the value is the level', parts: 'level', sample: { params: { max: 500, step: 100, value: 200, unit: 'mL' }, ops: [{ op: 'pour', to: 350 }, { op: 'show', v: 350, label: '350' }, { op: 'pour', to: 100 }] }, group: 'Measurement', version: 1 },
  init(p) { const max = p.max || 500, step = p.step || 100; need(max / step <= 12, 'beaker: at most 12 numbered marks'); return { max, step, v: p.value || 0, unit: p.unit || '', marks: [], nudge: p.nudge || step / 4 }; },
  width() { return 300; },
  draw(s) { const y = (v) => +(250 - v / s.max * 210).toFixed(1); let h = `<rect data-part="level" data-k="lv" x="76" y="${y(s.v)}" width="128" height="${(264 - y(s.v)).toFixed(1)}" rx="10" fill="${C.orange}"/><path d="M70 20 V250 Q70 270 90 270 H190 Q210 270 210 250 V20" fill="none" stroke="${C.sand}" stroke-width="6" stroke-linecap="round"/>`;
    for (let v = s.step; v <= s.max + 1e-9; v += s.step) h += LN(180, y(v), 204, y(v), C.sand, 3) + TX(222, y(v) + 6, fnum(v), 's l') + LN(190, y(v - s.step / 2), 204, y(v - s.step / 2), C.sand, 2);
    s.marks.forEach((m, i) => { h += `<g data-k="mk${i}"><path d="M62 ${y(m.v)} l-14 -8 v16Z" fill="${C.lime}"/>${TX(42, y(m.v) + 6, m.label, 's r lm')}</g>`; });
    return SVG(300, 284, h + TX(262, 22, s.unit, 's sun')); },
  ops: { pour(s, a) { need(a.to >= 0 && a.to <= s.max, 'beaker.pour: off the scale'); s.v = a.to; }, show(s, a) { need(a.v >= 0 && a.v <= s.max, 'beaker.show: off the scale'); s.marks.push({ v: a.v, label: a.label === undefined ? '' : String(a.label) }); }, clear(s) { s.marks = []; } },
  knobs(s) { return [{ t: 'More', f() { s.v = lim(s.v + s.nudge, 0, s.max); } }, { t: 'Less', f() { s.v = lim(s.v - s.nudge, 0, s.max); } }]; },
  value(s) { return fnum(s.v); }
});
