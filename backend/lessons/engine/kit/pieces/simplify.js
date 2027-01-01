KIT.piece('simplify', {
  spec: {
    what: 'The problem worked out line by line, the way it is written on paper. Takes whole numbers, decimals, fractions, mixed numbers and negatives. The piece does the arithmetic itself.',
    use: 'Order of operations, brackets, powers; adding, taking away, multiplying and dividing fractions in written steps; any sum with more than one step. The written problem stays on the top line and every step adds a line under it. The kid can tap the sign to do first and fill in the top and the bottom of the new number.',
    params: { expr: 'the problem with a space between every part, like "3 + 4 × ( 6 − 2 )" or "3/7 × 1/5 + 2/7 × 1/5"; a mixed number is "2 3/4"; [ ] and { } group too' },
    ops: {
      hint: 'show: colour the part that is done next',
      pair: 'show: colour the two numbers of the next step sun and orange, the same two colours fracarea uses for them',
      start: 'write the next line with a blank where its new number goes, ready for the kid to fill in (answer slot "new")',
      top: 'fill in the top of the new number, and light up the tops it came from (starts the line if it is not there yet)',
      bottom: 'fill in the bottom of the new number, and light up the bottoms it came from',
      next: 'n: do the next n steps (default 1), each on a new line. With fractions the steps are the ones done on paper: make the bottoms the same, add the tops, turn ÷ into × and flip, make it simpler',
      by: 'show: on a step that makes the bottoms the same or makes a fraction simpler, write what the top and the bottom are both multiplied or divided by',
      pull: 'pull out what is the same: 3/7 × 1/5 + 2/7 × 1/5 becomes ( 3/7 + 2/7 ) × 1/5',
      share: 'share it out: ( 3 + 4 ) × 5 becomes 3 × 5 + 4 × 5',
      mixed: 'write a top-heavy answer as a mixed number, on a new line',
      all: 'work it right down to one number',
      back: 'undo the newest line'
    },
    taps: 'signs (the operation signs on the newest line; in a tap turn use "value": "next" for the one that is done first. When two signs could both go first, as in two × with a + between them, either one is right)',
    slots: 'new (the new number of the line that "start" wrote; a fraction gets a top box and a bottom box). When the line has two new numbers the second is new2',
    parts: 'row<index>, new',
    sample: { params: { expr: '3/7 × 1/5 + 2/7 × 1/5' }, ops: [{ op: 'hint' }, { op: 'top' }, { op: 'bottom' }, { op: 'next' }, { op: 'next' }, { op: 'next' }] }, group: 'Operations', version: 2
  },
  tall: 400,   // on a phone: how high the board may grow as the lines are written
  css: `.sf{display:inline-grid;grid-template-columns:auto auto;gap:7px 14px;align-items:center}.sfe{font:600 34px/1 Fredoka,sans-serif;color:var(--sand);opacity:.75}.sfr{display:flex;gap:10px;align-items:center;min-height:44px;font:600 42px/1.2 Fredoka,sans-serif;color:var(--sand);white-space:nowrap}.sfr.old{font-size:31px;min-height:36px;gap:8px}.sfr>*{flex:none}.sfr .sfx{display:inline-flex;align-items:center;gap:.14em}.sfr .hi{background:var(--sun);color:var(--forest);border-radius:10px;padding:1px 6px}.sfr .sfpa{color:var(--sun)}.sfr .sfpb{color:var(--orange)}.sfr .sfpn{color:var(--lime)}.sfr .nw{color:var(--sun)}.sfr b.sflt{color:var(--sun)}.sfr button{font:inherit;color:inherit;background:none;padding:0 6px;border-radius:10px}.sfr button.hi{background:var(--sun);color:var(--forest)}.sfr button.kpick{background:var(--orange);color:var(--forest);outline:none}.sfr .sfpw{font-size:.6em;align-self:flex-start;margin-left:-9px;padding:0 3px;line-height:1.1}.sfb{display:inline-flex;flex-direction:column;align-items:center;gap:3px;color:var(--sun)}.sfb i{display:block;width:1.5em;height:3px;border-radius:2px;background:var(--sun)}.sfb u{text-decoration:none;min-width:1.5em;height:1.16em;padding:0 .2em;border-radius:8px;display:grid;place-items:center;font-size:.74em;line-height:1;outline:3px dashed var(--sun);outline-offset:-3px}.sfb u.set{outline:0;background:var(--sun);color:var(--forest)}.sfb.one u{font-size:1em}.sfby{display:inline-flex;flex-direction:column;gap:.12em;font-size:.5em;line-height:1.15;color:var(--lime)}`,
  OP: { '+': '+', '-': '−', '−': '−', '*': '×', 'x': '×', '×': '×', '/': '÷', '÷': '÷', '^': '^' },
  /* ---- numbers. A number on a line is text: "12", "3.5", "3/7", "2 3/4", with a real minus sign in front when it is negative. */
  isNum(t) { return /^[-−]?\d+(\.\d+)?$/.test(t) || this.isFrac(t); },
  isFrac(t) { return /^[-−]?(\d+ )?\d+\/\d+$/.test(t); },
  isMixed(t) { return /^[-−]?\d+ \d+\/\d+$/.test(t); },
  isOpen(t) { return t === '(' || t === '[' || t === '{'; },
  val(t) { return parseFloat(String(t).replace('−', '-')); },
  /* [top, bottom] exactly as written, never made simpler: 4/8 stays 4 over 8. */
  tb(t) { const m = /^([-−]?)(?:(\d+) )?(\d+)(?:\/(\d+))?$/.exec(t); need(m, 'simplify: with fractions, use whole numbers and fractions, not decimals'); const d = m[4] === undefined ? 1 : +m[4]; need(d > 0, 'simplify: a fraction cannot have 0 underneath'); return [(m[1] ? -1 : 1) * ((+m[2] || 0) * d + +m[3]), d]; },
  str(n, d) { const t = (n < 0 ? '−' : '') + Math.abs(n) + (d === 1 ? '' : '/' + d); need(Math.abs(n) < 10000 && d < 10000, 'simplify: the numbers get too big to read'); return t; },
  init(p) {
    const P = this, raw = TOK(p.expr || '2 + 3 × 4'), row = [];
    raw.forEach((t, i) => {
      const w = P.isNum(t) ? t.replace('-', '−') : '()[]{}'.indexOf(t) >= 0 && t.length === 1 ? t : P.OP[t];
      need(w, 'simplify: use numbers, + − × ÷ ^ and brackets, with spaces between');
      if (P.isFrac(w) && row.length && /^[−]?\d+$/.test(row[row.length - 1]) && !/^−/.test(w)) row[row.length - 1] += ' ' + w; else row.push(w);   // "2 3/4" is one number
    });
    const s = { rows: [row], news: [[]], why: [''], exact: row.some((t) => P.isFrac(t)), hint: false, pair: false, by: false, pend: null, x: {} };
    let r = row, n = 0; for (let st = P.plan(s, r); st; st = P.plan(s, r)) { r = st.row; need(++n < 24, 'simplify: the problem is too long'); } return s;
  },
  /* Which sign is done next: inside the first brackets that close, then powers, then × and ÷ from the left, then + and −. */
  next(row) {
    let lo = 0, hi = row.length; const CLOSE = ')]}', isC = (t) => t.length === 1 && CLOSE.indexOf(t) >= 0, close = row.findIndex(isC);
    if (close >= 0) { hi = close; let o = -1; for (let j = close - 1; j >= 0; j--) if (this.isOpen(row[j])) { o = j; break; } need(o >= 0 && '([{'.indexOf(row[o]) === CLOSE.indexOf(row[close]), 'simplify: a bracket is not closed'); lo = o + 1; } else need(!row.some((t) => this.isOpen(t)), 'simplify: a bracket is not closed');
    const find = (set) => { for (let i = lo; i < hi; i++) if (set.indexOf(row[i]) >= 0 && i > lo) return i; return -1; };
    let i = find(['^']); if (i < 0) i = find(['×', '÷']); if (i < 0) i = find(['+', '−']);
    need(i > lo && i < hi - 1 && this.isNum(row[i - 1]) && this.isNum(row[i + 1]), 'simplify: the problem is not written properly'); return i;
  },
  /* Every sign that could just as well go first as the next one: two × with a + between them can be done in either order. */
  ready(row) {
    if (row.length < 2) return []; const rank = (t) => t === '^' ? 3 : t === '×' || t === '÷' ? 2 : t === '+' || t === '−' ? 1 : 0, nx = this.next(row), at = (i) => rank(row[i] || ''), inside = (i) => { let n = 0; for (let j = 0; j < i; j++) n += this.isOpen(row[j]) ? 1 : ')]}'.indexOf(row[j]) >= 0 && row[j].length === 1 ? -1 : 0; return n; };
    return row.map((t, i) => i).filter((i) => i === nx || (at(i) === at(nx) && at(i) > 0 && inside(i) === inside(nx) && this.isNum(row[i - 1]) && this.isNum(row[i + 1]) && at(i - 2) < at(i) && at(i + 2) <= at(i)));
  },
  /* The next step on paper: { row, news: [where the new numbers are], from: [what it was made from], kind, by }, or null when it is down to one number. */
  plan(s, row) {
    const P = this; if (row.length === 1) {
      if (!s.exact || P.isMixed(row[0])) return null; const q = P.tb(row[0]), g = gcd(Math.abs(q[0]), q[1]); return q[1] > 1 && g > 1 ? { kind: 'lower', row: [P.str(q[0] / g, q[1] / g)], news: [0], from: [0], by: [g] } : null;
    }
    const i = P.next(row), o = row[i], put = (from, n, L) => row.slice(0, from).concat(L, row.slice(from + n));
    const bare = (out, at) => { if (at > 0 && P.isOpen(out[at - 1]) && out[at + 1] === ')]}'['([{'.indexOf(out[at - 1])] && !(out[at + 2] === '^' && P.isFrac(out[at]))) { out.splice(at + 1, 1); out.splice(at - 1, 1); at--; } return [out, at]; };   // brackets go once one number is left in them
    if (!s.exact) {
      const a = P.val(row[i - 1]), b = P.val(row[i + 1]); need(o !== '÷' || b !== 0, 'simplify: it divides by zero');
      const v = o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : o === '÷' ? a / b : Math.pow(a, b), r = bare(put(i - 1, 3, [String(Number(v.toFixed(4))).replace('-', '−')]), i - 1); return { kind: o, row: r[0], news: [r[1]], from: [i - 1, i, i + 1] };
    }
    const A = row[i - 1], B = row[i + 1], a = P.tb(A), b = P.tb(B), one = (n, d) => { const r = bare(put(i - 1, 3, [P.str(n, d)]), i - 1); return { kind: o, row: r[0], news: [r[1]], from: [i - 1, i, i + 1] }; };
    if (P.isMixed(A) || P.isMixed(B)) return { kind: 'heavy', row: put(i - 1, 3, [P.isMixed(A) ? P.str(a[0], a[1]) : A, o, P.isMixed(B) ? P.str(b[0], b[1]) : B]), news: [i - 1, i + 1].filter((k) => P.isMixed(row[k])), from: [i - 1, i + 1].filter((k) => P.isMixed(row[k])) };
    if (o === '^') { need(b[1] === 1 && b[0] >= 0 && b[0] <= 6, 'simplify: a small whole number for the power'); return one(Math.pow(a[0], b[0]), Math.pow(a[1], b[0])); }
    if (o === '×') return one(a[0] * b[0], a[1] * b[1]);
    if (o === '÷') { need(b[0] !== 0, 'simplify: it divides by zero'); if (a[1] === 1 && b[1] === 1) return a[0] % b[0] === 0 ? one(a[0] / b[0], 1) : one(b[0] < 0 ? -a[0] : a[0], Math.abs(b[0])); return { kind: 'flip', row: put(i, 2, ['×', P.str(b[0] < 0 ? -b[1] : b[1], Math.abs(b[0]))]), news: [i + 1], from: [i, i + 1] }; }
    if (a[1] === b[1]) return one(o === '+' ? a[0] + b[0] : a[0] - b[0], a[1]);
    const L = lcm(a[1], b[1]), fa = L / a[1], fb = L / b[1], both = [[i - 1, fa], [i + 1, fb]].filter((k) => k[1] > 1);
    return { kind: 'same', row: put(i - 1, 3, [P.str(a[0] * fa, L), o, P.str(b[0] * fb, L)]), news: both.map((k) => k[0]), from: both.map((k) => k[0]), by: both.map((k) => k[1]) };
  },
  last(s) { return s.rows[s.rows.length - 1]; },
  add(s, row, news, kind) { s.rows.push(row); s.news.push(news); s.why.push(kind || ''); s.pend = null; s.hint = s.pair = s.by = false; s.x = {}; need(s.rows.length <= 9, 'simplify: too many lines to show'); },
  begin(s) { if (s.pend) return s.pend; const st = this.plan(s, this.last(s)); need(st, 'simplify: it is already one number, and as simple as it goes'); s.pend = { row: st.row, news: st.news, from: st.from, kind: st.kind, by: st.by || null, got: st.news.map(() => ({})), lit: '' }; s.hint = false; return s.pend; },
  finish(s) { const p = s.pend, keep = s.pair; this.add(s, p.row, p.news, p.kind); s.pair = false; if (keep) s.news[s.news.length - 1].lime = true; },
  /* The blank a step fills: its first new number that still has an empty box. */
  part(s, which) { const P = this, p = P.begin(s), k = p.news.findIndex((at, i) => !p.got[i][which]); need(k >= 0, 'simplify.' + (which === 'n' ? 'top' : 'bottom') + ': it is filled in already'); need(P.isFrac(p.row[p.news[k]]), 'simplify: the new number here is a whole number, so use next or start'); p.got[k][which] = true; p.lit = which; if (p.got.every((g) => g.n && g.d)) { const row = s.rows.length - 1; P.finish(s); s.lit = { row, which, at: p.from }; } },
  width(s) { const P = this, one = (t) => { if (!P.isNum(t)) return 28; const m = t.replace('−', '').split(' '), f = m.pop().split('/'); return (/^−/.test(t) ? 22 : 0) + (m.length ? m[0].length * 25 + 6 : 0) + (f.length > 1 ? Math.max(f[0].length, f[1].length) * 19 + 12 : f[0].length * 26); }, line = (r, old) => r.reduce((a, t) => a + (one(t) + 10) * (old ? .78 : 1), 0), rows = s.rows.map((r, i) => line(r, i < s.rows.length - 1 || s.pend)).concat(s.pend ? [line(s.pend.row) + 30 * s.pend.news.length] : []); return lim(Math.max.apply(null, rows) + 90, 280, 1000); },
  signs(row) { return row.map((t, i) => '+−×÷^'.indexOf(t) >= 0 && t.length === 1 ? i : -1).filter((i) => i >= 0); },
  /* One number as it is drawn. `lit` lights its top ("n") or its bottom ("d"). */
  shown(t, lit) { const m = /^([−]?)(?:(\d+) )?(\d+)\/(\d+)$/.exec(t); if (!m) return esc(t); return (m[1] ? '−' : '') + (m[2] ? esc(m[2]) : '') + `<span class="fr"><b${lit === 'n' ? ' class="sflt"' : ''}>${m[3]}</b><b${lit === 'd' ? ' class="sflt"' : ''}>${m[4]}</b></span>`; },
  blank(t, got, slot) { const m = /^([−]?)(?:(\d+) )?(\d+)\/(\d+)$/.exec(t), cell = (v, on) => `<u class="${on ? 'set' : ''}">${on ? esc(v) : ''}</u>`; return m && !m[2] ? `<span class="sfb" data-slot="${slot}" data-part="new">${cell(m[1] + m[3], got.n)}<i></i>${cell(m[4], got.d)}</span>` : `<span class="sfb one" data-slot="${slot}" data-part="new">${cell(t, false)}</span>`; },
  draw(s) {
    const P = this, last = s.rows.length - 1, pend = s.pend, rows = s.rows.map((r, li) => ({ r, li })).concat(pend ? [{ r: pend.row, li: last + 1, p: pend }] : []);
    return '<div class="sf">' + rows.map(({ r, li, p }) => {
      const now = li === last, st = now && !p ? (pend || ((s.hint || s.pair || s.by) ? P.plan(s, r) : null)) : null, sg = P.signs(r), from = st ? st.from : [], lit = (i) => pend && now && pend.lit && pend.from.indexOf(i) >= 0 && P.isFrac(r[i]) ? pend.lit : s.lit && s.lit.row === li && s.lit.at.indexOf(i) >= 0 && li === last - 1 && !pend ? s.lit.which : '';
      const body = r.map((t, i) => {
        if (i > 0 && r[i - 1] === '^') return ''; const si = sg.indexOf(i), hot = s.hint && from.indexOf(i) >= 0, key = `data-k="t${li}_${i}"`;
        if (p && p.news.indexOf(i) >= 0) { const k = p.news.indexOf(i); return P.blank(t, p.got[k], k ? 'new' + (k + 1) : 'new'); }
        if (t === '^') { const ex = esc(r[i + 1] === undefined ? '' : r[i + 1]); return now && !pend && si >= 0 ? `<button class="sfpw${hot ? ' hi' : ''}${s.x[si] ? ' kpick' : ''}" data-tap="signs:${si}">${ex}</button>` : `<span class="sfpw${hot ? ' hi' : ''}" data-k="t${li}_${i + 1}">${ex}</span>`; }
        if (si >= 0) return now && !pend ? `<button class="${hot ? 'hi' : ''}${s.x[si] ? ' kpick' : ''}" data-tap="signs:${si}">${t}</button>` : `<span class="${hot ? 'hi' : ''}" ${key}>${t}</span>`;
        const nums = from.filter((k) => P.isNum(r[k])), col = hot ? 'hi' : s.pair && nums.indexOf(i) === 0 ? 'sfpa' : s.pair && nums.indexOf(i) === 1 ? 'sfpb' : s.news[li] && s.news[li].indexOf(i) >= 0 && !p ? (s.news[li].lime ? 'sfpn' : 'nw') : '', bk = st && s.by && st.by && from.indexOf(i) >= 0 ? st.by[from.indexOf(i)] : 0, sign = st && st.kind === 'lower' ? '÷' : '×';
        return `<span class="sfx ${col}" ${key}>${P.isNum(t) ? P.shown(t, lit(i)) : esc(t)}${bk ? `<span class="sfby"><span>${sign} ${bk}</span><span>${sign} ${bk}</span></span>` : ''}</span>`;
      }).join('');
      return `<span class="sfe">${li ? '=' : ''}</span><div class="sfr${li < rows.length - 1 ? ' old' : ''}" data-part="row${li}">${body}</div>`;
    }).join('') + '</div>';
  },
  ops: {
    hint(s, a) { s.hint = a.show !== false; if (s.hint) s.pair = false; s.lit = null; }, pair(s, a) { s.pair = a.show !== false; if (s.pair) s.hint = false; }, by(s, a) { const P = PIECES.simplify, st = s.pend || P.plan(s, P.last(s)); need(a.show === false || (st && st.by), 'simplify.by: the next step does not make the bottoms the same or the fraction simpler'); s.by = a.show !== false; },
    start(s) { s.lit = null; PIECES.simplify.begin(s); }, top(s) { PIECES.simplify.part(s, 'n'); }, bottom(s) { PIECES.simplify.part(s, 'd'); },
    next(s, a) { const P = PIECES.simplify; rng(a.n || 1).forEach(() => { P.begin(s); P.finish(s); }); s.lit = null; },
    pull(s) {
      const P = PIECES.simplify, r = P.last(s); need(!s.pend && r.length === 7 && r[1] === '×' && r[5] === '×' && (r[3] === '+' || r[3] === '−'), 'simplify.pull: it needs two × with + or − between them, like 3 × 5 + 4 × 5');
      const same = r[2] === r[6] ? [r[0], r[4], r[2], false] : r[0] === r[4] ? [r[2], r[6], r[0], true] : r[2] === r[4] ? [r[0], r[6], r[2], false] : r[0] === r[6] ? [r[2], r[4], r[0], false] : null; need(same, 'simplify.pull: the two parts have no number that is the same');
      P.add(s, same[3] ? [same[2], '×', '(', same[0], r[3], same[1], ')'] : ['(', same[0], r[3], same[1], ')', '×', same[2]], same[3] ? [0] : [6], 'pull'); s.lit = null;
    },
    share(s) {
      const P = PIECES.simplify, r = P.last(s), L = r.length === 7 && P.isOpen(r[0]) && r[5] === '×' ? [r[1], r[2], r[3], r[6], false] : r.length === 7 && P.isOpen(r[2]) && r[1] === '×' ? [r[3], r[4], r[5], r[0], true] : null; need(!s.pend && L && (L[1] === '+' || L[1] === '−'), 'simplify.share: it needs brackets with + or − in them next to one ×, like ( 3 + 4 ) × 5');
      P.add(s, L[4] ? [L[3], '×', L[0], L[1], L[3], '×', L[2]] : [L[0], '×', L[3], L[1], L[2], '×', L[3]], L[4] ? [0, 4] : [2, 6], 'share'); s.lit = null;
    },
    mixed(s) { const P = PIECES.simplify, r = P.last(s), q = s.exact && r.length === 1 && !s.pend && !P.isMixed(r[0]) ? P.tb(r[0]) : null; need(q && q[1] > 1 && Math.abs(q[0]) > q[1], 'simplify.mixed: the answer so far is not a top-heavy fraction'); const n = Math.abs(q[0]); P.add(s, [(q[0] < 0 ? '−' : '') + Math.floor(n / q[1]) + ' ' + (n % q[1]) + '/' + q[1]], [0], 'mixed'); s.lit = null; },
    all(s) { const P = PIECES.simplify; let n = 0; while (s.pend || P.plan(s, P.last(s))) { P.begin(s); P.finish(s); need(++n < 24, 'simplify: the problem is too long'); } s.lit = null; },
    back(s) { s.lit = null; if (s.pend) { s.pend = null; return; } need(s.rows.length > 1, 'simplify.back: nothing to undo'); s.rows.pop(); s.news.pop(); s.why.pop(); s.hint = s.pair = s.by = false; s.x = {}; }
  },
  tap(s, g, i) { const on = s.x[i]; s.x = {}; if (!on) s.x[i] = true; }, picked: PICK.picked,
  indexOf(s, v) { const r = this.last(s); return v === 'next' && r.length > 1 ? this.signs(r).indexOf(this.next(r)) : -1; },
  also(s, v) { const r = this.last(s), sg = this.signs(r); return v === 'next' ? this.ready(r).map((i) => sg.indexOf(i)) : []; },
  /* The kid's answer lands in the blank. It has to be the number the line really comes to. */
  fill(s, slot, v) {
    const P = this, p = P.begin(s), k = slot === 'new' ? 0 : slot === 'new2' ? 1 : -1; need(k >= 0 && p.news[k] !== undefined, 'simplify: no blank called ' + slot);
    const want = p.row[p.news[k]], said = String(v).trim().replace('-', '−').replace(/\s*\/\s*/, '/'); need(said === want || (!s.exact && P.val(said) === P.val(want)), 'simplify: this line comes to ' + want + ', not ' + said);
    p.got[k] = { n: true, d: true, whole: true }; p.lit = ''; if (p.got.every((g) => g.n && g.d)) { P.finish(s); s.lit = null; }
  }
});
