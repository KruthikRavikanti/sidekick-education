// A pan balance for young children, with pictures in the pans. It can be held level, then let go: the heavier side
// drops. Each thing has its own weight, so a big light thing can sit across from a small heavy one.
KIT.piece('weighpans', {
  spec: { what: 'A pan balance with pictures in its two pans. Let go, and the heavier side drops; same weight sits level.', use: 'Heavier and lighter, comparing weights by holding or with a balance, seeing that bigger is not always heavier, for K to 2.', params: { left: '{icon, n (1 to 4), weight (of one thing, any number), big (true draws it large), label}', right: 'the same, for the right pan', held: 'true starts with the balance held level (let go with release)' }, ops: { release: 'let go, so the heavier side drops', hold: 'hold it level again', load: 'side (left | right), icon, n, weight, big, label: change what is in a pan' }, parts: 'left, right, beam', sample: { params: { left: { icon: 'balloon', n: 1, weight: 1, big: true, label: 'balloon' }, right: { icon: 'rock', n: 1, weight: 5, label: 'rock' }, held: true }, ops: [{ op: 'release' }, { op: 'hold' }] }, group: 'Measurement and data', version: 1 },
  css: `.wpn{display:block;margin:0 auto}.wpn .wpb{transition:transform .9s cubic-bezier(.3,1.4,.5,1);transform-box:view-box}`,
  side(p) { const o = p || {}; need((o.n || 1) >= 1 && (o.n || 1) <= 4, 'weighpans: 1 to 4 things in a pan'); return { icon: o.icon || 'block', n: o.n || 1, weight: o.weight === undefined ? 1 : +o.weight, big: !!o.big, label: o.label || '' }; },
  init(p) { return { L: this.side(p.left), R: this.side(p.right), held: !!p.held }; },
  tilt(s) { if (s.held) return 0; const l = s.L.n * s.L.weight, r = s.R.n * s.R.weight; return l === r ? 0 : l > r ? -9 : 9; },
  width() { return 560; },
  draw(s) {
    const W = 560, cx = 280, top = 58, arm = 200, t = this.tilt(s), rad = t * Math.PI / 180;
    const end = (k) => [cx + k * arm * Math.cos(rad), top + k * arm * Math.sin(rad)];
    const pan = (P, k, part) => {
      const [x, y] = end(k), sz = P.big ? 112 : 42, row = Math.min(P.n, 2), cols = rng(P.n).map((i) => [(i % row - (row - 1) / 2) * (sz + 4), -Math.floor(i / row) * (sz - 6)]);
      const icons = cols.map(([dx, dy]) => `<g transform="translate(${(x + dx - sz / 2).toFixed(1)},${(y + 116 - sz + dy).toFixed(1)})">${ICO(P.icon, sz)}</g>`).join('');
      return `<g data-part="${part}"><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 62).toFixed(1)}" y2="${(y + 118).toFixed(1)}" stroke="#f3ecdb" stroke-width="3"/><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + 62).toFixed(1)}" y2="${(y + 118).toFixed(1)}" stroke="#f3ecdb" stroke-width="3"/><path d="M${(x - 76).toFixed(1)} ${(y + 118).toFixed(1)} Q${x.toFixed(1)} ${(y + 146).toFixed(1)} ${(x + 76).toFixed(1)} ${(y + 118).toFixed(1)}Z" fill="#f79256"/>${icons}${P.label ? `<text x="${x.toFixed(1)}" y="${(y + 162).toFixed(1)}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="19" fill="#f3ecdb">${esc(P.label)}</text>` : ''}</g>`;
    };
    const [lx, ly] = end(-1), [rx, ry] = end(1);
    return `<svg class="wpn" viewBox="0 0 ${W} 284" width="${W}" height="284"><polygon points="${cx},${top} ${cx - 44},262 ${cx + 44},262" fill="#ffd45c"/><rect x="${cx - 90}" y="258" width="180" height="12" rx="6" fill="#ffd45c"/><line data-part="beam" x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#ffd45c" stroke-width="10" stroke-linecap="round"/><circle cx="${cx}" cy="${top}" r="10" fill="#f79256"/>${pan(s.L, -1, 'left')}${pan(s.R, 1, 'right')}${s.held ? `<text x="${cx}" y="${top - 26}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="17" fill="#b7ce63">held level</text>` : ''}</svg>`;
  },
  ops: {
    release(s) { s.held = false; },
    hold(s) { s.held = true; },
    load(s, a) { need(a.side === 'left' || a.side === 'right', 'weighpans.load: side is left or right'); s[a.side === 'left' ? 'L' : 'R'] = PIECES.weighpans.side(a); }
  }
});
