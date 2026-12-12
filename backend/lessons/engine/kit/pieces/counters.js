KIT.piece('counters', {
  spec: {"what": "Countable dots in one or more groups. Can sit in rows, ten frames or an array.", "use": "Counting, adding and taking away within 20, making ten, equal groups, sharing, positive and negative chips (two colors).", "params": {"groups": "list of {n, label, color}; color is orange, sun, lime or cream", "layout": "row | tenframe | array", "cols": "columns when layout is array", "shape": "dot | square", "count": "false hides the count under each group"}, "ops": {"add": {"group": "index", "n": "", "color": ""}, "take": {"group": "", "n": ""}, "move": {"from": "group index", "to": "group index", "n": ""}, "group": {"n": "start a new group", "label": ""}, "label": {"group": "", "text": ""}}, "taps": "items (index counts across all groups, left to right)", "parts": "g<index>, count.g<index>", "sample": {"params": {"groups": [{"n": 8, "label": "Maya"}, {"n": 5, "label": "Leo", "color": "sun"}], "layout": "tenframe"}, "ops": [{"op": "move", "from": 1, "to": 0, "n": 2}, {"op": "take", "group": 1, "n": 1}, {"op": "add", "group": 1, "n": 3, "color": "lime"}]}, "group": "Counting and number", "version": 1},
  init(p) { let id = 0; const gs = (p.groups || [{ n: p.n || 0 }]).map((g) => ({ label: g.label || '', items: rng(g.n).map(() => ({ id: id++, x: false, c: g.color || 'orange' })) })); return { groups: gs, layout: p.layout || 'row', cols: p.cols || 5, shape: p.shape || 'dot', nid: 500, count: p.count !== false }; },
  per(s) { return s.layout === 'array' ? s.cols : 5; },
  width(s) { return Math.max(260, Math.min(640, s.groups.reduce((w, g) => w + Math.min(this.per(s), Math.max(1, g.items.length)) * 46 + 40, 0) + (s.groups.length - 1) * 16)); },
  draw(s) {
    let flat = 0;
    return '<div class="ct">' + s.groups.map((g, gi) => {
      const cells = g.items.map((it) => `<button class="dot ${s.shape} c-${it.c}${it.x ? ' gone' : ''}" data-k="c${it.id}" data-tap="items:${flat++}" aria-label="A counter"></button>`);
      const pad = s.layout === 'tenframe' ? rng((10 - (g.items.length % 10)) % 10).map(() => '<i class="dot empty"></i>') : [];
      const live = g.items.filter((v) => !v.x).length;
      return `<div class="cg${s.layout === 'tenframe' ? ' tf' : ''}" data-part="g${gi}">${g.label ? `<b>${esc(g.label)}</b>` : ''}<div class="cgi" style="grid-template-columns:repeat(${Math.min(this.per(s), Math.max(1, g.items.length + pad.length))},40px)">${cells.join('')}${pad.join('')}</div>${s.count ? `<em data-part="count.g${gi}">${live}</em>` : ''}</div>`;
    }).join('') + '</div>';
  },
  ops: {
    add(s, a) { const g = s.groups[a.group || 0]; need(g, 'counters.add: no such group'); rng(a.n).forEach(() => g.items.push({ id: s.nid++, x: false, c: a.color || 'orange' })); },
    group(s, a) { s.groups.push({ label: a.label || '', items: rng(a.n || 0).map(() => ({ id: s.nid++, x: false, c: a.color || 'orange' })) }); },
    take(s, a) { const g = s.groups[a.group || 0]; need(g, 'counters.take: no such group'); let n = a.n; for (let i = g.items.length - 1; i >= 0 && n > 0; i--) if (!g.items[i].x) { g.items[i].x = true; n--; } need(n === 0, 'counters.take: not enough counters'); },
    move(s, a) { const f = s.groups[a.from], t = s.groups[a.to]; need(f && t, 'counters.move: no such group'); const L = f.items.filter((v) => !v.x); need(L.length >= a.n, 'counters.move: not enough counters'); L.slice(-a.n).forEach((v) => { f.items.splice(f.items.indexOf(v), 1); t.items.push(v); }); },
    label(s, a) { need(s.groups[a.group || 0], 'counters.label: no such group'); s.groups[a.group || 0].label = a.text; }
  },
  all(s) { return s.groups.reduce((L, g) => L.concat(g.items), []); },
  tap(s, g, i) { const v = this.all(s)[i]; if (v) v.x = !v.x; },
  picked(s) { return this.all(s).map((v, i) => v.x ? i : -1).filter((i) => i >= 0); }
});
