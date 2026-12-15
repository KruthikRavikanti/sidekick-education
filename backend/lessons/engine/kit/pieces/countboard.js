// Things to count, laid out in a line, in rows, in a circle or scattered. Each one can be marked as counted, and the
// counting number is written on it, so a child sees every thing get exactly one number. The same things can be
// moved into a new arrangement to show that how many does not change.
KIT.piece('countboard', {
  spec: { what: 'Things to count, laid out in a line, in rows, in a circle or scattered. A counted thing gets its counting number written on it.', use: 'Counting things one by one, touching each once, keeping track of what is counted when things are scattered, counting a circle from a start mark, seeing that moving things around does not change how many, counting out a number from a bigger group.', params: { n: 'how many things, 1 to 20', icon: 'a picture name (as for pictures), or dot (default)', layout: 'line | rows | circle | scatter (default line)', start: 'true puts a start flag on the first thing (use with circle)', total: 'true writes how many there are underneath' }, ops: { count: 'n: mark the next n things counted, in order, each with its number', uncount: 'take every counting mark away', arrange: 'layout: move the same things into a new arrangement (the counting marks go)', add: 'n: put more things down', take: 'n: take things away', total: 'show', start: 'show' }, taps: 'items (a tap marks one counted with the next number; a second tap takes the mark off)', parts: 'i<index> (one thing), total, start', sample: { params: { n: 12, layout: 'circle', start: true, icon: 'button' }, ops: [{ op: 'count', n: 5 }, { op: 'arrange', layout: 'scatter' }, { op: 'total', show: true }] }, group: 'Counting and number', version: 1 },
  css: `.cbd{position:relative;margin:0 auto}.cbi{position:absolute;width:48px;height:48px;border-radius:50%;background:none;padding:0;display:grid;place-items:center;transition:left .6s cubic-bezier(.3,.9,.3,1),top .6s cubic-bezier(.3,.9,.3,1),background .25s}.cbi.on{background:var(--forest2);box-shadow:0 0 0 3px var(--sun)}.cbi .cbdot{width:30px;height:30px;border-radius:50%;background:var(--orange)}.cbi b{position:absolute;right:-7px;top:-9px;min-width:24px;height:24px;padding:0 4px;border-radius:12px;background:var(--sun);color:var(--forest);font:600 15px/24px Fredoka,sans-serif;text-align:center}.cbi i{position:absolute;left:50%;top:-26px;transform:translateX(-50%);font:700 13px Fredoka,sans-serif;font-style:normal;color:var(--sun);letter-spacing:.06em;white-space:nowrap}.cbt{font:600 26px Fredoka,sans-serif;color:var(--sun);text-align:center;margin-top:8px}`,
  SIZE: 48,
  init(p) {
    const n = p.n === undefined ? 10 : p.n;
    need(n >= 0 && n <= 20, 'countboard: 0 to 20 things');
    need(['line', 'rows', 'circle', 'scatter'].indexOf(p.layout || 'line') >= 0, 'countboard: layout is line, rows, circle or scatter');
    return { items: rng(n).map((k) => ({ k })), next: n, layout: p.layout || 'line', icon: p.icon || 'dot', order: [], start: !!p.start, total: !!p.total };
  },
  // Where each thing sits, as [left, top] in pixels, and the size of the whole board.
  place(s) {
    const n = s.items.length, Z = this.SIZE, out = [];
    if (s.layout === 'circle') {
      // A ring kept no taller than the board's zone (290 px): a wide oval when there are many things.
      const around = Math.max(n * (Z + 12), 2 * Math.PI * 70), ry = Math.min(92, around / (2 * Math.PI));
      const rx = Math.max(ry, Math.sqrt(Math.max(0, 2 * Math.pow(around / (2 * Math.PI), 2) - ry * ry)));
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(n, 1); out.push([Math.round(rx + 4 + rx * Math.cos(a)), Math.round(ry + 30 + ry * Math.sin(a))]); }
      return { at: out, w: 2 * rx + 8 + Z, h: 2 * ry + 30 + Z };
    }
    if (s.layout === 'scatter') {
      // Wider than tall, so it fits the board's zone: at most three rows, with spare cells to scatter into.
      const cols = Math.min(10, Math.max(3, Math.ceil(n / 2.2) + 1)), rows = Math.min(3, Math.max(2, Math.ceil(n / cols) + 1)), cells = rng(cols * rows);
      let seed = n * 7919 + 13;
      const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
      for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      for (let i = 0; i < n; i++) { const c = cells[i]; out.push([(c % cols) * 66 + Math.round(rand() * 14), Math.floor(c / cols) * 64 + Math.round(rand() * 12) + 12]); }
      return { at: out, w: cols * 66 + Z, h: rows * 64 + Z };
    }
    const per = s.layout === 'rows' ? Math.max(1, Math.ceil(n / 2)) : 10;
    for (let i = 0; i < n; i++) out.push([(i % per) * (Z + 8), Math.floor(i / per) * (Z + 14) + 12]);
    return { at: out, w: Math.min(n, per) * (Z + 8) + 8, h: Math.ceil(n / per) * (Z + 14) + 20 };
  },
  width(s) { return lim(this.place(s).w + 24, 160, 760); },
  draw(s) {
    const p = this.place(s);
    const face = (it) => s.icon === 'dot' ? '<span class="cbdot"></span>' : ICO(s.icon, 38);
    return `<div class="cbd" style="width:${p.w}px;height:${p.h}px">` + s.items.map((it, i) => {
      const num = s.order.indexOf(it.k);
      return `<button class="cbi${num >= 0 ? ' on' : ''}" data-k="c${it.k}" data-tap="items:${i}" data-part="i${i}" style="left:${p.at[i][0]}px;top:${p.at[i][1]}px">${face(it)}${num >= 0 ? `<b>${num + 1}</b>` : ''}${s.start && i === 0 ? '<i data-part="start">START</i>' : ''}</button>`;
    }).join('') + `</div>` + (s.total ? `<div class="cbt" data-part="total">${s.items.length}</div>` : '');
  },
  ops: {
    count(s, a) {
      // A scatter is counted the way a child would sweep it: top row first, left to right.
      const at = PIECES.countboard.place(s).at, idx = s.items.map((it, i) => i);
      if (s.layout === 'scatter') idx.sort((i, j) => (Math.round(at[i][1] / 40) - Math.round(at[j][1] / 40)) || (at[i][0] - at[j][0]));
      const left = idx.map((i) => s.items[i]).filter((it) => s.order.indexOf(it.k) < 0);
      need((a.n || 1) <= left.length, 'countboard.count: not that many left to count');
      left.slice(0, a.n || 1).forEach((it) => s.order.push(it.k));
    },
    uncount(s) { s.order = []; },
    arrange(s, a) { need(['line', 'rows', 'circle', 'scatter'].indexOf(a.layout) >= 0, 'countboard.arrange: layout is line, rows, circle or scatter'); s.layout = a.layout; s.order = []; },
    add(s, a) { need(s.items.length + (a.n || 1) <= 20, 'countboard: at most 20 things'); rng(a.n || 1).forEach(() => s.items.push({ k: s.next++ })); },
    take(s, a) { need((a.n || 1) <= s.items.length, 'countboard.take: not that many'); s.items.splice(s.items.length - (a.n || 1)).forEach((it) => { const j = s.order.indexOf(it.k); if (j >= 0) s.order.splice(j, 1); }); },
    total(s, a) { s.total = a.show !== false; },
    start(s, a) { s.start = a.show !== false; }
  },
  tap(s, g, i) { const it = s.items[i]; if (!it) return; const j = s.order.indexOf(it.k); if (j >= 0) s.order.splice(j, 1); else s.order.push(it.k); },
  picked(s) { return s.items.map((it, i) => s.order.indexOf(it.k) >= 0 ? i : -1).filter((i) => i >= 0); }
});
