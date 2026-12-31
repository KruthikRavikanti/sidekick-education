// Two stories as two rows of little picture panels, lined up part by part (beginning under beginning, middle under
// middle, end under end), so a young reader can compare them by looking straight down a column. A column can be
// marked "same" or "different". For comparing characters' adventures, two versions of a story, or two texts in K to 2.
KIT.piece('storyrows', {
  spec: { what: 'Two stories as two rows of picture panels, lined up part by part so each column compares the same part of both stories.', use: 'Comparing the adventures and experiences of two characters, two versions of a story, or two texts for young readers: what is the same and what is different, part by part.', params: { rows: 'exactly 2 rows, each {name: who the story is about (up to 10 characters), icon: their picture, panels: 2 to 4 panels, each {icons: 1 or 2 picture names, text: up to 14 characters}}; both rows need the same number of panels' }, ops: { tagcol: 'col, as: same | different | none: put a tag under that column', clear: 'take off every tag and tapped ring' }, taps: 'columns (a tap rings a whole column; in a tap turn use "right" with the column indexes)', parts: 'col<index>, row<index>, p<row>_<col>', sample: { params: { rows: [{ name: 'Pip', icon: 'duck', panels: [{ icons: ['hat'], text: 'lost a hat' }, { icons: ['dog'], text: 'Max found it' }, { icons: ['heart'], text: 'happy' }] }, { name: 'Sam', icon: 'person', panels: [{ icons: ['kite'], text: 'lost a kite' }, { icons: ['person'], text: 'Dad got it' }, { icons: ['heart'], text: 'happy' }] }] }, ops: [{ op: 'tagcol', col: 0, as: 'same' }, { op: 'tagcol', col: 1, as: 'different' }] }, group: 'Reading', version: 1 },
  css: `.srw{display:flex;gap:12px;align-items:flex-start;justify-content:center}.srw .srl{display:flex;flex-direction:column;gap:12px}.srw .srn{height:150px;width:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:600 26px Fredoka,sans-serif;color:var(--sun)}.srw .src{background:none;padding:6px;border-radius:22px;display:flex;flex-direction:column;gap:12px;align-items:center;transition:background .4s}.srw .src.ring{outline:5px solid var(--sun);outline-offset:2px}.srw .src.same{background:rgba(255,212,92,.28)}.srw .src.diff{background:rgba(247,146,86,.3)}.srw .srp{width:150px;height:150px;border-radius:18px;background:var(--cream);color:var(--forest);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font:600 25px/1.05 Fredoka,sans-serif;text-align:center;padding:6px}.srw .srp .sri{display:flex;gap:4px}.srw .srt{height:36px;min-width:10px;border-radius:18px;padding:0 16px;font:600 24px/36px Fredoka,sans-serif;color:var(--forest)}.srw .srt.same{background:var(--sun)}.srw .srt.diff{background:var(--orange)}`,
  init(p) {
    const rows = (p.rows || []).map((r) => ({ name: String(r.name || ''), icon: r.icon || '', panels: (r.panels || []).map((q) => ({ icons: [].concat(q.icons || q.icon || []).slice(0, 2), text: String(q.text || '') })) }));
    need(rows.length === 2, 'storyrows: exactly 2 rows');
    const n = rows[0].panels.length;
    need(n >= 2 && n <= 4, 'storyrows: 2 to 4 panels in a row');
    need(rows[1].panels.length === n, 'storyrows: both rows need the same number of panels');
    rows.forEach((r) => { need(r.name.length <= 10, 'storyrows: names up to 10 characters'); r.panels.forEach((q) => { need(q.text.length <= 14, 'storyrows: panel text up to 14 characters: ' + q.text); need(q.icons.length >= 1, 'storyrows: every panel needs a picture'); }); });
    return { rows, n, mark: {}, x: {} };
  },
  width(s) { return 108 + s.n * 174; },
  draw(s) {
    const lab = `<div class="srl">${s.rows.map((r, ri) => `<div class="srn" data-part="row${ri}">${r.icon ? ICO(r.icon, 60) : ''}<span>${esc(r.name)}</span></div>`).join('')}<div class="srt"></div></div>`;
    const cols = rng(s.n).map((c) => {
      const m = s.mark[c], cls = m === 'same' ? ' same' : m === 'different' ? ' diff' : '';
      const panels = s.rows.map((r, ri) => { const q = r.panels[c], sz = q.icons.length > 1 ? 50 : 64; return `<div class="srp" data-part="p${ri}_${c}"><div class="sri">${q.icons.map((ic) => ICO(ic, sz)).join('')}</div><span>${esc(q.text)}</span></div>`; }).join('');
      return `<button class="src${cls}${s.x[c] ? ' ring' : ''}" data-part="col${c}" data-tap="cols:${c}" aria-label="part ${c + 1}">${panels}<b class="srt${cls}">${m === 'same' ? 'same' : m === 'different' ? 'different' : ''}</b></button>`;
    }).join('');
    return `<div class="srw">${lab}${cols}</div>`;
  },
  ops: {
    tagcol(s, a) { need(a.col >= 0 && a.col < s.n, 'storyrows.tagcol: no column ' + a.col); need(['same', 'different', 'none'].indexOf(a.as) >= 0, 'storyrows.tagcol: as is same, different or none'); if (a.as === 'none') delete s.mark[a.col]; else s.mark[a.col] = a.as; },
    clear(s) { s.mark = {}; s.x = {}; }
  },
  tap: PICK.tap, picked: PICK.picked
});
