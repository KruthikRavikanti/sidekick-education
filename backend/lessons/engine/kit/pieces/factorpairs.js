KIT.piece('factorpairs', {
  spec: { what: 'Numbers in a row, with an arc joining each pair that multiplies to make the target.', use: 'Finding all the factors of a number, factor pairs, prime and composite numbers, square numbers.', params: { n: 'the target number (up to 100)', every: 'true lists every number from 1 to n (n up to 24) so the kid can hunt for factors; otherwise only the factors are listed' }, ops: { pair: 'a: draw the arc for the pair that contains a', all: 'draw every pair', clear: '' }, taps: 'numbers (in a tap turn use "value" for the right numbers)', parts: 'n<number>', sample: { params: { n: 24 }, ops: [{ op: 'pair', a: 1 }, { op: 'pair', a: 2 }, { op: 'pair', a: 3 }, { op: 'all' }] }, group: 'Operations', version: 1 },
  init(p) { const n = p.n || 12; need(n >= 2 && n <= 100 && (!p.every || n <= 24), 'factorpairs: n from 2 to 100 (up to 24 when every number is listed)'); const nums = rng(n).map((i) => i + 1).filter((v) => p.every || n % v === 0); return { n, nums, on: {}, x: {} }; },
  width(s) { return Math.max(260, s.nums.length * 50 + 20); },
  draw(s) { const W = this.width(s), step = (W - 20) / s.nums.length, x = (v) => +(10 + (s.nums.indexOf(v) + .5) * step).toFixed(1), base = 150; let h = TX(W / 2, 27, s.n, 'b sun');
    Object.keys(s.on).forEach((a) => { const b = s.n / a, xa = x(+a), xb = x(b); h += a == b ? `<circle data-k="arc${a}" cx="${xa}" cy="${base - 40}" r="14" fill="none" stroke="${C.lime}" stroke-width="4"/>` : `<path data-k="arc${a}" d="M${xa} ${base - 22} Q${(xa + xb) / 2} ${Math.max(34, base - 30 - Math.abs(xb - xa) * .45).toFixed(1)} ${xb} ${base - 22}" fill="none" stroke="${C.lime}" stroke-width="4" stroke-linecap="round"/>`; });
    s.nums.forEach((v, i) => { const hit = s.on[v] || s.on[s.n / v]; h += `<g data-part="n${v}" data-tap="numbers:${i}"><rect x="${(x(v) - 21).toFixed(1)}" y="${base - 20}" width="42" height="40" rx="10" fill="${hit ? C.sun : C.soft}" ${s.x[v] ? `stroke="${C.orange}" stroke-width="4"` : ''}/>${TX(x(v), base + 7, v, hit ? 'dk' : '')}</g>`; });
    return SVG(W, base + 30, h); },
  ops: { pair(s, a) { need(s.n % a.a === 0, 'factorpairs.pair: ' + a.a + ' is not a factor of ' + s.n); s.on[Math.min(a.a, s.n / a.a)] = true; }, all(s) { rng(s.n).forEach((i) => { const v = i + 1; if (s.n % v === 0 && v * v <= s.n) s.on[v] = true; }); }, clear(s) { s.on = {}; s.x = {}; } },
  tap(s, g, i) { const v = s.nums[i]; if (v) s.x[v] = !s.x[v]; },
  picked(s) { return s.nums.map((v, i) => s.x[v] ? i : -1).filter((i) => i >= 0); },
  indexOf(s, v) { return s.nums.indexOf(+v); }
});
