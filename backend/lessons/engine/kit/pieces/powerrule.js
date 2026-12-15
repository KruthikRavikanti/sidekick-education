KIT.piece('powerrule', {
  spec: { what: 'Two powers of the same base, multiplied or divided, opened up into their factors. Multiplying puts every factor in one row, so the exponents add. Dividing puts the factors over and under a bar, where matching factors cancel, so the exponents subtract.', use: 'The product and quotient rules for exponents, why exponents add when powers are multiplied and subtract when they are divided, a quotient that leaves a negative exponent, the mistake of multiplying the exponents.', params: { base: 'a whole number 2 to 12, or one letter like "x"', a: 'the first exponent, 0 to 8', b: 'the second exponent, 0 to 8', kind: 'times (default) | divide' }, ops: { open: 'show: write each power as its factors', cancel: 'show: cross out matching factors over and under the bar (divide only)', rule: 'show: the exponent rule with these numbers, like 2 + 4 = 6', result: 'show: the answer as one power', value: 'show: what the answer equals (number bases only)' }, parts: 'expr, factors, rule, result, value', sample: { params: { base: 3, a: 2, b: 4 }, ops: [{ op: 'open' }, { op: 'rule' }, { op: 'result' }] }, group: 'Algebra and functions', version: 1 },
  css: `.prw{display:flex;flex-direction:column;align-items:center;gap:12px;font:600 40px/1.2 Fredoka,sans-serif;color:var(--sand)}.prw sup{font-size:.6em;color:var(--sun)}.prx{font-size:52px}.prrow{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:nowrap}.prt{display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:44px;padding:0 6px;border-radius:10px;font:600 28px/1 Fredoka,sans-serif;color:var(--forest);position:relative}.prA{background:var(--sun)}.prB{background:var(--lime)}.prx2{font-size:20px;color:var(--sand);opacity:.8;margin:0 1px}.prc{opacity:.45}.prc::after{content:'';position:absolute;left:4px;right:4px;top:50%;border-top:4px solid var(--orange);transform:rotate(-35deg)}.prfr{display:flex;flex-direction:column;align-items:center;gap:8px}.prbar{align-self:stretch;border-top:4px solid var(--sand);border-radius:2px}.prl{font-size:26px;color:var(--sand)}.prl b{color:var(--sun);font-weight:600}.prr{font-size:44px;color:var(--sun)}.prr .fr b{font-size:.9em}.prv{font-size:34px;color:var(--sun)}`,
  init(p) {
    const B = p.base === undefined ? 3 : p.base, L = typeof B === 'string' && /^[a-z]$/.test(B);
    need(L || (Number.isInteger(B) && B >= 2 && B <= 12), 'powerrule: a base from 2 to 12, or one letter');
    const a = p.a === undefined ? 2 : p.a, b = p.b === undefined ? 3 : p.b, kind = p.kind === 'divide' ? 'divide' : 'times';
    need([a, b].every((e) => Number.isInteger(e) && e >= 0 && e <= 8), 'powerrule: exponents from 0 to 8');
    need(kind === 'divide' || a + b <= 10, 'powerrule: when multiplying, the exponents add to 10 at most');
    return { B: L ? B : +B, L, a, b, kind, op: false, cx: false, rl: false, rs: false, vl: false };
  },
  res(s) { return s.kind === 'times' ? s.a + s.b : s.a - s.b; },
  pw(s, e) { return `${esc(s.B)}<sup>${e < 0 ? '−' + -e : e}</sup>`; },
  value(s) { const r = this.res(s); if (r >= 0) return Math.pow(s.B, r).toLocaleString('en-US'); return '1/' + Math.pow(s.B, -r); },
  width(s) { const n = s.kind === 'times' ? s.a + s.b : Math.max(s.a, s.b); return Math.min(640, Math.max(360, n * 60 + 80)); },
  tiles(s, n, cls, from, crossed) { return rng(n).map((i) => `<b class="prt ${cls}${crossed > i ? ' prc' : ''}" data-k="${from}${i}">${esc(s.B)}</b>`).join('<span class="prx2">×</span>'); },
  draw(s) {
    const P = this, r = P.res(s), sym = s.kind === 'times' ? '×' : '÷';
    let h = `<div class="prw"><div class="prx" data-part="expr">${P.pw(s, s.a)} ${sym} ${P.pw(s, s.b)}</div>`;
    if (s.op) {
      if (s.kind === 'times') { const one = (n, c, k) => (n ? P.tiles(s, n, c, k, 0) : `<b class="prt ${c}" data-k="${k}0">1</b>`); h += `<div class="prrow" data-part="factors">${one(s.a, 'prA', 'a')}<span class="prx2">×</span>${one(s.b, 'prB', 'b')}</div>`; }
      else { const c = s.cx ? Math.min(s.a, s.b) : 0, row = (n, cl, k) => `<div class="prrow">${n ? P.tiles(s, n, cl, k, c) : `<b class="prt ${cl}" data-k="${k}0">1</b>`}</div>`; h += `<div class="prfr" data-part="factors">${row(s.a, 'prA', 'a')}<div class="prbar"></div>${row(s.b, 'prB', 'b')}</div>`; }
    }
    if (s.rl) h += `<div class="prl" data-part="rule">${s.kind === 'times' ? `add the exponents: <b>${s.a} + ${s.b} = ${r}</b>` : `subtract the exponents: <b>${s.a} − ${s.b} = ${r < 0 ? '−' + -r : r}</b>`}</div>`;
    if (s.rs) h += `<div class="prr" data-part="result">= ${P.pw(s, r)}${r < 0 ? ` = <span class="fr"><b>1</b><b>${P.pw(s, -r)}</b></span>` : ''}</div>`;
    if (s.vl) h += `<div class="prv" data-part="value">= ${frac(P.value(s))}</div>`;
    return h + '</div>';
  },
  ops: {
    open(s, a) { s.op = a.show !== false; },
    cancel(s, a) { need(s.kind === 'divide', 'powerrule.cancel: only when dividing'); need(a.show === false || s.op, 'powerrule.cancel: open the powers first'); s.cx = a.show !== false; },
    rule(s, a) { s.rl = a.show !== false; },
    result(s, a) { s.rs = a.show !== false; },
    value(s, a) { need(!s.L, 'powerrule.value: a letter base has no number value'); need(Math.pow(s.B, Math.abs(PIECES.powerrule.res(s))) <= 1e9, 'powerrule.value: too big to write out'); s.vl = a.show !== false; }
  }
});
