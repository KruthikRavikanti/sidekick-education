KIT.piece('ratechange', {
  spec: { what: 'A curve on a grid with two points on it and the straight line between them. The piece reads both points off the rule and works out the average rate of change between them: the rise divided by the run.',
    use: 'Average rate of change of a function over an interval, how it differs from one interval to another on a curve, slope of the line between two points, getting ready for instantaneous rate.',
    params: { rule: 'the rule in x, like "x^2" or "0.5x^2 - 2"', x1: 'first x, a whole number from −6 to 6', x2: 'second x', ymin: 'lowest y on the grid (default −2); the grid shows 12 units up from there' },
    ops: { points: 'show: mark the two points', secant: 'show: draw the line through them', triangle: 'show: the rise and the run', rate: 'show: write the rate of change', move: 'x2: slide the second point to a new x' },
    knobs: 'second point one step right, one step left; the value is the rate of change', parts: 'curve, p1, p2, secant, triangle, rate',
    sample: { params: { rule: 'x^2', x1: 0, x2: 2 }, ops: [{ op: 'points' }, { op: 'secant' }, { op: 'triangle' }, { op: 'rate' }, { op: 'move', x2: 3 }] }, group: 'Algebra and functions' },
  init(p) { const s = { rule: String(p.rule || 'x^2'), x1: p.x1 === undefined ? 0 : +p.x1, x2: p.x2 === undefined ? 2 : +p.x2, y0: p.ymin === undefined ? -2 : Math.round(+p.ymin), pt: false, sec: false, tri: false, rt: false }; CALC(s.rule); PIECES.ratechange.ok(s, s.x1); PIECES.ratechange.ok(s, s.x2); need(s.x1 !== s.x2, 'ratechange: the two points need different x values'); return s; },
  y(s, x) { return +CALC(s.rule)(x).toPrecision(12); },
  ok(s, x) { need(Number.isInteger(x) && Math.abs(x) <= 6, 'ratechange: x is a whole number from −6 to 6'); const y = PIECES.ratechange.y(s, x); need(isFinite(y) && y >= s.y0 && y <= s.y0 + 12, 'ratechange: the point at x = ' + x + ' is off the grid'); return true; },
  /* rise, run and the rate: an exact fraction when the rise is a whole number, otherwise a decimal */
  calc(s) { const P = PIECES.ratechange, rise = +(P.y(s, s.x2) - P.y(s, s.x1)).toPrecision(12), run = s.x2 - s.x1; return { rise, run, text: Number.isInteger(rise) ? RAT.str(RAT.red(rise, run)) : neg(fnum4(rise / run)) }; },
  width() { return 640; },
  draw(s) { const P = PIECES.ratechange, u = 21, G = AXES(8, 8, u, -6, 6, s.y0, s.y0 + 12, 2), X = G.X, Y = G.Y, y1 = P.y(s, s.x1), y2 = P.y(s, s.x2), c = P.calc(s); let h = G.h;
    h += `<g data-part="curve" data-k="curve">` + PLOT(8, 8, u, -6, 6, s.y0, s.y0 + 12, (x) => CALC(s.rule)(x), C.sand) + '</g>';
    if (s.sec) h += `<g data-part="secant" data-k="sec">` + PLOT(8, 8, u, -6, 6, s.y0, s.y0 + 12, (x) => y1 + (y2 - y1) / (s.x2 - s.x1) * (x - s.x1), C.sun, 'stroke-dasharray="7 6"') + '</g>';
    if (s.tri && c.rise) h += `<g data-part="triangle" data-k="tri"><path d="M${X(s.x1)} ${Y(y1)}H${X(s.x2)}V${Y(y2)}" fill="none" stroke="${C.lime}" stroke-width="4" stroke-linejoin="round"/></g>`;
    if (s.pt) h += `<circle data-part="p1" data-k="p1" cx="${X(s.x1)}" cy="${Y(y1)}" r="7" fill="${C.orange}" stroke="${C.forest}" stroke-width="2"/><circle data-part="p2" data-k="p2" cx="${X(s.x2)}" cy="${Y(y2)}" r="7" fill="${C.orange}" stroke="${C.forest}" stroke-width="2"/>`;
    let y = 40; h += `<text x="290" y="${y}" class="kt l">y = ${esc(s.rule.replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/-/g, '−'))}</text>`; y += 42;
    if (s.pt) { h += `<text x="290" y="${y}" class="kt l or">(${neg(s.x1)}, ${neg(fnum4(y1))}) and (${neg(s.x2)}, ${neg(fnum4(y2))})</text>`; y += 42; }
    if (s.tri) { h += `<text x="290" y="${y}" class="kt l lm">rise ${neg(fnum4(c.rise))}, run ${neg(c.run)}</text>`; y += 42; }
    if (s.rt) { h += `<g data-part="rate"><text x="290" y="${y}" class="kt l sun">rate of change</text><text x="290" y="${y + 38}" class="kt b l sun">${neg(fnum4(c.rise))} ÷ ${neg(c.run)} = ${c.text}</text></g>`; }
    return SVG(640, 270, h); },
  ops: { points(s, a) { s.pt = a.show !== false; }, secant(s, a) { s.sec = a.show !== false; if (s.sec) s.pt = true; }, triangle(s, a) { s.tri = a.show !== false; if (s.tri) s.pt = true; }, rate(s, a) { s.rt = a.show !== false; },
    move(s, a) { const x = +a.x2; PIECES.ratechange.ok(s, x); need(x !== s.x1, 'ratechange.move: the two points need different x values'); s.x2 = x; s.pt = true; } },
  knobs(s) { const go = (d) => () => { let x = s.x2 + d; if (x === s.x1) x += d; try { PIECES.ratechange.ok(s, x); s.x2 = x; } catch (e) { /* stays where it is at the edge of the grid */ } }; return [{ t: 'Point right', f: go(1) }, { t: 'Point left', f: go(-1) }]; },
  value(s) { return PIECES.ratechange.calc(s).text; }
});
