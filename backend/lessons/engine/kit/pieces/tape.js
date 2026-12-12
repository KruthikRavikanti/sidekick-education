KIT.piece('tape', {
  spec: { what: 'Bar models: one or more bars made of labelled pieces, with a bracket for the total.', use: 'Word problems, part and whole, comparing two amounts, "how many more", ratios, percents.', params: { bars: 'list of {label, segs: [{w, t, color}], total}: w is the relative length, t the text inside ("?" for unknown), total the bracket text' }, ops: { seg: 'bar, i, t (and optional color): change one piece', total: 'bar, text', add: 'label, segs, total: add a bar', split: 'bar, i, n: cut one piece into n equal pieces' }, slots: 'b<bar>s<i>, b<bar>total', parts: 'b<bar>, b<bar>s<i>, b<bar>total', sample: { params: { bars: [{ label: 'Ana', segs: [{ w: 5, t: '5' }, { w: 3, t: '?' }], total: '8' }] }, ops: [{ op: 'seg', bar: 0, i: 1, t: '3', color: 'sun' }, { op: 'add', label: 'Ben', segs: [{ w: 5, t: '5', color: 'lime' }], total: '' }, { op: 'split', bar: 1, i: 0, n: 5 }] }, group: 'Operations', version: 1 },
  mk(b, seq) { need((b.segs || []).length >= 1 && b.segs.length <= 12, 'tape: a bar has 1 to 12 pieces'); return { label: b.label || '', total: b.total === undefined ? '' : String(b.total), segs: b.segs.map((g) => ({ w: g.w || 1, t: g.t === undefined ? '' : String(g.t), color: g.color || 'orange', k: seq.n++ })) }; },
  init(p) { const seq = { n: 0 }; return { seq, bars: (p.bars || [{ segs: [{ w: 1 }] }]).map((b) => this.mk(b, seq)) }; },
  width() { return 560; },
  draw(s) { const u = 420 / Math.max.apply(null, s.bars.map((b) => b.segs.reduce((a, g) => a + g.w, 0))); let h = '';
    s.bars.forEach((b, bi) => { const y = 38 + bi * 96, W = b.segs.reduce((a, g) => a + g.w, 0) * u; let x = 120; h += `<g data-part="b${bi}">` + TX(108, y + 31, b.label, 'r');
      if (b.total) h += `<path d="M122 ${y - 6} v-8 H${118 + W} v8" fill="none" stroke="${C.sand}" stroke-width="3"/>` + TX(120 + W / 2, y - 20, b.total, b.total === '?' ? 'sun' : '', `data-part="b${bi}total"`);
      b.segs.forEach((g, i) => { const w = g.w * u, q = g.t === '?'; h += `<g data-part="b${bi}s${i}" data-k="s${g.k}"><rect x="${x + 2}" y="${y}" width="${Math.max(4, w - 4)}" height="46" rx="10" fill="${q ? 'none' : COL(g.color)}" ${q ? `stroke="${C.sun}" stroke-width="3" stroke-dasharray="7 6"` : ''}/>${TX(x + w / 2, y + 31, g.t, q ? 'sun' : 'dk')}</g>`; x += w; }); h += '</g>'; });
    return SVG(560, s.bars.length * 96 + 6, h); },
  ops: {
    seg(s, a) { const g = (s.bars[a.bar || 0] || { segs: [] }).segs[a.i || 0]; need(g, 'tape.seg: no such piece'); if (a.t !== undefined) g.t = String(a.t); if (a.color) g.color = a.color; },
    total(s, a) { need(s.bars[a.bar || 0], 'tape.total: no such bar'); s.bars[a.bar || 0].total = String(a.text); },
    add(s, a) { need(s.bars.length < 3, 'tape.add: at most 3 bars'); s.bars.push(PIECES.tape.mk(a, s.seq)); },
    split(s, a) { const b = s.bars[a.bar || 0], g = b && b.segs[a.i || 0]; need(g && a.n >= 2 && a.n <= 10, 'tape.split: no such piece, or n out of range'); b.segs.splice(a.i || 0, 1, ...rng(a.n).map(() => ({ w: g.w / a.n, t: '', color: g.color, k: s.seq.n++ }))); need(b.segs.length <= 12, 'tape: a bar has at most 12 pieces'); }
  },
  fill(s, slot, v) { const m = /^b(\d)(?:s(\d+)|total)$/.exec(slot); need(m && s.bars[m[1]], 'tape.fill: no slot ' + slot); if (m[2] === undefined) { s.bars[m[1]].total = String(v); return; } const g = s.bars[m[1]].segs[m[2]]; need(g, 'tape.fill: no slot ' + slot); g.t = String(v); g.color = 'sun'; }
});
