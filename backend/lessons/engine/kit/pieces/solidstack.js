// Solid shapes stacked on top of each other, like blocks in a tower: cubes, boxes, cylinders, cones and spheres.
// The stack can be pulled apart to show the parts, each part can be named, and a stack of cubes can be outlined as
// one big box. For composing three-dimensional shapes in grades K to 1.
KIT.piece('solidstack', {
  spec: { what: 'Solid shapes stacked into a tower, bottom first. The tower can be pulled apart to show its parts, and each part can be named.', use: 'Composing solid shapes, naming the solids a bigger shape is built from (a cone on a cylinder, two cubes make a box), seeing parts inside a whole.', params: { parts: 'list of 1 to 3 solids, bottom first: cube | box | cylinder | cone | sphere (a cone or sphere only on top)', apart: 'true starts with the parts pulled apart', names: 'true starts with the names showing' }, ops: { apart: 'show: pull the parts apart (false pushes them back together)', names: 'show: write each part\'s name beside it', outline: 'show: outline the whole stack as one shape (cubes and boxes only, pushed together)', clear: 'take off tapped rings' }, taps: 'parts (bottom first)', parts: 'p<index>, outline', sample: { params: { parts: ['cylinder', 'cone'] }, ops: [{ op: 'apart' }, { op: 'names' }] }, group: 'Geometry', version: 1 },
  K: ['cube', 'box', 'cylinder', 'cone', 'sphere'],
  H: { cube: 100, box: 160, cylinder: 100, cone: 110, sphere: 92 },
  N: { cube: 'cube', box: 'box', cylinder: 'cylinder', cone: 'cone', sphere: 'sphere' },
  COL: { cube: ['#f79256', '#fde3d3', '#d9713a'], box: ['#ffd45c', '#fff9f0', '#e2b53c'], cylinder: ['#ffd45c', '#fff9f0', '#e2b53c'], cone: ['#b7ce63', '#fff9f0', '#98b04a'], sphere: ['#f79256', '#fde3d3', '#d9713a'] },
  init(p) {
    const parts = (p.parts || ['cylinder', 'cone']).map(String);
    need(parts.length >= 1 && parts.length <= 3, 'solidstack: 1 to 3 parts');
    parts.forEach((k, i) => { need(this.K.indexOf(k) >= 0, 'solidstack: no solid called ' + k); need(i === parts.length - 1 || (k !== 'cone' && k !== 'sphere'), 'solidstack: a ' + k + ' can only go on top'); });
    return { parts, apart: !!p.apart, names: !!p.names, outline: false, x: {} };
  },
  GAP: 46,
  height(s) { return s.parts.reduce((a, k) => a + this.H[k], 0) + (s.apart ? this.GAP * (s.parts.length - 1) : 0) + 70; },
  width(s) { return s.names ? 470 : 300; },
  shape(k, sx, sy, c) {
    if (k === 'cube' || k === 'box') {
      const h = this.H[k], fb = sy + 11, fl = sx - 60, fr = sx + 40, ft = fb - h;
      return `<polygon points="${fl},${ft} ${fl + 20},${ft - 22} ${fr + 20},${ft - 22} ${fr},${ft}" fill="${c[1]}"/><polygon points="${fr},${ft} ${fr + 20},${ft - 22} ${fr + 20},${fb - 22} ${fr},${fb}" fill="${c[2]}"/><rect x="${fl}" y="${ft}" width="100" height="${h}" fill="${c[0]}"/>`;
    }
    if (k === 'cylinder') return `<path d="M${sx - 50},${sy - 100} V${sy} A50,14 0 0 0 ${sx + 50},${sy} V${sy - 100}Z" fill="${c[0]}"/><path d="M${sx + 18},${sy - 100} V${sy + 13} A50,14 0 0 0 ${sx + 50},${sy} V${sy - 100}Z" fill="${c[2]}"/><ellipse cx="${sx}" cy="${sy - 100}" rx="50" ry="14" fill="${c[1]}"/>`;
    if (k === 'cone') return `<path d="M${sx - 50},${sy} L${sx},${sy - 110} L${sx + 50},${sy} A50,14 0 0 1 ${sx - 50},${sy}Z" fill="${c[0]}"/><path d="M${sx},${sy - 110} L${sx + 50},${sy} A50,14 0 0 1 ${sx + 22},${sy + 12.5}Z" fill="${c[2]}"/>`;
    return `<circle cx="${sx}" cy="${sy - 46}" r="46" fill="${c[0]}"/><circle cx="${sx - 15}" cy="${sy - 62}" r="13" fill="${c[1]}"/>`;
  },
  draw(s) {
    const W = this.width(s), H = this.height(s), sx = 150;
    let sy = H - 34, h = '';
    const seats = s.parts.map((k) => { const at = sy; sy -= this.H[k] + (s.apart ? this.GAP : 0); return at; });
    s.parts.forEach((k, i) => {
      const y = seats[i], mid = y - this.H[k] / 2, ring = s.x[i] ? `<ellipse cx="${sx}" cy="${mid}" rx="${k === 'box' ? 92 : 84}" ry="${this.H[k] / 2 + 26}" fill="none" stroke="${C.sun}" stroke-width="5"/>` : '';
      h += `<g data-part="p${i}" data-tap="parts:${i}" data-k="sk${i}">${this.shape(k, sx, y, this.COL[k])}<rect x="${sx - 80}" y="${y - this.H[k] - 20}" width="170" height="${this.H[k] + 40}" fill="#fff" fill-opacity="0"/>${ring}</g>`;
      if (s.names) h += `<g data-k="sn${i}">${LN(sx + 84, mid, sx + 116, mid, C.sand, 3)}${TX(sx + 124, mid + 9, this.N[k], 'l sun', 'style="font-size:30px"')}</g>`;
    });
    if (s.outline) {
      const top = seats[0] - s.parts.reduce((a, k) => a + this.H[k], 0), fb = seats[0] + 11;
      h += `<polygon data-part="outline" points="${sx - 60},${fb} ${sx + 40},${fb} ${sx + 60},${fb - 22} ${sx + 60},${top - 11} ${sx - 40},${top - 11} ${sx - 60},${top + 11}" fill="none" stroke="${C.sun}" stroke-width="6" stroke-linejoin="round"/>`;
    }
    return SVG(W, H, h);
  },
  ops: {
    apart(s, a) { s.apart = a.show !== false; if (s.apart) s.outline = false; },
    names(s, a) { s.names = a.show !== false; },
    outline(s, a) { const on = a.show !== false; need(!on || s.parts.every((k) => k === 'cube' || k === 'box'), 'solidstack.outline: only a stack of cubes and boxes'); need(!on || !s.apart, 'solidstack.outline: push the parts together first'); s.outline = on; },
    clear(s) { s.x = {}; }
  },
  tap: PICK.tap, picked: PICK.picked
});
