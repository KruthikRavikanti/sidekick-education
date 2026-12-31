KIT.piece('areacut', {
  spec: { what: 'A parallelogram or a triangle on a grid that can be cut and moved to make a rectangle.', use: 'Why area is base times height, area of parallelograms and triangles, height is straight up and not the slanted side.', params: { kind: 'parallelogram | triangle', base: 'squares along the bottom (2 to 8)', height: 'squares tall (2 to 6)', lean: 'how many squares the top is pushed over (0 to 4)' }, ops: { height: 'show: draw the height', move: 'show: slide the cut corner across (parallelogram) or add the twin (triangle)', label: 'show: write the base and the height' }, parts: 'shape, height, moved', sample: { params: { kind: 'parallelogram', base: 5, height: 3, lean: 2 }, ops: [{ op: 'height' }, { op: 'label' }, { op: 'move' }] }, group: 'Geometry', version: 1 },
  init(p) { return { kind: p.kind === 'triangle' ? 'triangle' : 'parallelogram', b: fits(p.base || 5, 2, 8, 'areacut: base'), h: fits(p.height || 3, 2, 6, 'areacut: height'), k: fits(p.lean === undefined ? 2 : p.lean, 0, 4, 'areacut: lean'), ht: false, moved: false, lab: false }; },
  width(s) { return (s.b + s.k + 1) * 40 + 120; },
  draw(s) { const u = 40, X = (x) => 20 + x * u, Y = (y) => 20 + y * u, pts = (L) => L.map((p) => X(p[0]) + ',' + Y(p[1])).join(' '), b = s.b, H = s.h, k = s.k, W = b + k + 1, par = s.kind === 'parallelogram'; let h = '';
    rng(W + 1).forEach((i) => { h += LN(X(i), Y(0), X(i), Y(H), '#1b7044', 1.5); }); rng(H + 1).forEach((i) => { h += LN(X(0), Y(i), X(W), Y(i), '#1b7044', 1.5); });
    if (par) h += `<polygon data-part="shape" points="${pts([[k, 0], [b, 0], [b, H], [0, H]])}" fill="${C.orange}"/><polygon data-part="moved" data-k="cut" points="${s.moved ? pts([[0, H], [k, 0], [0, 0]]) : pts([[b, H], [b + k, 0], [b, 0]])}" fill="${s.moved || s.ht ? C.lime : C.orange}"/>`;
    else h += `<polygon data-part="shape" points="${pts([[0, H], [b, H], [k, 0]])}" fill="${C.orange}"/>` + (s.moved ? `<polygon data-part="moved" data-k="twin" points="${pts([[b, H], [k, 0], [b + k, 0]])}" fill="${C.lime}"/>` : '');
    if (s.ht) h += `<g data-part="height">${LN(X(par ? b : k), Y(0), X(par ? b : k), Y(H), C.cream, 4, 'stroke-dasharray="7 6"')}</g>`;
    if (s.lab) h += TX(X(b / 2), Y(H) + 22, 'base ' + b, 's sun') + TX(X(W) + 10, Y(H / 2) + 5, 'height ' + H, 's l sun');
    return SVG(W * u + 120, H * u + 52, h); },
  ops: { height(s, a) { s.ht = a.show !== false; }, move(s, a) { s.moved = a.show !== false; }, label(s, a) { s.lab = a.show !== false; } }
});
