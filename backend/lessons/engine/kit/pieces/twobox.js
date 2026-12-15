// Two boxes of unit cubes joined into one solid: the second box sits on top of the first, at its left back corner,
// so together they make an L. The top box can be lifted off, each box can take its own color, and each can show its
// size and its number of cubes. For the volume of a solid made of two boxes that don't overlap (grade 5).
KIT.piece('twobox', {
  spec: { what: 'A solid made of two boxes of unit cubes: the second box sits on top of the first at its left end, so together they make an L. The top box lifts off to show the two parts.', use: 'Volume of a solid made of two boxes: split it, find each box, add; seeing that no cube is counted twice.', params: { a: 'the bottom box as [length, width, height], length 1 to 8, width 1 to 5, height 1 to 4', b: 'the top box as [length, width, height]; no longer or wider than the bottom box', apart: 'true starts with the top box lifted off', shade: 'true starts with the top box in its own color' }, ops: { apart: 'show: lift the top box off (false puts it back)', shade: 'show: color the top box differently', dims: 'show: write each box\'s length × width × height beside it', count: 'show: write how many cubes are in each box', total: 'show: write the two counts added up' }, parts: 'a, b, dims.a, dims.b, count.a, count.b, total', knobs: 'lift the top box off, put it back; the value is the total number of cubes', sample: { params: { a: [4, 3, 2], b: [2, 3, 2] }, ops: [{ op: 'shade' }, { op: 'apart' }, { op: 'count' }, { op: 'apart', show: false }, { op: 'total' }] }, group: 'Measurement', version: 1 },
  init(p) {
    const box = (v, n) => { need(Array.isArray(v) && v.length === 3 && v.every((x) => Number.isInteger(x)), 'twobox: ' + n + ' is [length, width, height]'); return { l: v[0], w: v[1], h: v[2] }; };
    const a = box(p.a || [4, 3, 2], 'a'), b = box(p.b || [2, 3, 2], 'b');
    need(a.l >= 1 && a.l <= 8 && a.w >= 1 && a.w <= 5 && a.h >= 1 && a.h <= 4, 'twobox: a is length 1 to 8, width 1 to 5, height 1 to 4');
    need(b.l >= 1 && b.l <= a.l && b.w >= 1 && b.w <= a.w && b.h >= 1 && b.h <= 4, 'twobox: b is no longer or wider than a, height 1 to 4');
    return { a, b, apart: !!p.apart, shade: !!p.shade, dims: false, count: false, total: false };
  },
  u(s) { return Math.min(60, 330 / (s.a.l + s.a.w * .5), 240 / (s.a.h + s.b.h + 1.3 + s.a.w * .35)); },
  width(s) { const u = this.u(s); return Math.round(46 + s.a.l * u + s.a.w * u * .5 + 200); },
  draw(s) {
    const u = this.u(s), d = u * .5, e = u * .35, ox = 46, lift = s.apart ? u * 1.3 : 0, W = this.width(s), r = (v) => +v.toFixed(1);
    const oy = 20 + s.a.w * e + (s.a.h + s.b.h) * u + u * 1.3 + (s.total ? 0 : 0);
    const ORANGE = [C.orange, C.sun, '#e07a41'], GREEN = [C.lime, C.cream, '#98b04a'];
    const cube = (i, k, j, dy, col) => { const x = ox + i * u + k * d, y = oy - (j + 1) * u - k * e - dy, [f, t, side] = col;
      return `<polygon points="${r(x)},${r(y)} ${r(x + u)},${r(y)} ${r(x + u + d)},${r(y - e)} ${r(x + d)},${r(y - e)}" fill="${t}" stroke="${C.forest}" stroke-width="1.5"/><polygon points="${r(x + u)},${r(y)} ${r(x + u + d)},${r(y - e)} ${r(x + u + d)},${r(y + u - e)} ${r(x + u)},${r(y + u)}" fill="${side}" stroke="${C.forest}" stroke-width="1.5"/><rect x="${r(x)}" y="${r(y)}" width="${r(u)}" height="${r(u)}" fill="${f}" stroke="${C.forest}" stroke-width="1.5"/>`; };
    const block = (bx, k0, j0, dy, col) => { let g = ''; for (let j = 0; j < bx.h; j++) for (let k = bx.w - 1; k >= 0; k--) for (let i = 0; i < bx.l; i++) g += cube(i, k0 + k, j0 + j, dy, col); return g; };
    const k0 = s.a.w - s.b.w;
    let h = `<g data-part="a" data-k="a">${block(s.a, 0, 0, 0, ORANGE)}</g><g data-part="b" data-k="b">${block(s.b, k0, s.a.h, lift, s.shade ? GREEN : ORANGE)}</g>`;
    const ay = oy - s.a.h * u / 2 + 6, by = oy - (s.a.h + s.b.h / 2) * u - lift - k0 * e + 6;
    const ax = ox + s.a.l * u + s.a.w * d + 16, bx = ax;
    const line = (x, y, key, txt, cls) => TX(x, y, txt, cls + ' l', `data-part="${key}"`);
    if (s.dims) { h += line(ax, ay - (s.count ? 18 : 0), 'dims.a', `${s.a.l} × ${s.a.w} × ${s.a.h}`, 'sun'); h += line(bx, by - (s.count ? 18 : 0), 'dims.b', `${s.b.l} × ${s.b.w} × ${s.b.h}`, s.shade ? 'lm' : 'sun'); }
    if (s.count) { const va = s.a.l * s.a.w * s.a.h, vb = s.b.l * s.b.w * s.b.h; h += line(ax, ay + (s.dims ? 20 : 0), 'count.a', va, 'b sun'); h += line(bx, by + (s.dims ? 20 : 0), 'count.b', vb, s.shade ? 'b lm' : 'b sun'); }
    let H = r(oy + 24);
    if (s.total) { const va = s.a.l * s.a.w * s.a.h, vb = s.b.l * s.b.w * s.b.h; h += TX(W / 2, oy + 44, `${va} + ${vb} = ${va + vb}`, 'b', 'data-part="total"'); H = r(oy + 60); }
    return SVG(W, H, h);
  },
  ops: {
    apart(s, a) { s.apart = a.show !== false; },
    shade(s, a) { s.shade = a.show !== false; },
    dims(s, a) { s.dims = a.show !== false; },
    count(s, a) { s.count = a.show !== false; },
    total(s, a) { s.total = a.show !== false; }
  },
  knobs(s) { return [{ t: 'Lift the top box off', f() { s.apart = true; } }, { t: 'Put it back', f() { s.apart = false; } }]; },
  value(s) { return s.a.l * s.a.w * s.a.h + s.b.l * s.b.w * s.b.h; }
});
