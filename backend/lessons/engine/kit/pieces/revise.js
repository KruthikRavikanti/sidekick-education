KIT.piece('revise', {
  spec: { what: 'A sentence before and after a revision, one above the other. The piece compares the two word by word itself: words that were cut are struck through in the first, words that were added are lit in the second, and the rest stay plain. It can also count what changed.',
    use: 'Revising writing: cutting extra words, choosing a stronger word, adding a detail, fixing a run-on; seeing exactly what a revision did.',
    params: { before: 'the sentence before', after: 'the sentence after' },
    ops: { show: 'what: "after" brings in the second sentence, "marks" shows what was cut and added (and brings in the second sentence)', count: 'show: write how many words were cut and how many were added', back: 'hide the marks and the second sentence again' },
    parts: 'before, after, count',
    sample: { params: { before: 'The dog ran really very fast down the street.', after: 'The dog sprinted down the empty street.' }, ops: [{ op: 'show', what: 'after' }, { op: 'show', what: 'marks' }, { op: 'count' }] }, group: 'Writing' },
  css: `.rvs{display:flex;flex-direction:column;gap:16px;width:640px;font:600 25px Nunito,sans-serif;color:var(--sand)}.rvs .rvsr{background:var(--forest2);border-radius:14px;padding:14px 18px;line-height:1.5}.rvs .rvsh{display:block;font:600 15px Fredoka,sans-serif;color:var(--lime);margin-bottom:2px}.rvs .rvsc{color:var(--orange);text-decoration:line-through}.rvs .rvsa{background:var(--sun);color:var(--forest);border-radius:7px;padding:0 5px}.rvs .rvsn{font:600 21px Fredoka,sans-serif;color:var(--sun);text-align:center}`,
  init(p) { const sp = (x) => String(x).trim().split(/\s+/).filter(Boolean), a = sp(p.before || ''), b = sp(p.after || ''); need(a.length && b.length && a.length <= 30 && b.length <= 30, 'revise: needs a sentence before and a sentence after, each 1 to 30 words'); return { a, b, after: false, marks: false, count: false }; },
  key(w) { return w.toLowerCase().replace(/[^a-z0-9']/g, ''); },
  /* word-by-word comparison (longest common run of words, in order): which words of each sentence are kept */
  diff(s) { const P = PIECES.revise, a = s.a.map(P.key), b = s.b.map(P.key), n = a.length, m = b.length, L = [];
    for (let i = 0; i <= n; i++) { L.push([]); for (let j = 0; j <= m; j++) L[i].push(0); }
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ka = a.map(() => false), kb = b.map(() => false); let i = 0, j = 0;
    while (i < n && j < m) { if (a[i] === b[j]) { ka[i] = kb[j] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { ka, kb, cut: ka.filter((k) => !k).length, added: kb.filter((k) => !k).length }; },
  width() { return 640; },
  draw(s) { const P = PIECES.revise, d = P.diff(s), n = (k, w) => k + ' ' + w + (k === 1 ? '' : 's');
    let h = `<div class="rvs"><div class="rvsr" data-part="before"><span class="rvsh">before</span>${s.a.map((w, i) => s.marks && !d.ka[i] ? `<span class="rvsc">${esc(w)}</span>` : esc(w)).join(' ')}</div>`;
    if (s.after) h += `<div class="rvsr" data-part="after"><span class="rvsh">after</span>${s.b.map((w, i) => s.marks && !d.kb[i] ? `<span class="rvsa">${esc(w)}</span>` : esc(w)).join(' ')}</div>`;
    if (s.count) h += `<div class="rvsn" data-part="count">${d.cut || d.added ? n(d.cut, 'word') + ' cut, ' + n(d.added, 'word') + ' added' : 'nothing changed'}: ${s.a.length} words became ${s.b.length}</div>`;
    return h + '</div>'; },
  ops: { show(s, a) { need(a.what === 'after' || a.what === 'marks', 'revise.show: what is "after" or "marks"'); s.after = true; if (a.what === 'marks') s.marks = true; },
    count(s, a) { s.count = a.show !== false; if (s.count) { s.after = true; s.marks = true; } },
    back(s) { s.after = false; s.marks = false; s.count = false; } }
});
