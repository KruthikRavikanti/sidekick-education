KIT.piece('bins', {
  spec: {"what": "Cards to sort into two to four labelled boxes.", "use": "Sorting by a rule: even and odd, fact and opinion, noun and verb, shapes by sides, bigger or smaller than a half.", "params": {"bins": "list of labels", "cards": "list of card texts"}, "ops": {"drop": {"card": "card text", "bin": "index"}}, "sample": {"params": {"bins": ["Less than 1/2", "More than 1/2"], "cards": ["1/8", "3/4", "2/6", "5/8"]}, "ops": [{"op": "drop", "card": "1/8", "bin": 0}, {"op": "drop", "card": "3/4", "bin": 1}]}, "group": "General", "version": 1},
  init(p) { need((p.bins || []).length >= 2 && p.bins.length <= 4, 'bins: 2 to 4 bins'); return { bins: p.bins.map((b) => ({ label: b, cards: [] })), pool: (p.cards || []).map(String) }; },
  width() { return 620; },
  draw(s) { return '<div class="bins"><div class="pool">' + s.pool.map(CARD).join('') + '</div><div class="binrow">' + s.bins.map((b, i) => `<div class="bin" data-part="bin${i}"><b>${esc(b.label)}</b><div>${b.cards.map(CARD).join('')}</div></div>`).join('') + '</div></div>'; },
  ops: { drop(s, a) { const i = s.pool.indexOf(String(a.card)); need(i >= 0, 'bins.drop: no card "' + a.card + '" left to sort'); need(s.bins[a.bin], 'bins.drop: no such bin'); s.pool.splice(i, 1); s.bins[a.bin].cards.push(String(a.card)); } }
});
