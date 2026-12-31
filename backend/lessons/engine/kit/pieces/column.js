KIT.piece('column', {
  spec: {"what": "A written problem stacked in columns, the way it looks on a worksheet.", "use": "Adding, subtracting or multiplying whole numbers by place. Show regrouping with small notes above a digit.", "params": {"top": "whole number", "bottom": "whole number", "sign": "'−' '+' or '×'", "extra": "true adds one more answer column on the left (for sums that grow)"}, "ops": {"focus": {"place": "ones|tens|hundreds|thousands, or null to clear"}, "strike": {"place": "cross out the top digit there"}, "note": {"place": "", "text": "small number written above"}, "ask": {"place": "show a dashed ? box in the answer row"}, "answer": {"place": "", "digit": "one digit", "value": "or write the whole answer"}, "glow": {}}, "slots": "ones, tens, hundreds, thousands (answer row)", "parts": "top.<place>, bottom.<place>, note.<place>", "sample": {"params": {"top": 47, "bottom": 19, "sign": "−"}, "ops": [{"op": "focus", "place": "ones"}, {"op": "strike", "place": "tens"}, {"op": "note", "place": "tens", "text": "3"}, {"op": "strike", "place": "ones"}, {"op": "note", "place": "ones", "text": "17"}, {"op": "answer", "place": "ones", "digit": 8}, {"op": "ask", "place": "tens"}, {"op": "answer", "place": "tens", "digit": 2}, {"op": "glow"}]}, "group": "Operations", "version": 1},
  init(p) {
    const top = String(p.top), bot = String(p.bottom), sign = p.sign || '−'; need(/^\d+$/.test(top) && /^\d+$/.test(bot), 'column: two whole numbers');
    // As many columns as the answer needs, so 612 × 48 has room for all of 29376.
    const answer = sign === '×' ? +top * +bot : sign === '+' ? +top + +bot : 0, n = Math.max(top.length + (p.extra ? 1 : 0), bot.length + (p.extra ? 1 : 0), String(answer).length);
    need(n <= PLACES.length, `column: ${top} ${sign} ${bot} needs ${n} columns, and there is room for ${PLACES.length}`);
    return { top, bot, sign, n, notes: {}, struck: {}, ans: {}, focus: null, ask: null, glow: false };
  },
  width(s) { return 72 + s.n * 128; },
  draw(s) {
    const cols = rng(s.n).map((i) => PLACES[s.n - 1 - i]);
    const dig = (str, pl) => { const ch = str[str.length - 1 - PLACES.indexOf(pl)]; return ch === undefined ? '' : ch; };
    let h = `<div class="col" style="grid-template-columns:64px repeat(${s.n},120px)">`;
    if (s.focus && cols.indexOf(s.focus) >= 0) h += `<i class="colhi" data-k="hi" style="left:${61 + cols.indexOf(s.focus) * 128}px"></i>`;
    h += '<span></span>' + cols.map((c) => `<span class="cnote" ${s.notes[c] ? `data-k="n${c}"` : ''} data-part="note.${c}">${esc(s.notes[c] || '')}</span>`).join('');
    h += '<span></span>' + cols.map((c) => `<span class="cdig${s.struck[c] ? ' x' : ''}" data-part="top.${c}">${dig(s.top, c)}${s.struck[c] ? `<i class="sx" data-k="x${c}"></i>` : ''}</span>`).join('');
    h += `<span class="cdig">${esc(s.sign)}</span>` + cols.map((c) => `<span class="cdig" data-part="bottom.${c}">${dig(s.bot, c)}</span>`).join('');
    h += '<i class="cline"></i><span></span>' + cols.map((c) => s.ans[c] !== undefined ? `<span class="cbox set${s.glow ? ' win' : ''}" data-k="a${c}" data-slot="${c}">${esc(s.ans[c])}</span>` : `<span class="cbox${s.ask === c ? ' ask' : ''}" data-slot="${c}">${s.ask === c ? '?' : ''}</span>`).join('');
    return h + '</div>';
  },
  ops: {
    note(s, a) { s.notes[a.place] = String(a.text); }, strike(s, a) { s.struck[a.place] = true; }, focus(s, a) { s.focus = a.place || null; }, ask(s, a) { s.ask = a.place; },
    answer(s, a) { if (a.value !== undefined) { const v = String(a.value).replace(/,/g, ''); need(v.length <= s.n, 'column.answer: ' + v + ' has more digits than there are columns'); rng(v.length).forEach((i) => { s.ans[PLACES[i]] = v[v.length - 1 - i]; }); s.ask = null; } else PIECES.column.fill(s, a.place, a.digit); },
    glow(s) { s.glow = true; }
  },
  fill(s, slot, v) { need(PLACES.indexOf(slot) >= 0 && PLACES.indexOf(slot) < s.n, 'column: no place called ' + slot); s.ans[slot] = String(v); if (s.ask === slot) s.ask = null; }
});
