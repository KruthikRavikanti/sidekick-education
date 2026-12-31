// One page of a picture book: a picture on top and one to three short lines of words. A finger can point to one
// word at a time, arrows can show the way we read (left to right, then down to the next line), the spaces between
// words can light up, and the words can be numbered. For print concepts in kindergarten.
KIT.piece('storypage', {
  spec: { what: 'One page of a picture book: a picture and one to three short lines of words.', use: 'How print works for K: reading left to right and top to bottom, where to start and stop, one spoken word for each written word, spaces between words, counting words.', params: { lines: 'list of 1 to 3 short lines of words (up to 5 words each; up to 2 lines with a picture)', icon: 'the picture on the page (a picture name); leave out for words only', bigpic: 'true draws the picture big (when the lesson is about the picture)' }, ops: { point: 'i: put the finger under word i (counting every word on the page from 0); leave i out to take the finger away', path: 'show: draw the reading arrows, left to right on each line, then down to the next', spaces: 'show: light up the spaces between words', numbers: 'show: write 1, 2, 3 above the words', light: 'words: list of word indexes to color sun (counting every word on the page from 0); an empty list takes the color off', clear: 'take off tapped rings' }, taps: 'words (a tap rings a word, a second tap takes the ring off)', parts: 'w<index>, line<index>, picture', sample: { params: { lines: ['The dog ran.', 'It ran home.'], icon: 'dog' }, ops: [{ op: 'path', show: true }, { op: 'point', i: 0 }] }, group: 'Reading', version: 1 },
  css: `.spg{background:var(--cream);border-radius:22px;padding:12px 26px 14px;display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--forest)}.spg .spic{height:76px;display:grid;place-items:center}.spg .spic.bp{height:128px}.spg .ln{display:flex;align-items:flex-end;position:relative;padding:20px 0 18px 34px}.spg .ln>i{position:absolute;left:0;top:24px;font:600 15px Fredoka,sans-serif;font-style:normal;background:var(--lime);color:var(--forest);border-radius:50%;width:24px;height:24px;display:grid;place-items:center}.spg .wd{font:600 34px Fredoka,sans-serif;background:none;padding:2px 4px;border-radius:10px;color:var(--forest);position:relative;line-height:1.1}.spg .wd.lit{background:var(--sun)}.spg .wd.ring{outline:4px solid var(--orange);outline-offset:1px}.spg .wd b{position:absolute;left:50%;top:-20px;transform:translateX(-50%);font:600 15px Fredoka,sans-serif;background:var(--sun);border-radius:8px;padding:0 6px}.spg .gap{width:22px;align-self:stretch;margin:6px 0 2px;border-radius:6px}.spg .gap.on{background:var(--sun)}.spg .fing{position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-bottom:15px solid var(--orange)}.spg .arw{position:absolute;left:34px;right:0;bottom:4px;height:10px}`,
  init(p) {
    const lines = (p.lines || ['The dog ran.']).map((l) => String(l).trim().split(/\s+/));
    need(lines.length >= 1 && lines.length <= 3, 'storypage: 1 to 3 lines');
    lines.forEach((l) => need(l.length <= 5, 'storypage: up to 5 words on a line'));
    need(!p.icon || lines.length <= 2, 'storypage: with a picture, up to 2 lines');
    return { lines, icon: p.icon || '', bigpic: !!p.bigpic, point: -1, path: false, spaces: false, nums: false, lit: {}, x: {} };
  },
  width(s) { return lim(Math.max(...s.lines.map((l) => l.join(' ').length * 19 + l.length * 30)) + 110, 300, 900); },
  draw(s) {
    let n = 0;
    const lines = s.lines.map((l, li) => {
      const words = l.map((w, wi) => { const i = n++; return (wi ? `<span class="gap${s.spaces ? ' on' : ''}"></span>` : '') + `<button class="wd${s.lit[i] ? ' lit' : ''}${s.x[i] ? ' ring' : ''}" data-part="w${i}" data-tap="words:${i}">${s.nums ? `<b>${i + 1}</b>` : ''}${esc(w)}${s.point === i ? '<span class="fing"></span>' : ''}</button>`; }).join('');
      const arrow = s.path ? `<svg class="arw" viewBox="0 0 100 10" preserveAspectRatio="none"><line x1="0" y1="5" x2="96" y2="5" stroke="#f79256" stroke-width="2.4" vector-effect="non-scaling-stroke"/><polygon points="94,0 100,5 94,10" fill="#f79256"/></svg>` : '';
      return `<div class="ln" data-part="line${li}">${s.path ? `<i>${li + 1}</i>` : ''}${words}${arrow}</div>`;
    }).join('');
    return `<div class="spg">${s.icon ? `<div class="spic${s.bigpic ? ' bp' : ''}" data-part="picture">${ICO(s.icon, s.bigpic ? 124 : 72)}</div>` : ''}${lines}</div>`;
  },
  count(s) { return s.lines.reduce((a, l) => a + l.length, 0); },
  ops: {
    point(s, a) { if (a.i === undefined || a.i === null) { s.point = -1; return; } need(a.i >= 0 && a.i < PIECES.storypage.count(s), 'storypage.point: no word ' + a.i); s.point = +a.i; },
    path(s, a) { s.path = a.show !== false; },
    spaces(s, a) { s.spaces = a.show !== false; },
    numbers(s, a) { s.nums = a.show !== false; },
    light(s, a) { const n = PIECES.storypage.count(s), w = [].concat(a.words === undefined ? [] : a.words); s.lit = {}; w.forEach((i) => { need(i >= 0 && i < n, 'storypage.light: no word ' + i); s.lit[i] = true; }); },
    clear(s) { s.x = {}; }
  },
  tap(s, g, i) { s.x[i] = !s.x[i]; },
  picked(s) { return Object.keys(s.x).filter((k) => s.x[k]).map(Number).sort((a, b) => a - b); }
});
