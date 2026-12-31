KIT.piece('transversal', {
  spec: { what: 'Two parallel lines cut by a third line at a chosen angle, with the eight angles numbered 1 to 4 at the top crossing and 5 to 8 at the bottom one. The piece works out every angle from the one acute angle, lights pairs, and names each pair and whether it is equal or adds to 180.', use: 'Angles made when a line crosses parallel lines: corresponding, alternate interior, alternate exterior, same-side interior and vertical angles, finding a missing angle, the triangle angle sum proof.', params: { deg: 'the acute angle the cutting line makes, 30 to 80 (default 70)', numbers: 'false hides the angle numbers', known: 'an angle number (1 to 8) whose size shows at the start' }, ops: { size: 'n: write the size of angle n (leave n out for all eight)', hide: 'n: take a written size away (leave n out for all)', ask: 'n: write ? in angle n', pair: 'kind: corresponding | alternate | exterior | sameside | vertical; n: one angle of the pair. Lights both and names the pair', color: 'angles: list of angle numbers; style sun | lime | orange | none', clear: 'take away the colors and the pair line' }, taps: 'angles (1 to 8)', parts: 'a<number>, pair', sample: { params: { deg: 70, known: 3 }, ops: [{ op: 'pair', kind: 'alternate', n: 3 }, { op: 'size', n: 6 }, { op: 'pair', kind: 'sameside', n: 3 }, { op: 'size', n: 5 }] }, group: 'Geometry', version: 1 },
  P: { corresponding: [[1, 5], [2, 6], [3, 7], [4, 8]], alternate: [[3, 6], [4, 5]], exterior: [[1, 8], [2, 7]], sameside: [[3, 5], [4, 6]], vertical: [[1, 4], [2, 3], [5, 8], [6, 7]] },
  NAME: { corresponding: 'corresponding angles', alternate: 'alternate interior angles', exterior: 'alternate exterior angles', sameside: 'same-side interior angles', vertical: 'vertical angles' },
  init(p) {
    const d = p.deg === undefined ? 70 : +p.deg; need(d >= 30 && d <= 80, 'transversal: deg from 30 to 80');
    const s = { d, nums: p.numbers !== false, show: {}, ask: {}, st: {}, pair: null, x: {} };
    if (p.known !== undefined) { need(p.known >= 1 && p.known <= 8, 'transversal: known is an angle from 1 to 8'); s.show[p.known] = true; }
    return s;
  },
  width() { return 560; },
  size(s, n) { return [1, 4, 5, 8].indexOf(n) >= 0 ? s.d : 180 - s.d; },
  geo(s) {
    const t = s.d * Math.PI / 180, dx = 120 / Math.tan(t), A = { x: 250 - dx / 2, y: 80 }, B = { x: 250 + dx / 2, y: 200 };
    /* the four regions at a crossing, as [from, to] directions in degrees (counterclockwise, y up) */
    const R = { 1: [180 - s.d, 180], 2: [0, 180 - s.d], 3: [180, 360 - s.d], 4: [360 - s.d, 360] };
    return { A, B, R, ux: Math.cos(t), uy: Math.sin(t) };
  },
  draw(s) {
    const P = this, G = P.geo(s), ext = 90 / G.uy, pt = (c, a, r) => [c.x + r * Math.cos(a * Math.PI / 180), c.y - r * Math.sin(a * Math.PI / 180)];
    let h = LN(20, 80, 540, 80, C.sand, 6) + LN(20, 200, 540, 200, C.sand, 6) + `<path d="M44 70 l10 10 l-10 10 M54 190 l10 10 l-10 10" fill="none" stroke="${C.sun}" stroke-width="4"/>`;
    h += LN(G.A.x - G.ux * ext * 0.62, 80 - G.uy * ext * 0.62, G.B.x + G.ux * ext * 0.62, 200 + G.uy * ext * 0.62, C.orange, 6);
    for (let n = 1; n <= 8; n++) {
      const c = n <= 4 ? G.A : G.B, rg = G.R[(n - 1) % 4 + 1], mid = (rg[0] + rg[1]) / 2, span = rg[1] - rg[0], st = s.st[n] || (s.pair && s.pair.ns.indexOf(n) >= 0 ? s.pair.st : null);
      const r = span < 60 ? 58 : 40, L = pt(c, mid, r), a1 = pt(c, rg[0], 24), a2 = pt(c, rg[1], 24);
      const txt = s.ask[n] ? '?' : s.show[n] ? P.size(s, n) + '°' : s.nums ? String(n) : '';
      h += `<g data-part="a${n}" data-tap="angles:${n - 1}">` + (st ? `<path d="M${c.x.toFixed(1)} ${c.y} L${a1[0].toFixed(1)} ${a1[1].toFixed(1)} A24 24 0 0 0 ${a2[0].toFixed(1)} ${a2[1].toFixed(1)} Z" fill="${COL(st)}"/>` : '') +
        `<circle cx="${L[0].toFixed(1)}" cy="${(L[1] - 6).toFixed(1)}" r="${s.show[n] || s.ask[n] ? 24 : 15}" fill="${st ? COL(st) : C.forest}" ${s.x[n] ? `stroke="${C.cream}" stroke-width="4"` : ''}/>` + (txt ? TX(L[0].toFixed(1), L[1].toFixed(1), txt, (s.show[n] || s.ask[n] ? '' : 's') + (st ? ' dk' : '')) : '') + '</g>';
    }
    if (s.pair) h += `<g data-part="pair">${TX(280, 286, s.pair.text, 'sun')}</g>`;
    return SVG(560, 300, h);
  },
  ops: {
    size(s, a) { (a.n === undefined ? [1, 2, 3, 4, 5, 6, 7, 8] : list(a.n)).forEach((n) => { need(n >= 1 && n <= 8, 'transversal.size: angles 1 to 8'); s.show[n] = true; delete s.ask[n]; }); },
    hide(s, a) { (a.n === undefined ? [1, 2, 3, 4, 5, 6, 7, 8] : list(a.n)).forEach((n) => { delete s.show[n]; delete s.ask[n]; }); },
    ask(s, a) { need(a.n >= 1 && a.n <= 8, 'transversal.ask: an angle from 1 to 8'); s.ask[a.n] = true; delete s.show[a.n]; },
    pair(s, a) {
      const T = PIECES.transversal, L = T.P[a.kind]; need(L, 'transversal.pair: corresponding, alternate, exterior, sameside or vertical');
      const pr = L.find((q) => q.indexOf(a.n) >= 0); need(pr, 'transversal.pair: angle ' + a.n + ' has no ' + T.NAME[a.kind].replace(/s$/, '') + ' partner');
      const eq = T.size(s, pr[0]) === T.size(s, pr[1]);
      s.pair = { ns: pr, st: a.style || 'sun', text: T.NAME[a.kind] + (eq ? ' are equal' : ' add to 180°') };
    },
    color(s, a) { list(a.angles).forEach((n) => { if (a.style === 'none') delete s.st[n]; else s.st[n] = a.style || 'sun'; }); },
    clear(s) { s.st = {}; s.pair = null; }
  },
  tap(s, g, i) { const n = i + 1; if (n >= 1 && n <= 8) s.x[n] = !s.x[n]; },
  picked(s) { return [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => s.x[n]).map((n) => n - 1); }
});
