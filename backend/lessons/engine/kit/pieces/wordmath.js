KIT.piece('wordmath', {
  spec: { what: 'A phrase in words split into chunks, with the math for each chunk in a row of boxes underneath. A line joins each chunk to its math, so when the math goes in a different order from the words (5 less than y is y − 5) the lines cross.', use: 'Writing expressions and equations from words, the order of subtraction and division in words, less than and more than, the product of, the quotient of, turning a word problem into an equation.', params: { chunks: 'list of 2 to 6 {t, m, at}: the words, the math they become, and the place of that math in the math row (counting from 0; leave at out to keep the words\' order)', shown: 'how many chunks are joined at the start (default 0)' }, ops: { link: 'i: join chunk i to its math', all: 'join every chunk', write: 'show: write the whole expression underneath', color: 'i, style: sun | none: light a chunk', clear: 'take the joins away' }, taps: 'chunks', parts: 'c<index>, m<index>, expr', sample: { params: { chunks: [{ t: '5', m: '5', at: 2 }, { t: 'less than', m: '−', at: 1 }, { t: 'y', m: 'y', at: 0 }] }, ops: [{ op: 'link', i: 2 }, { op: 'link', i: 1 }, { op: 'link', i: 0 }, { op: 'write' }] }, group: 'Algebra and functions', version: 1 },
  css: `.wmx{position:relative;margin:0 auto}.wmx svg{position:absolute;left:0;top:0;pointer-events:none}.wmc{position:absolute;top:0;height:52px;border-radius:14px;background:var(--forest2);color:var(--cream);font:600 22px/1.05 Fredoka,sans-serif;display:grid;place-items:center;padding:0 10px;text-align:center}.wmc.wmsun{background:var(--sun);color:var(--forest)}.wmc.wmon{outline:3px solid var(--lime);outline-offset:-3px}.wmc.kpick{outline:3px dashed var(--orange);outline-offset:-3px}.wmm{position:absolute;top:132px;height:60px;border-radius:14px;background:var(--cream);color:var(--forest);font:600 34px Fredoka,sans-serif;display:grid;place-items:center;padding:0 8px}.wmm.wmq{background:none;outline:3px dashed var(--sand);outline-offset:-3px;color:transparent}.wme{position:absolute;left:0;right:0;top:214px;text-align:center;font:600 44px Fredoka,sans-serif;color:var(--sun)}`,
  init(p) {
    const C = (p.chunks || []).map((c, i) => ({ t: String(c.t), m: String(c.m), at: c.at === undefined ? i : Math.round(c.at) }));
    need(C.length >= 2 && C.length <= 6, 'wordmath: 2 to 6 chunks');
    need(C.every((c) => c.t.trim() && c.t.length <= 28 && c.m.trim() && c.m.length <= 8), 'wordmath: each chunk needs words (up to 28 letters) and math (up to 8)');
    const ats = C.map((c) => c.at).slice().sort((a, b) => a - b);
    need(ats.every((a, i) => a === i), 'wordmath: the at places must use each of 0 to ' + (C.length - 1) + ' once');
    const s = { C, on: {}, st: {}, ex: false, x: {} };
    need(this.lay(s).W <= 640, 'wordmath: the chunks are too long to fit; use fewer words');
    for (let i = 0; i < Math.min(C.length, p.shown || 0); i++) s.on[i] = true;
    return s;
  },
  lay(s) {
    const gap = 12, tw = s.C.map((c) => Math.max(56, Math.round(c.t.length * 11.5) + 26));
    const order = s.C.map((c, i) => i).sort((a, b) => s.C[a].at - s.C[b].at), mw = order.map((i) => Math.max(60, s.C[i].m.length * 22 + 26));
    const TW = tw.reduce((a, b) => a + b, 0) + gap * (tw.length - 1), MW = mw.reduce((a, b) => a + b, 0) + gap * (mw.length - 1), W = Math.max(TW, MW, 300);
    let x = (W - TW) / 2; const tx = tw.map((w) => { const r = x; x += w + gap; return r; });
    x = (W - MW) / 2; const mx = {}; order.forEach((ci, k) => { mx[ci] = { x, w: mw[k] }; x += mw[k] + gap; });
    return { W, tw, tx, mx };
  },
  expr(s) { return s.C.slice().sort((a, b) => a.at - b.at).map((c) => c.m).join(' '); },
  width(s) { return Math.max(320, this.lay(s).W); },
  draw(s) {
    const L = this.lay(s), H = s.ex ? 270 : 196;
    const lines = s.C.map((c, i) => s.on[i] ? LN(L.tx[i] + L.tw[i] / 2, 54, L.mx[i].x + L.mx[i].w / 2, 130, s.st[i] ? C.sun : C.lime, 5, `data-k="ln${i}"`) : '').join('');
    const top = s.C.map((c, i) => `<button class="wmc${s.st[i] ? ' wmsun' : ''}${s.on[i] ? ' wmon' : ''}${s.x[i] ? ' kpick' : ''}" style="left:${L.tx[i]}px;width:${L.tw[i]}px" data-part="c${i}" data-tap="chunks:${i}" data-k="c${i}">${esc(c.t)}</button>`).join('');
    const bot = s.C.map((c, i) => `<span class="wmm${s.on[i] ? '' : ' wmq'}" style="left:${L.mx[i].x}px;width:${L.mx[i].w}px" data-part="m${i}" data-k="m${i}">${s.on[i] ? esc(c.m) : '?'}</span>`).join('');
    return `<div class="wmx" style="width:${L.W}px;height:${H}px">${SVG(L.W, 196, lines)}${top}${bot}${s.ex ? `<div class="wme" data-part="expr">${esc(this.expr(s))}</div>` : ''}</div>`;
  },
  ops: {
    link(s, a) { need(s.C[a.i] !== undefined, 'wordmath.link: no chunk number ' + a.i); s.on[a.i] = true; },
    all(s) { s.C.forEach((c, i) => { s.on[i] = true; }); },
    write(s, a) { s.ex = a.show !== false; if (s.ex) s.C.forEach((c, i) => { s.on[i] = true; }); },
    color(s, a) { need(s.C[a.i] !== undefined, 'wordmath.color: no chunk number ' + a.i); if (a.style === 'none') delete s.st[a.i]; else s.st[a.i] = 'sun'; },
    clear(s) { s.on = {}; s.st = {}; s.ex = false; s.x = {}; }
  },
  tap: PICK.tap, picked: PICK.picked
});
