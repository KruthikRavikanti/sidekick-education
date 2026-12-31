KIT.piece('aside', {
  spec: { what: 'A sentence with an extra part that adds information, like "who is ten" or "the capital of Georgia". The piece can lift the extra part out to show the sentence still works without it, and put commas, parentheses or dashes round it.', use: 'Commas, parentheses and dashes round extra information (nonrestrictive and parenthetical elements), appositives, telling needed words from extra ones.', params: { before: 'the words before the extra part, like "My brother"', aside: 'the extra part, like "who is ten"', after: 'the words after it, like "loves chess" (leave empty when the extra part ends the sentence)', end: 'the end mark (default .)', big: 'true for bigger words (small screens)' }, ops: { lift: 'show: lift the extra part out, so the sentence is read without it (show: false puts it back)', punct: 'kind: comma | paren | dash | none: the marks round the extra part', rule: 'show: write the rule for the marks in use', color: 'show: light the extra part' }, parts: 'before, aside, after, marks, rule', sample: { params: { before: 'My brother', aside: 'who is ten', after: 'loves chess' }, ops: [{ op: 'color' }, { op: 'lift' }, { op: 'lift', show: false }, { op: 'punct', kind: 'comma' }, { op: 'rule' }] }, group: 'Reading and writing organizers', version: 1 },
  css: `.asdb{width:640px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}.asdup{min-height:58px;display:flex;align-items:flex-end;justify-content:center}.asdupx{background:var(--tint);color:var(--forest);border-radius:14px;padding:6px 16px;font:600 26px/1.2 Fredoka,sans-serif}.asdupx em{display:block;font:700 15px Nunito,sans-serif;font-style:normal;color:var(--orange)}.asdln{font:600 30px/1.5 Fredoka,sans-serif;color:var(--cream);max-width:620px}.asdx{border-radius:10px;padding:0 6px}.asdx.asdon{background:var(--tint);color:var(--forest)}.asdmk{color:var(--sun);font-weight:700;font-size:1.15em}.asdgap{display:inline-block;width:48px;border-bottom:4px dotted var(--sand);margin:0 6px;vertical-align:middle}.asdok{font:700 18px Nunito,sans-serif;color:var(--lime)}.asdrl{background:var(--sand);color:var(--forest);border-radius:12px;padding:8px 14px;font:700 19px/1.3 Nunito,sans-serif;max-width:560px}.asdb.big .asdln{font-size:34px}.asdb.big .asdupx{font-size:30px}.asdb.big .asdrl{font-size:21px}`,
  init(p) {
    const t = (v) => String(v === undefined ? '' : v).trim(), b = t(p.before), a = t(p.aside), f = t(p.after), e = p.end === undefined ? '.' : t(p.end);
    need(b && a, 'aside: give the words before and the extra part');
    need((b + ' ' + a + ' ' + f).split(/\s+/).length <= 18, 'aside: up to 18 words');
    need(['.', '!', '?'].includes(e), 'aside: end with . ! or ?');
    return { b, a, f, e, big: !!p.big, up: false, mk: 'none', rule: false, on: false };
  },
  width() { return 640; },
  marks: { comma: [',', ','], paren: ['(', ')'], dash: ['—', '—'], none: ['', ''] },
  draw(s) {
    const M = this.marks[s.mk], mk = (g) => g ? `<span class="asdmk" data-part="marks">${esc(g)}</span>` : '', end = s.f ? '' : s.e;
    let line;
    if (s.up) line = `<span data-part="before">${esc(s.b)}</span><span class="asdgap"></span>` + (s.f ? `<span data-part="after">${esc(s.f)}</span>` : '') + esc(s.e);
    else {
      const open = s.mk === 'paren' ? ' ' + mk(M[0]) : s.mk === 'dash' ? mk(M[0]) : mk(M[0]) + ' ', close = s.f ? (s.mk === 'paren' ? mk(M[1]) + ' ' : s.mk === 'dash' ? mk(M[1]) : mk(M[1]) + ' ') : (s.mk === 'paren' ? mk(M[1]) : '');
      line = `<span data-part="before">${esc(s.b)}</span>` + (s.mk === 'none' ? ' ' : open) + `<span class="asdx${s.on ? ' asdon' : ''}" data-part="aside">${esc(s.a)}</span>` + (s.mk === 'none' ? (s.f ? ' ' : '') : close) + (s.f ? `<span data-part="after">${esc(s.f)}</span>` : '') + esc(s.f ? s.e : end);
    }
    const lead = s.f ? 'on both sides' : 'before it';
    const rules = { comma: s.f ? 'Extra information gets a comma on both sides.' : 'Extra information at the end gets a comma before it.', paren: 'Parentheses hold extra information quietly, like a whisper.', dash: 'Dashes make extra information stand out.', none: 'Extra information needs a mark ' + lead + '.' };
    return `<div class="asdb${s.big ? ' big' : ''}"><div class="asdup">${s.up ? `<div class="asdupx"><em>extra</em>${esc(s.a)}</div>` : ''}</div><div class="asdln">${line}</div>${s.up ? '<div class="asdok">Still a whole sentence</div>' : ''}${s.rule ? `<div class="asdrl" data-part="rule">${esc(rules[s.mk])}</div>` : ''}</div>`;
  },
  ops: {
    lift(s, a) { s.up = a.show !== false; },
    punct(s, a) { need(['comma', 'paren', 'dash', 'none'].includes(a.kind), 'aside.punct: comma, paren, dash or none'); s.mk = a.kind; },
    rule(s, a) { s.rule = a.show !== false; },
    color(s, a) { s.on = a.show !== false; }
  }
});
