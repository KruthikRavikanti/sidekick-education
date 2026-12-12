KIT.piece('bag', {
  spec: { what: 'A bag of coloured marbles. Marbles can be drawn out and put back.', use: 'Chance as a fraction, likely and unlikely, drawing with and without putting back, predicting from a sample.', params: { marbles: '{orange, sun, lime, cream}: how many of each colour', chance: 'a colour: show the chance of drawing it' }, ops: { draw: 'color: take one out and set it beside the bag', back: 'put every drawn marble back', chance: 'color (leave it out to hide)' }, taps: 'marbles', parts: 'chance', sample: { params: { marbles: { orange: 3, sun: 2, lime: 1 } }, ops: [{ op: 'chance', color: 'orange' }, { op: 'draw', color: 'orange' }, { op: 'draw', color: 'lime' }, { op: 'back' }] }, group: 'Data and chance', version: 1 },
  init(p) { const m = p.marbles || { orange: 2, sun: 2 }, seq = { n: 0 }, inn = []; ['orange', 'sun', 'lime', 'cream'].forEach((c) => rng(m[c] || 0).forEach(() => inn.push({ c, k: seq.n++ }))); need(inn.length >= 1 && inn.length <= 20, 'bag: 1 to 20 marbles'); return { inn, out: [], chance: p.chance || '', x: {} }; },
  width() { return 520; },
  draw(s) { let h = `<path d="M70 70 Q40 150 60 230 Q70 262 150 262 Q230 262 240 230 Q260 150 230 70 Z" fill="${C.soft}" stroke="${C.sand}" stroke-width="4"/><path d="M96 70 Q150 44 204 70" fill="none" stroke="${C.sand}" stroke-width="6" stroke-linecap="round"/>`;
    s.inn.forEach((m, i) => { h += `<circle data-k="m${m.k}" data-tap="marbles:${i}" cx="${88 + (i % 5) * 31}" cy="${236 - Math.floor(i / 5) * 31}" r="14" fill="${COL(m.c)}" ${s.x[i] ? `stroke="${C.cream}" stroke-width="4"` : ''}/>`; });
    s.out.forEach((m, i) => { h += `<circle data-k="m${m.k}" cx="${300 + (i % 6) * 34}" cy="${236 - Math.floor(i / 6) * 34}" r="14" fill="${COL(m.c)}"/>`; });
    if (s.chance) h += `<g data-part="chance"><circle cx="300" cy="70" r="14" fill="${COL(s.chance)}"/>${TX(326, 78, s.inn.filter((m) => m.c === s.chance).length + ' out of ' + s.inn.length, 'b l')}</g>`;
    return SVG(520, 276, h); },
  ops: { draw(s, a) { const i = s.inn.findIndex((m) => m.c === a.color); need(i >= 0, 'bag.draw: no ' + a.color + ' marble left in the bag'); s.out.push(s.inn.splice(i, 1)[0]); s.x = {}; }, back(s) { s.inn = s.inn.concat(s.out).sort((a, b) => a.k - b.k); s.out = []; }, chance(s, a) { s.chance = a.color || ''; } },
  tap: PICK.tap, picked: PICK.picked
});
