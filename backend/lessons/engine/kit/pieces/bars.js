KIT.piece('bars', {
  spec: {"what": "Bars cut into equal parts, with some parts shaded. Up to four bars stacked so they line up.", "use": "What a fraction means, comparing fractions, equal fractions, adding fractions with the same denominator, part and whole.", "params": {"bars": "list of {parts, shaded, label, color}"}, "ops": {"add": {"parts": "", "shaded": "", "label": ""}, "shade": {"bar": "index", "n": "how many parts are shaded"}, "split": {"bar": "", "times": "cut every part into this many"}, "label": {"bar": "", "text": ""}}, "taps": "b0, b1, b2, b3 (set \"group\" to the bar; a tap shades or unshades one part)", "parts": "b<index>", "sample": {"params": {"bars": [{"parts": 4, "shaded": 1, "label": "1/4"}, {"parts": 8, "shaded": 1, "label": "1/8"}]}, "ops": [{"op": "shade", "bar": 0, "n": 3}, {"op": "label", "bar": 0, "text": "3/4"}, {"op": "split", "bar": 0, "times": 2}, {"op": "label", "bar": 0, "text": "6/8"}]}, "group": "Fractions, decimals, percent", "version": 1},
  init(p) { return { bars: (p.bars || []).map((b) => this.mk(b)) }; },
  mk(b) { need(b.parts >= 1 && b.parts <= 24, 'bars: parts must be 1 to 24'); return { parts: b.parts, on: rng(b.parts).map((i) => i < (b.shaded || 0)), label: b.label || '', color: b.color || 'orange' }; },
  width() { return 600; },
  draw(s) { return '<div class="bars">' + s.bars.map((b, bi) => `<div class="fbar" data-part="b${bi}"><b class="blab">${frac(b.label)}</b><div class="bcells">${b.on.map((on, i) => `<button class="bc c-${b.color}${on ? ' on' : ''}" data-k="b${bi}c${i}" data-tap="b${bi}:${i}" aria-label="Part ${i + 1}"></button>`).join('')}</div></div>`).join('') + '</div>'; },
  ops: {
    add(s, a) { need(s.bars.length < 4, 'bars.add: at most 4 bars'); s.bars.push(PIECES.bars.mk(a)); },
    shade(s, a) { const b = s.bars[a.bar || 0]; need(b && a.n <= b.parts, 'bars.shade: more than the bar has'); b.on = b.on.map((_, i) => i < a.n); },
    split(s, a) { const b = s.bars[a.bar || 0]; need(b && b.parts * a.times <= 24, 'bars.split: too many parts'); b.on = b.on.reduce((L, on) => L.concat(rng(a.times).map(() => on)), []); b.parts *= a.times; },
    label(s, a) { need(s.bars[a.bar || 0], 'bars.label: no such bar'); s.bars[a.bar || 0].label = a.text; }
  },
  tap(s, g, i) { const b = s.bars[+g.slice(1)]; if (b) b.on[i] = !b.on[i]; },
  picked(s, g) { const b = s.bars[+(g || 'b0').slice(1)]; return b ? b.on.map((on, i) => on ? i : -1).filter((i) => i >= 0) : []; }
});
