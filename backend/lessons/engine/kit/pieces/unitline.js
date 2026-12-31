// A thing to measure with a row of paper clips or cubes under it. The units can be laid the right way (end to end,
// touching), or the ways young measurers get it off: with spaces between them, overlapping, mixing big and small
// units, or stopping short. Tick lines at the unit edges show why counting lines gives one too many.
// For measuring length with non-standard units in K to 2.
KIT.piece('unitline', {
  spec: { what: 'A thing to measure, with paper clips or cubes laid under it. The units can be laid end to end, or with spaces, overlapping, mixed big and small, or stopping short.', use: 'Measuring length with units: laying units end to end with no spaces or overlaps, counting the units (not the lines), using units that are all the same size, starting at the end.', params: { name: 'what is being measured (up to 12 characters)', len: 'its length in units (2 to 12)', unit: 'clip (default) | cube', lay: 'even (default) | spaces | overlap | mixed | short | double (every unit twice as long, so half as many; len must be even)', big: 'for mixed: how many big units (each as long as 2 small ones); the rest are small', placed: 'for even: how many units are down at the start (default all)', ticks: 'true draws a line at every unit edge', color: 'the thing\'s color: orange | sun | lime (default orange)' }, ops: { lay: 'how: even | spaces | overlap | mixed | short: lay the units again this way', count: 'show: number the units 1, 2, 3', ticks: 'show: draw a line at every unit edge (counts the lines too)', place: 'n: lay n more units end to end (even only)' }, knobs: 'one more unit, take one off (even only); the value is how many units are down', parts: 'thing, units, u<index>, end', sample: { params: { name: 'pencil', len: 6, lay: 'spaces' }, ops: [{ op: 'lay', how: 'even' }, { op: 'count' }] }, group: 'Measurement and data', version: 1 },
  U: 46,
  init(p) {
    const len = p.len === undefined ? 6 : +p.len, lay = p.lay || 'even';
    need(len >= 2 && len <= 12 && len % 1 === 0, 'unitline: len is a whole number from 2 to 12');
    need(['even', 'spaces', 'overlap', 'mixed', 'short', 'double'].indexOf(lay) >= 0, 'unitline: lay is even, spaces, overlap, mixed, short or double');
    const s = { name: String(p.name || 'pencil'), len, unit: p.unit === 'cube' ? 'cube' : 'clip', lay, big: p.big === undefined ? Math.floor(len / 4) : +p.big, placed: p.placed === undefined ? len : +p.placed, nums: false, ticks: !!p.ticks, color: ['orange', 'sun', 'lime'].indexOf(p.color) >= 0 ? p.color : 'orange' };
    need(s.name.length <= 12, 'unitline: name up to 12 characters');
    need(s.placed >= 0 && s.placed <= len, 'unitline: placed is 0 to len');
    need(lay !== 'mixed' || (s.big >= 1 && s.big * 2 < len), 'unitline: mixed needs 1 or more big units and some small ones');
    need(lay !== 'double' || len % 2 === 0, 'unitline: double needs an even len');
    return s;
  },
  // Each unit as [x, width] in pixels from the left end of the thing.
  units(s) {
    const u = this.U, L = s.len * u, out = [];
    if (s.lay === 'even') { for (let i = 0; i < s.placed; i++) out.push([i * u, u]); }
    else if (s.lay === 'spaces') { for (let x = 0; x + u <= L + 0.5; x += u * 1.5) out.push([x, u]); }
    else if (s.lay === 'overlap') { for (let x = 0; x + u <= L + 0.5; x += u * 0.7) out.push([x, u]); }
    else if (s.lay === 'double') { for (let i = 0; i < s.len / 2; i++) out.push([i * 2 * u, 2 * u]); }
    else if (s.lay === 'short') { for (let i = 0; i < s.len - 2; i++) out.push([i * u, u]); }
    else { let x = 0, b = s.big, sm = s.len - 2 * s.big, i = 0; while (b > 0 || sm > 0) { const big = (i % 2 === 0 && b > 0) || sm === 0; if (big) { out.push([x, 2 * u]); x += 2 * u; b--; } else { out.push([x, u]); x += u; sm--; } i++; } }
    return out;
  },
  width(s) { return s.len * this.U + 150; },
  draw(s) {
    const u = this.U, x0 = 40, W = this.width(s), col = C[s.color], L = s.len * u, us = this.units(s), y0 = 66;
    let h = `<rect data-part="thing" x="${x0}" y="20" width="${L}" height="40" rx="12" fill="${col}"/>` + TX(x0 + L / 2, 48, s.name, 'dk') + `<line data-part="end" x1="${x0 + L}" y1="12" x2="${x0 + L}" y2="${y0 + 64}" stroke="${C.sun}" stroke-width="3" stroke-dasharray="6 6"/><line x1="${x0}" y1="12" x2="${x0}" y2="${y0 + 64}" stroke="${C.sun}" stroke-width="3" stroke-dasharray="6 6"/>`;
    h += '<g data-part="units">' + us.map((q, i) => {
      const x = x0 + q[0], w = q[1], lift = s.lay === 'overlap' ? (i % 2) * 10 : 0, y = y0 + 8 + lift;
      const body = s.unit === 'cube' ? `<rect x="${x + 1.5}" y="${y}" width="${w - 3}" height="${u - 8}" rx="5" fill="${C.sun}"/><rect x="${x + 7}" y="${y + 6}" width="${w - 14}" height="${u - 20}" rx="3" fill="#ffe28f"/>`
        : `<rect x="${x + 3}" y="${y + 6}" width="${w - 6}" height="24" rx="12" fill="none" stroke="${C.cream}" stroke-width="4"/><rect x="${x + 10}" y="${y + 12}" width="${w - 22}" height="12" rx="6" fill="none" stroke="${C.cream}" stroke-width="3.5"/>`;
      return `<g data-part="u${i}" data-k="u${i}">${body}${s.nums ? TX(x + w / 2, y + (s.unit === 'cube' ? 26 : 62), String(i + 1), s.unit === 'cube' ? 'dk' : 'sun') : ''}</g>`;
    }).join('') + '</g>';
    if (s.ticks) { const edges = []; us.forEach((q) => { edges.push(q[0]); edges.push(q[0] + q[1]); }); const uniq = [...new Set(edges.map((e) => Math.round(e)))].sort((a, b) => a - b); h += uniq.map((e) => LN(x0 + e, y0 + 2, x0 + e, y0 + 56, C.lime, 4)).join(''); }
    return SVG(W, y0 + 96, h);
  },
  ops: {
    lay(s, a) { need(['even', 'spaces', 'overlap', 'mixed', 'short', 'double'].indexOf(a.how) >= 0, 'unitline.lay: how is even, spaces, overlap, mixed, short or double'); need(a.how !== 'mixed' || (s.big >= 1 && s.big * 2 < s.len), 'unitline.lay: mixed needs big units set'); need(a.how !== 'double' || s.len % 2 === 0, 'unitline.lay: double needs an even len'); s.lay = a.how; if (a.how === 'even') s.placed = s.len; },
    count(s, a) { s.nums = a.show !== false; },
    ticks(s, a) { s.ticks = a.show !== false; },
    place(s, a) { need(s.lay === 'even', 'unitline.place: only when the units are even'); s.placed = Math.min(s.len, s.placed + (a.n === undefined ? 1 : +a.n)); }
  },
  knobs(s) { return [{ t: 'One more', f() { if (s.lay === 'even' && s.placed < s.len + 2) s.placed++; } }, { t: 'Take one off', f() { if (s.lay === 'even' && s.placed > 0) s.placed--; } }]; },
  value(s) { return s.lay === 'even' ? s.placed : PIECES.unitline.units(s).length; }
});
