KIT.piece('timestable', {
  spec: { what: 'A multiplication chart whose rows and columns can light up.', use: 'Multiplication facts, patterns in the table, square numbers, turn-around facts, division as finding the missing factor.', params: { size: 'up to 12 (default 10)', hide: 'true keeps products blank until they are shown' }, ops: { fact: 'a, b: light the row and column and show where they meet', show: 'row, or col, or a and b: reveal and colour products', clear: '' }, taps: 'cells (in a tap turn use "value": [[a, b]])', parts: 'r<a>, c<b>, f<a>x<b>', sample: { params: { size: 6 }, ops: [{ op: 'fact', a: 3, b: 4 }, { op: 'fact', a: 4, b: 3 }, { op: 'clear' }, { op: 'show', row: 5 }] }, group: 'Operations', version: 1 },
  css: `.tt{display:grid;gap:3px}.ttc{width:40px;height:30px;border-radius:7px;background:var(--forest2);color:var(--sand);font:600 16px Fredoka,sans-serif;display:grid;place-items:center;padding:0}.ttc.h{background:none;color:var(--sun)}.ttc.on{background:#1b7044}.ttc.lit{background:var(--orange);color:var(--forest)}.ttc.hit{background:var(--sun);color:var(--forest)}`,
  init(p) { return { n: fits(p.size || 10, 2, 12, 'timestable: size'), hide: !!p.hide, shown: {}, a: 0, b: 0, lit: {}, x: {} }; },
  width(s) { return (s.n + 1) * 43; },
  draw(s) { let h = `<div class="tt" style="grid-template-columns:repeat(${s.n + 1},40px)"><span class="ttc h">×</span>` + rng(s.n).map((j) => `<span class="ttc h" data-part="c${j + 1}">${j + 1}</span>`).join('');
    rng(s.n).forEach((i) => { const a = i + 1; h += `<span class="ttc h" data-part="r${a}">${a}</span>` + rng(s.n).map((j) => { const b = j + 1, k = a + 'x' + b, hit = s.a === a && s.b === b, on = (s.a === a && b <= s.b) || (s.b === b && a <= s.a); return `<button class="ttc${hit ? ' hit' : on ? ' on' : ''}${s.lit[k] ? ' lit' : ''}${s.x[k] ? ' kpick' : ''}" data-k="t${k}" data-part="f${k}" data-tap="cells:${i * s.n + j}">${!s.hide || s.shown[k] || hit ? a * b : ''}</button>`; }).join(''); });
    return h + '</div>'; },
  ops: {
    fact(s, a) { need(a.a >= 1 && a.a <= s.n && a.b >= 1 && a.b <= s.n, 'timestable.fact: off the chart'); s.a = a.a; s.b = a.b; s.shown[a.a + 'x' + a.b] = true; },
    show(s, a) { rng(s.n).forEach((i) => rng(s.n).forEach((j) => { const x = i + 1, y = j + 1; if (a.row === x || a.col === y || (a.a === x && a.b === y)) { s.shown[x + 'x' + y] = true; s.lit[x + 'x' + y] = true; } })); },
    clear(s) { s.a = s.b = 0; s.lit = {}; s.x = {}; }
  },
  tap(s, g, i) { const k = (Math.floor(i / s.n) + 1) + 'x' + (i % s.n + 1); s.x[k] = !s.x[k]; },
  picked(s) { return Object.keys(s.x).filter((k) => s.x[k]).map((k) => { const p = k.split('x'); return (p[0] - 1) * s.n + (p[1] - 1); }); },
  indexOf(s, v) { return (v[0] - 1) * s.n + (v[1] - 1); }
});
