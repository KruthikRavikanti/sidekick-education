KIT.piece('expectedvalue', {
  spec: { what: 'A game of chance as a table: each outcome, what it is worth, and how many equally likely ways it can happen. The piece turns the ways into chances, multiplies each worth by its chance, and adds the results to get the expected value.',
    use: 'Expected value, weighing a payoff by its chance, deciding whether a game is fair, the long-run average of a random event.',
    params: { outcomes: 'list of 2 to 5 {label, worth (a whole number, may be negative), ways (how many equally likely ways)}', unit: 'a sign written before each worth, like "$" (optional)' },
    ops: { weigh: 'i: show worth times chance for that row (leave i out for every row)', total: 'show: add the rows up and write the expected value', ways: 'i, n: change how many ways a row has', plain: 'hide the working again' },
    taps: 'rows', knobs: 'one more way for the first outcome, one fewer; the value is the expected value', parts: 'row<index>, total',
    sample: { params: { outcomes: [{ label: 'Win', worth: 5, ways: 1 }, { label: 'Lose', worth: -1, ways: 3 }], unit: '$' }, ops: [{ op: 'weigh', i: 0 }, { op: 'weigh', i: 1 }, { op: 'total' }] }, group: 'Data and chance' },
  css: `.exv{display:grid;grid-template-columns:auto auto auto auto;gap:8px 26px;align-items:center;font:600 24px Fredoka,sans-serif;color:var(--sand);width:620px;justify-content:center}.exv .exvh{font-size:16px;color:var(--lime)}.exv .exvr{display:contents;cursor:pointer}.exv .exvl{background:var(--forest2);border-radius:12px;padding:6px 14px;min-width:110px;text-align:center}.exv .exvr.exvp .exvl{background:var(--orange);color:var(--forest)}.exv .exvw{color:var(--sun);min-width:170px}.exv .exvt{grid-column:1 / 5;text-align:center;color:var(--sun);font-size:28px;margin-top:6px;display:flex;gap:10px;justify-content:center;align-items:center}`,
  init(p) { const rows = (p.outcomes || [{ label: 'Win', worth: 5, ways: 1 }, { label: 'Lose', worth: -1, ways: 3 }]).map((o) => ({ label: String(o.label), v: Math.round(+o.worth), w: Math.round(+o.ways) }));
    need(rows.length >= 2 && rows.length <= 5 && rows.every((r) => Number.isFinite(r.v) && r.w >= 1 && r.w <= 99), 'expectedvalue: 2 to 5 outcomes, each with a whole-number worth and at least one way'); return { rows, unit: String(p.unit || ''), shown: {}, tot: false, x: {} }; },
  all(s) { return s.rows.reduce((t, r) => t + r.w, 0); },
  ev(s) { return RAT.red(s.rows.reduce((t, r) => t + r.v * r.w, 0), PIECES.expectedvalue.all(s)); },
  /* a fraction as text: a decimal when it ends within three places, otherwise the fraction itself; a minus sign in front of the unit */
  say(s, q) { const n = Math.abs(q[0]), d = q[1]; let t = null; /* money that is not a whole amount is written to the cent, rounded half up, and says "about" when it was rounded */ if (s.unit === '$' && n % d !== 0) { const c = Math.floor((n * 200 + d) / (2 * d)); return ((n * 100) % d === 0 ? '' : 'about ') + (q[0] < 0 ? '−' : '') + '$' + Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0'); } for (let p = 0; p <= 3 && t === null; p++) { const k = n * Math.pow(10, p); if (k % d === 0) { let x = String(k / d).padStart(p + 1, '0'); t = p ? x.slice(0, -p) + '.' + x.slice(-p) : x; } } return (q[0] < 0 ? '−' : '') + s.unit + (t === null ? n + '/' + d : t); },
  width() { return 620; },
  draw(s) { const P = PIECES.expectedvalue, T = P.all(s); let h = '<div class="exv"><span class="exvh">outcome</span><span class="exvh">worth</span><span class="exvh">chance</span><span class="exvh">worth × chance</span>';
    s.rows.forEach((r, i) => { const part = RAT.red(r.v * r.w, T); h += `<span class="exvr${s.x[i] ? ' exvp' : ''}" data-part="row${i}" data-tap="rows:${i}"><span class="exvl">${esc(r.label)}</span><span>${P.say(s, [r.v, 1])}</span><span>${frac(r.w + '/' + T)}</span><span class="exvw">${s.shown[i] ? P.say(s, [r.v, 1]) + ' × ' + frac(r.w + '/' + T) + ' = ' + P.say(s, part) : ''}</span></span>`; });
    if (s.tot) h += `<span class="exvt" data-part="total">Expected value: ${P.say(s, P.ev(s))} a turn</span>`; return h + '</div>'; },
  ops: { weigh(s, a) { if (a.i === undefined) s.rows.forEach((r, i) => { s.shown[i] = true; }); else { need(s.rows[a.i], 'expectedvalue.weigh: no row ' + a.i); s.shown[a.i] = true; } },
    total(s, a) { s.tot = a.show !== false; if (s.tot) s.rows.forEach((r, i) => { s.shown[i] = true; }); },
    ways(s, a) { need(s.rows[a.i] && Number.isInteger(+a.n) && +a.n >= 1 && +a.n <= 99, 'expectedvalue.ways: a row and a whole number of ways, 1 to 99'); s.rows[a.i].w = +a.n; },
    plain(s) { s.shown = {}; s.tot = false; } },
  tap: PICK.tap, picked: PICK.picked,
  knobs(s) { return [{ t: 'One more way', f() { if (s.rows[0].w < 99) s.rows[0].w++; } }, { t: 'One fewer way', f() { if (s.rows[0].w > 1) s.rows[0].w--; } }]; },
  value(s) { return PIECES.expectedvalue.say(s, PIECES.expectedvalue.ev(s)); }
});
