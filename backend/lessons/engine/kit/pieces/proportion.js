KIT.piece('proportion', {
  spec: { what: 'Two equal ratios written as fractions. The piece can draw the cross, write the two cross products as an equation, work them out and divide to find the unknown. It can also work out the scale factor from one ratio to the other.',
    use: 'Solving a proportion by cross products or by a scale factor, equal ratios, scale drawings, unit rates, rate word problems, percent problems written as a proportion.',
    params: { a: 'top left', b: 'bottom left', c: 'top right', d: 'bottom right (use "?" or a letter for the unknown; whole numbers or decimals)', names: '[top label, bottom label], like ["cups", "people"]', places: 'decimal places for an answer that does not come out even (default 1)' },
    ops: { cross: 'show: draw the cross', products: 'show: write the cross products as an equation and work out the known one (needs exactly one unknown)', solve: 'show: divide to find the unknown; the piece does the division and rounds if it has to', scale: 'text: optional. Leave it out and the piece works the factor out itself (2 to 8 is × 4); show: false takes it away', fill: 'slot (a | b | c | d), value' },
    taps: 'numbers (0 top left, 1 bottom left, 2 top right, 3 bottom right)', slots: 'a, b, c, d', parts: 'a, b, c, d, cross, products, answer',
    sample: { params: { a: 3, b: 4, c: 'x', d: 20, names: ['cups', 'people'] }, ops: [{ op: 'scale' }, { op: 'cross' }, { op: 'products' }, { op: 'solve' }, { op: 'fill', slot: 'c', value: 15 }] }, group: 'Fractions, decimals, percent' },
  init(p) { const t = (v, d) => String(v === undefined ? d : v); return { v: { a: t(p.a, 1), b: t(p.b, 2), c: t(p.c, '?'), d: t(p.d, 4) }, names: (p.names || ['', '']).map(String), cross: false, scale: '', got: {}, prod: false, solved: false, pk: {}, places: fits(p.places === undefined ? 1 : +p.places, 0, 4, 'proportion: places') }; },
  /* the number in a corner as an exact fraction, or null when that corner is the unknown */
  q(s, k) { const v = String(s.v[k]).trim(); return /^\d*\.?\d+$/.test(v) ? RAT.of(v) : null; },
  /* whole digits m with p decimal places, written out without floating point */
  txt(m, p) { let t = String(m).padStart(p + 1, '0'); if (p) t = t.slice(0, -p) + '.' + t.slice(-p); return t; },
  /* a positive fraction as a decimal: exact when it ends within four places, otherwise rounded to "places" (5 goes up) */
  dec(q, places) { const n = q[0], d = q[1]; for (let p = 0; p <= 4; p++) { const k = n * Math.pow(10, p); if (k % d === 0) return { t: PIECES.proportion.txt(k / d, p), exact: true }; } return { t: PIECES.proportion.txt(Math.floor((2 * n * Math.pow(10, places) + d) / (2 * d)), places), exact: false }; },
  /* the cross products: the unknown and its partner on one line of the cross, the two known numbers on the other */
  work(s) { const P = PIECES.proportion, un = ['a', 'b', 'c', 'd'].filter((k) => !P.q(s, k)); need(un.length === 1, 'proportion: the cross products need exactly one unknown'); const U = un[0], mate = { a: 'd', d: 'a', b: 'c', c: 'b' }[U], pair = U === 'a' || U === 'd' ? ['b', 'c'] : ['a', 'd'];
    need(P.q(s, mate)[0] > 0, 'proportion: cannot divide by zero'); const prod = RAT.mul(P.q(s, pair[0]), P.q(s, pair[1])), ans = RAT.div(prod, P.q(s, mate)); return { U, mate, pair, prod, ans, pt: P.dec(prod, 4).t, at: P.dec(ans, s.places) }; },
  factor(s) { const P = PIECES.proportion, pr = P.q(s, 'a') && P.q(s, 'c') ? ['a', 'c'] : P.q(s, 'b') && P.q(s, 'd') ? ['b', 'd'] : null; need(pr && P.q(s, pr[0])[0] > 0, 'proportion.scale: one ratio must have both numbers on the same row'); const f = RAT.div(P.q(s, pr[1]), P.q(s, pr[0])), d = P.dec(f, 2); return '× ' + (d.exact && d.t.replace(/^\d+\.?/, '').length <= 2 ? d.t : RAT.str(f)); },
  width(s) { return s.prod ? 920 : 520; },   /* the working is written beside the ratios, so the piece grows sideways, not down */
  draw(s) { const Q = PIECES.proportion, P = { a: [200, 86], b: [200, 176], c: [360, 86], d: [360, 176] }; let h = LN(160, 116, 240, 116, C.sand, 5) + LN(320, 116, 400, 116, C.sand, 5) + TX(280, 130, '=', 'h sun') + TX(130, 94, s.names[0], 'r') + TX(130, 184, s.names[1], 'r');
    if (s.cross) h += `<g data-part="cross">` + LN(226, 100, 334, 160, C.lime, 4, 'stroke-dasharray="7 6"') + LN(226, 160, 334, 100, C.orange, 4, 'stroke-dasharray="7 6"') + '</g>';
    if (s.scale) h += `<path d="M214 44 Q280 12 346 44" fill="none" stroke="${C.lime}" stroke-width="3"/>` + TX(280, 22, s.scale, 'lm') + `<path d="M214 210 Q280 242 346 210" fill="none" stroke="${C.lime}" stroke-width="3"/>` + TX(280, 252, s.scale, 'lm');
    Object.keys(P).forEach((k, i) => { const f = s.got[k] !== undefined, v = f ? s.got[k] : s.v[k], q = !f && !/^-?[\d.]+$/.test(v);
      h += `<g data-part="${k}" data-k="${k}${f ? 'f' : ''}" data-tap="numbers:${i}"><rect x="${P[k][0] - 44}" y="${P[k][1] - 40}" width="88" height="60" rx="12" fill="rgba(0,0,0,0)" stroke="${s.pk[k] ? C.orange : 'none'}" stroke-width="4"/>` + (q ? `<rect data-slot="${k}" x="${P[k][0] - 30}" y="${P[k][1] - 36}" width="60" height="52" rx="10" fill="none" stroke="${C.sun}" stroke-width="3" stroke-dasharray="7 6"/>` : '') + TX(P[k][0], P[k][1], v, 'h' + (f || q ? ' sun' : '')) + '</g>'; });
    if (s.prod) { const w = Q.work(s), left = s.v[w.mate] + ' × ' + s.v[w.U]; h += `<g data-part="products">` + TX(690, 100, left + ' = ' + s.v[w.pair[0]] + ' × ' + s.v[w.pair[1]], 'b') + TX(690, 142, left + ' = ' + w.pt, 'b') + '</g>';
      if (s.solved) h += `<g data-part="answer">` + TX(690, 192, s.v[w.U] + ' = ' + w.pt + ' ÷ ' + s.v[w.mate] + (w.at.exact ? ' = ' : ' ≈ ') + w.at.t, 'b sun') + '</g>'; }
    return SVG(s.prod ? 920 : 520, 262, h); },
  ops: { cross(s, a) { s.cross = a.show !== false; },
    products(s, a) { if (a.show === false) { s.prod = false; s.solved = false; return; } PIECES.proportion.work(s); s.cross = true; s.prod = true; },
    solve(s, a) { if (a.show === false) { s.solved = false; return; } PIECES.proportion.work(s); s.cross = true; s.prod = true; s.solved = true; },
    scale(s, a) { s.scale = a.show === false ? '' : a.text ? String(a.text) : PIECES.proportion.factor(s); },
    fill(s, a) { PIECES.proportion.fill(s, a.slot, a.value); } },
  fill(s, slot, v) { need(slot in s.v, 'proportion.fill: slot is a, b, c or d'); s.got[slot] = v; },
  tap(s, group, i) { const k = 'abcd'[i]; if (k) s.pk[k] = !s.pk[k]; },
  picked(s) { return [0, 1, 2, 3].filter((i) => s.pk['abcd'[i]]); }
});
