KIT.piece('ratiounits', {
  spec: { what: 'A rate set out as two rows with a unit naming each row. Once the rows are named, the piece puts every number on the row of its own unit, for the ratio that is known and for the one being asked about.',
    use: 'Writing the units for a ratio before setting up a proportion, keeping the same unit on the same row in both ratios, rates such as bags per minute or dollars per hour.',
    params: { known: 'the rate that is given: [[3, "bags"], [16, "minutes"]]', asked: 'the amount in the question: [5, "bags"]', letter: 'the letter for the unknown (default "?")' },
    ops: { name: 'row (top | bottom), unit: write a unit on a row; it must be one of the two units in the rate', place: 'show: put each number on the row of its unit', clear: 'take the units off again' },
    slots: 'top, bottom (the unit for each row)', parts: 'top, bottom, known, asked',
    sample: { params: { known: [[3, 'bags'], [16, 'minutes']], asked: [5, 'bags'] }, ops: [{ op: 'name', row: 'top', unit: 'bags' }, { op: 'name', row: 'bottom', unit: 'minutes' }, { op: 'place' }] }, group: 'Fractions, decimals, percent' },
  css: `.rtu{display:grid;grid-template-columns:auto auto auto auto;gap:10px 18px;align-items:center;font:600 34px Fredoka,sans-serif;color:var(--sand);width:600px;justify-content:center}.rtu .rtun{min-width:170px;height:58px;border-radius:14px;background:var(--forest2);display:grid;place-items:center;font-size:24px;padding:0 14px}.rtu .rtun.rtuq{background:none;outline:3px dashed var(--sun);outline-offset:-3px;color:var(--sun)}.rtu .rtuc{min-width:86px;height:58px;display:grid;place-items:center}.rtu .rtuc.rtuw{color:var(--sun)}.rtu .rtub{grid-column:2 / 3;height:5px;border-radius:3px;background:var(--sand)}.rtu .rtub2{grid-column:4 / 5;height:5px;border-radius:3px;background:var(--sand)}.rtu .rtue{color:var(--sun);grid-row:1 / 4;grid-column:3}`,
  init(p) { const known = (p.known || [[3, 'bags'], [16, 'minutes']]).map((x) => [String(x[0]), String(x[1])]), asked = [String((p.asked || [5, 'bags'])[0]), String((p.asked || [5, 'bags'])[1])];
    need(known.length === 2 && known[0][1] !== known[1][1], 'ratiounits: the rate needs two different units'); need(asked[1] === known[0][1] || asked[1] === known[1][1], 'ratiounits: the amount asked about must use one of the two units');
    return { known, asked, letter: String(p.letter || '?'), rows: { top: null, bottom: null }, placed: false }; },
  units(s) { return [s.known[0][1], s.known[1][1]]; },
  width() { return 600; },
  draw(s) { const cell = (row, which) => { const u = s.rows[row]; if (!s.placed || !u) return ''; if (which === 'known') return s.known.filter((x) => x[1] === u)[0][0]; return s.asked[1] === u ? s.asked[0] : s.letter; };
    const lab = (row) => s.rows[row] ? `<span class="rtun" data-part="${row}" data-k="u${row}">${esc(s.rows[row])}</span>` : `<span class="rtun rtuq" data-part="${row}" data-slot="${row}">?</span>`;
    const num = (row, which) => { const v = cell(row, which); return `<span class="rtuc${v === s.letter && v !== '' ? ' rtuw' : ''}" data-k="${which}${row}">${esc(v)}</span>`; };
    return '<div class="rtu">' + lab('top') + num('top', 'known') + '<span class="rtue">=</span>' + num('top', 'asked') + '<span></span><span class="rtub" data-part="known"></span><span class="rtub2" data-part="asked"></span>' + lab('bottom') + num('bottom', 'known') + num('bottom', 'asked') + '</div>'; },
  ops: { name(s, a) { PIECES.ratiounits.fill(s, a.row, a.unit); },
    place(s, a) { if (a.show === false) { s.placed = false; return; } need(s.rows.top && s.rows.bottom, 'ratiounits.place: name both rows first'); s.placed = true; },
    clear(s) { s.rows = { top: null, bottom: null }; s.placed = false; } },
  fill(s, slot, v) { need(slot === 'top' || slot === 'bottom', 'ratiounits: the rows are top and bottom'); const u = String(v).trim().toLowerCase(), all = PIECES.ratiounits.units(s), hit = all.filter((x) => x.toLowerCase() === u)[0];
    need(hit, 'ratiounits: the units in this rate are ' + all.join(' and ')); need(s.rows[slot === 'top' ? 'bottom' : 'top'] !== hit, 'ratiounits: that unit is already on the other row'); s.rows[slot] = hit; }
});
