KIT.piece('scene', {
  spec: { what: 'A small scene: a box, and a thing that can be above, below, beside, in front of, behind, on or in it.', use: 'Position words in kindergarten, following directions, saying where something is.', params: { icon: 'the thing (a picture name)', where: 'above | on | in | below | left | right | front | behind', word: 'false hides the position word' }, ops: { move: 'to: a position word', word: 'show' }, knobs: 'move the thing to the next spot; the value is the position word', parts: 'thing, box, word', sample: { params: { icon: 'ball', where: 'above' }, ops: [{ op: 'move', to: 'on' }, { op: 'move', to: 'in' }, { op: 'move', to: 'behind' }, { op: 'move', to: 'left' }] }, group: 'Geometry', version: 1 },
  W: ['above', 'on', 'in', 'below', 'left', 'right', 'front', 'behind'],
  init(p) { const w = p.where || 'above'; need(this.W.indexOf(w) >= 0, 'scene: no position called ' + w); return { icon: p.icon || 'ball', where: w, word: p.word !== false }; },
  width() { return 420; },
  draw(s) { const pos = { above: [178, 2], on: [178, 50], in: [178, 88], below: [178, 206], left: [56, 124], right: [300, 124], front: [162, 150], behind: [178, 66] }[s.where], big = s.where === 'front' ? 84 : 64, thing = `<g data-part="thing" data-k="thing">${ICOAT(s.icon, pos[0], pos[1], big)}</g>`, box = `<rect data-part="box" x="140" y="110" width="140" height="92" rx="12" fill="${C.lime}"/>`, hole = `<rect x="152" y="118" width="116" height="22" rx="8" fill="${C.forest}"/>`, lip = `<rect x="140" y="132" width="140" height="70" rx="12" fill="${C.lime}"/>`, word = { front: 'in front', left: 'beside', right: 'beside' }[s.where] || s.where;
    return SVG(420, 280, (s.where === 'behind' ? thing + box : s.where === 'in' ? box + hole + thing + lip : box + thing) + (s.word ? TX(350, 36, word, 'b sun', 'data-part="word"') : '')); },
  ops: { move(s, a) { need(PIECES.scene.W.indexOf(a.to) >= 0, 'scene.move: no position called ' + a.to); s.where = a.to; }, word(s, a) { s.word = a.show !== false; } },
  knobs(s) { const W = this.W; return [{ t: 'Move it', f() { s.where = W[(W.indexOf(s.where) + 1) % W.length]; } }]; },
  value(s) { return s.where; }
});
