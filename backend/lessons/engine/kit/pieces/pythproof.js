KIT.piece('pythproof', {
  spec: { what: 'The picture proof of the Pythagorean theorem. Two big squares, each a + b on a side, hold the same four copies of a right triangle. On the left the triangles sit in the corners and leave a tilted square on the long side c. On the right they pair up into two rectangles and leave a square on a and a square on b. Same big square, same triangles, so the space left over is the same: a² + b² = c².', use: 'Why the Pythagorean theorem is true, the squares on the sides of a right triangle, why it only works for right triangles.', params: { a: 'the short leg, 1 to 12 (default 3)', b: 'the long leg, 1 to 12 (default 4)', letters: 'true writes a², b² and c² instead of the areas', show: 'tilt | split | both: which big squares show at the start (default tilt)', tris: 'false starts with empty big squares' }, ops: { show: 'which: tilt | split | both', tris: 'show: put the four triangles in', light: 'which: c | a | b | all, style sun | lime | orange | none: shade a leftover square and write its area', ask: 'which: c | a | b: write ? in that leftover square', same: 'show: write that both big squares and their four triangles match', equal: 'show: write the leftover areas as an equation' }, slots: 'a, b, c', parts: 'tilt, split, sq<a | b | c>, same, equal', sample: { params: { a: 3, b: 4 }, ops: [{ op: 'light', which: 'c' }, { op: 'show', which: 'both' }, { op: 'light', which: 'a', style: 'lime' }, { op: 'light', which: 'b', style: 'lime' }, { op: 'same' }, { op: 'equal' }] }, group: 'Geometry', version: 1 },
  init(p) {
    const a = p.a === undefined ? 3 : +p.a, b = p.b === undefined ? 4 : +p.b, sh = p.show || 'tilt';
    need(a > 0 && b > 0 && a <= 12 && b <= 12, 'pythproof: a and b from 1 to 12'); need(a / b <= 3 && b / a <= 3, 'pythproof: legs too lopsided');
    need(['tilt', 'split', 'both'].indexOf(sh) >= 0, 'pythproof: show is tilt, split or both');
    return { a, b, let: !!p.letters, sh, tris: p.tris !== false, st: {}, q: {}, got: {}, same: false, eq: false };
  },
  width() { return 560; },
  area(s, k) { return s.let ? k + '²' : fnum(k === 'a' ? s.a * s.a : k === 'b' ? s.b * s.b : s.a * s.a + s.b * s.b); },
  frame(s, kind, ox) {
    const a = s.a, b = s.b, S = a + b, u = 200 / S, X = (x) => +(ox + x * u).toFixed(1), Y = (y) => +(40 + y * u).toFixed(1), pts = (L) => L.map((q) => X(q[0]) + ',' + Y(q[1])).join(' ');
    const reg = (k, L, cx, cy) => { const st = s.st[k], q = s.q[k], t = s.got[k] !== undefined ? s.got[k] : q ? '?' : st ? this.area(s, k) : ''; return `<g data-part="sq${k}"><polygon points="${pts(L)}" fill="${st ? COL(st) : 'none'}"/>` + (t ? TX(X(cx), Y(cy) + 9, t, (q && s.got[k] === undefined ? 'b sun' : st ? 'b dk' : 'b')) : '') + '</g>'; };
    let h = `<g data-part="${kind}"><rect x="${X(0)}" y="${Y(0)}" width="200" height="200" fill="${C.soft}"/>`;
    if (kind === 'tilt') {
      h += reg('c', [[a, 0], [S, a], [b, S], [0, b]], S / 2, S / 2);
      if (s.tris) [[[0, 0], [a, 0], [0, b]], [[S, 0], [S, a], [a, 0]], [[S, S], [b, S], [S, a]], [[0, S], [0, b], [b, S]]].forEach((T) => { h += `<polygon points="${pts(T)}" fill="${C.orange}" stroke="${C.forest}" stroke-width="3" stroke-linejoin="round"/>`; });
    } else {
      h += reg('a', [[0, 0], [a, 0], [a, a], [0, a]], a / 2, a / 2) + reg('b', [[a, a], [S, a], [S, S], [a, S]], a + b / 2, a + b / 2);
      if (s.tris) [[[a, 0], [S, 0], [a, a]], [[S, 0], [S, a], [a, a]], [[0, a], [a, a], [0, S]], [[a, a], [a, S], [0, S]]].forEach((T) => { h += `<polygon points="${pts(T)}" fill="${C.orange}" stroke="${C.forest}" stroke-width="3" stroke-linejoin="round"/>`; });
    }
    h += `<rect x="${X(0)}" y="${Y(0)}" width="200" height="200" fill="none" stroke="${C.sand}" stroke-width="4"/>` + LN(X(a), Y(0) - 8, X(a), Y(0) + 8, C.sun, 3);
    h += TX((X(0) + X(a)) / 2, Y(0) - 12, s.let ? 'a' : fnum(a), 's sun') + TX((X(a) + X(S)) / 2, Y(0) - 12, s.let ? 'b' : fnum(b), 's sun');
    return h + '</g>';
  },
  draw(s) {
    let h = '';
    if (s.sh === 'both') h += this.frame(s, 'tilt', 50) + this.frame(s, 'split', 310);
    else h += this.frame(s, s.sh, 180);
    if (s.same && s.sh === 'both') h += `<g data-part="same">${TX(280, 272, 'same big square, same 4 triangles', 's')}</g>`;
    if (s.eq) { const A = this.area.bind(this, s); h += `<g data-part="equal">${TX(280, 310, A('a') + ' + ' + A('b') + ' = ' + A('c'), 'b sun')}</g>`; }
    return SVG(560, s.eq ? 322 : s.same ? 284 : 254, h);
  },
  ops: {
    show(s, a) { need(['tilt', 'split', 'both'].indexOf(a.which) >= 0, 'pythproof.show: which is tilt, split or both'); s.sh = a.which; },
    tris(s, a) { s.tris = a.show !== false; },
    light(s, a) { const W = a.which === 'all' ? ['a', 'b', 'c'] : [a.which]; W.forEach((k) => { need(['a', 'b', 'c'].indexOf(k) >= 0, 'pythproof.light: which is a, b, c or all'); delete s.q[k]; if (a.style === 'none') delete s.st[k]; else s.st[k] = a.style || 'sun'; }); },
    ask(s, a) { need(['a', 'b', 'c'].indexOf(a.which) >= 0, 'pythproof.ask: which is a, b or c'); s.q[a.which] = true; delete s.got[a.which]; },
    same(s, a) { s.same = a.show !== false; },
    equal(s, a) { s.eq = a.show !== false; }
  },
  fill(s, slot, v) { need(['a', 'b', 'c'].indexOf(slot) >= 0, 'pythproof.fill: slot is a, b or c'); s.got[slot] = String(v); }
});
