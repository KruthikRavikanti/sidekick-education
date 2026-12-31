// The front cover, the title page and the back cover of one book, laid side by side so they can be told apart:
// the cover has the big picture and the title, the title page is a plain inside page with the title and the author,
// the back cover has a few lines about the book. For kindergarten print concepts.
KIT.piece('bookparts', {
  spec: { what: 'The front cover, the title page and the back cover of one book, side by side.', use: 'Telling the front cover, the title page and the back cover apart, what each one is for, where to find the title and the author, for K to 1.', params: { title: 'the book title (up to about 18 characters)', author: 'the author', icon: 'the cover picture (a picture name)', names: 'true writes front cover, title page and back cover under them' }, ops: { names: 'show: write or take away the names under the three parts', clear: 'take off tapped rings' }, taps: 'parts (0 front cover, 1 title page, 2 back cover; a tap rings one)', parts: 'p0, p1, p2', sample: { params: { title: 'Frogs', author: 'A. Reader', icon: 'frog' }, ops: [{ op: 'names', show: true }, { op: 'clear' }] }, group: 'Reading', version: 1 },
  css: `.bkp{display:flex;gap:26px;align-items:flex-start;justify-content:center}.bkp .bpt{display:flex;flex-direction:column;align-items:center;gap:8px}.bkp button{width:170px;height:214px;border-radius:10px 16px 16px 10px;padding:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font:600 22px/1.1 Fredoka,sans-serif;text-align:center}.bkp .fr{background:linear-gradient(90deg,#d9713a 0 10px,var(--orange) 10px);color:var(--forest)}.bkp .fr .ic{background:var(--cream);border-radius:12px;padding:6px}.bkp .tp{background:var(--cream);color:var(--forest);border-radius:6px}.bkp .tp small,.bkp .fr small{font:600 14px Nunito,sans-serif}.bkp .bpb{background:linear-gradient(270deg,var(--orange) 0 10px,#d9713a 10px);color:var(--forest);justify-content:flex-start;padding-top:22px}.bkp .bpb i{display:block;height:8px;border-radius:4px;background:var(--sand);width:80%;margin:5px 0}.bkp .bpb i.s{width:55%}.bkp .bpb em{margin-top:auto;width:58px;height:30px;background:repeating-linear-gradient(90deg,var(--forest) 0 2px,var(--cream) 2px 5px);border-radius:3px}.bkp button.ring{outline:5px solid var(--sun);outline-offset:4px}.bkp b{font:600 17px Fredoka,sans-serif;color:var(--sand);min-height:22px}`,
  init(p) { return { title: String(p.title || 'Frogs'), author: String(p.author || 'A. Reader'), icon: p.icon || 'frog', names: !!p.names, x: {} }; },
  width() { return 600; },
  draw(s) {
    const nm = ['front cover', 'title page', 'back cover'];
    const faces = [
      `<button class="fr${s.x[0] ? ' ring' : ''}" data-tap="parts:0" aria-label="front cover"><span>${esc(s.title)}</span><span class="ic">${ICO(s.icon, 80)}</span><small>${esc(s.author)}</small></button>`,
      `<button class="tp${s.x[1] ? ' ring' : ''}" data-tap="parts:1" aria-label="title page"><span>${esc(s.title)}</span><small>by ${esc(s.author)}</small></button>`,
      `<button class="bpb${s.x[2] ? ' ring' : ''}" data-tap="parts:2" aria-label="back cover"><i></i><i></i><i class="s"></i><i></i><i class="s"></i><em></em></button>`
    ];
    return '<div class="bkp">' + faces.map((f, i) => `<div class="bpt" data-part="p${i}">${f}<b>${s.names ? nm[i] : ''}</b></div>`).join('') + '</div>';
  },
  ops: {
    names(s, a) { s.names = a.show !== false; },
    clear(s) { s.x = {}; }
  },
  tap(s, g, i) { s.x[i] = !s.x[i]; },
  picked(s) { return Object.keys(s.x).filter((k) => s.x[k]).map(Number).sort((a, b) => a - b); }
});
