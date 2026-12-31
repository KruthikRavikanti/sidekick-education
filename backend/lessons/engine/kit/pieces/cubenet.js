KIT.piece('cubenet', {
  spec: { what: 'Six squares joined edge to edge, a possible net of a cube. The piece folds it in its head, like rolling a cube across the squares, writes on each square the face it becomes (bottom, top, front, back, left, right), and marks squares that land on a face already taken, so the net cannot close into a cube.', use: 'Which nets fold into a cube, why six squares in a row do not, faces of a cube, nets of prisms, surface area of a cube.', params: { squares: 'list of 6 [column, row] spots, joined edge to edge (column 0 to 5, row 0 to 3)', start: 'which square is the bottom (default 0)' }, ops: { fold: 'n: name the faces of the first n squares, in the order the cube rolls onto them (leave n out for all six)', verdict: 'show: say whether the net folds into a cube', color: 'i, style: sun | none: light a square', clear: 'take the names away' }, taps: 'squares', parts: 's<index>, verdict', sample: { params: { squares: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]] }, ops: [{ op: 'fold', n: 3 }, { op: 'fold' }, { op: 'verdict' }] }, group: 'Geometry and measuring', version: 1 },
  init(p) {
    const S = (p.squares || []).map((q) => [Math.round(q[0]), Math.round(q[1])]);
    need(S.length === 6 && S.every((q) => q[0] >= 0 && q[0] <= 5 && q[1] >= 0 && q[1] <= 3), 'cubenet: 6 squares, column 0 to 5 and row 0 to 3');
    need(new Set(S.map((q) => q.join(','))).size === 6, 'cubenet: two squares are on the same spot');
    const st = p.start === undefined ? 0 : Math.round(p.start); need(S[st], 'cubenet: no square number ' + st);
    const s = { S, st, n: 0, vd: false, hi: {}, x: {} };
    const r = this.roll(s); need(r.order.length === 6, 'cubenet: the squares must be joined edge to edge');
    return s;
  },
  roll(s) {
    const at = {}; s.S.forEach((q, i) => { at[q.join(',')] = i; });
    const D = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] };
    const turn = (d, c) => { const n = Object.assign({}, d); if (c === 'E') { n.down = d.east; n.east = d.up; n.up = d.west; n.west = d.down; } if (c === 'W') { n.down = d.west; n.west = d.up; n.up = d.east; n.east = d.down; } if (c === 'S') { n.down = d.south; n.south = d.up; n.up = d.north; n.north = d.down; } if (c === 'N') { n.down = d.north; n.north = d.up; n.up = d.south; n.south = d.down; } return n; };
    const face = {}, order = [s.st], die = {}; die[s.st] = { down: 'bottom', up: 'top', north: 'back', south: 'front', east: 'right', west: 'left' }; face[s.st] = 'bottom';
    for (let k = 0; k < order.length; k++) { const i = order[k], q = s.S[i]; Object.keys(D).forEach((c) => { const j = at[(q[0] + D[c][0]) + ',' + (q[1] + D[c][1])]; if (j !== undefined && face[j] === undefined) { die[j] = turn(die[i], c); face[j] = die[j].down; order.push(j); } }); }
    const seen = {}, rep = {}; order.forEach((i) => { if (seen[face[i]]) rep[i] = true; seen[face[i]] = true; });
    return { face, order, rep, ok: Object.keys(rep).length === 0 };
  },
  folds(s) { return this.roll(s).ok; },
  width(s) { return Math.max(320, (Math.max.apply(null, s.S.map((q) => q[0])) + 1) * 86 + 40); },
  draw(s) {
    const R = this.roll(s), z = 84, cols = Math.max.apply(null, s.S.map((q) => q[0])) + 1, rows = Math.max.apply(null, s.S.map((q) => q[1])) + 1;
    const W = Math.max(320, cols * (z + 2) + 40), ox = (W - cols * (z + 2)) / 2, shown = {}; R.order.slice(0, s.n).forEach((i) => { shown[i] = true; });
    let h = '';
    s.S.forEach((q, i) => {
      const x = ox + q[0] * (z + 2), y = 6 + q[1] * (z + 2), bad = shown[i] && R.rep[i], fill = s.hi[i] ? C.sun : bad ? C.orange : shown[i] ? C.lime : C.cream;
      h += `<g data-part="s${i}" data-tap="squares:${i}" data-k="s${i}"><rect x="${x}" y="${y}" width="${z}" height="${z}" rx="10" fill="${fill}" ${s.x[i] ? `stroke="${C.orange}" stroke-width="4" stroke-dasharray="8 5"` : ''}/>${shown[i] ? TX(x + z / 2, y + z / 2 + 6, R.face[i], 's dk') : ''}${bad ? TX(x + z / 2, y + z - 10, 'again!', 'xs dk') : ''}</g>`;
    });
    const H = 12 + rows * (z + 2) + (s.vd ? 44 : 0);
    if (s.vd) h += `<g data-part="verdict">${TX(W / 2, H - 14, R.ok ? 'Every face once: it folds into a cube.' : 'A face comes up twice: it won\'t fold into a cube.', R.ok ? 'lm' : 'or')}</g>`;
    return SVG(W, H, h);
  },
  ops: {
    fold(s, a) { s.n = a.n === undefined ? 6 : Math.max(0, Math.min(6, Math.round(a.n))); },
    verdict(s, a) { s.vd = a.show !== false; if (s.vd) s.n = 6; },
    color(s, a) { need(s.S[a.i] !== undefined, 'cubenet.color: no square number ' + a.i); if (a.style === 'none') delete s.hi[a.i]; else s.hi[a.i] = true; },
    clear(s) { s.n = 0; s.vd = false; s.hi = {}; s.x = {}; }
  },
  tap: PICK.tap, picked: PICK.picked
});
