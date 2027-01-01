KIT.piece('write', {
  css: `.wglue{display:inline-flex;align-items:center;gap:.04em}.ksup{font-size:.6em;line-height:0;vertical-align:.75em;margin-left:.03em}`,
  spec: {"what": "Lines of written math or words, with blanks to fill.", "use": "Number sentences, equations, steps of working, anything a teacher would write on the board. A token like [a] or ? is a blank. A token like 3/4 is drawn as a stacked fraction. At most 5 lines. Keep a line short: up to 18 letters at left, 36 at right, 46 at full. Longer words go to the speech, not the board.", "params": {"lines": "list of strings; put spaces between tokens", "size": "big | small", "empty": "true draws blanks as empty boxes with no ? inside (use when the answer is itself a ? mark)"}, "ops": {"line": {"text": "add a line"}, "fill": {"slot": "blank name", "value": ""}, "erase": {"line": "index"}, "set": {"lines": "replace everything"}}, "slots": "the name inside [ ], or q<line>_<token> for a bare ?. A named blank may sit inside a word or next to a mark, like b[a]l or [a].", "parts": "l<line>, l<line>.t<token>", "sample": {"params": {"lines": ["3 × 6 = [p]"]}, "ops": [{"op": "line", "text": "3 × 5 + 3 × 1 = [q]"}, {"op": "fill", "slot": "q", "value": 18}, {"op": "fill", "slot": "p", "value": 18}]}, "group": "General", "version": 1},
  init(p) { const s = { lines: (p.lines || []).map((t, i) => ({ k: i, t: String(t) })), fills: {}, nk: 100, size: p.size || 'big', empty: !!p.empty }; this.fits(s); return s; },
  /* a line longer than the board can hold runs off both edges, so refuse it */
  fits(s) { const max = s.size === 'small' ? 65 : 48; s.lines.forEach((l, li) => need(this.chars(s, l, li) <= max, 'write: the line "' + l.t.slice(0, 40) + '..." is too long to fit the board; split it into shorter lines')); },
  /* how many letters a line takes up once its blanks are filled (an empty blank is about two letters wide) */
  chars(s, l, li) { return TOK(l.t).reduce((n, t, i) => { const g = this.glued(t), k = g ? g[1] : slotOf(t, i, li); if (!k) return n + t.length + 1; const v = s.fills[k] !== undefined ? String(s.fills[k]).length + 1 : 2; return n + (g ? g[0].length + g[2].length : 0) + v + 1; }, 0); },
  width(s) { return Math.max(300, Math.min(1500, s.lines.reduce((m, l, li) => Math.max(m, this.chars(s, l, li) * (s.size === 'small' ? 22 : 30) + 60), 0))); },
  /* what sits in a filled blank: a mixed number such as "2 17/20" is drawn as a whole number and a stacked fraction, like the rest of the line */
  show(v) { const p = String(v).trim().split(/\s+/); return p.length === 2 && /^\d+$/.test(p[0]) && /^\d+\/\d+$/.test(p[1]) ? '<span>' + esc(p[0]) + ' ' + frac(p[1]) + '</span>' : frac(v); },
  /* a named blank glued to letters or a mark, like b[a]l or [a]. : [before, name, after] */
  glued(t) { const m = /^([^\[\]]*)\[(\w+)\]([^\[\]]*)$/.exec(t); return m && (m[1] || m[3]) ? [m[1], m[2], m[3]] : null; },
  slots(s) { const L = []; s.lines.forEach((l, li) => TOK(l.t).forEach((t, i) => { const g = this.glued(t), n = g ? g[1] : slotOf(t, i, li); if (n) L.push(n); })); return L; },
  draw(s) {
    return `<div class="wr ${s.size}">` + s.lines.map((l, li) => `<div class="wl" data-k="w${l.k}" data-part="l${li}">` + TOK(l.t).map((t, i) => {
      const g = PIECES.write.glued(t);
      if (g) { const n = g[1], box = s.fills[n] !== undefined ? `<span class="wb set" data-k="f${n}" data-slot="${n}">${PIECES.write.show(s.fills[n])}</span>` : `<span class="wb" data-slot="${n}">${s.empty ? '' : '?'}</span>`; return `<span class="wglue" data-part="l${li}.t${i}">${g[0] ? '<span>' + esc(g[0]) + '</span>' : ''}${box}${g[2] ? '<span>' + esc(g[2]) + '</span>' : ''}</span>`; }
      const n = slotOf(t, i, li);
      if (n) return s.fills[n] !== undefined ? `<span class="wb set" data-k="f${n}" data-slot="${n}">${PIECES.write.show(s.fills[n])}</span>` : `<span class="wb" data-slot="${n}">${s.empty ? '' : '?'}</span>`;
      return `<span data-part="l${li}.t${i}">${SUPIFY(frac(t))}</span>`;
    }).join('') + '</div>').join('') + '</div>';
  },
  ops: {
    line(s, a) { need(s.lines.length < 5, 'write.line: at most 5 lines'); s.lines.push({ k: s.nk++, t: String(a.text) }); PIECES.write.fits(s); },
    fill(s, a) { PIECES.write.fill(s, a.slot, a.value); },
    erase(s, a) { need(s.lines[a.line], 'write.erase: no such line'); s.lines.splice(a.line, 1); },
    set(s, a) { s.lines = a.lines.map((t) => ({ k: s.nk++, t: String(t) })); s.fills = {}; PIECES.write.fits(s); }
  },
  fill(s, slot, v) { need(this.slots(s).indexOf(slot) >= 0, 'write: no blank called ' + slot); s.fills[slot] = String(v); this.fits(s); }
});
