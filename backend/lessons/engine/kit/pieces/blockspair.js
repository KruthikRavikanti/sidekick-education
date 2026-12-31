// Two numbers side by side as base-ten blocks (tens rods and ones cubes), the same size and on the same line, with
// room between them for a comparison sign. For comparing two-digit numbers: tens first, then ones.
KIT.piece('blockspair', {
  spec: { what: 'Two numbers side by side as tens rods and ones cubes, lined up on the same floor, with a sign between them.', use: 'Comparing two-digit numbers by tens first and then ones, greater than and less than, seeing that tens are worth more than ones, how many more.', params: { left: 'number 0 to 99', right: 'number 0 to 99', numbers: 'false hides the numbers under the blocks', sign: '<, >, = or ? to start with a sign between them (default none)' }, ops: { sign: 'to: <, >, =, ? or none', numbers: 'show' }, parts: 'tens0, ones0, n0 (the left number), tens1, ones1, n1 (the right number), sign', sample: { params: { left: 39, right: 51 }, ops: [{ op: 'sign', to: '<' }, { op: 'numbers', show: true }] }, group: 'Number and place value', version: 1 },
  init(p) {
    const L = +p.left, R = +p.right;
    [L, R].forEach((v) => need(v >= 0 && v <= 99 && v % 1 === 0, 'blockspair: numbers are whole numbers 0 to 99'));
    need(['<', '>', '=', '?', undefined, 'none'].indexOf(p.sign) >= 0, 'blockspair: sign is <, >, = or ?');
    return { n: [L, R], nums: p.numbers !== false, sign: p.sign && p.sign !== 'none' ? p.sign : '' };
  },
  gw(v) { const t = Math.floor(v / 10), o = v % 10; return t * 24 + (t && o ? 14 : 0) + Math.ceil(o / 5) * 21; },
  width(s) { return Math.max(300, 40 + Math.max(60, this.gw(s.n[0])) + 110 + Math.max(60, this.gw(s.n[1]))); },
  group(v, x0, k) {
    const t = Math.floor(v / 10), o = v % 10, floor = 176;
    let rods = '', ones = '';
    for (let i = 0; i < t; i++) for (let j = 0; j < 10; j++) rods += `<rect x="${x0 + i * 24}" y="${floor - (j + 1) * 15.5}" width="19" height="13.5" rx="2.5" fill="${C.orange}"/>`;
    const ox = x0 + t * 24 + (t && o ? 14 : 0);
    for (let i = 0; i < o; i++) ones += `<rect x="${ox + Math.floor(i / 5) * 21}" y="${floor - ((i % 5) + 1) * 19}" width="17" height="17" rx="3" fill="${C.sun}"/>`;
    return `<g data-part="tens${k}">${rods}</g><g data-part="ones${k}">${ones}</g>`;
  },
  draw(s) {
    const W = this.width(s), w0 = Math.max(60, this.gw(s.n[0])), w1 = Math.max(60, this.gw(s.n[1])), x0 = 20 + (w0 - this.gw(s.n[0])) / 2, mid = 20 + w0 + 55, x1 = 20 + w0 + 110 + (w1 - this.gw(s.n[1])) / 2;
    let h = this.group(s.n[0], x0, 0) + this.group(s.n[1], x1, 1);
    if (s.nums) h += `<g data-part="n0">${TX(20 + w0 / 2, 222, String(s.n[0]), 'h sun')}</g><g data-part="n1">${TX(20 + w0 + 110 + w1 / 2, 222, String(s.n[1]), 'h sun')}</g>`;
    if (s.sign) h += `<g data-part="sign"><rect x="${mid - 30}" y="${s.nums ? 180 : 70}" width="60" height="56" rx="14" fill="${s.sign === '?' ? C.soft : C.orange}"/>${TX(mid, (s.nums ? 180 : 70) + 42, s.sign, 'h ' + (s.sign === '?' ? 'sun' : 'dk'))}</g>`;
    return SVG(W, 240, h);
  },
  ops: {
    sign(s, a) { need(['<', '>', '=', '?', 'none'].indexOf(a.to) >= 0, 'blockspair.sign: to is <, >, =, ? or none'); s.sign = a.to === 'none' ? '' : a.to; },
    numbers(s, a) { s.nums = a.show !== false; }
  }
});
