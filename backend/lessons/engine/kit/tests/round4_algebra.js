const { P, H, run, ok, has, refuses } = require('../test_math.js');
let r;
// slope
const sl = (a, b) => { const s = run('slope', { p1: a, p2: b }).s, c = P.slope.calc(s); return [c.m ? c.m.join('/') : 'none', P.slope.eq(s)]; };
ok('slope 2/3', sl([-4, -2], [2, 2]).join(' | ') === '2/3 | y = (2/3)x + 2/3', sl([-4, -2], [2, 2])); ok('slope -2', sl([0, 3], [2, -1]).join(' | ') === '-2/1 | y = −2x + 3', sl([0, 3], [2, -1]));
ok('flat', sl([-3, 2], [4, 2]).join(' | ') === '0/1 | y = 2', sl([-3, 2], [4, 2])); ok('straight up', sl([3, -1], [3, 5]).join(' | ') === 'none | x = 3', sl([3, -1], [3, 5])); ok('through origin', sl([-2, -2], [3, 3])[1] === 'y = x'); ok('negative fraction', sl([-3, 4], [3, 0]).join(' | ') === '-2/3 | y = −(2/3)x + 2', sl([-3, 4], [3, 0]));
for (let i = 0; i < 40; i++) { const a = [(i * 7) % 15 - 7, (i * 5) % 15 - 7], b = [(i * 3 + 4) % 15 - 7, (i * 11 + 2) % 15 - 7]; if (a[0] === b[0]) continue; const s = run('slope', { p1: a, p2: b }).s, c = P.slope.calc(s), m = c.m[0] / c.m[1], bb = c.b[0] / c.b[1]; ok('line passes through both points', Math.abs(m * a[0] + bb - a[1]) < 1e-9 && Math.abs(m * b[0] + bb - b[1]) < 1e-9, [a, b]); }
refuses('same point twice', () => run('slope', { p1: [1, 1], p2: [1, 1] }));
// linepair
const lp = (m1, b1, m2, b2) => { const R = P.linepair.rel(run('linepair', { m1, b1, m2, b2 }).s); return R.kind + (R.x ? ' ' + H.RAT.str(R.x) + ',' + H.RAT.str(R.y) : ''); };
ok('perpendicular', lp('2/3', 1, '-3/2', 1) === 'perpendicular 0,1', lp('2/3', 1, '-3/2', 1)); ok('parallel', lp(2, 1, 2, -3) === 'parallel'); ok('same', lp('1/2', 3, 0.5, 3) === 'same'); ok('cross', lp(1, 0, -1, 4) === 'perpendicular 2,2', lp(1, 0, -1, 4)); ok('cross fraction', lp(2, 1, -1, 2) === 'cross 1/3,5/3', lp(2, 1, -1, 2)); ok('flat and slanted', lp(0, 2, 3, -1) === 'cross 1,2', lp(0, 2, 3, -1));
// transform
r = run('transform', { points: [[1, 1], [4, 1], [2, 3]] }, [{ op: 'flip', over: 'y' }]); ok('flip y', JSON.stringify(r.s.Q) === '[[-1,1],[-4,1],[-2,3]]', r.s.Q);
r = run('transform', { points: [[1, 1], [4, 1], [2, 3]] }, [{ op: 'flip', over: 'x' }, { op: 'slide', dx: -3, dy: 2 }]); ok('flip x then slide', JSON.stringify(r.s.Q) === '[[-2,1],[1,1],[-1,-1]]', r.s.Q); ok('slide rule', r.s.last.rule === '(x, y) → (x − 3, y + 2)', r.s.last.rule);
r = run('transform', { points: [[1, 0], [3, 0], [3, 2]] }, [{ op: 'turn', deg: 90 }]); ok('turn 90', JSON.stringify(r.s.Q) === '[[0,1],[0,3],[-2,3]]', r.s.Q); r = run('transform', { points: [[1, 0], [3, 0], [3, 2]] }, [{ op: 'turn', deg: 180 }]); ok('turn 180', JSON.stringify(r.s.Q) === '[[-1,0],[-3,0],[-3,-2]]', r.s.Q);
r = run('transform', { points: [[1, 0], [3, 0], [3, 2]] }, [{ op: 'turn', deg: 270 }]); ok('turn 270', JSON.stringify(r.s.Q) === '[[0,-1],[0,-3],[2,-3]]', r.s.Q); r = run('transform', { points: [[1, 0], [3, 0], [3, 2]] }, [{ op: 'turn', deg: 90 }, { op: 'turn', deg: 270 }]); ok('turn there and back', JSON.stringify(r.s.Q) === '[[1,0],[3,0],[3,2]]', r.s.Q);
r = run('transform', { points: [[2, 2], [4, 2], [2, 4]] }, [{ op: 'grow', k: 2 }]); ok('grow 2', JSON.stringify(r.s.Q) === '[[4,4],[8,4],[4,8]]', r.s.Q); r = run('transform', { points: [[2, 2], [4, 2], [2, 4]] }, [{ op: 'grow', k: 0.5 }]); ok('shrink', JSON.stringify(r.s.Q) === '[[1,1],[2,1],[1,2]]', r.s.Q);
r = run('transform', { points: [[1, 2], [3, 5], [0, 4]] }, [{ op: 'flip', over: 'y=x' }]); ok('flip y=x', JSON.stringify(r.s.Q) === '[[2,1],[5,3],[4,0]]', r.s.Q); refuses('off the grid', () => run('transform', { points: [[5, 5], [7, 5], [6, 7]] }, [{ op: 'grow', k: 2 }]));
// quadrants
ok('quadrants', [[3, 2], [-3, 2], [-3, -2], [3, -2], [0, 4], [2, 0], [0, 0]].map((q) => P.quadrants.which(q[0], q[1])).join('') === '1234000'); r = run('quadrants', {}, [{ op: 'point', x: 0, y: -3 }]); has('on axis', r, 'on the y-axis, in no quadrant'); r = run('quadrants', { point: [5, -1] }); has('IV', r, 'in quadrant IV');
// distance
const ds = (a, b) => { const c = P.distance.calc(run('distance', { a, b }).s); return c.text + (c.approx ? '~' + c.approx : '') + ' mid ' + c.mid.join(','); };
ok('3-4-5', ds([-3, -1], [1, 2]) === '5 mid -1,0.5', ds([-3, -1], [1, 2])); ok('same y', ds([-4, 3], [2, 3]) === '6 mid -1,3', ds([-4, 3], [2, 3])); ok('root', ds([0, 0], [2, 2]) === '2√2~2.83 mid 1,1', ds([0, 0], [2, 2])); ok('plain root', ds([0, 0], [1, 2]) === '√5~2.24 mid 0.5,1', ds([0, 0], [1, 2])); ok('5-12-13', ds([-6, -5], [6, 0]) === '13 mid 0,-2.5', ds([-6, -5], [6, 0]));
// graphread
const G = P.graphread.read([[0, 0], [2, 4], [5, 4], [6, 1], [8, 5]]);
ok('rising', JSON.stringify(G.rising) === '[[0,2],[6,8]]', G.rising); ok('flat', JSON.stringify(G.flat) === '[[2,5]]'); ok('falling', JSON.stringify(G.falling) === '[[5,6]]'); ok('high low', G.hi === 5 && G.lo === 0 && JSON.stringify(G.high) === '[[8,5]]' && JSON.stringify(G.low) === '[[0,0]]'); ok('zeros', G.zeros.map(H.RAT.str).join() === '0'); ok('start', H.RAT.str(G.start) === '0'); ok('domain range', G.domain.join() === '0,8' && G.range.join() === '0,5');
const G2 = P.graphread.read([[-2, 3], [1, -3], [4, 0], [6, 2]]); ok('zero between points', G2.zeros.map(H.RAT.str).join() === '−1/2,4', G2.zeros.map(H.RAT.str)); ok('y-intercept between points', H.RAT.str(G2.start) === '−1', G2.start); ok('merged runs', JSON.stringify(G2.rising) === '[[1,6]]' && JSON.stringify(G2.falling) === '[[-2,1]]');
ok('says', P.graphread.say(G, 'rising') === 'goes up from x = 0 to 2 and x = 6 to 8' && P.graphread.say(G, 'high') === 'highest: y = 5 at (8, 5)' && P.graphread.say(G2, 'zeros') === 'meets the x-axis at x = −1/2 and 4', P.graphread.say(G2, 'zeros'));
const G3 = P.graphread.read([[1, 2], [3, 2]]); ok('never', P.graphread.say(G3, 'rising') === 'never goes up' && P.graphread.say(G3, 'zeros') === 'never meets the x-axis' && P.graphread.say(G3, 'start') === 'does not reach the y-axis');
// functiontest
const ft = (p) => { const s = run('functiontest', p).s; return P.functiontest.worst(s); };
ok('shapes', ft({ shape: 'line' }) === null && ft({ shape: 'parabola' }) === null && ft({ shape: 'vee' }) === null && ft({ shape: 'sideways' }) !== null && ft({ shape: 'circle' }) !== null);
ok('points function', ft({ points: [[-2, 1], [0, 3], [2, 1], [4, 1]] }) === null); ok('points not', ft({ points: [[-2, 1], [0, 3], [0, -1], [4, 1]] }) === 0);
r = run('functiontest', { shape: 'sideways' }, [{ op: 'sweep', x: -4 }]); ok('tip of sideways parabola once', P.functiontest.hits(r.s, -4).length === 1 && P.functiontest.hits(r.s, 0).length === 2 && P.functiontest.hits(r.s, -5).length === 0);
r = run('functiontest', { shape: 'circle' }, [{ op: 'sweep', x: 4 }, { op: 'verdict' }]); ok('circle edge once', P.functiontest.hits(r.s, 4).length === 1); has('circle verdict', r, 'not a function');
// circleeq
const ce = (h, k, rr) => P.circleeq.eq(run('circleeq', { h, k, r: rr }).s);
ok('eq 1', ce(2, -1, 3) === '(x − 2)² + (y + 1)² = 9', ce(2, -1, 3)); ok('eq origin', ce(0, 0, 5) === 'x² + y² = 25'); ok('eq 3', ce(-3, 0, 2) === '(x + 3)² + y² = 4');
r = run('circleeq', { h: 2, k: -1, r: 3 }); ok('where', P.circleeq.where(r.s, 2, 2).kind === 'on' && P.circleeq.where(r.s, 3, 0).kind === 'inside' && P.circleeq.where(r.s, 6, 2).kind === 'outside' && P.circleeq.where(r.s, 5, -1).kind === 'on');
// completesquare
const cs = (b, c) => P.completesquare.lines(run('completesquare', { b, c }).s);
ok('x²+6x+5', cs(6, 5).join(' | ') === 'x² + 6x + 5 | (x² + 6x + 9) − 9 + 5 | (x + 3)² − 9 + 5 | (x + 3)² − 4', cs(6, 5)); ok('x²−4x+7', cs(-4, 7).join(' | ') === 'x² − 4x + 7 | (x² − 4x + 4) − 4 + 7 | (x − 2)² − 4 + 7 | (x − 2)² + 3', cs(-4, 7)); ok('x²+2x', cs(2, 0)[3] === '(x + 1)² − 1', cs(2, 0)); ok('perfect square', cs(8, 16)[3] === '(x + 4)²', cs(8, 16)); ok('negative c', cs(10, -3)[3] === '(x + 5)² − 28', cs(10, -3));
[[6, 5], [-4, 7], [2, 0], [8, 16], [-12, -9]].forEach((q) => { const h2 = q[0] / 2, k = q[1] - h2 * h2; for (let x = -3; x <= 3; x++) ok('completed square equals the start', Math.abs(x * x + q[0] * x + q[1] - ((x + h2) * (x + h2) + k)) < 1e-9); }); refuses('odd b', () => run('completesquare', { b: 5, c: 1 }));
// quadformula
const qf = (a, b, c) => { const R = P.quadformula.solve(a, b, c); return R.count + ': ' + R.exact.join(' or ') + (R.approx.length ? ' ~ ' + R.approx.join(',') : ''); };
ok('two whole', qf(1, -5, 6) === '2: 2 or 3', qf(1, -5, 6)); ok('one', qf(1, -6, 9) === '1: 3', qf(1, -6, 9)); ok('none', qf(1, 2, 5) === '0: ', qf(1, 2, 5)); ok('fractions', qf(2, -3, -2) === '2: −1/2 or 2', qf(2, -3, -2)); ok('radical', qf(1, -2, -4) === '2: 1 ± √5 ~ −1.24,3.24', qf(1, -2, -4));
ok('radical over 2', qf(1, 3, 1) === '2: (−3 ± √5) / 2 ~ −2.62,−0.38', qf(1, 3, 1)); ok('radical with factor', qf(2, 4, -1) === '2: (−2 ± √6) / 2 ~ −2.22,0.22', qf(2, 4, -1)); ok('negative a', qf(-1, 2, 3) === '2: −1 or 3', qf(-1, 2, 3)); ok('no b', qf(1, 0, -8) === '2: ±2√2 ~ −2.83,2.83', qf(1, 0, -8)); ok('negative a radical', qf(-1, 4, 1) === '2: 2 ± √5 ~ −0.24,4.24', qf(-1, 4, 1));
for (let a = -3; a <= 3; a++) for (let b = -6; b <= 6; b += 2) for (let c = -5; c <= 5; c += 3) { if (!a) continue; const R = P.quadformula.solve(a, b, c); if (R.count && !R.approx.length) R.exact.forEach((t) => { const q = t.replace('−', '-').split('/'), x = +q[0] / (+q[1] || 1); ok('root really solves it', Math.abs(a * x * x + b * x + c) < 1e-9, [a, b, c, t]); }); if (R.approx.length) R.approx.forEach((t) => { const x = +t.replace('−', '-'); ok('decimal root is close', Math.abs(a * x * x + b * x + c) < 0.12 * (Math.abs(a) + Math.abs(b) + 1), [a, b, c, t]); }); }
r = run('quadformula', { a: 1, b: -2, c: -4 }, [{ op: 'all' }]); has('disc line', r, 'b² − 4ac = (−2)² − 4 × 1 × (−4) = 20');
// ratioplot
ok('unit rates', P.ratioplot.unit(2, 3) === '1.5' && P.ratioplot.unit(3, 2) === '2/3' && P.ratioplot.unit(3, 4) === '1 1/3' && P.ratioplot.unit(2, 6) === '3' && P.ratioplot.unit(4, 1) === '0.25', [P.ratioplot.unit(3, 2), P.ratioplot.unit(3, 4)]);
r = run('ratioplot', { a: 2, b: 3 }, [{ op: 'row' }, { op: 'row' }, { op: 'row' }]); ok('rows', r.s.k === 4); refuses('row past the grid', () => run('ratioplot', { a: 2, b: 3 }, [{ op: 'row' }, { op: 'row' }, { op: 'row' }, { op: 'row' }]));
// anglepair
const ap = (kind, known) => run('anglepair', { kind, known }).s.miss;
ok('angle pairs', ap('straight', 65) === 115 && ap('corner', 35) === 55 && ap('cross', 70) === 70 && ap('round', [120, 90, 80]) === 70 && ap('round', [200, 100]) === 60); refuses('corner too big', () => run('anglepair', { kind: 'corner', known: 95 })); refuses('round too full', () => run('anglepair', { kind: 'round', known: [200, 160] }));
r = run('anglepair', { kind: 'round', known: [120, 90, 80] }, [{ op: 'solve' }]); has('round working', r, '360 − 120 − 90 − 80 = 70');
// trisides
const ts = (a, b, c) => { const R = P.trisides.read({ a, b, c }); return [R.can, R.sides, R.angles].join(' '); };
ok('3 4 5', ts(3, 4, 5) === 'true scalene right'); ok('5 5 5', ts(5, 5, 5) === 'true equilateral acute'); ok('2 2 3', ts(2, 2, 3) === 'true isosceles obtuse'); ok('1 2 3 flat', ts(1, 2, 3) === 'false scalene '); ok('2 3 7', ts(7, 2, 3) === 'false scalene '); ok('6 8 9', ts(8, 9, 6) === 'true scalene acute'); ok('5 12 13', ts(13, 5, 12) === 'true scalene right'); ok('decimals', ts(1.5, 2, 2.5) === 'true scalene right', ts(1.5, 2, 2.5)); ok('4 4 7', ts(4, 7, 4) === 'true isosceles obtuse');
