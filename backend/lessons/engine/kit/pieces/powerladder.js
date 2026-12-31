KIT.piece('powerladder', {
  spec: { what: 'Powers of one number in a column, from a high exponent down past zero into negative exponents. Each step down divides by the base, so the pattern shows why a zero exponent gives 1 and a negative exponent gives a fraction, not a negative number.', use: 'Zero and negative exponents, why 3⁰ = 1, why 3⁻² = 1/9 and not −9, powers of ten smaller than one.', params: { base: 'a whole number 2 to 10', top: 'the highest exponent, 1 to 5', bottom: 'the lowest exponent, −4 to 0', shown: 'how many rows show at the start, counting from the top (default all)' }, ops: { down: 'n: show this many more rows (default 1)', all: 'show every row', steps: 'show: write ÷ base beside each step down', color: 'exp, style: sun | none: light the row with this exponent', why: 'exp: write a negative power also as 1 over a positive power' }, parts: 'r<exp>, steps', sample: { params: { base: 3, top: 3, bottom: -2, shown: 3 }, ops: [{ op: 'steps' }, { op: 'down', n: 2 }, { op: 'color', exp: 0 }, { op: 'all' }, { op: 'why', exp: -2 }] }, group: 'Algebra and functions', version: 1 },
  css: `.pld{display:flex;flex-direction:column;align-items:center;gap:2px;font:600 40px/1.15 Fredoka,sans-serif;color:var(--sand)}.pld sup{font-size:.6em;color:var(--sun)}.pldr{display:flex;align-items:center;border-radius:14px;padding:0 14px;position:relative;min-height:46px}.pldp{width:120px;text-align:right}.plde{width:54px;text-align:center}.pldv{width:160px;text-align:left;white-space:nowrap}.pldo{background:var(--sun);color:var(--forest)}.pldo sup{color:var(--forest)}.pldh{visibility:hidden}.plds{position:absolute;left:100%;bottom:-17px;margin-left:8px;font-size:28px;color:var(--lime);white-space:nowrap}.pldw{font-size:30px}`,
  init(p) {
    const b = p.base === undefined ? 3 : +p.base, top = p.top === undefined ? 3 : +p.top, bot = p.bottom === undefined ? -2 : +p.bottom;
    need(Number.isInteger(b) && b >= 2 && b <= 10, 'powerladder: a base from 2 to 10');
    need(Number.isInteger(top) && top >= 1 && top <= 5 && Number.isInteger(bot) && bot >= -4 && bot <= 0 && Math.pow(b, top) <= 100000 && Math.pow(b, -bot) <= 10000, 'powerladder: top 1 to 5, bottom −4 to 0, and values that fit');
    const n = top - bot + 1, shown = p.shown === undefined ? n : Math.max(1, Math.min(n, +p.shown));
    return { b, top, bot, n, shown, st: false, on: {}, why: {} };
  },
  exps(s) { return rng(s.n).map((i) => s.top - i); },
  val(s, e) { return e >= 0 ? Math.pow(s.b, e).toLocaleString('en-US') : '1/' + Math.pow(s.b, -e); },
  width() { return 560; },
  pw(s, e) { return `${s.b}<sup>${e < 0 ? '−' + -e : e}</sup>`; },
  draw(s) {
    const P = this;
    return '<div class="pld">' + P.exps(s).map((e, i) => {
      const hid = i >= s.shown, step = s.st && i < s.n - 1 && i + 1 < s.shown;
      return `<div class="pldr${s.on[e] ? ' pldo' : ''}${hid ? ' pldh' : ''}" data-part="r${e}"><span class="pldp">${P.pw(s, e)}</span><span class="plde">=</span><span class="pldv">${frac(P.val(s, e))}${s.why[e] && e < 0 ? ` <span class="pldw">= <span class="fr"><b>1</b><b>${P.pw(s, -e)}</b></span></span>` : ''}</span>${step ? `<span class="plds" data-part="steps">÷ ${s.b}</span>` : ''}</div>`;
    }).join('') + '</div>';
  },
  ops: {
    down(s, a) { need(s.shown < s.n, 'powerladder.down: every row is showing'); s.shown = Math.min(s.n, s.shown + Math.max(1, a.n || 1)); },
    all(s) { s.shown = s.n; },
    steps(s, a) { s.st = a.show !== false; },
    color(s, a) { need(PIECES.powerladder.exps(s).indexOf(a.exp) >= 0, 'powerladder.color: no row with exponent ' + a.exp); if (a.style === 'none') delete s.on[a.exp]; else s.on[a.exp] = true; },
    why(s, a) { need(a.exp < 0 && a.exp >= s.bot, 'powerladder.why: a negative exponent on the ladder'); s.why[a.exp] = a.show !== false; }
  }
});
