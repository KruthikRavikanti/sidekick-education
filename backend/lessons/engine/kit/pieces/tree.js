KIT.piece('tree', {
  spec: { what: 'A branching tree: each box can split into boxes below it, and branches can carry labels.', use: 'Factor trees, probability trees, counting choices, sorting by yes and no questions, word families.', params: { root: 'text in the top box', branches: 'optional starting tree, nested: {t, e, kids: [...]} (e is the label on the branch into that box)' }, ops: { branch: 'node (a path like "0" or "0.1"; "" is the top box), kids: list of texts or {t, e}', color: 'node, style: sun | orange | lime | ring | none', set: 'node, t' }, taps: 'nodes (the bottom boxes, counted left to right)', parts: 'n<path with dots written as underscores>', sample: { params: { root: 24 }, ops: [{ op: 'branch', node: '', kids: [4, 6] }, { op: 'branch', node: '0', kids: [2, 2] }, { op: 'branch', node: '1', kids: [2, 3] }, { op: 'color', node: '0.0' }, { op: 'color', node: '0.1' }, { op: 'color', node: '1.0' }, { op: 'color', node: '1.1' }] }, group: 'General', version: 1 },
  mk(n) { return typeof n === 'object' && n !== null ? { t: String(n.t === undefined ? '?' : n.t), e: n.e || '', kids: (n.kids || []).map((k) => PIECES.tree.mk(k)), st: '' } : { t: String(n), e: '', kids: [], st: '' }; },
  init(p) { const root = this.mk(p.branches || { t: p.root === undefined ? '?' : p.root }); if (p.branches && p.root !== undefined) root.t = String(p.root); return { root, x: {} }; },
  at(s, path) { let n = s.root; String(path === undefined ? '' : path).split('.').filter((x) => x !== '').forEach((i) => { n = n && n.kids[+i]; }); need(n, 'tree: no box at "' + path + '"'); return n; },
  walk(n, path, depth, out, leafx) { const me = { n, path, depth, kids: [] }; out.push(me); if (!n.kids.length) me.x = leafx.v++; else { n.kids.forEach((k, i) => me.kids.push(PIECES.tree.walk(k, path === '' ? String(i) : path + '.' + i, depth + 1, out, leafx))); me.x = (me.kids[0].x + me.kids[me.kids.length - 1].x) / 2; } return me; },
  lay(s) { const out = [], leafx = { v: 0 }; PIECES.tree.walk(s.root, '', 0, out, leafx); return { out, leaves: leafx.v, depth: Math.max.apply(null, out.map((o) => o.depth)) }; },
  width(s) { return lim(this.lay(s).leaves * 84 + 20, 160, 640); },
  draw(s) { const L = this.lay(s), W = Math.max(160, L.leaves * 84 + 20), X = (o) => W / 2 + (o.x - (L.leaves - 1) / 2) * 84, Y = (o) => 26 + o.depth * 80; let e = '', b = '', li = 0;
    L.out.forEach((o) => { o.kids.forEach((k) => { e += LN(X(o), Y(o) + 20, X(k), Y(k) - 20, C.sand, 3, `data-k="e${k.path}"`); if (k.n.e) e += TX((X(o) + X(k)) / 2 + (X(k) < X(o) ? -18 : 18), (Y(o) + Y(k)) / 2 + 5, k.n.e, 's lm'); });
      const w = Math.max(50, String(o.n.t).length * 13 + 22), leaf = !o.n.kids.length, st = o.n.st, dark = st === 'sun' || st === 'orange' || st === 'lime';
      b += `<g data-k="n${o.path}" data-part="n${o.path.replace(/\./g, '_')}" ${leaf ? `data-tap="nodes:${li++}"` : ''}><rect x="${X(o) - w / 2}" y="${Y(o) - 20}" width="${w}" height="40" rx="12" fill="${dark ? COL(st) : C.soft}" ${st === 'ring' || (leaf && s.x[o.path]) ? `stroke="${C.orange}" stroke-width="4"` : ''}/>${TX(X(o), Y(o) + 7, o.n.t, dark ? 'dk' : '')}</g>`; });
    return SVG(W, 52 + L.depth * 80, e + b); },
  ops: {
    branch(s, a) { const n = PIECES.tree.at(s, a.node); need((a.kids || []).length >= 1 && a.kids.length <= 4, 'tree.branch: 1 to 4 boxes'); n.kids = a.kids.map((k) => PIECES.tree.mk(k)); need(PIECES.tree.lay(s).leaves <= 12, 'tree: at most 12 boxes along the bottom'); },
    color(s, a) { PIECES.tree.at(s, a.node).st = a.style === 'none' ? '' : (a.style || 'sun'); },
    set(s, a) { PIECES.tree.at(s, a.node).t = String(a.t); }
  },
  leaves(s) { return this.lay(s).out.filter((o) => !o.n.kids.length); },
  tap(s, g, i) { const o = this.leaves(s)[i]; if (o) s.x[o.path] = !s.x[o.path]; },
  picked(s) { return this.leaves(s).map((o, i) => s.x[o.path] ? i : -1).filter((i) => i >= 0); }
});
