KIT.piece('polydivide', {
  spec: { what: 'Long division of a polynomial by a shorter one, such as x − 2, one step at a time. In each step the piece divides the leading terms, multiplies back, subtracts and writes what is left. At the end it writes the quotient and the remainder.',
    use: 'Dividing polynomials, the remainder theorem, checking whether x − a is a factor, why each step removes the leading term.',
    params: { top: 'the coefficients of the polynomial being divided, highest power first, with 0 for a missing power: [1, -3, 0, 4] is x³ − 3x² + 4 (up to x⁴)', by: 'the coefficients of the divisor: [1, -2] is x − 2' },
    ops: { step: 'n: do this many more steps (default 1)', all: 'do every step', back: 'start again', answer: 'show: write the quotient and the remainder (does every step first)' },
    parts: 'problem, step<index>, answer',
    sample: { params: { top: [1, -3, 0, 4], by: [1, -2] }, ops: [{ op: 'step' }, { op: 'step' }, { op: 'step' }, { op: 'answer' }] }, group: 'Algebra and functions' },
  css: `.pdv{display:grid;grid-template-columns:auto auto auto;gap:9px 26px;align-items:center;font:600 21px Fredoka,sans-serif;color:var(--sand);width:640px;justify-content:center}.pdv .pdvp{grid-column:1 / 4;text-align:center;font-size:27px}.pdv .pdvh{font-size:15px;color:var(--lime)}.pdv .pdvl{color:var(--sun)}.pdv .pdva{grid-column:1 / 4;text-align:center;font-size:26px;color:var(--sun);margin-top:4px}`,
  init(p) { const tp = (p.top || [1, -3, 0, 4]).map(Number), by = (p.by || [1, -2]).map(Number); need(tp.every(Number.isInteger) && by.every(Number.isInteger) && tp[0] !== 0 && by[0] !== 0, 'polydivide: whole-number coefficients, and the first of each is not 0'); need(by.length >= 2 && by.length <= 3 && tp.length >= by.length && tp.length <= 5, 'polydivide: divide a polynomial up to x⁴ by one with x or x² as its highest power');
    const s = { top: tp, by, n: 0, ans: false }; PIECES.polydivide.steps(s); return s; },
  pw(k) { return k === 0 ? '' : k === 1 ? 'x' : 'x' + sup(k); },
  poly(c, deg) { return POLY(c.map((v, i) => [v, PIECES.polydivide.pw(deg - i)])); },
  /* every step of the division: the term that goes into the quotient, the product taken away, and what is left */
  steps(s) { const P = PIECES.polydivide, rem = s.top.slice(), dt = s.top.length - 1, db = s.by.length - 1, out = [];
    for (let i = 0; i <= dt - db; i++) { const lead = rem[i], q = lead / s.by[0]; need(Number.isInteger(q), 'polydivide: this division does not come out in whole numbers'); const prod = s.by.map((b) => q * b); prod.forEach((v, j) => { rem[i + j] -= v; });
      out.push({ lead: TERM(lead, P.pw(dt - i)) , div: TERM(s.by[0], P.pw(db)), q: TERM(q, P.pw(dt - i - db)), qc: q, prod: P.poly(prod, dt - i), left: P.poly(rem.slice(i + 1), dt - i - 1) }); }
    return { out, quo: P.poly(out.map((x) => x.qc), dt - db), rem: P.poly(rem.slice(dt - db + 1), db - 1) }; },
  width() { return 640; },
  draw(s) { const P = PIECES.polydivide, W = P.steps(s), dt = s.top.length - 1, db = s.by.length - 1; let h = `<div class="pdv"><span class="pdvp" data-part="problem">(${esc(P.poly(s.top, dt))}) ÷ (${esc(P.poly(s.by, db))})</span>`;
    if (s.n) h += '<span class="pdvh">divide the first terms</span><span class="pdvh">multiply back</span><span class="pdvh">take away, what is left</span>';
    W.out.slice(0, s.n).forEach((x, i) => { h += `<span data-part="step${i}" data-k="a${i}">${esc(x.lead)} ÷ ${esc(x.div)} = ${esc(x.q)}</span><span data-k="b${i}">${esc(x.q)}(${esc(P.poly(s.by, db))}) = ${esc(x.prod)}</span><span class="pdvl" data-k="c${i}">${esc(x.left)}</span>`; });
    if (s.ans) h += `<span class="pdva" data-part="answer">${esc(W.quo)}${W.rem === '0' ? ', no remainder' : ', remainder ' + esc(W.rem)}</span>`;
    return h + '</div>'; },
  ops: { step(s, a) { const N = PIECES.polydivide.steps(s).out.length; need(s.n < N, 'polydivide.step: the division is finished'); s.n = Math.min(N, s.n + (a.n || 1)); },
    all(s) { s.n = PIECES.polydivide.steps(s).out.length; }, back(s) { s.n = 0; s.ans = false; },
    answer(s, a) { s.ans = a.show !== false; if (s.ans) s.n = PIECES.polydivide.steps(s).out.length; } }
});
