KIT.piece('percentbar', {
  spec: { what: 'A bar from 0% to 100% with the matching amounts underneath, filled to a percent.', use: 'Percent of a number, finding the whole from a part, discounts and tips, benchmarks like 10%, 25% and 50%.', params: { whole: 'the amount that is 100%', pct: 'how much is filled, 0 to 100', marks: 'gap between marks in percent (default 25)', unit: 'text before amounts, like $' }, ops: { shade: 'pct', label: 'show: write the filled percent and amount', ask: 'what: amount | pct (hide one so the kid can work it out; leave it out to stop asking)' }, knobs: 'ten percent more, ten percent less; the value is the percent', slots: 'amount', parts: 'fill, amount', sample: { params: { whole: 80, pct: 25, unit: '$' }, ops: [{ op: 'label' }, { op: 'shade', pct: 50 }, { op: 'shade', pct: 75 }, { op: 'ask', what: 'amount' }] }, group: 'Fractions, decimals, percent', version: 1 },
  init(p) { return { whole: p.whole || 100, pct: fits(p.pct || 0, 0, 100, 'percentbar: pct'), marks: fits(p.marks || 25, 5, 50, 'percentbar: marks'), unit: p.unit || '', lab: false, ask: '', got: null }; },
  width() { return 600; },
  amt(s, pct) { return s.unit + (s.unit === '$' && !Number.isInteger(+(s.whole * pct / 100).toFixed(6)) ? (s.whole * pct / 100).toFixed(2) : fnum(s.whole * pct / 100)); },
  draw(s) { const x = (p) => +(40 + p * 5.2).toFixed(1), mid = (p) => p > 0 && p < 100; let h = `<rect x="40" y="70" width="520" height="48" rx="12" fill="${C.soft}"/><rect data-part="fill" data-k="fill" x="40" y="70" width="${(s.pct * 5.2).toFixed(1)}" height="48" rx="12" fill="${C.orange}"/>`;
    for (let p = 0; p <= 100; p += s.marks) h += LN(x(p), 62, x(p), 126, C.sand, 3) + (s.ask === 'pct' && mid(p) ? '' : TX(x(p), 52, p + '%', 's')) + (s.ask === 'amount' && mid(p) ? '' : TX(x(p), 150, this.amt(s, p), 's sun'));
    if (s.lab || s.ask) { const a = s.ask === 'amount' ? (s.got !== null ? s.unit + s.got : '?') : this.amt(s, s.pct), pc = s.ask === 'pct' ? (s.got !== null ? s.got + '%' : '?') : fnum(s.pct) + '%'; h += `<g data-part="amount" data-k="lab">${TX(lim(x(s.pct), 110, 490), 24, pc + ' is ' + a, 'b' + (s.got !== null ? ' sun' : ''))}</g>`; }
    return SVG(600, 162, h); },
  ops: { shade(s, a) { need(a.pct >= 0 && a.pct <= 100, 'percentbar.shade: 0 to 100'); s.pct = a.pct; s.got = null; }, label(s, a) { s.lab = a.show !== false; }, ask(s, a) { need(!a.what || a.what === 'amount' || a.what === 'pct', 'percentbar.ask: amount or pct'); s.ask = a.what || ''; s.got = null; } },
  fill(s, slot, v) { need(slot === 'amount', 'percentbar.fill: the slot is amount'); s.got = v; },
  knobs(s) { return [{ t: '+10%', f() { s.pct = lim(s.pct + 10, 0, 100); } }, { t: '−10%', f() { s.pct = lim(s.pct - 10, 0, 100); } }]; },
  value(s) { return s.pct; }
});
