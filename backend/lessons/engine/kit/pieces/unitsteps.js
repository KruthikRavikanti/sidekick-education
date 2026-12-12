KIT.piece('unitsteps', {
  spec: { what: 'The metric staircase: each step down is ten times as many of a smaller unit, each step up is ten times fewer of a bigger one.', use: 'Changing between metric units of length, mass and volume; why you multiply for smaller units and divide for bigger ones.', params: { base: 'm (length, default) | g (mass) | L (volume)', unit: 'the unit to start on, like km', value: 'the starting amount' }, ops: { start: 'unit, value: put a new amount on a step', go: 'unit: hop to that unit, one step at a time' }, knobs: 'one step to a smaller unit, one step to a bigger unit; the value is the amount in the unit it stands on', parts: 'u<index>, from, now', sample: { params: { base: 'm', unit: 'm', value: 3.5 }, ops: [{ op: 'go', unit: 'cm' }, { op: 'go', unit: 'mm' }, { op: 'start', unit: 'mm', value: 4200 }, { op: 'go', unit: 'm' }] }, group: 'Measurement', version: 1 },
  U(s) { return ['k', 'h', 'da', '', 'd', 'c', 'm'].map((p) => p + s.base); },
  at(s, u) { const i = this.U(s).indexOf(String(u)); need(i >= 0, 'unitsteps: no unit called ' + u + ' on this staircase'); return i; },
  init(p) { const s = { base: ['m', 'g', 'L'].indexOf(p.base) >= 0 ? p.base : 'm', v: p.value === undefined ? 1 : +p.value }; s.from = s.to = this.at(s, p.unit || s.base); return s; },
  width() { return 580; },
  value(s) { return String(Number((s.v * Math.pow(10, s.to - s.from)).toPrecision(12))); },
  draw(s) { const U = this.U(s), X = (i) => 14 + i * 79, Y = (i) => 118 + i * 22; let h = '';
    U.forEach((u, i) => { h += `<g data-part="u${i}"><rect x="${X(i)}" y="${Y(i)}" width="80" height="${284 - Y(i)}" fill="${i === s.to ? C.orange : i % 2 ? '#16683f' : C.soft}"/>${TX(X(i) + 40, Y(i) + 28, u, i === s.to ? 'dk' : '')}</g>`; });
    const d = s.to > s.from ? 1 : -1; for (let i = s.from; i !== s.to; i += d) { const a = X(i) + 40, b = X(i + d) + 40, top = Math.min(Y(i), Y(i + d)) - 30; h += `<path d="M${a} ${Y(i) - 6} Q${(a + b) / 2} ${top - 16} ${b} ${Y(i + d) - 6}" fill="none" stroke="${C.lime}" stroke-width="3"/>` + TX((a + b) / 2, top - 10, d > 0 ? '× 10' : '÷ 10', 's lm'); }
    h += s.from === s.to ? `<g data-part="now" data-k="now">${TX(290, 46, this.value(s) + ' ' + U[s.to], 'b sun')}</g>` : TX(290, 46, '=', 'b') + TX(270, 46, fnum4(s.v) + ' ' + U[s.from], 'b r', 'data-part="from"') + `<g data-part="now" data-k="now">${TX(310, 46, this.value(s) + ' ' + U[s.to], 'b l sun')}</g>`;
    return SVG(580, 286, h); },
  ops: { start(s, a) { s.from = s.to = PIECES.unitsteps.at(s, a.unit); s.v = +a.value; need(isFinite(s.v), 'unitsteps.start: give a value'); }, go(s, a) { s.to = PIECES.unitsteps.at(s, a.unit); } },
  knobs(s) { return [{ t: 'Smaller unit', f() { if (s.to < 6) s.to++; } }, { t: 'Bigger unit', f() { if (s.to > 0) s.to--; } }]; }
});
