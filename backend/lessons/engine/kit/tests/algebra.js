const { P, run, ok, has, refuses } = require('../test_math.js');
let r;
// liketerms
r = run('liketerms', { terms: ['3x', '4', '2x', '-1'] }, [{ op: 'sort' }, { op: 'combine' }]); ok('3x+4+2x-1', r.s.T.map((t) => t.c + t.v).join(' ') === '5x 3', r.s.T); has('liketerms start', r, '3x + 4 + 2x − 1');
r = run('liketerms', { terms: ['x^2', '-3x', '2x^2', 'x', '5', '-5'] }, [{ op: 'sort' }, { op: 'combine' }]); ok('poly combine', r.s.T.map((t) => t.c + t.v).join(' ') === '3x² -2x', r.s.T.map((t) => t.c + t.v));
r = run('liketerms', { terms: ['2x', '-2x'] }, [{ op: 'sort' }, { op: 'combine' }]); ok('all cancel to 0', r.s.T.length === 1 && r.s.T[0].c === 0);
r = run('liketerms', { terms: ['0.5y', '1.5y', '-x'] }, [{ op: 'sort' }, { op: 'combine' }]); ok('decimals', r.s.T.map((t) => t.c + t.v).join(' ') === '2y -1x', r.s.T.map((t) => t.c + t.v));
refuses('liketerms combine before sort', () => run('liketerms', { terms: ['x', '1'] }, [{ op: 'combine' }]));
// distribute
r = run('distribute', { out: '3', terms: ['x', '4'] }, [{ op: 'multiply' }, { op: 'result' }]); has('3(x+4)', r, '= 3x + 12'); has('3(x+4) work', r, '3 · x + 3 · 4');
r = run('distribute', { out: '-2', terms: ['2x', '-5'] }, [{ op: 'result' }]); has('-2(2x-5)', r, '= −4x + 10'); r = run('distribute', { out: 'x', terms: ['x', '3'] }, [{ op: 'result' }]); has('x(x+3)', r, '= x² + 3x'); r = run('distribute', { out: '-1', terms: ['x', '-y', '2'] }, [{ op: 'result' }]); has('-(x-y+2)', r, '= −x + y − 2'); r = run('distribute', { out: '2x', terms: ['x²', '-1'] }, [{ op: 'result' }]); has('2x(x²-1)', r, '= 2x³ − 2x');
// quadbox
r = run('quadbox', { a: [1, 3], b: [1, -4] }, [{ op: 'all' }, { op: 'combine' }]); has('(x+3)(x-4)', r, '= x² − x − 12'); has('quadbox header', r, '(x + 3)(x − 4)');
r = run('quadbox', { a: [2, 3], b: [1, -4] }, [{ op: 'all' }, { op: 'combine' }]); has('(2x+3)(x-4)', r, '= 2x² − 5x − 12'); r = run('quadbox', { a: [1, 5], b: [1, -5] }, [{ op: 'all' }, { op: 'combine' }]); has('difference of squares', r, '= x² − 25');
const QF = (b, c) => { const r = run('quadbox', { quad: [b, c] }, [{ op: 'factors' }]); return r.text.match(/= \(.*\)/)[0]; };
ok('factor x²+5x+6', QF(5, 6) === '= (x + 2)(x + 3)', QF(5, 6)); ok('factor x²-x-12', QF(-1, -12) === '= (x + 3)(x − 4)', QF(-1, -12)); ok('factor x²-7x+12', QF(-7, 12) === '= (x − 4)(x − 3)', QF(-7, 12)); ok('factor x²-9', QF(0, -9) === '= (x − 3)(x + 3)', QF(0, -9)); ok('factor x²+2x-15', QF(2, -15) === '= (x − 3)(x + 5)', QF(2, -15));
refuses('quadbox cannot factor', () => run('quadbox', { quad: [1, 1] }));
r = run('quadbox', { quad: [5, 6] }, [{ op: 'pairs' }]); has('quadbox pairs', r, '2 and 3 add to 5 ✓'); has('quadbox pairs other', r, '1 and 6 add to 7');
// exprule
r = run('exprule', { kind: 'times', base: '2', m: 3, n: 2 }, [{ op: 'open' }, { op: 'count' }, { op: 'rule' }]); has('2^3 x 2^2', r, '= 32'); has('times rule', r, '3 + 2 = 5');
r = run('exprule', { kind: 'divide', base: 'x', m: 2, n: 5 }, [{ op: 'count' }, { op: 'rule' }]); has('x^2 / x^5 negative', r, '2 − 5 = −3'); has('x^2/x^5 form', r, '= 1 ÷ x 3');
r = run('exprule', { kind: 'divide', base: '5', m: 3, n: 3 }, [{ op: 'count' }]); has('same powers is 1', r, '= 1'); r = run('exprule', { kind: 'power', base: '3', m: 2, n: 3 }, [{ op: 'count' }, { op: 'rule' }]); has('(3^2)^3', r, '= 729'); has('power rule', r, '2 × 3 = 6');
// radical
r = run('radical', { n: 20 }, [{ op: 'lower' }, { op: 'upper' }, { op: 'estimate' }, { op: 'simplify' }]); has('√20 lower', r, '4 × 4 = 16, so √20 is more than 4'); has('√20 upper', r, 'so √20 is less than 5'); has('√20 estimate', r, '√20 ≈ 4.5, closer to 4'); has('√20 simplify', r, '√20 = √(4 × 5) = 2√5');
r = run('radical', { n: 72 }, [{ op: 'simplify' }]); has('√72', r, '√72 = √(36 × 2) = 6√2'); r = run('radical', { n: 30 }, [{ op: 'simplify' }, { op: 'estimate' }]); has('√30 no square', r, 'has no perfect square inside, so it stays'); has('√30 closer to 5', r, '≈ 5.5, closer to 5'); r = run('radical', { n: 49 }, [{ op: 'lower' }]); has('√49 exact', r, '7 × 7 = 49, so √49 = 7');
// sequence
r = run('sequence', { terms: [5, 8, 11, 14] }, [{ op: 'gaps' }, { op: 'extend', n: 2 }, { op: 'rule' }, { op: 'term', n: 20 }]); ok('arithmetic extend', r.s.t.join() === '5,8,11,14,17,20'); has('arith rule', r, 'term n = 5 + 3 × (n − 1)'); has('arith 20th', r, 'term 20 is 62'); has('arith gap', r, '+ 3');
r = run('sequence', { terms: [3, 6, 12] }, [{ op: 'extend', n: 3 }, { op: 'term', n: 10 }, { op: 'gaps' }]); ok('geometric extend', r.s.t.join() === '3,6,12,24,48,96'); has('geo 10th', r, 'term 10 is 1,536'); has('geo gap', r, '× 2');
r = run('sequence', { terms: [80, 40, 20] }, [{ op: 'gaps' }, { op: 'extend' }, { op: 'rule' }]); ok('halving', r.s.t.join() === '80,40,20,10'); has('halving gap', r, '÷ 2'); has('halving words', r, 'divide by 2 each time');
r = run('sequence', { terms: [20, 17, 14] }, [{ op: 'rule' }, { op: 'term', n: 8 }]); has('decreasing rule', r, 'term n = 20 − 3 × (n − 1)'); has('decreasing 8th', r, 'term 8 is −1');
r = run('sequence', { terms: [2, -6, 18] }, [{ op: 'extend' }]); ok('negative ratio', r.s.t.join() === '2,-6,18,-54');
refuses('sequence neither', () => run('sequence', { terms: [1, 4, 9, 16] }));
// growth
r = run('growth', { start: 10, add: 10, times: 2, steps: 6, unit: '$' }, [{ op: 'to', n: 4 }]); has('growth values', r, 'Step 4: adding $50, multiplying $160'); has('growth ahead', r, 'Multiplying is ahead from step 2');
r = run('growth', { start: 100, add: 10, times: 1.1, steps: 10, unit: '$' }, [{ op: 'to', n: 10 }]); has('compound vs simple', r, 'adding $200, multiplying $259.37'); has('compound ahead', r, 'ahead from step 2');
// journey
r = run('journey', { speed: 60, hours: 5 }, [{ op: 'go', t: 3 }, { op: 'sentence' }]); has('journey', r, '3 hr × 60 mi each hour = 180 mi'); ok('journey value', P.journey.value(r.s) === 180); r = run('journey', { speed: 4.5, hours: 4, unit: 'km' }, [{ op: 'go', t: 2.5 }, { op: 'sentence' }]); has('journey decimals', r, '2.5 hr × 4.5 km each hour = 11.25 km');
// pascal
ok('pascal C', [P.pascal.C(0, 0), P.pascal.C(4, 2), P.pascal.C(6, 3), P.pascal.C(8, 4), P.pascal.C(8, 0), P.pascal.C(7, 6)].join() === '1,6,20,70,1,7');
r = run('pascal', { rows: 6 }, [{ op: 'sums' }]); has('pascal sum row 5', r, 'adds to 32'); refuses('pascal from edge', () => run('pascal', { rows: 6 }, [{ op: 'from', r: 3, k: 0 }]));
// system
const SY = (a, b) => { const s = P.system.init({ a, b }); const S = P.system.solve(s); return S.n === 'one' ? P.system.T(S.x) + ',' + P.system.T(S.y) : S.n; };
ok('system 2x+1, -x+4', SY({ m: 2, b: 1 }, { m: -1, b: 4 }) === '1,3', SY({ m: 2, b: 1 }, { m: -1, b: 4 })); ok('system fractions', SY({ m: '1/2', b: 0 }, { m: -1, b: 3 }) === '2,1'); ok('system parallel', SY({ m: 2, b: 1 }, { m: 2, b: -3 }) === 'none'); ok('system same', SY({ m: 2, b: 1 }, { m: '4/2', b: '3/3' }) === 'all'); ok('system fraction answer', SY({ m: 3, b: 0 }, { m: 1, b: 1 }) === '1/2,3/2', SY({ m: 3, b: 0 }, { m: 1, b: 1 })); ok('system negative answer', SY({ m: 1, b: 5 }, { m: -2, b: -4 }) === '−3,2', SY({ m: 1, b: 5 }, { m: -2, b: -4 }));
ok('system rule text', P.system.rule(P.system.ln({ m: '-1/2', b: -3 }, [0, 0])) === 'y = (−1/2)x − 3' && P.system.rule(P.system.ln({ m: 1, b: 0 }, [0, 0])) === 'y = x' && P.system.rule(P.system.ln({ m: 0, b: 4 }, [0, 0])) === 'y = 4' && P.system.rule(P.system.ln({ m: -1, b: 2 }, [0, 0])) === 'y = −x + 2', P.system.rule(P.system.ln({ m: '-1/2', b: -3 }, [0, 0])));
r = run('system', { a: { m: 2, b: 1 }, b: { m: -1, b: 4 } }, [{ op: 'line' }, { op: 'meet' }, { op: 'check' }]); has('system check 1', r, '3 = 2(1) + 1 ✓'); has('system check 2', r, '3 = −1(1) + 4 ✓'); has('system cross', r, 'They cross at (1, 3): one answer');
// parabola
const PB = (a, b, c) => { const F = P.parabola.facts({ a, b, c }); return [F.xt, F.yt, F.rt.join(' & ')].join(' | '); };
ok('x²-2x-3', PB(1, -2, -3) === '1 | −4 | −1 & 3', PB(1, -2, -3)); ok('x²-4x+4', PB(1, -4, 4) === '2 | 0 | 2', PB(1, -4, 4)); ok('x²+1', PB(1, 0, 1) === '0 | 1 | ', PB(1, 0, 1)); ok('2x²-3x-2', PB(2, -3, -2) === '3/4 | −25/8 | −1/2 & 2', PB(2, -3, -2)); ok('x²-2', PB(1, 0, -2) === '0 | −2 | ≈ −1.41 & ≈ 1.41', PB(1, 0, -2)); ok('-x²+4x', PB(-1, 4, 0) === '2 | 4 | 0 & 4', PB(-1, 4, 0));
r = run('parabola', { a: 1, b: -2, c: -3 }, [{ op: 'vertex' }, { op: 'axis' }, { op: 'intercept' }, { op: 'roots' }]); has('parabola lines', r, 'crosses the x-axis at x = −1 and x = 3'); has('parabola eq', r, 'y = x² − 2x − 3'); has('parabola vertex', r, 'turning point (1, −4)');
// shiftgraph
const SG = (o) => P.shiftgraph.rule(Object.assign({ fn: 'square', h: 0, k: 0, a: 1 }, o));
ok('shift rules', SG({}) === 'y = x²' && SG({ h: 3 }) === 'y = (x − 3)²' && SG({ h: -2, k: 5 }) === 'y = (x + 2)² + 5' && SG({ a: -2, h: 3, k: -2 }) === 'y = −2(x − 3)² − 2' && SG({ fn: 'abs', h: 1 }) === 'y = |x − 1|' && SG({ fn: 'root', h: -4, k: 1 }) === 'y = √(x + 4) + 1' && SG({ fn: 'cube', a: 0.5 }) === 'y = 0.5x³' && SG({ fn: 'abs', a: -1 }) === 'y = −|x|', [SG({}), SG({ h: 3 }), SG({ h: -2, k: 5 }), SG({ a: -2, h: 3, k: -2 }), SG({ fn: 'abs', h: 1 }), SG({ fn: 'root', h: -4, k: 1 }), SG({ fn: 'cube', a: 0.5 }), SG({ fn: 'abs', a: -1 })]);
// arrange
ok('arrange counts', P.arrange.ways(3, 3, true).length === 6 && P.arrange.ways(4, 4, true).length === 24 && P.arrange.ways(4, 2, true).length === 12 && P.arrange.ways(4, 2, false).length === 6 && P.arrange.ways(5, 3, false).length === 10 && P.arrange.ways(5, 2, true).length === 20);
r = run('arrange', { items: ['A', 'B', 'C', 'D'], pick: 2, order: false }, [{ op: 'all' }, { op: 'count' }]); has('arrange combos', r, '4 × 3 = 12 ways when order matters'); has('arrange divide', r, '12 ÷ 2 = 6 when order does not matter');
// vector
r = run('vector', { vectors: [{ name: 'u', x: 3, y: 1 }, { name: 'v', x: 1, y: 2 }] }, [{ op: 'sum' }, { op: 'length', name: 'sum' }, { op: 'length', name: 'u' }]); has('vector sum', r, 'u + v = ⟨4, 3⟩, length 5'); has('vector length irrational', r, 'length √10 ≈ 3.16');
// complexplane
ok('complex text', P.complexplane.T(3, 2) === '3 + 2i' && P.complexplane.T(-1, -1) === '−1 − i' && P.complexplane.T(0, 1) === 'i' && P.complexplane.T(0, -4) === '−4i' && P.complexplane.T(5, 0) === '5' && P.complexplane.T(0, 0) === '0');
r = run('complexplane', { z: [{ name: 'z', re: 3, im: 2 }, { name: 'w', re: -1, im: 3 }] }, [{ op: 'add', a: 'z', b: 'w' }, { op: 'conj', of: 'z' }, { op: 'size', of: 'z' }, { op: 'turn', of: 'z' }]); has('complex sum', r, 'z + w = 2 + 5i'); has('complex conj', r, 'mirror of z = 3 − 2i'); has('complex size', r, '√13 ≈ 3.61'); has('complex turn', r, 'i × z = −2 + 3i');
// logform
r = run('logform', { base: 2, exp: 3 }, [{ op: 'form', which: 'both' }, { op: 'words' }]); has('log words', r, 'the power that turns 2 into 8 is 3'); r = run('logform', { base: 10, exp: -2 }, [{ op: 'words' }]); has('log negative', r, '10 to the power −2 is 1/100'); r = run('logform', { base: 7, exp: 0 }, [{ op: 'words' }]); has('log zero', r, '7 to the power 0 is 1');
// wave
ok('wave rules', P.wave.rule({ fn: 'sin', amp: 2, per: 360, mid: 0 }) === 'y = 2 sin x' && P.wave.rule({ fn: 'cos', amp: 1, per: 180, mid: 1 }) === 'y = cos 2x + 1' && P.wave.rule({ fn: 'sin', amp: 0.5, per: 720, mid: -2 }) === 'y = 0.5 sin (x ÷ 2) − 2' && P.wave.rule({ fn: 'sin', amp: 3, per: 90, mid: 0 }) === 'y = 3 sin 4x', [P.wave.rule({ fn: 'sin', amp: 2, per: 360, mid: 0 }), P.wave.rule({ fn: 'cos', amp: 1, per: 180, mid: 1 }), P.wave.rule({ fn: 'sin', amp: 0.5, per: 720, mid: -2 })]);
// matrixmath
const MM = (p) => { const s = P.matrixmath.init(p), D = P.matrixmath.dims(s); return Array.from({ length: D[0] }, (_, r) => Array.from({ length: D[1] }, (_, c) => P.matrixmath.val(s, r, c)).join(',')).join(';'); };
ok('matrix product', MM({ a: [[1, 2], [3, 4]], b: [[5, 6], [7, 8]], sign: '×' }) === '19,22;43,50', MM({ a: [[1, 2], [3, 4]], b: [[5, 6], [7, 8]], sign: '×' })); ok('matrix sum', MM({ a: [[1, 2], [3, 4]], b: [[5, 6], [7, 8]] }) === '6,8;10,12'); ok('matrix difference', MM({ a: [[1, 2], [3, 4]], b: [[5, 6], [7, 8]], sign: '−' }) === '-4,-4;-4,-4'); ok('matrix scalar', MM({ a: [[1, -2], [3, 0]], k: -3 }) === '-3,6;-9,0'); ok('matrix 2x3 times 3x1', MM({ a: [[1, 2, 3], [4, 5, 6]], b: [[1], [0], [-1]], sign: '×' }) === '-2;-2');
r = run('matrixmath', { a: [[1, 2], [3, 4]], b: [[5, 6], [7, 8]], sign: '×' }, [{ op: 'cell', r: 0, c: 0 }, { op: 'det' }]); has('matrix work', r, '1 × 5 + 2 × 7 = 19'); has('matrix det', r, '1 × 4 − 2 × 3 = −2');
refuses('matrix bad sizes', () => run('matrixmath', { a: [[1, 2]], b: [[1, 2]], sign: '×' }));
