KIT.piece('meter', {
  spec: { what: 'A line of verse split into syllables, each with a mark above it: strong beat or soft beat. The kid taps a syllable to make it strong. The piece reads the pattern of beats, splits it into feet, and names the meter when the pattern is steady.',
    use: 'Rhythm and meter in poetry, stressed and unstressed syllables, feet, iambic pentameter and other common meters, hearing why a line sounds the way it does.',
    params: { line: 'the line, with a hyphen between the syllables of a word: "The cat sat down be-side the gar-den wall"' },
    ops: { stress: 'pattern: one mark for each syllable, "/" for a strong beat and "u" for a soft one, like "u/u/u/u/u/"; or i and on (true | false) for one syllable', clear: 'make every syllable soft again', feet: 'show: split the line into feet and count them', name: 'show: name the meter' },
    taps: 'syllables (a tap makes a syllable strong, or soft again)', parts: 'syl<index>, feet, name',
    sample: { params: { line: 'The cat sat down be-side the gar-den wall' }, ops: [{ op: 'stress', pattern: 'u/u/u/u/u/' }, { op: 'feet' }, { op: 'name' }] }, group: 'Words and sounds' },
  css: `.mtr{display:flex;flex-direction:column;align-items:center;gap:14px;width:640px;font:600 22px Fredoka,sans-serif;color:var(--sand)}.mtr .mtrl{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 0}.mtr .mtrs{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 5px;border-radius:10px;cursor:pointer;background:var(--forest2)}.mtr .mtrs.mtre{margin-right:8px}.mtr .mtrs i{font-style:normal;font-size:20px;line-height:1;color:var(--lime);height:22px}.mtr .mtrs.mtro{background:var(--sun);color:var(--forest)}.mtr .mtrs.mtro i{color:var(--forest)}.mtr .mtrf{width:4px;align-self:stretch;border-radius:2px;background:var(--orange);margin:0 6px 0 -3px}.mtr .mtrn{font-size:22px;color:var(--sun);min-height:26px}`,
  FEET: { 'u/': ['iambic', 'soft, strong'], '/u': ['trochaic', 'strong, soft'], 'uu/': ['anapestic', 'soft, soft, strong'], '/uu': ['dactylic', 'strong, soft, soft'] },
  COUNT: ['', 'monometer', 'dimeter', 'trimeter', 'tetrameter', 'pentameter', 'hexameter', 'heptameter'],
  init(p) { const syl = []; String(p.line || 'The cat sat down be-side the gar-den wall').trim().split(/\s+/).forEach((w) => { const parts = w.split('-').filter(Boolean); parts.forEach((t, i) => syl.push({ t, end: i === parts.length - 1 })); }); need(syl.length >= 2 && syl.length <= 16, 'meter: a line of 2 to 16 syllables'); return { syl, on: {}, feet: false, nm: false }; },
  pattern(s) { return s.syl.map((x, i) => s.on[i] ? '/' : 'u').join(''); },
  /* the foot that repeats through the whole line, or null when the beats are not steady */
  read(s) { const P = PIECES.meter, pat = P.pattern(s); for (const unit of Object.keys(P.FEET)) { const k = pat.length / unit.length; if (Number.isInteger(k) && unit.repeat(k) === pat) return { unit, k, kind: P.FEET[unit][0], how: P.FEET[unit][1], count: P.COUNT[k] || k + ' feet' }; } return null; },
  width() { return 640; },
  draw(s) { const P = PIECES.meter, r = P.read(s); let h = '<div class="mtr"><div class="mtrl">';
    s.syl.forEach((x, i) => { h += `<span class="mtrs${x.end ? ' mtre' : ''}${s.on[i] ? ' mtro' : ''}" data-part="syl${i}" data-tap="syllables:${i}" data-k="s${i}"><i>${s.on[i] ? '/' : '˘'}</i><b>${esc(x.t)}</b></span>`; if (s.feet && r && (i + 1) % r.unit.length === 0 && i < s.syl.length - 1) h += '<span class="mtrf"></span>'; });
    h += '</div>';
    if (s.feet) h += `<div class="mtrn" data-part="feet">${r ? r.k + (r.k === 1 ? ' foot' : ' feet') + ' of ' + r.how : 'the beats do not make a steady pattern yet'}</div>`;
    if (s.nm) h += `<div class="mtrn" data-part="name">${r ? r.kind + ' ' + r.count : 'no steady meter'}</div>`;
    return h + '</div>'; },
  ops: { stress(s, a) { if (a.pattern !== undefined) { const p = String(a.pattern); need(p.length === s.syl.length && /^[u\/]+$/.test(p), 'meter.stress: one mark for each of the ' + s.syl.length + ' syllables, "/" or "u"'); s.on = {}; p.split('').forEach((c, i) => { if (c === '/') s.on[i] = true; }); } else { need(s.syl[a.i], 'meter.stress: no syllable ' + a.i); if (a.on === false) delete s.on[a.i]; else s.on[a.i] = true; } },
    clear(s) { s.on = {}; }, feet(s, a) { s.feet = a.show !== false; }, name(s, a) { s.nm = a.show !== false; } },
  tap(s, group, i) { if (!s.syl[i]) return; if (s.on[i]) delete s.on[i]; else s.on[i] = true; },
  picked(s) { return Object.keys(s.on).map(Number).sort((a, b) => a - b); }
});
