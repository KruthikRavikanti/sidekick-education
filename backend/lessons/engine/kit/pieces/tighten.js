KIT.piece('tighten', {
  spec: { what: 'A wordy sentence with the words it does not need crossed out. The piece counts the words before and after and writes the tighter sentence.', use: 'Cutting repeated and unneeded words, saying it once, reducing a sentence, concise and precise writing.', params: { text: 'the sentence, up to 22 words' }, ops: { cut: 'from, to (or i, or word): cross these words out', keep: 'from, to (or i, or word): put them back', clean: 'show: write the tighter sentence and the word counts' }, taps: 'words', parts: 'w<index>, clean', sample: { params: { text: 'In my opinion I think that the movie was really very good' }, ops: [{ op: 'cut', from: 0, to: 2 }, { op: 'cut', word: 'really' }, { op: 'clean' }] }, group: 'Sentences and reading', version: 1 },
  after(s) { const keep = s.w.filter((t, i) => !s.cut[i]); if (!keep.length) return ''; const endOld = (s.w[s.w.length - 1].match(/[.?!]$/) || [''])[0]; let t = keep.join(' ').replace(/[,;:]$/, ''); if (!/[.?!]$/.test(t)) t += endOld || '.'; return CAP(t); },
  init(p) { return Object.assign(WORDS.state(p.text || 'It was very very big', 22), { cl: false }); },
  width() { return 640; },
  draw(s) { const n = s.w.length, m = s.w.filter((t, i) => !s.cut[i]).length; return '<div class="kstack">' + WORDS.html(s) + (s.cl ? `<div class="kline" data-part="clean" data-k="clean">${esc(this.after(s))}</div><div class="knote">${n} words, now ${m}</div>` : '') + '</div>'; },
  ops: { cut(s, a) { WORDS.idx(s, a, 'tighten.cut').forEach((i) => { s.cut[i] = true; }); need(s.w.some((t, i) => !s.cut[i]), 'tighten.cut: leave at least one word'); }, keep(s, a) { WORDS.idx(s, a, 'tighten.keep').forEach((i) => { delete s.cut[i]; }); }, clean(s, a) { s.cl = a.show !== false; } },
  tap: PICK.tap, picked: PICK.picked
});
