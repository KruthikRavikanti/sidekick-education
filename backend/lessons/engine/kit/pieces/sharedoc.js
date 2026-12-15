KIT.piece('sharedoc', {
  spec: { what: 'A shared document on screen: a page with a title and a few lines, and beside it a classmate\'s comment pinned to one line. The writer can change a line or add one (changes are marked), reply to the comment and mark it resolved.', use: 'Writing with technology, sharing a document, giving and answering feedback in comments, revising after a comment, collaborating on writing online.', params: { title: 'the document title, up to 40 letters', lines: '2 to 6 lines of the document, each up to 70 letters', comment: '{who, t, line}: who wrote the comment, what it says (up to 90 letters) and the line it is pinned to (from 0); leave out for none', reply: 'a reply that is already there (leave out for none)', big: 'true for bigger words (small screens)' }, ops: { comment: 'who, t, line: put up a comment (show: false hides it)', edit: 'i, text: change line i; the new words are marked', add: 'text, i: a new line at position i (default: the end); it is marked', reply: 'text: answer the comment', resolve: 'show: mark the comment resolved (it fades and gets a tick)', color: 'i, style: sun | none: light a line', marks: 'show: false hides the change marks' }, taps: 'lines', parts: 'title, l<index>, comment, reply', sample: { params: { title: 'My Beach Day', lines: ['We got to the beach early.', 'The sand was hot.', 'We built a huge castle.'], comment: { who: 'Sam', t: 'What did the beach smell like?', line: 0 } }, ops: [{ op: 'color', i: 0 }, { op: 'edit', i: 0, text: 'We got to the beach early, and the air smelled salty.' }, { op: 'reply', text: 'Thanks! I added the salty air.' }, { op: 'resolve' }] }, group: 'Reading and writing organizers', version: 1 },
  css: `.shsdc{display:flex;gap:16px;align-items:flex-start;width:640px;text-align:left}.shsdc.big{width:600px}.shsdp{flex:1 1 auto;min-height:150px;display:flex;flex-direction:column;gap:4px}.shsdt{font:600 22px/1.2 Fredoka,sans-serif;color:var(--forest);padding:0 4px 6px;border-bottom:3px solid var(--sand);margin-bottom:4px}.shsdl{display:block;width:100%;text-align:left;font:700 17px/1.35 Nunito,sans-serif;color:var(--forest);border-radius:8px;padding:2px 6px;background:transparent}.shsdl.shcm{background:var(--tint)}.shsdl.shch{background:var(--lime)}.shsdl.sun{outline:3px solid var(--sun);outline-offset:-1px;background:var(--sun)}.shsdl.kpick{outline:3px dashed var(--orange)}.shsds{flex:0 0 224px;display:flex;flex-direction:column;gap:8px}.shsdn{background:var(--sand);color:var(--forest);border-radius:14px;padding:10px 12px;font:700 16px/1.3 Nunito,sans-serif;transition:opacity .3s}.shsdn.shdone{opacity:.55}.shsdh{display:flex;align-items:center;gap:8px;font:600 16px Fredoka,sans-serif;margin-bottom:4px}.shsdh i{flex:none;width:28px;height:28px;border-radius:50%;background:var(--orange);color:var(--cream);display:grid;place-items:center;font:600 15px Fredoka,sans-serif;font-style:normal}.shsdh i.shme{background:var(--forest2)}.shsdh em{margin-left:auto;font:600 13px Fredoka,sans-serif;font-style:normal;background:var(--lime);border-radius:8px;padding:1px 8px}.shsdrp{margin-top:8px;padding-top:8px;border-top:2px solid var(--cream)}.shsdc.big .shsdt{font-size:26px}.shsdc.big .shsdl{font-size:21px}.shsdc.big .shsdn{font-size:19px}.shsdc.big .shsds{flex-basis:220px}`,
  init(p) {
    const L = (p.lines || []).map(String);
    need(L.length >= 2 && L.length <= 6 && L.every((t) => t.trim() && t.length <= 70), 'sharedoc: 2 to 6 lines of up to 70 letters');
    const s = { title: String(p.title || ''), L: L.map((t) => ({ t, ch: false, st: '' })), cm: null, rp: p.reply ? String(p.reply) : '', done: false, mk: true, big: !!p.big, x: {} };
    need(s.title.length <= 40, 'sharedoc: keep the title to 40 letters');
    if (p.comment) this.ops.comment(s, p.comment);
    return s;
  },
  width(s) { return s && s.big ? 600 : 640; },
  draw(s) {
    const cl = s.cm && s.cm.show ? s.cm.line : -1;
    const line = (x, i) => `<button class="shsdl${x.st ? ' ' + x.st : (s.mk && x.ch ? ' shch' : (i === cl && !s.done ? ' shcm' : ''))}${s.x[i] ? ' kpick' : ''}" data-part="l${i}" data-tap="lines:${i}" data-k="l${i}">${esc(x.t)}</button>`;
    const page = '<div class="kpage shsdp">' + (s.title ? `<div class="shsdt" data-part="title">${esc(s.title)}</div>` : '') + s.L.map(line).join('') + '</div>';
    let side = '';
    if (s.cm && s.cm.show) {
      const who = s.cm.who || 'Classmate';
      side = `<div class="shsdn${s.done ? ' shdone' : ''}" data-part="comment" data-k="cm"><div class="shsdh"><i>${esc(who.charAt(0).toUpperCase())}</i>${esc(who)}${s.done ? '<em>Resolved</em>' : ''}</div>${esc(s.cm.t)}` +
        (s.rp ? `<div class="shsdrp" data-part="reply" data-k="rp"><div class="shsdh"><i class="shme">Y</i>You</div>${esc(s.rp)}</div>` : '') + '</div>';
    }
    return `<div class="shsdc${s.big ? ' big' : ''}">${page}<div class="shsds">${side}</div></div>`;
  },
  ops: {
    comment(s, a) {
      if (a.show === false) { if (s.cm) s.cm.show = false; return; }
      const t = String(a.t || ''), ln = a.line === undefined ? 0 : a.line;
      need(t.trim() && t.length <= 90, 'sharedoc.comment: a comment of up to 90 letters');
      need(s.L[ln] !== undefined, 'sharedoc.comment: no line number ' + ln);
      s.cm = { who: String(a.who || 'Classmate'), t, line: ln, show: true }; s.done = false; s.rp = a.reply ? String(a.reply) : s.rp;
    },
    edit(s, a) { need(s.L[a.i] !== undefined, 'sharedoc.edit: no line number ' + a.i); const t = String(a.text || ''); need(t.trim() && t.length <= 70, 'sharedoc.edit: a line of up to 70 letters'); s.L[a.i].t = t; s.L[a.i].ch = true; },
    add(s, a) {
      need(s.L.length < 6, 'sharedoc.add: six lines at most'); const t = String(a.text || ''); need(t.trim() && t.length <= 70, 'sharedoc.add: a line of up to 70 letters');
      const at = a.i === undefined ? s.L.length : a.i; need(at >= 0 && at <= s.L.length, 'sharedoc.add: no position ' + at);
      s.L.splice(at, 0, { t, ch: true, st: '' }); if (s.cm && s.cm.line >= at) s.cm.line += 1;
    },
    reply(s, a) { need(s.cm, 'sharedoc.reply: there is no comment to answer'); const t = String(a.text || ''); need(t.trim() && t.length <= 90, 'sharedoc.reply: a reply of up to 90 letters'); s.rp = t; s.cm.show = true; },
    resolve(s, a) { need(s.cm, 'sharedoc.resolve: there is no comment'); s.done = a.show !== false; },
    color(s, a) { need(s.L[a.i] !== undefined, 'sharedoc.color: no line number ' + a.i); s.L[a.i].st = a.style === 'none' ? '' : 'sun'; },
    marks(s, a) { s.mk = a.show !== false; }
  },
  tap: PICK.tap, picked: PICK.picked
});
