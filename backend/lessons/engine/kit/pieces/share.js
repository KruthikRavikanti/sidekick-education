KIT.piece('share', {
  spec: { what: 'A pile of things shared out onto plates, one each at a time. Things left over can be cut into equal pieces and shared out too, so every plate ends with the same whole things and the same pieces. The piece writes the division and its answer as a fraction and a mixed number.',
    use: 'Division as sharing equally, how many each, leftovers, a fraction as a division (8 things shared by 5 is 8/5), sharing problems with fraction answers, fractions of a set, unit rates.',
    params: { total: 'how many things (up to 36)', plates: 'how many plates (2 to 6)', icon: 'a picture name', dealt: 'how many rounds are already dealt', holder: 'the words after the count: "on each plate" (default), "in each bowl", "for each friend"', cut: 'true starts with the leftovers already cut into pieces (only when no full round is left to deal)' },
    ops: { deal: 'rounds: give each plate one more, this many times', all: 'deal until there is not enough for another round', back: 'put everything back in the pile, whole again', cut: 'cut every leftover thing into one equal piece for each plate (deal the whole ones first)', hand: 'give each plate one piece of every cut thing', write: 'show: write the division sentence, worked out by the piece' },
    taps: 'pieces (after cut: one piece of each leftover thing; tapping another piece of the same thing moves the pick)',
    knobs: 'one more each, take one back; the value is how many whole things are on each plate', parts: 'pile, plate<index>, each, cut<index>, sentence',
    sample: { params: { total: 8, plates: 5, icon: 'cup', dealt: 1, cut: true, holder: 'in each bowl' }, ops: [{ op: 'hand' }, { op: 'write' }, { op: 'back' }, { op: 'all' }, { op: 'cut' }] }, group: 'Operations' },
  css: `.sha{display:flex;flex-direction:column;gap:10px;align-items:center;width:600px}.shap{display:flex;flex-wrap:wrap;gap:2px 10px;justify-content:center;min-height:34px;max-width:560px}.shap>span,.shad>span{display:inline-block;height:30px}.shal{display:flex;gap:10px;justify-content:center}.shad{width:92px;min-height:84px;border-radius:46px/38px;background:var(--forest2);display:flex;flex-wrap:wrap;gap:2px;align-content:center;justify-content:center;padding:8px}.shac{display:inline-flex;gap:3px}.shas{display:inline-block;width:13px;height:30px;border-radius:4px;background:var(--sun);cursor:pointer}.shas.shon{background:var(--orange)}.shap .shas{width:19px;height:38px;border-radius:5px}.shad .shas{cursor:default}.shae{font:600 22px Fredoka,sans-serif;color:var(--sun);display:flex;gap:7px;align-items:center}.shaw{font:600 26px Fredoka,sans-serif;color:var(--sand);display:flex;gap:9px;align-items:center}`,
  init(p) { const total = fits(p.total || 12, 1, 36, 'share: total'), plates = fits(p.plates || 3, 2, 6, 'share: plates'), s = { total, plates, icon: p.icon || 'cookie', r: fits(p.dealt || 0, 0, Math.floor(total / plates), 'share: dealt'), holder: String(p.holder || 'on each plate'), cut: false, hand: false, sent: false, pk: {} };
    if (p.cut) { need(PIECES.share.left(s) > 0 && PIECES.share.left(s) < plates, 'share: cut needs leftovers and no full round left to deal'); s.cut = true; } return s; },
  left(s) { return s.total - s.r * s.plates; },
  /* which plate each piece of a cut thing goes to: the picked piece goes to the first plate, the rest follow in order */
  plateOf(s, j, k) { const p = s.pk[j] === undefined ? 0 : s.pk[j] % s.plates; return k === p ? 0 : k < p ? k + 1 : k; },
  amount(s) { const left = PIECES.share.left(s); return left ? RAT.html(s.total, s.plates, true) : String(s.r); },
  sentence(s) { const left = s.total % s.plates, [n, d] = RAT.red(s.total, s.plates); let t = s.total + ' ÷ ' + s.plates + ' = ';
    if (!left) return t + s.total / s.plates;
    t += frac(s.total + '/' + s.plates); if (s.total > s.plates) t += ' = ' + RAT.html(s.total, s.plates, true); if (d !== s.plates) t += ' = ' + RAT.html(n, d, true); return t; },
  width() { return 600; },
  draw(s) { const P = PIECES.share, left = P.left(s), one = (k) => `<span data-k="i${k}">${ICO(s.icon, 30)}</span>`, bit = (j, k, tap) => `<i class="shas${s.pk[j] === j * s.plates + k ? ' shon' : ''}" data-k="c${j}_${k}"${tap ? ` data-tap="pieces:${j * s.plates + k}"` : ''}></i>`;
    let pile = '';
    if (!s.cut) pile = rng(left).map((i) => one(s.r * s.plates + i)).join('');
    else if (!s.hand) pile = rng(left).map((j) => `<span class="shac" data-part="cut${j}">${rng(s.plates).map((k) => bit(j, k, true)).join('')}</span>`).join('');
    const plate = (pi) => rng(s.r).map((j) => one(j * s.plates + pi)).join('') + (s.hand ? rng(left).map((j) => rng(s.plates).filter((k) => P.plateOf(s, j, k) === pi).map((k) => bit(j, k, false)).join('')).join('') : '');
    const said = s.hand ? P.amount(s) + ' ' + esc(s.holder) : s.r + ' ' + esc(s.holder) + (left && s.cut ? ', ' + left + ' cut into ' + s.plates + ' pieces each' : left && s.r ? ', ' + left + ' left over' : '');
    return '<div class="sha"><div class="shap" data-part="pile">' + pile + '</div><div class="shal">' + rng(s.plates).map((pi) => `<div class="shad" data-part="plate${pi}">${plate(pi)}</div>`).join('') + `</div><div class="shae" data-part="each">${said}</div>` + (s.sent ? `<div class="shaw" data-part="sentence">${P.sentence(s)}</div>` : '') + '</div>'; },
  ops: { deal(s, a) { need(!s.cut, 'share.deal: the leftovers are cut; use back first'); const r = s.r + (a.rounds || 1); need(r * s.plates <= s.total, 'share.deal: not enough left for that'); s.r = r; },
    all(s) { need(!s.cut, 'share.all: the leftovers are cut; use back first'); s.r = Math.floor(s.total / s.plates); },
    back(s) { s.r = 0; s.cut = false; s.hand = false; s.pk = {}; },
    cut(s) { const left = PIECES.share.left(s); need(left > 0, 'share.cut: nothing is left over'); need(left < s.plates, 'share.cut: deal the whole ones first'); s.cut = true; s.hand = false; s.pk = {}; },
    hand(s) { need(s.cut, 'share.hand: cut the leftovers first'); s.hand = true; },
    write(s, a) { s.sent = a.show !== false; } },
  tap(s, group, i) { if (!s.cut || s.hand) return; const j = Math.floor(i / s.plates); if (j < 0 || j >= PIECES.share.left(s)) return; if (s.pk[j] === i) delete s.pk[j]; else s.pk[j] = i; },
  picked(s) { return Object.keys(s.pk).map((j) => s.pk[j]); },
  knobs(s) { return [{ t: 'One more each', f() { if (!s.cut && (s.r + 1) * s.plates <= s.total) s.r++; } }, { t: 'Take one back', f() { if (!s.cut && s.r > 0) s.r--; } }]; },
  value(s) { return s.r; }
});
