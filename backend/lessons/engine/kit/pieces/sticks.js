// Sticks laid end to end to build a flat shape, with clay balls where two sticks meet. A stick can stop short so
// the shape has a gap, or bend so a side is curved: both show what a shape needs (closed, with straight sides).
KIT.piece('sticks', {
  spec: { what: 'Sticks laid end to end to build a flat shape, with clay balls where two sticks meet.', use: 'Building shapes from sticks and clay, closed shapes with no gaps, straight sides, counting sides and corners, drawing shapes with the right number of sides.', params: { shape: 'triangle | square | rectangle | pentagon | hexagon (default triangle)', placed: 'how many sticks are down at the start (default all of them)', gap: 'true leaves a gap where the last stick should meet the first', bent: 'list of side numbers drawn curved (a shape that is not quite right)', clay: 'false hides the clay balls at the corners', guide: 'false hides the faint lines that show where the missing sticks go' }, ops: { place: 'n: lay down n more sticks', take: 'n: pick up the last n sticks', close: 'join the gap', bend: 'side: curve that side', straighten: 'side: make it straight again (leave side out for every side)', clay: 'show' }, knobs: 'one more stick, take one off; the value is how many sticks are down', parts: 's<index> (one stick), c<index> (one corner), gap', sample: { params: { shape: 'square', placed: 2 }, ops: [{ op: 'place', n: 2 }, { op: 'bend', side: 1 }, { op: 'straighten' }] }, group: 'Geometry', version: 1 },
  css: `.stk{display:block;margin:0 auto}`,
  VERTS: { triangle: [[110, 12], [200, 160], [20, 160]], square: [[35, 10], [185, 10], [185, 160], [35, 160]], rectangle: [[10, 40], [250, 40], [250, 140], [10, 140]] },
  verts(s) {
    if (this.VERTS[s.shape]) return this.VERTS[s.shape];
    const n = s.shape === 'pentagon' ? 5 : 6;
    return rng(n).map((i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [Math.round(110 + 78 * Math.cos(a)), Math.round(88 + 78 * Math.sin(a))]; });
  },
  init(p) {
    const shape = p.shape || 'triangle';
    need(['triangle', 'square', 'rectangle', 'pentagon', 'hexagon'].indexOf(shape) >= 0, 'sticks: shape is triangle, square, rectangle, pentagon or hexagon');
    const s = { shape, gap: !!p.gap, bent: list(p.bent).map(Number), clay: p.clay !== false, guide: p.guide !== false };
    const n = this.verts(s).length;
    s.placed = p.placed === undefined ? n : p.placed;
    need(s.placed >= 0 && s.placed <= n, 'sticks: placed is 0 to ' + n);
    return s;
  },
  size(s) { const v = this.verts(s); return [Math.max(...v.map((p) => p[0])) + 24, Math.max(...v.map((p) => p[1])) + 24]; },
  width(s) { return this.size(s)[0] + 20; },
  draw(s) {
    const v = this.verts(s), n = v.length, [W, H] = this.size(s), cx = v.reduce((a, p) => a + p[0], 0) / n, cy = v.reduce((a, p) => a + p[1], 0) / n;
    const closed = s.placed === n && !s.gap;
    let g = '';
    for (let i = 0; i < n; i++) {
      const a = v[i], b = v[(i + 1) % n];
      if (i >= s.placed) { if (s.guide) g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#0b5c35" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 16"/>`; continue; }
      let end = b;
      if (s.gap && i === n - 1) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); end = [b[0] - (b[0] - a[0]) * 30 / L, b[1] - (b[1] - a[1]) * 30 / L]; }
      if (s.bent.indexOf(i) >= 0) {
        const mx = (a[0] + end[0]) / 2, my = (a[1] + end[1]) / 2, dx = mx - cx, dy = my - cy, L = Math.hypot(dx, dy) || 1;
        g += `<path data-part="s${i}" d="M${a[0]} ${a[1]} Q${(mx + dx / L * 46).toFixed(1)} ${(my + dy / L * 46).toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}" fill="none" stroke="#ffd45c" stroke-width="10" stroke-linecap="round"/>`;
      } else g += `<line data-part="s${i}" x1="${a[0]}" y1="${a[1]}" x2="${end[0].toFixed(1)}" y2="${end[1].toFixed(1)}" stroke="#ffd45c" stroke-width="10" stroke-linecap="round"/>`;
    }
    if (s.gap && s.placed === n) { const p = v[0]; g += `<circle data-part="gap" cx="${p[0]}" cy="${p[1]}" r="24" fill="none" stroke="#f79256" stroke-width="3" stroke-dasharray="6 5"/>`; }
    if (s.clay) for (let j = 0; j < n; j++) {
      const into = (j + n - 1) % n, out = j, joined = into < s.placed && out < s.placed && !(s.gap && j === 0);
      if (joined) g += `<circle data-part="c${j}" cx="${v[j][0]}" cy="${v[j][1]}" r="11" fill="#f79256"/>`;
    }
    if (closed) g = `<polygon points="${v.map((p) => p.join(',')).join(' ')}" fill="#0b5c35" opacity=".55"/>` + g;
    return `<svg class="stk" viewBox="-12 -12 ${W + 12} ${H + 12}" width="${W + 12}" height="${H + 12}">${g}</svg>`;
  },
  ops: {
    place(s, a) { const n = PIECES.sticks.verts(s).length; need(s.placed + (a.n || 1) <= n, 'sticks.place: only ' + n + ' sticks in this shape'); s.placed += a.n || 1; },
    take(s, a) { need(s.placed - (a.n || 1) >= 0, 'sticks.take: not that many down'); s.placed -= a.n || 1; },
    close(s) { s.gap = false; },
    bend(s, a) { if (s.bent.indexOf(+a.side) < 0) s.bent.push(+a.side); },
    straighten(s, a) { s.bent = a.side === undefined ? [] : s.bent.filter((i) => i !== +a.side); },
    clay(s, a) { s.clay = a.show !== false; }
  },
  knobs(s) { const P = this; return [{ t: 'One more stick', f() { if (s.placed < P.verts(s).length) s.placed++; } }, { t: 'Take one off', f() { if (s.placed > 0) s.placed--; } }]; },
  value(s) { return s.placed; }
});
