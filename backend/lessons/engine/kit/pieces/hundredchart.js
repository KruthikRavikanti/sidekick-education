KIT.piece('hundredchart', {
  spec: { what: 'A number chart, usually 1 to 100, in rows of ten.', use: 'Counting, skip counting, ten more and ten less, patterns, multiples, even and odd, primes.', params: { from: 'first number (default 1)', to: 'last number (default 100)', cols: 'numbers in a row (default 10)', big: 'true for big cells (use with 40 numbers or fewer)' }, ops: { color: 'n (a number or a list), or every + start: colour these numbers; style sun | orange | lime | dim | none', hop: 'from, by, times: colour a skip-count trail', clear: '' }, taps: 'cells (in a tap turn use "value" for the right numbers)', parts: 'n<number>', sample: { params: { from: 1, to: 50 }, ops: [{ op: 'color', n: 23, style: 'orange' }, { op: 'hop', from: 5, by: 5, times: 9 }, { op: 'color', every: 10, style: 'lime' }] }, group: 'Counting and number', version: 1 },
  css: `.hc{display:grid;gap:3px}.hcc{width:34px;height:28px;border-radius:7px;background:var(--forest2);color:var(--sand);font:600 15px Fredoka,sans-serif;padding:0;display:grid;place-items:center}.hcc.sun{background:var(--sun);color:var(--forest)}.hcc.orange{background:var(--orange);color:var(--forest)}.hcc.lime{background:var(--lime);color:var(--forest)}.hcc.dim{opacity:.3}.hc.big{gap:4px}.hc.big .hcc{width:54px;height:46px;border-radius:10px;font-size:23px}`,
  init(p) { const from = p.from === undefined ? 1 : p.from, to = p.to || 100; need(to - from < 150 && to >= from, 'hundredchart: up to 150 numbers'); return { from, to, cols: p.cols || 10, big: !!p.big, st: {}, x: {} }; },
  width(s) { return s.cols * (s.big ? 58 : 37); },
  draw(s) { return `<div class="hc${s.big ? ' big' : ''}" style="grid-template-columns:repeat(${s.cols},${s.big ? 54 : 34}px)">` + rng(s.to - s.from + 1).map((i) => { const n = s.from + i; return `<button class="hcc ${s.st[n] || ''}${s.x[n] ? ' kpick' : ''}" data-k="h${n}" data-tap="cells:${i}" data-part="n${n}">${n}</button>`; }).join('') + '</div>'; },
  ops: {
    color(s, a) { const ns = list(a.n).slice(); if (a.every) for (let n = a.start || a.every; n <= s.to; n += a.every) if (n >= s.from) ns.push(n); need(ns.length, 'hundredchart.color: give n or every'); ns.forEach((n) => { need(n >= s.from && n <= s.to, 'hundredchart.color: ' + n + ' is not on the chart'); if (a.style === 'none') delete s.st[n]; else s.st[n] = a.style || 'sun'; }); },
    hop(s, a) { rng((a.times || 1) + 1).forEach((i) => { const n = a.from + i * a.by; need(n >= s.from && n <= s.to, 'hundredchart.hop: ' + n + ' is off the chart'); s.st[n] = a.style || 'sun'; }); },
    clear(s) { s.st = {}; s.x = {}; }
  },
  tap(s, g, i) { const n = s.from + i; s.x[n] = !s.x[n]; },
  picked(s) { return Object.keys(s.x).filter((n) => s.x[n]).map((n) => n - s.from); },
  indexOf(s, v) { return v - s.from; }
});
