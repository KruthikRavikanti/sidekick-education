// Two rows of things to compare. A row can be spread out wide or packed close, with big or small pictures, so a
// longer row is not always the one with more. Lines join the rows one to one, and the things left with no partner
// show which row has more. The rows can be lined up so matching things stand one above the other.
KIT.piece('matchrows', {
  spec: { what: 'Two rows of things to compare, one above the other. Lines match them one to one, and the ones left over show which row has more.', use: 'Comparing two groups by matching one to one, more, fewer and the same, seeing that a longer row does not always have more, how many more.', params: { rows: 'two rows as {n (0 to 12), icon (a picture name, or dot), label, wide (true spreads it out), big (true draws big pictures)}', numbers: 'true writes how many are in each row' }, ops: { pair: 'n: join this many pairs with lines, from the left (leave n out for every pair)', line: 'line the rows up, so matching things stand one above the other', extra: 'show: ring the things that have no partner', count: 'show: write how many are in each row', clear: 'take the lines and rings away' }, taps: 'r0, r1: the things in the top or bottom row (a tap rings one, a second tap takes the ring off)', parts: 'r0, r1, count.r0, count.r1', sample: { params: { rows: [{ n: 5, icon: 'ball', label: 'Row A', wide: true, big: true }, { n: 7, icon: 'ball', label: 'Row B' }] }, ops: [{ op: 'pair' }, { op: 'extra' }, { op: 'count' }, { op: 'line' }] }, group: 'Counting and number', version: 1 },
  css: `.mrw{position:relative;margin:0 auto}.mrw svg.mrl{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}.mrw .mrlab{position:absolute;left:0;font:600 18px Fredoka,sans-serif;color:var(--sand);width:86px}.mrw .mrn{position:absolute;right:0;font:600 26px Fredoka,sans-serif;color:var(--sun);width:40px;text-align:right}.mri{position:absolute;background:none;padding:0;display:grid;place-items:center;border-radius:50%;transition:left .6s cubic-bezier(.3,.9,.3,1)}.mri.ex{box-shadow:0 0 0 4px var(--sun);background:var(--forest2)}.mri.kp{box-shadow:0 0 0 4px var(--lime)}.mri .mrd{border-radius:50%;background:var(--orange)}`,
  init(p) {
    const rows = (p.rows || [{ n: 5 }, { n: 7 }]).slice(0, 2);
    need(rows.length === 2, 'matchrows: two rows');
    rows.forEach((r) => need((r.n || 0) >= 0 && (r.n || 0) <= 12, 'matchrows: 0 to 12 in a row'));
    return { rows: rows.map((r) => ({ n: r.n || 0, icon: r.icon || 'dot', label: r.label || '', wide: !!r.wide, big: !!r.big })), pairs: 0, lined: false, extra: false, numbers: !!p.numbers, x: [{}, {}] };
  },
  // Left edge of thing i in row r. Lined up, both rows use the same spacing.
  gap(s, r) { return s.lined ? 62 : (s.rows[r].wide ? 96 : 52); },
  size(s, r) { return s.rows[r].big ? 58 : 38; },
  left(s, r, i) { return 96 + i * this.gap(s, r) + (s.lined ? (62 - this.size(s, r)) / 2 : 0); },
  span(s) { return Math.max(...[0, 1].map((r) => 96 + Math.max(0, s.rows[r].n - 1) * this.gap(s, r) + this.size(s, r))) + (s.numbers ? 52 : 12); },
  width(s) { return lim(this.span(s), 200, 900); },
  draw(s) {
    const W = this.span(s), top = [20, 168], mid = (r) => top[r] + 32;
    const face = (r) => s.rows[r].icon === 'dot' ? `<span class="mrd" style="width:${this.size(s, r) - 10}px;height:${this.size(s, r) - 10}px"></span>` : ICO(s.rows[r].icon, this.size(s, r));
    const most = Math.min(s.pairs, s.rows[0].n, s.rows[1].n);
    const lines = rng(most).map((i) => `<line x1="${this.left(s, 0, i) + this.size(s, 0) / 2}" y1="${mid(0) + this.size(s, 0) / 2 - 4}" x2="${this.left(s, 1, i) + this.size(s, 1) / 2}" y2="${mid(1) - this.size(s, 1) / 2 + 4}" stroke="#b7ce63" stroke-width="4" stroke-linecap="round"/>`).join('');
    const items = [0, 1].map((r) => rng(s.rows[r].n).map((i) => {
      const ex = s.extra && i >= Math.min(s.rows[0].n, s.rows[1].n);
      return `<button class="mri${ex ? ' ex' : ''}${s.x[r][i] ? ' kp' : ''}" data-k="m${r}_${i}" data-tap="r${r}:${i}" style="left:${this.left(s, r, i)}px;top:${mid(r) - this.size(s, r) / 2}px;width:${this.size(s, r)}px;height:${this.size(s, r)}px">${face(r)}</button>`;
    }).join('') + `<span class="mrlab" data-part="r${r}" style="top:${mid(r) - 12}px">${esc(s.rows[r].label)}</span>` + (s.numbers ? `<span class="mrn" data-part="count.r${r}" style="top:${mid(r) - 18}px">${s.rows[r].n}</span>` : '')).join('');
    return `<div class="mrw" style="width:${W}px;height:244px"><svg class="mrl" width="${W}" height="244">${lines}</svg>${items}</div>`;
  },
  ops: {
    pair(s, a) { const most = Math.min(s.rows[0].n, s.rows[1].n); s.pairs = a.n === undefined ? most : Math.min(most, s.pairs + a.n); },
    line(s) { s.lined = true; },
    extra(s, a) { s.extra = a.show !== false; },
    count(s, a) { s.numbers = a.show !== false; },
    clear(s) { s.pairs = 0; s.extra = false; s.x = [{}, {}]; }
  },
  tap(s, g, i) { const r = g === 'r1' ? 1 : 0; s.x[r][i] = !s.x[r][i]; },
  picked(s, g) { const r = g === 'r1' ? 1 : 0; return Object.keys(s.x[r]).filter((k) => s.x[r][k]).map(Number).sort((a, b) => a - b); }
});
