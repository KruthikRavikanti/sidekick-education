KIT.piece('linekinds', {
  spec: {"what": "Points, line segments, rays and lines drawn side by side with their letters. The piece can name each figure, ring the endpoints, light the arrows that mean it goes on forever, draw that forever part, and write each figure's name with its symbol.", "use": "Telling a point, a line segment, a ray and a line apart; endpoints and arrows; naming a ray or a segment with its letters; why a ray has one endpoint and a segment has two.", "params": {"figures": "list of 1 to 4 figures: point | segment | ray | line, or {kind, ends: [two letters] (one for a point), tilt: degrees}", "names": "true writes the name under each figure at the start", "big": "true for bigger figures (best with 1 or 2)"}, "ops": {"name": {"i": "write the name under one figure (leave i out for all)", "show": "false takes it away"}, "ends": {"show": "ring every endpoint"}, "arrows": {"show": "light every arrowhead"}, "forever": {"show": "draw the dotted part that keeps going past each arrow"}, "symbol": {"i": "write the figure's name with its letters and symbol, like ray AB (leave i out for all)"}, "color": {"i": "one figure", "style": "sun | lime | orange | none"}}, "parts": "f<index>, n<index>", "taps": "figures (in a tap turn, right is the figure's index)", "sample": {"params": {"figures": ["point", "segment", "ray", "line"]}, "ops": [{"op": "ends"}, {"op": "arrows"}, {"op": "forever"}, {"op": "name"}, {"op": "symbol", "i": 2}]}, "group": "Geometry", "version": 1},
  KINDS: ['point', 'segment', 'ray', 'line'],
  NAME: { point: 'point', segment: 'line segment', ray: 'ray', line: 'line' },
  init(p) {
    const F = p.figures || ['point', 'segment', 'ray', 'line'];
    need(Array.isArray(F) && F.length >= 1 && F.length <= 4, 'linekinds: 1 to 4 figures');
    let next = 0; const L = 'ABCDEFGHJKMNPQRSTUVWXYZ';
    const figs = F.map((f) => {
      const o = typeof f === 'string' ? { kind: f } : Object.assign({}, f);
      need(this.KINDS.includes(o.kind), 'linekinds: a figure is point, segment, ray or line');
      const n = o.kind === 'point' ? 1 : 2;
      let ends = o.ends;
      if (ends === undefined) { ends = rng(n).map(() => L[next++ % L.length]); }
      need(Array.isArray(ends) && ends.length === n && ends.every((e) => /^[A-Z]$/.test(String(e))), 'linekinds: ' + o.kind + ' needs ' + n + ' capital letter' + (n > 1 ? 's' : ''));
      const tilt = o.tilt === undefined ? 0 : +o.tilt; need(isFinite(tilt) && Math.abs(tilt) <= 60, 'linekinds: tilt is between -60 and 60 degrees');
      return { kind: o.kind, ends: ends.map(String), tilt, nm: !!p.names, sym: false, st: null };
    });
    return { figs, big: !!p.big, ends: false, arrows: false, forever: false, sel: null };
  },
  cw(s) { return s.big ? 380 : 232; },
  width(s) { return s.figs.length * this.cw(s) + 20; },
  symbol(f) { return (f.kind === 'segment' ? 'segment ' : f.kind === 'ray' ? 'ray ' : f.kind === 'line' ? 'line ' : 'point ') + f.ends.join(''); },
  draw(s) {
    const k = s.big ? 1.75 : 1.15, CW = this.cw(s), W = this.width(s), H = Math.round(175 * k), cy = Math.round(58 * k);
    const C = { sun: '#ffd45c', lime: '#b7ce63', orange: '#f79256' };
    let h = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
    s.figs.forEach((f, i) => {
      const cx = 10 + CW * i + CW / 2, t = f.tilt * Math.PI / 180, c = Math.cos(t), sn = -Math.sin(t);
      const at = (d) => [+(cx + d * k * c).toFixed(1), +(cy + d * k * sn).toFixed(1)];
      const col = f.st ? C[f.st] : '#fff9f0', sw = s.sel === i ? 8 : 6;
      const arrow = (d, dir) => { const tip = at(d), b1 = at(d - dir * 18), ox = -sn * 11 * k, oy = c * 11 * k; return `<polygon class="${s.arrows ? 'gka' : ''}" points="${tip.join(',')} ${(b1[0] + ox).toFixed(1)},${(b1[1] + oy).toFixed(1)} ${(b1[0] - ox).toFixed(1)},${(b1[1] - oy).toFixed(1)}" fill="${s.arrows ? '#ffd45c' : col}"/>` + (s.forever ? (() => { const a = at(d + dir * 6), b = at(d + dir * 24); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ffd45c" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>`; })() : ''); };
      const dot = (d, letter, end) => { const p = at(d); return (end && s.ends ? `<circle cx="${p[0]}" cy="${p[1]}" r="${16 * k}" fill="none" stroke="#ffd45c" stroke-width="4"/>` : '') + `<circle cx="${p[0]}" cy="${p[1]}" r="${7 * k}" fill="${col}"/><text class="gkl" x="${p[0]}" y="${(p[1] - 22 * k).toFixed(1)}" text-anchor="middle">${esc(letter)}</text>`; };
      const ln = (d1, d2) => { const a = at(d1), b = at(d2); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`; };
      let g = `<g data-part="f${i}" data-tap="figures:${i}">` + `<rect x="${cx - CW / 2 + 6}" y="${(cy - 48 * k).toFixed(1)}" width="${CW - 12}" height="${(84 * k).toFixed(1)}" rx="18" fill="${s.sel === i ? 'rgba(255,212,92,.18)' : 'transparent'}"/>`;
      if (f.kind === 'point') g += dot(0, f.ends[0], false);
      if (f.kind === 'segment') g += ln(-62, 62) + dot(-62, f.ends[0], true) + dot(62, f.ends[1], true);
      if (f.kind === 'ray') g += ln(-62, 66) + arrow(80, 1) + dot(-62, f.ends[0], true) + dot(18, f.ends[1], false);
      if (f.kind === 'line') g += ln(-66, 66) + arrow(80, 1) + arrow(-80, -1) + dot(-30, f.ends[0], false) + dot(30, f.ends[1], false);
      g += '</g>';
      let y = cy + 70 * k;
      if (f.nm) { g += `<text class="gkn" data-part="n${i}" x="${cx}" y="${y.toFixed(1)}" text-anchor="middle">${this.NAME[f.kind]}</text>`; y += 34 * k; }
      if (f.sym) g += `<text class="gks" x="${cx}" y="${y.toFixed(1)}" text-anchor="middle">${esc(this.symbol(f))}</text>`;
      h += g;
    });
    return h + '</svg>';
  },
  css: '.gkl{font-family:Fredoka,sans-serif;font-weight:600;font-size:24px;fill:#ffd45c}.gkn{font-family:Fredoka,sans-serif;font-weight:600;font-size:24px;fill:#fff9f0}.gks{font-family:Nunito,sans-serif;font-weight:800;font-size:21px;fill:#b7ce63}',
  ops: {
    name(s, a) { const on = a.show !== false; if (a.i === undefined) s.figs.forEach((f) => { f.nm = on; }); else { need(s.figs[a.i], 'linekinds.name: no figure ' + a.i); s.figs[a.i].nm = on; } },
    ends(s, a) { s.ends = a.show !== false; },
    arrows(s, a) { s.arrows = a.show !== false; },
    forever(s, a) { s.forever = a.show !== false; },
    symbol(s, a) { const on = a.show !== false; if (a.i === undefined) s.figs.forEach((f) => { f.sym = on; }); else { need(s.figs[a.i], 'linekinds.symbol: no figure ' + a.i); s.figs[a.i].sym = on; } },
    color(s, a) { need(s.figs[a.i], 'linekinds.color: no figure ' + a.i); need(['sun', 'lime', 'orange', 'none'].includes(a.style || 'sun'), 'linekinds.color: style is sun, lime, orange or none'); s.figs[a.i].st = (a.style || 'sun') === 'none' ? null : (a.style || 'sun'); }
  },
  tap(s, g, i) { s.sel = s.sel === i ? null : i; },
  picked(s) { return s.sel === null ? [] : [s.sel]; }
});
