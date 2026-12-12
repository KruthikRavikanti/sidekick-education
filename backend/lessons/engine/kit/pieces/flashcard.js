KIT.piece('flashcard', {
  spec: { what: 'A card with a front and a back that flips over.', use: 'A word and its meaning, a fact and its answer, a picture and its name, quick recall after the kid has had a go.', params: { front: 'text, or "icon:name" for a picture', back: 'text, or "icon:name"', side: 'front (default) | back' }, ops: { flip: 'side: front | back (leave it out to turn it over)', set: 'front, back: a new card, front side up' }, knobs: 'flip the card; the value is the side that shows', parts: 'card', sample: { params: { front: 'enormous', back: 'very, very big' }, ops: [{ op: 'flip' }, { op: 'set', front: 'icon:owl', back: 'owl' }, { op: 'flip' }] }, group: 'General', version: 1 },
  css: `.fcd{width:320px;min-height:180px;border-radius:24px;background:var(--cream);color:var(--forest);display:grid;place-items:center;padding:16px 20px;font:600 36px/1.15 Fredoka,sans-serif;text-align:center}.fcd.back{background:var(--sun)}.fcd.long{font-size:24px}`,
  init(p) { return { f: String(p.front === undefined ? '?' : p.front), b: String(p.back === undefined ? '' : p.back), side: p.side === 'back' ? 'back' : 'front' }; },
  width() { return 320; },
  draw(s) { const t = s.side === 'back' ? s.b : s.f; return `<div class="fcd ${s.side}${t.length > 18 ? ' long' : ''}" data-part="card" data-k="fc${s.side}">${LAB(t, 120)}</div>`; },
  ops: { flip(s, a) { need(!a.side || a.side === 'front' || a.side === 'back', 'flashcard.flip: front or back'); s.side = a.side || (s.side === 'front' ? 'back' : 'front'); }, set(s, a) { s.f = String(a.front); s.b = String(a.back === undefined ? '' : a.back); s.side = 'front'; } },
  knobs(s) { return [{ t: 'Flip the card', f() { s.side = s.side === 'front' ? 'back' : 'front'; } }]; },
  value(s) { return s.side; }
});
