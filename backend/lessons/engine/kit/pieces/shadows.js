KIT.piece('shadows', {
  spec: { what: 'One or two things standing on flat ground (a person, a tree, a pole or a building), drawn to the same scale, each with its height and its shadow labelled. A sun ray runs from the top of each thing to the tip of its shadow, making a right triangle. The piece can light the matching sides of the two triangles and mark the angle at the shadow tip, which is also the angle you look up at the top from there.', use: 'Similar triangles from shadows (a person and a tree at the same time of day), indirect measurement, angle of elevation, setting up a proportion with matching sides, tangent as height over ground distance.', params: { items: 'list of 1 or 2 {kind: person | tree | pole | building, h, s, ht, st}: real height and shadow (or ground distance), and the texts to write for them (default the numbers; use "?" for the unknown)', angle: 'text to write at each shadow tip, like "45°" (default none)' }, ops: { rays: 'show: draw the sun rays that close each triangle', match: 'which: height | shadow | none: light that side on every triangle', angle: 'show: mark the angle at each shadow tip', label: 'item (index), ht, st: change the texts' }, parts: 'item0, item1, ray0, ray1', sample: { params: { items: [{ kind: 'person', h: 6, s: 4 }, { kind: 'tree', h: 30, s: 20, ht: '?' }] }, ops: [{ op: 'rays' }, { op: 'match', which: 'height' }] }, group: 'Geometry', version: 1 },
  KINDS: ['person', 'tree', 'pole', 'building'],
  init(p) {
    const I = list(p.items).map((o) => { need(o && this.KINDS.indexOf(o.kind || 'pole') >= 0, 'shadows: kind is person, tree, pole or building'); const h = +o.h, sh = +o.s; need(h > 0 && sh > 0, 'shadows: each item needs a height h and shadow s above 0'); return { kind: o.kind || 'pole', h, s: sh, ht: o.ht === undefined ? fnum(h) : String(o.ht), st: o.st === undefined ? fnum(sh) : String(o.st) }; });
    need(I.length >= 1 && I.length <= 2, 'shadows: 1 or 2 items'); need(I.every((o) => o.ht.length <= 8 && o.st.length <= 8), 'shadows: labels of 8 letters or fewer');
    const ang = p.angle === undefined ? '' : String(p.angle); need(ang.length <= 6, 'shadows: angle text of 6 letters or fewer');
    return { I, ang, ry: false, mt: 'none', an: false };
  },
  width() { return 600; },
  draw(s) {
    const G = 262, n = s.I.length, room = n === 2 ? 190 : 380, maxH = Math.max(...s.I.map((o) => o.h)), maxS = Math.max(...s.I.map((o) => o.s)), u = Math.min(200 / maxH, room / maxS);
    let h = LN(20, G, 580, G, C.sand, 4), lit = (k) => s.mt === k;
    s.I.forEach((o, i) => {
      const x = n === 2 ? (i === 0 ? 90 : 340) : 150, H = o.h * u, S = o.s * u, top = G - H, tip = x + S;
      h += `<g data-part="item${i}">`;
      h += `<rect x="${x}" y="${G - 5}" width="${S.toFixed(1)}" height="10" rx="5" fill="${C.forest}" opacity="0.9"/>`;
      if (s.ry) h += `<polygon points="${x},${top.toFixed(1)} ${x},${G} ${tip.toFixed(1)},${G}" fill="${C.sun}" opacity="0.12"/>`;
      if (o.kind === 'person') { const w = Math.max(8, H * 0.28); h += `<rect x="${(x - w / 2).toFixed(1)}" y="${(top + H * 0.22).toFixed(1)}" width="${w.toFixed(1)}" height="${(H * 0.78).toFixed(1)}" rx="${(w / 2).toFixed(1)}" fill="${C.orange}"/><circle cx="${x}" cy="${(top + H * 0.11).toFixed(1)}" r="${Math.max(4, H * 0.11).toFixed(1)}" fill="${C.orange}"/>`; }
      else if (o.kind === 'tree') { const r = Math.max(10, H * 0.24); h += `<rect x="${(x - Math.max(3, H * 0.04)).toFixed(1)}" y="${(top + r).toFixed(1)}" width="${Math.max(6, H * 0.08).toFixed(1)}" height="${(H - r).toFixed(1)}" fill="${C.tint}"/><circle cx="${x}" cy="${(top + r).toFixed(1)}" r="${r.toFixed(1)}" fill="${C.lime}"/>`; }
      else if (o.kind === 'building') { const w = Math.max(24, H * 0.3); h += `<rect x="${(x - w).toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${H.toFixed(1)}" fill="${C.tint}"/>`; }
      else h += LN(x, top, x, G, C.tint, 6);
      h += LN(x, top, x, G, lit('height') ? C.sun : 'none', 5) + `<rect x="${x}" y="${G - 14}" width="12" height="12" fill="none" stroke="${C.sand}" stroke-width="2" transform="translate(0 2)"/>`;
      if (lit('shadow')) h += LN(x, G, tip, G, C.sun, 6);
      const lx = x - 16 - (o.kind === 'tree' ? 0 : o.kind === 'building' ? Math.max(24, H * 0.3) : o.kind === 'person' ? Math.max(8, H * 0.28) / 2 : 0), ly = o.kind === 'tree' ? top + Math.max(10, H * 0.24) * 2 + (H - Math.max(10, H * 0.24) * 2) / 2 + 8 : top + H / 2 + 8; h += TX(+lx.toFixed(1), +ly.toFixed(1), o.ht, (lit('height') ? 'b sun' : 'b') + ' r') + TX(+(x + S / 2).toFixed(1), G + 30, o.st, lit('shadow') ? 'b sun' : 'b');
      h += '</g>';
      if (s.ry) h += `<g data-part="ray${i}">${LN(x, top, tip, G, C.sun, 3, 'stroke-dasharray="9 7"')}</g>`;
      if (s.an) { const a = Math.atan2(H, S), r = 34, e = [tip - r * Math.cos(a), G - r * Math.sin(a)]; h += `<path d="M${(tip - r).toFixed(1)} ${G}A${r} ${r} 0 0 1 ${e[0].toFixed(1)} ${e[1].toFixed(1)}" fill="none" stroke="${C.orange}" stroke-width="4"/>`; if (s.ang) h += TX(+(tip - r - 8).toFixed(1), G - 14, s.ang, 'or r'); }
    });
    return SVG(600, 300, h);
  },
  ops: { rays(s, a) { s.ry = a.show !== false; }, match(s, a) { need(['height', 'shadow', 'none'].indexOf(a.which) >= 0, 'shadows.match: which is height, shadow or none'); s.mt = a.which; }, angle(s, a) { s.an = a.show !== false; if (s.an) s.ry = true; }, label(s, a) { const o = s.I[+a.item || 0]; need(o, 'shadows.label: no such item'); if (a.ht !== undefined) o.ht = String(a.ht); if (a.st !== undefined) o.st = String(a.st); } }
});
