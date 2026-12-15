KIT.piece('graph', {
  spec: {"what": "A bar graph.", "use": "Reading and comparing data, how many more, picture and bar graphs.", "params": {"big": "true for big print (young readers, small screens)", "title": "", "bars": "list of {label, v}", "max": "top of the scale", "step": "gap between scale lines"}, "ops": {"set": {"label": "", "v": ""}, "point": {"label": "highlight one bar"}}, "parts": "bar.<label>", "sample": {"params": {"title": "Pets in our class", "bars": [{"label": "Dogs", "v": 7}, {"label": "Cats", "v": 4}, {"label": "Fish", "v": 2}], "max": 8, "step": 2}, "ops": [{"op": "point", "label": "Dogs"}, {"op": "set", "label": "Fish", "v": 5}]}, "group": "Data and chance", "version": 1},
  init(p) { need((p.bars || []).length >= 1 && p.bars.length <= 8, 'graph: 1 to 8 bars'); const max = p.max || Math.max.apply(null, p.bars.map((b) => b.v)); return { title: p.title || '', bars: p.bars.map((b) => ({ label: b.label, v: b.v })), max, step: p.step || Math.max(1, Math.ceil(max / 6)), hl: '', big: !!p.big }; },
  width() { return 540; },
  draw(s) {
    const n = s.bars.length, B = s.big, fs = B ? ' style="font-size:22px"' : '', bw = Math.min(B ? 90 : 70, 400 / n), y = (v) => 250 - v / s.max * 200;
    let h = `<svg viewBox="0 0 540 300" width="540" height="300">${s.title ? `<text class="grt" x="290" y="26" text-anchor="middle"${B ? ' style="font-size:26px"' : ''}>${esc(s.title)}</text>` : ''}`;
    for (let v = 0; v <= s.max + 1e-9; v += s.step) h += `<line x1="70" y1="${y(v)}" x2="510" y2="${y(v)}" stroke="#0b5c35" stroke-width="3"/><text class="grn" x="58" y="${y(v) + 7}" text-anchor="end"${fs}>${v}</text>`;
    s.bars.forEach((b, i) => { const x = 70 + (440 / n) * (i + 0.5) - bw / 2; h += `<rect class="grb" data-k="gb${i}_${b.v}" data-part="bar.${esc(b.label)}" x="${x}" y="${y(b.v)}" width="${bw}" height="${250 - y(b.v)}" rx="8" fill="${s.hl === b.label ? '#ffd45c' : '#f79256'}"/><text class="grn" x="${x + bw / 2}" y="${B ? 282 : 278}" text-anchor="middle"${fs}>${esc(b.label)}</text>`; });
    return h + '<line x1="70" y1="250" x2="510" y2="250" stroke="#f3ecdb" stroke-width="5" stroke-linecap="round"/></svg>';
  },
  ops: { set(s, a) { const b = s.bars.find((v) => v.label === a.label); need(b, 'graph.set: no bar called ' + a.label); need(a.v <= s.max, 'graph.set: taller than the graph'); b.v = a.v; }, point(s, a) { s.hl = a.label || ''; } }
});
