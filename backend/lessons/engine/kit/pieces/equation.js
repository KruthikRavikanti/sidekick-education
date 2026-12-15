KIT.piece('equation', {
  spec: { what: 'An equation solved line by line, with what was done to both sides written between the lines.', use: 'Solving one-step and multi-step equations and inequalities, keeping both sides balanced, checking a solution.', params: { left: 'left side text', right: 'right side text', sign: '= (default) or < > ≤ ≥' }, ops: { both: 'text: what is done to both sides, like "− 3"', step: 'left, right: the next line; sign: a new sign for this line, like < after dividing an inequality by a negative (it is lit)', ask: 'side (left | right): a blank on the newest line', color: 'row, style: sun | none' }, slots: 'left, right (on the newest line)', parts: 'row<index>, do<index>', sample: { params: { left: '2x + 3', right: '11' }, ops: [{ op: 'both', text: '− 3' }, { op: 'step', left: '2x', right: '8' }, { op: 'both', text: '÷ 2' }, { op: 'step', left: 'x', right: '4' }, { op: 'color', row: 2 }] }, group: 'Algebra and functions', version: 1 },
  css: `.eq{display:grid;grid-template-columns:1fr auto 1fr;gap:2px 14px;align-items:center;font:600 34px Fredoka,sans-serif;color:var(--sand);min-width:320px}.eq .l{text-align:right}.eq .s{color:var(--sun)}.eq .hl{color:var(--sun)}.eq .dl{grid-column:1/4;display:grid;grid-template-columns:1fr auto 1fr;gap:14px;font-size:20px;color:var(--lime)}.eq .dl i{font-style:normal}.eq .dl i:first-child{text-align:right}.eq .dl u{text-decoration:none;visibility:hidden;font-size:34px}`,
  init(p) { return { sign: p.sign || '=', rows: [{ l: String(p.left === undefined ? '' : p.left), r: String(p.right === undefined ? '' : p.right), st: '' }], dos: [] }; },
  width() { return 440; },
  cell(v) { return v === '?' ? '<span class="kslot">?</span>' : frac(v); },
  draw(s) { let h = '<div class="eq">'; s.rows.forEach((r, i) => { h += `<span class="l${r.st ? ' hl' : ''}" data-part="row${i}" data-k="l${i}">${this.cell(r.l)}</span><span class="s${r.sg && r.sg !== s.sign ? ' hl' : ''}">${esc(r.sg || s.sign)}</span><span class="${r.st ? 'hl' : ''}" data-part="row${i}" data-k="r${i}">${this.cell(r.r)}</span>`; if (s.dos[i]) h += `<span class="dl" data-part="do${i}" data-k="d${i}"><i>${esc(s.dos[i])}</i><u>${esc(s.sign)}</u><i>${esc(s.dos[i])}</i></span>`; }); return h + '</div>'; },
  ops: {
    both(s, a) { s.dos[s.rows.length - 1] = String(a.text); },
    step(s, a) { need(s.rows.length < 6, 'equation: at most 6 lines'); need(!a.sign || ['=', '<', '>', '≤', '≥'].includes(a.sign), 'equation.step: sign must be = < > ≤ or ≥'); s.rows.push({ l: String(a.left), r: String(a.right), st: '', sg: a.sign || null }); },
    ask(s, a) { s.rows[s.rows.length - 1][a.side === 'left' ? 'l' : 'r'] = '?'; },
    color(s, a) { need(s.rows[a.row], 'equation.color: no such line'); s.rows[a.row].st = a.style === 'none' ? '' : 'sun'; }
  },
  fill(s, slot, v) { need(slot === 'left' || slot === 'right', 'equation.fill: slot is left or right'); s.rows[s.rows.length - 1][slot === 'left' ? 'l' : 'r'] = String(v); }
});
