KIT.piece('write', {
  spec: {"what": "Lines of written math or words, with blanks to fill.", "use": "Number sentences, equations, steps of working, anything a teacher would write on the board. A token like [a] or ? is a blank. A token like 3/4 is drawn as a stacked fraction.", "params": {"lines": "list of strings; put spaces between tokens", "size": "big | small", "empty": "true draws blanks as empty boxes with no ? inside (use when the answer is itself a ? mark)"}, "ops": {"line": {"text": "add a line"}, "fill": {"slot": "blank name", "value": ""}, "erase": {"line": "index"}, "set": {"lines": "replace everything"}}, "slots": "the name inside [ ], or q<line>_<token> for a bare ?", "parts": "l<line>, l<line>.t<token>", "sample": {"params": {"lines": ["3 × 6 = [p]"]}, "ops": [{"op": "line", "text": "3 × 5 + 3 × 1 = [q]"}, {"op": "fill", "slot": "q", "value": 18}, {"op": "fill", "slot": "p", "value": 18}]}, "group": "General", "version": 1},
  init(p) { return { lines: (p.lines || []).map((t, i) => ({ k: i, t: String(t) })), fills: {}, nk: 100, size: p.size || 'big', empty: !!p.empty }; },
  width(s) { return Math.max(300, Math.min(640, s.lines.reduce((m, l) => Math.max(m, l.t.length * (s.size === 'small' ? 22 : 30) + 60), 0))); },
  /* what sits in a filled blank: a mixed number such as "2 17/20" is drawn as a whole number and a stacked fraction, like the rest of the line */
  show(v) { const p = String(v).trim().split(/\s+/); return p.length === 2 && /^\d+$/.test(p[0]) && /^\d+\/\d+$/.test(p[1]) ? '<span>' + esc(p[0]) + ' ' + frac(p[1]) + '</span>' : frac(v); },
  slots(s) { const L = []; s.lines.forEach((l, li) => TOK(l.t).forEach((t, i) => { const n = slotOf(t, i, li); if (n) L.push(n); })); return L; },
  draw(s) {
    return `<div class="wr ${s.size}">` + s.lines.map((l, li) => `<div class="wl" data-k="w${l.k}" data-part="l${li}">` + TOK(l.t).map((t, i) => {
      const n = slotOf(t, i, li);
      if (n) return s.fills[n] !== undefined ? `<span class="wb set" data-k="f${n}" data-slot="${n}">${PIECES.write.show(s.fills[n])}</span>` : `<span class="wb" data-slot="${n}">${s.empty ? '' : '?'}</span>`;
      return `<span data-part="l${li}.t${i}">${frac(t)}</span>`;
    }).join('') + '</div>').join('') + '</div>';
  },
  ops: {
    line(s, a) { need(s.lines.length < 5, 'write.line: at most 5 lines'); s.lines.push({ k: s.nk++, t: String(a.text) }); },
    fill(s, a) { PIECES.write.fill(s, a.slot, a.value); },
    erase(s, a) { need(s.lines[a.line], 'write.erase: no such line'); s.lines.splice(a.line, 1); },
    set(s, a) { s.lines = a.lines.map((t) => ({ k: s.nk++, t: String(t) })); s.fills = {}; }
  },
  fill(s, slot, v) { need(this.slots(s).indexOf(slot) >= 0, 'write: no blank called ' + slot); s.fills[slot] = String(v); }
});
