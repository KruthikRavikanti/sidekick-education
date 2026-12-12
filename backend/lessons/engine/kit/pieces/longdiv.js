KIT.piece('longdiv', {
  spec: { what: 'A long division problem with room for each step of the working.', use: 'Dividing by one or two digits: divide, multiply, subtract, bring down.', params: { dividend: 'whole number', divisor: 'whole number' }, ops: { digit: 'pos (which dividend digit it sits above; 0 is the left one), d', ask: 'pos: show a ? in the answer', work: 'text, end (the dividend digit it lines up under), minus: true writes a minus sign', rule: 'end, len: a line under the last working row', remainder: 'text', reset: '' }, slots: 'q<pos>', parts: 'q<pos>, w<row>, divisor, dividend', sample: { params: { dividend: 84, divisor: 4 }, ops: [{ op: 'digit', pos: 0, d: 2 }, { op: 'work', text: '8', end: 0, minus: true }, { op: 'rule', end: 0, len: 1 }, { op: 'work', text: '04', end: 1 }, { op: 'ask', pos: 1 }, { op: 'digit', pos: 1, d: 1 }, { op: 'work', text: '4', end: 1, minus: true }, { op: 'rule', end: 1, len: 1 }, { op: 'work', text: '0', end: 1 }] }, group: 'Operations', version: 1 },
  init(p) { need(p.dividend >= 0 && p.divisor > 0, 'longdiv: needs a dividend and a divisor'); return { n: String(p.dividend), d: String(p.divisor), q: {}, ask: null, work: [], rem: '' }; },
  x0(s) { return 30 + s.d.length * 28 + 30; },
  width(s) { return this.x0(s) + s.n.length * 40 + (s.rem ? 100 : 30); },
  draw(s) { const x0 = this.x0(s), cx = (i) => x0 + i * 40 + 20; let h = TX(x0 - 22 - s.d.length * 14, 94, s.d, 'h', 'data-part="divisor"') + `<path d="M${x0 - 8} 106 Q${x0 + 5} 80 ${x0 - 8} 56 H${x0 + s.n.length * 40 + 6}" fill="none" stroke="${C.sand}" stroke-width="5" stroke-linecap="round"/>`, row = 0;
    s.n.split('').forEach((c, i) => { h += TX(cx(i), 94, c, 'h', 'data-part="dividend"'); if (s.q[i] !== undefined) h += TX(cx(i), 42, s.q[i], 'h sun', `data-part="q${i}" data-k="q${i}"`); else if (s.ask === i) h += `<rect x="${cx(i) - 17}" y="6" width="34" height="42" rx="8" fill="none" stroke="${C.sun}" stroke-width="3" stroke-dasharray="7 6"/>` + TX(cx(i), 38, '?', 'b sun'); });
    if (s.rem) h += TX(x0 + s.n.length * 40 + 50, 42, 'R ' + s.rem, 'b sun');
    s.work.forEach((w, r) => { if (w.rule) { h += LN(cx(w.end - w.len + 1) - 26, 110 + row * 44, cx(w.end) + 18, 110 + row * 44, C.sand, 4, `data-k="ru${r}"`); return; } const y = 142 + row * 44, t = String(w.text); t.split('').forEach((c, j) => { h += TX(cx(w.end - (t.length - 1 - j)), y, c, 'h', `data-k="w${r}_${j}" data-part="w${r}"`); }); if (w.minus) h += TX(cx(w.end - t.length) + 4, y, '−', 'h or', `data-k="m${r}"`); row++; });
    return SVG(this.width(s), 116 + row * 44, h); },
  ops: {
    digit(s, a) { need(a.pos >= 0 && a.pos < s.n.length, 'longdiv.digit: pos is off the problem'); s.q[a.pos] = a.d; if (s.ask === a.pos) s.ask = null; },
    ask(s, a) { need(a.pos >= 0 && a.pos < s.n.length, 'longdiv.ask: pos is off the problem'); s.ask = a.pos; },
    work(s, a) { need(a.end >= 0 && a.end < s.n.length, 'longdiv.work: end is off the problem'); need(s.work.length < 14, 'longdiv: too many rows'); s.work.push({ text: a.text, end: a.end, minus: !!a.minus }); },
    rule(s, a) { s.work.push({ rule: true, end: a.end, len: a.len || 1 }); },
    remainder(s, a) { s.rem = String(a.text); },
    reset(s) { s.q = {}; s.work = []; s.rem = ''; s.ask = null; }
  },
  fill(s, slot, v) { const pos = +String(slot).slice(1); need(slot[0] === 'q' && pos < s.n.length, 'longdiv.fill: no slot ' + slot); s.q[pos] = v; s.ask = null; }
});
