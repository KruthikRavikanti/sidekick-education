KIT.piece('piecewise', {
  spec: { what: 'A rule made of two or three parts, each used on its own stretch of x. The graph draws every part over its stretch, with a filled dot where an end is included and a hollow dot where it is not. For any x the piece finds which part is used and works out the value.',
    use: 'Piecewise-defined functions, reading which rule applies, open and closed endpoints, step and absolute value functions written in parts, checking whether a graph has a jump.',
    params: { parts: 'list of 2 or 3 {rule, from, to, ends}: rule in x like "x + 4"; from and to are whole numbers from −6 to 6; ends is "[]", "[)", "(]" or "()" for which ends are included', ymin: 'lowest y on the grid (default −2); the grid shows 12 units up from there' },
    ops: { find: 'x: mark the point at this x, light the part that is used and write the value', clear: 'take the marked point away' },
    taps: 'parts (the written rules, top to bottom)', parts: 'part<index>, rule<index>, point, value',
    sample: { params: { parts: [{ rule: 'x + 4', from: -6, to: 0, ends: '[)' }, { rule: 'x^2', from: 0, to: 3, ends: '[]' }] }, ops: [{ op: 'find', x: -2 }, { op: 'find', x: 0 }, { op: 'find', x: 2 }] }, group: 'Algebra and functions' },
  init(p) { const parts = (p.parts || [{ rule: 'x + 4', from: -6, to: 0, ends: '[)' }, { rule: 'x^2', from: 0, to: 3, ends: '[]' }]).map((q) => { const e = String(q.ends || '[]'); need(/^[\[(][\])]$/.test(e), 'piecewise: ends is "[]", "[)", "(]" or "()"'); CALC(q.rule); return { rule: String(q.rule), a: +q.from, b: +q.to, oa: e[0] === '(', ob: e[1] === ')' }; });
    need(parts.length >= 2 && parts.length <= 3, 'piecewise: 2 or 3 parts'); parts.forEach((q, i) => { need(Number.isInteger(q.a) && Number.isInteger(q.b) && q.a < q.b && q.a >= -6 && q.b <= 6, 'piecewise: each stretch runs between whole numbers from −6 to 6'); if (i) need(parts[i - 1].b < q.a || (parts[i - 1].b === q.a && (parts[i - 1].ob || q.oa)), 'piecewise: two parts cannot both cover the same x'); });
    return { parts, y0: p.ymin === undefined ? -2 : Math.round(+p.ymin), x: null, pk: null }; },
  /* which part is used at x, or −1 when the rule is not defined there */
  use(s, x) { for (let i = 0; i < s.parts.length; i++) { const q = s.parts[i]; if ((x > q.a || (x === q.a && !q.oa)) && (x < q.b || (x === q.b && !q.ob))) return i; } return -1; },
  val(s, i, x) { return +CALC(s.parts[i].rule)(x).toPrecision(12); },
  show(rule) { return String(rule).replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/-/g, '−'); },
  width() { return 640; },
  draw(s) { const P = PIECES.piecewise, u = 21, G = AXES(8, 8, u, -6, 6, s.y0, s.y0 + 12, 2), X = G.X, Y = G.Y, cols = [C.sand, C.lime, C.sun], used = s.x === null ? -1 : P.use(s, s.x); let h = G.h;
    s.parts.forEach((q, i) => { const f = CALC(q.rule), col = cols[i]; h += `<g data-part="part${i}" data-k="pt${i}">` + PLOT(8, 8, u, -6, 6, s.y0, s.y0 + 12, (x) => x >= q.a && x <= q.b ? f(x) : NaN, col);
      [[q.a, q.oa], [q.b, q.ob]].forEach((e) => { const y = f(e[0]); if (isFinite(y) && y >= s.y0 && y <= s.y0 + 12) h += `<circle cx="${X(e[0])}" cy="${Y(y)}" r="6" fill="${e[1] ? C.soft : col}" stroke="${col}" stroke-width="3"/>`; }); h += '</g>'; });
    if (s.x !== null && used >= 0) { const y = P.val(s, used, s.x); if (y >= s.y0 && y <= s.y0 + 12) h += `<g data-part="point" data-k="pnt">` + LN(X(s.x), Y(s.y0), X(s.x), Y(y), C.orange, 2, 'stroke-dasharray="5 5"') + `<circle cx="${X(s.x)}" cy="${Y(y)}" r="8" fill="${C.orange}" stroke="${C.forest}" stroke-width="2"/></g>`; }
    s.parts.forEach((q, i) => { const y = 44 + i * 46, on = used === i || s.pk === i; h += `<g data-part="rule${i}" data-tap="parts:${i}"><rect x="282" y="${y - 28}" width="350" height="40" rx="10" fill="${on ? C.orange : 'rgba(0,0,0,0)'}"/><circle cx="298" cy="${y - 7}" r="7" fill="${cols[i]}"/><text x="314" y="${y}" class="kt l${on ? ' dk' : ''}">y = ${esc(P.show(q.rule))}  when ${neg(q.a)} ${q.oa ? '&lt;' : '≤'} x ${q.ob ? '&lt;' : '≤'} ${neg(q.b)}</text></g>`; });
    if (s.x !== null) h += `<g data-part="value"><text x="290" y="${64 + s.parts.length * 46}" class="kt b l sun">${used < 0 ? 'no value at x = ' + neg(s.x) : 'at x = ' + neg(fnum4(s.x)) + ', y = ' + neg(fnum4(P.val(s, used, s.x)))}</text></g>`;
    return SVG(640, 270, h); },
  ops: { find(s, a) { const x = +a.x; need(isFinite(x) && x >= -6 && x <= 6, 'piecewise.find: x is a number from −6 to 6'); s.x = x; s.pk = null; }, clear(s) { s.x = null; s.pk = null; } },
  tap(s, group, i) { if (i >= 0 && i < s.parts.length) s.pk = s.pk === i ? null : i; },
  picked(s) { return s.pk === null ? [] : [s.pk]; }
});
