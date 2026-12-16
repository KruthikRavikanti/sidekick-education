const { P, run, ok, has, refuses } = require('../test_math.js');
let r;
// elapsed
const EL = (from, to) => { const s = P.elapsed.init({ from, to }); return s.hops.map((h) => h.t).join(' | ') + ' => ' + (s.b - s.a); };
ok('elapsed 2:45-4:10', EL('2:45', '4:10') === '+ 15 min | + 1 hr | + 10 min => 85', EL('2:45', '4:10'));
ok('elapsed 2:45-2:55', EL('2:45', '2:55') === '+ 10 min => 10', EL('2:45', '2:55'));
ok('elapsed 3:00-5:00', EL('3:00', '5:00') === '+ 2 hr => 120', EL('3:00', '5:00'));
ok('elapsed 11:30-1:15 wraps', EL('11:30', '1:15') === '+ 30 min | + 1 hr | + 15 min => 105', EL('11:30', '1:15'));
ok('elapsed 9:50 am-1:15 pm', EL('9:50 am', '1:15 pm') === '+ 10 min | + 3 hr | + 15 min => 205', EL('9:50 am', '1:15 pm'));
ok('elapsed 10:20 pm-6:05 am', EL('10:20 pm', '6:05 am') === '+ 40 min | + 7 hr | + 5 min => 465', EL('10:20 pm', '6:05 am'));
r = run('elapsed', { from: '9:50 am', to: '1:15 pm' }, [{ op: 'all' }, { op: 'total' }]); has('elapsed total text', r, '9:50 am to 1:15 pm is 3 hr 25 min'); has('elapsed 10 am label', r, '10:00 am'); has('elapsed 1 pm label', r, '1:00 pm');
refuses('elapsed mixed am/pm', () => run('elapsed', { from: '9:50 am', to: '1:15' }));
// unitchain
const UC = (v, unit, to, family) => { const r = run('unitchain', { v, unit, family }, [{ op: 'go', to }]); return r.s.v.join('/') + ' ' + r.s.log.length; };
ok('3 yd to in', UC(3, 'yd', 'in') === '108/1 2', UC(3, 'yd', 'in')); ok('48 in to ft', UC(48, 'in', 'ft') === '4/1 1', UC(48, 'in', 'ft')); ok('30 in to ft', UC(30, 'in', 'ft') === '5/2 1', UC(30, 'in', 'ft'));
ok('2 gal to c', UC(2, 'gal', 'c') === '32/1 3', UC(2, 'gal', 'c')); ok('3 lb to oz', UC(3, 'lb', 'oz') === '48/1 1', UC(3, 'lb', 'oz')); ok('2 wk to hr', UC(2, 'wk', 'hr') === '336/1 2', UC(2, 'wk', 'hr')); ok('90 min to hr', UC(90, 'min', 'hr') === '3/2 1', UC(90, 'min', 'hr')); ok('1 mi to ft', UC(1, 'mi', 'ft') === '5280/1 2', UC(1, 'mi', 'ft')); ok('2 1/2 ft to in', UC('2 1/2', 'ft', 'in') === '30/1 1', UC('2 1/2', 'ft', 'in'));
r = run('unitchain', { v: 30, unit: 'in' }, [{ op: 'go', to: 'ft' }]); has('unitchain work line', r, '30 in ÷ 12 = 2 1/2 ft');
refuses('unitchain wrong family', () => run('unitchain', { v: 3, unit: 'ft' }, [{ op: 'go', to: 'oz' }]));
// gallon
r = run('gallon', { open: 'cups' }, [{ op: 'fill', unit: 'quarts', n: 3 }]); has('gallon 3 quarts', r, '3 quarts = 6 pints = 12 cups'); r = run('gallon', { open: 'cups' }); has('gallon whole', r, '1 gallon = 4 quarts = 8 pints = 16 cups'); r = run('gallon', { open: 'cups' }, [{ op: 'fill', unit: 'pints', n: 1 }]); has('gallon 1 pint', r, '1 pint = 2 cups');
// perimeter
const PE = (p) => { const r = run('perimeter', p, [{ op: 'all' }]); return r.text; };
ok('perimeter rect', /6 \+ 4 \+ 6 \+ 4 = 20 cm/.test(PE({ w: 6, h: 4, unit: 'cm' })), PE({ w: 6, h: 4, unit: 'cm' }));
ok('perimeter lshape', /5 \+ 2 \+ 3 \+ 4 \+ 8 \+ 6 = 28/.test(PE({ kind: 'lshape', w: 8, h: 6, cw: 3, ch: 2 })), PE({ kind: 'lshape', w: 8, h: 6, cw: 3, ch: 2 }));
ok('perimeter regular', /5 × 4 = 20/.test(PE({ kind: 'regular', n: 5, side: 4 })), PE({ kind: 'regular', n: 5, side: 4 }));
ok('perimeter triangle', /5 \+ 4 \+ 3 = 12/.test(PE({ kind: 'triangle', sides: [5, 4, 3] })), PE({ kind: 'triangle', sides: [5, 4, 3] }));
refuses('perimeter impossible triangle', () => run('perimeter', { kind: 'triangle', sides: [1, 2, 5] }));
// circlemeasure
r = run('circlemeasure', { r: 5, unit: 'cm' }, [{ op: 'write', what: 'both' }]); has('circumference', r, 'around ≈ 3.14 × 10 = 31.4 cm'); has('circle area', r, 'inside ≈ 3.14 × 5 × 5 = 78.5 square cm');
r = run('circlemeasure', { d: 7 }, [{ op: 'write', what: 'both' }]); has('circumference d 7', r, '3.14 × 7 = 21.98'); has('area r 3.5', r, '3.14 × 3.5 × 3.5 = 38.465');
// turn
ok('turn words', P.turn.words(90) === 'A quarter turn clockwise: 90°' && P.turn.words(-180) === 'A half turn counterclockwise: 180°' && P.turn.words(45) === '45° clockwise' && P.turn.words(270) === 'A three-quarter turn clockwise: 270°');
r = run('turn', {}, [{ op: 'turn', deg: -90 }]); ok('turn value wraps', P.turn.value(r.s) === 270);
// geoboard
ok('geoboard rect area', P.geoboard.area([[0, 0], [3, 0], [3, 2], [0, 2]]) === 6); ok('geoboard triangle area', P.geoboard.area([[1, 2], [4, 2], [4, 4]]) === 3); ok('geoboard slanted', P.geoboard.area([[0, 0], [2, 1], [1, 3]]) === 2.5);
// polyangles
r = run('polyangles', { n: 6 }, [{ op: 'cut' }, { op: 'sum' }, { op: 'each' }, { op: 'outside' }]); has('hexagon sum', r, '4 × 180° = 720°'); has('hexagon each', r, '720° ÷ 6 = 120° at each corner'); has('hexagon outside', r, '360° ÷ 6 = 60°');
r = run('polyangles', { n: 7 }, [{ op: 'each' }]); has('heptagon each approx', r, '900° ÷ 7 = ≈ 128.57°'); r = run('polyangles', { n: 3 }, [{ op: 'sum' }]); has('triangle sum', r, '1 × 180° = 180°');
// trigratio
r = run('trigratio', { angle: 30, hyp: 10 }, [{ op: 'lengths' }, { op: 'ratio', which: 'sin' }]); has('sin 30', r, 'sin 30° = opposite ÷ hypotenuse = 5 ÷ 10 = 0.5'); r = run('trigratio', { angle: 45, hyp: 10 }, [{ op: 'ratio', which: 'tan' }]); has('tan 45', r, '= 1'); r = run('trigratio', { angle: 35, hyp: 10 }, [{ op: 'ratio', which: 'cos' }]); has('cos 35', r, '8.19 ÷ 10 ≈ 0.819');
// congruent
const CG = (angles, sides, angs) => { const s = P.congruent.init({ angles }); sides.forEach((w) => P.congruent.ops.side(s, { which: w })); angs.forEach((w) => P.congruent.ops.angle(s, { which: w })); return P.congruent.rule(s)[1] || P.congruent.rule(s)[0]; };
[[['a', 'b', 'c'], [], 'side, side, side'], [['a', 'b'], ['C'], 'side, angle, side'], [['a', 'c'], ['B'], 'side, angle, side'], [['b', 'c'], ['A'], 'side, angle, side'], [['c'], ['A', 'B'], 'angle, side, angle'], [['a'], ['A', 'B'], 'angle, angle, side'], [['b'], ['A', 'C'], 'angle, side, angle'], [['a', 'b'], ['A'], 'Two sides and an angle that is not between them'], [[], ['A', 'B', 'C'], 'Three angles match: the same shape, maybe not the same size'], [['a'], ['A'], 'Not enough matching parts yet'], [['a', 'b'], [], 'Not enough matching parts yet']].forEach(([S, A, want]) => ok('congruent ' + S + '|' + A, CG([50, 60, 70], S, A) === want, CG([50, 60, 70], S, A)));
ok('congruent HL', CG([35, 55, 90], ['c', 'a'], ['C']) === 'the right-triangle rule', CG([35, 55, 90], ['c', 'a'], ['C'])); ok('congruent right legs is SAS', CG([35, 55, 90], ['a', 'b'], ['C']) === 'side, angle, side'); ok('congruent SSA not right', CG([50, 60, 70], ['c', 'a'], ['C']) === 'Two sides and an angle that is not between them');
// scatter
r = run('scatter', { points: [[1, 3], [2, 5], [3, 7], [4, 9]] }, [{ op: 'trend' }, { op: 'rule' }, { op: 'predict', x: 6 }]); has('scatter exact line', r, 'y ≈ 2x + 1'); has('scatter predict', r, 'about 13'); has('scatter lean up', r, 'As one goes up, the other goes up');
r = run('scatter', { points: [[1, 9], [2, 7], [3, 6], [4, 3], [5, 2]] }, [{ op: 'trend' }]); has('scatter lean down', r, 'As one goes up, the other goes down');
ok('scatter nice', JSON.stringify(P.scatter.nice(8)) === '{"step":2,"max":8}' && JSON.stringify(P.scatter.nice(9)) === '{"step":2,"max":10}' && JSON.stringify(P.scatter.nice(47)) === '{"step":10,"max":50}', JSON.stringify([P.scatter.nice(8), P.scatter.nice(9), P.scatter.nice(47)]));
// twoway
r = run('twoway', { rows: ['Pet', 'No pet'], cols: ['Walks', 'Rides'], counts: [[12, 8], [6, 14]] }, [{ op: 'totals' }, { op: 'share', of: 'row' }]); has('twoway row totals', r, '20'); has('twoway grand', r, '40'); has('twoway row share', r, '12 60%'); has('twoway row share 2', r, '6 30%');
r = run('twoway', { rows: ['Pet', 'No pet'], cols: ['Walks', 'Rides'], counts: [[12, 8], [6, 14]] }, [{ op: 'share', of: 'col' }]); has('twoway col share', r, '12 67%'); r = run('twoway', { rows: ['Pet', 'No pet'], cols: ['Walks', 'Rides'], counts: [[12, 8], [6, 14]] }, [{ op: 'share', of: 'all' }]); has('twoway all share', r, '14 35%');
// doublebar
r = run('doublebar', { labels: ['Mon', 'Tue'], series: [{ name: 'A', values: [6, 9] }, { name: 'B', values: [8, 5] }] }, [{ op: 'gap', label: 'Tue' }]); ok('doublebar gap 4', />4<\/text><\/g>/.test(r.html), r.text);
// chanceline
ok('chance words', P.chanceline.word(0) === 'impossible' && P.chanceline.word(1 / 6) === 'unlikely' && P.chanceline.word(0.5) === 'even chance' && P.chanceline.word(0.9) === 'likely' && P.chanceline.word(1) === 'certain');
r = run('chanceline', { events: [{ t: 'six', p: '2/12' }], as: 'fraction' }); has('chance fraction reduced', r, 'six · 1/6 · unlikely'); r = run('chanceline', { events: [{ t: 'six', p: '1/6' }], as: 'percent' }); has('chance percent', r, '16.7%'); r = run('chanceline', { events: [{ t: 'rain', p: '25%' }], as: 'decimal' }); has('chance decimal', r, '0.25');
// probtree
r = run('probtree', { first: [{ t: 'red', p: '3/5' }, { t: 'blue', p: '2/5' }], second: [[{ t: 'red', p: '2/4' }, { t: 'blue', p: '2/4' }], [{ t: 'red', p: '3/4' }, { t: 'blue', p: '1/4' }]] }, [{ op: 'ends' }, { op: 'sum', paths: [[0, 1], [1, 0]] }]);
has('probtree product', r, '3/5 × 2/4 = 3/10'); has('probtree sum', r, '3/10 + 3/10 = 3/5'); has('probtree last end', r, '2/5 × 1/4 = 1/10');
refuses('probtree branches not 1', () => run('probtree', { first: [{ t: 'a', p: '1/2' }, { t: 'b', p: '1/3' }] }));
// deviation
r = run('deviation', { data: [2, 4, 5, 6, 8] }, [{ op: 'mean' }, { op: 'distances' }, { op: 'mad' }]); has('mad mean', r, 'mean 5'); has('mad distances', r, 'distances: 3 + 1 + 0 + 1 + 3 = 8'); has('mad value', r, '8 ÷ 5 = 1.6');
r = run('deviation', { data: [1, 2, 4] }, [{ op: 'mean' }, { op: 'mad' }]); has('mad approx mean', r, 'mean ≈ 2.33'); has('mad approx', r, '÷ 3 = ≈ 1.11');
// trials
r = run('trials', { results: ['H', 'T', 'T', 'H', 'H', 'T', 'H', 'H'], target: 'H', expect: '1/2' }, [{ op: 'next', n: 4 }]); has('trials 2 of 4', r, 'H: 2 out of 4 = 50%'); r = run('trials', { results: ['H', 'T', 'T', 'H', 'H', 'T', 'H', 'H'], target: 'H' }, [{ op: 'all' }]); has('trials 5 of 8', r, 'H: 5 out of 8 = 63%');
// sample
r = run('sample', { rows: 5, cols: 10, marked: [1, 4, 7, 12, 13, 19, 22, 26, 28, 31, 35, 38, 40, 44, 47] }, [{ op: 'pick', every: 5, from: 2 }, { op: 'estimate' }, { op: 'truth' }]); has('sample count', r, 'In the sample: 4 of 10'); has('sample estimate', r, 'So about 20 of 50'); has('sample truth', r, 'Really: 15 of 50');

// polygon turn
r = run('polygon', { shapes: [{ kind: 'square', turn: 45 }] }); ok('polygon turned square has a corner on top', (() => { const q = P.polygon.pts('square', 45); return Math.min(...q.map((p) => p[1])) < 6 && q.every((p) => p[0] >= 3 && p[0] <= 97 && p[1] >= 3 && p[1] <= 97); })());
r = run('polygon', { shapes: ['triangle'] }, [{ op: 'turn', i: 0, by: 180 }]); ok('polygon turn op', r.s.sh[0].turn === 180 && P.polygon.pts('triangle', 180)[0][1] > 80, P.polygon.pts('triangle', 180)[0]);
// sticks
r = run('sticks', { shape: 'triangle', placed: 1 }, [{ op: 'place', n: 2 }]); ok('sticks three placed', P.sticks.value(r.s) === 3 && (r.html.match(/data-part="c/g) || []).length === 3);
r = run('sticks', { shape: 'triangle', gap: true }); ok('sticks gap leaves two corners joined', (r.html.match(/data-part="c/g) || []).length === 2 && r.html.indexOf('data-part="gap"') >= 0);
r = run('sticks', { shape: 'triangle', gap: true }, [{ op: 'close' }]); ok('sticks close joins all', (r.html.match(/data-part="c/g) || []).length === 3 && r.html.indexOf('<polygon') >= 0);
r = run('sticks', { shape: 'rectangle', bent: [1] }); ok('sticks bent side is a curve', r.html.indexOf('<path data-part="s1"') >= 0); r = run('sticks', { shape: 'rectangle', bent: [1] }, [{ op: 'straighten' }]); ok('sticks straighten', r.html.indexOf('<path') < 0);
r = run('sticks', { shape: 'square', placed: 0 }); const kb = P.sticks.knobs(r.s); kb[0].f(); kb[0].f(); kb[1].f(); ok('sticks knobs', P.sticks.value(r.s) === 1);
refuses('sticks too many', () => run('sticks', { shape: 'triangle' }, [{ op: 'place', n: 1 }]));
// weighpans
r = run('weighpans', { left: { icon: 'balloon', weight: 1, big: true }, right: { icon: 'rock', weight: 5 }, held: true }); ok('weighpans held is level', P.weighpans.tilt(r.s) === 0); has('weighpans says held', r, 'held level');
r = run('weighpans', { left: { icon: 'balloon', weight: 1, big: true }, right: { icon: 'rock', weight: 5 }, held: true }, [{ op: 'release' }]); ok('weighpans heavier right drops', P.weighpans.tilt(r.s) > 0);
r = run('weighpans', { left: { icon: 'block', n: 2, weight: 3 }, right: { icon: 'block', n: 3, weight: 2 } }); ok('weighpans same weight level', P.weighpans.tilt(r.s) === 0);
r = run('weighpans', { left: { icon: 'book', weight: 4 }, right: { icon: 'pencil', weight: 1 } }, [{ op: 'load', side: 'right', icon: 'book', weight: 4 }]); ok('weighpans load', P.weighpans.tilt(r.s) === 0);
refuses('weighpans five in a pan', () => run('weighpans', { left: { n: 5 } }));
// lengths start shift and one thing
r = run('lengths', { items: [{ name: 'crayon', len: 5, start: 4 }, { name: 'marker', len: 7, start: 0 }], aligned: false }); ok('lengths start shift kept', r.s.it[0].st === 4 && r.s.it[1].st === 0);
r = run('lengths', { items: [{ name: 'pencil', len: 8 }] }); ok('lengths one thing', r.s.it.length === 1);
// coins: hide values, show names
r = run('coins', { coins: ['p', 'n', 'd'], values: false, names: true }); ok('coins names shown', /nickel/.test(r.html) && /dime/.test(r.html)); ok('coins values hidden', !/5¢/.test(r.html));
r = run('coins', { coins: ['p', 'n'] }); ok('coins values by default', /5¢/.test(r.html) && !/coinn/.test(r.html));
// weekdays
r = run('weekdays', { today: 1 }); has('weekdays shows Monday', r, 'Monday'); ok('weekdays no tags at first', !/tomorrow/.test(r.html));
r = run('weekdays', { today: 1 }, [{ op: 'tags', show: true }]); ok('weekdays tags', /yesterday/.test(r.html) && /tomorrow/.test(r.html));
r = run('weekdays', { today: 0, tags: true }); ok('weekdays Sunday has no yesterday in the row', !/yesterday/.test(r.html) && /tomorrow/.test(r.html));
r = run('weekdays', { today: 4 }, [{ op: 'today', d: 5 }]); ok('weekdays move today', r.s.today === 5);
refuses('weekdays today 7', () => run('weekdays', { today: 7 }));
// storypage
r = run('storypage', { lines: ['The dog ran.', 'It ran home.'], icon: 'dog' }); has('storypage words', r, 'ran'); ok('storypage counts words', P.storypage.count(r.s) === 6);
r = run('storypage', { lines: ['We can go home.'] }, [{ op: 'point', i: 2 }, { op: 'spaces', show: true }, { op: 'numbers', show: true }, { op: 'path', show: true }]); ok('storypage finger on word 2', r.s.point === 2 && /fing/.test(r.html)); ok('storypage spaces lit', /gap on/.test(r.html)); ok('storypage numbers', /<b>4<\/b>/.test(r.html));
refuses('storypage 3 lines with a picture', () => run('storypage', { lines: ['a', 'b', 'c'], icon: 'dog' }));
refuses('storypage point past the end', () => run('storypage', { lines: ['We go.'] }, [{ op: 'point', i: 5 }]));
// evidence big print
r = run('evidence', { question: 'What do frogs eat?', sentences: ['Frogs live near ponds.', 'Frogs eat bugs.'], big: true }); ok('evidence big class', /class="evd big"/.test(r.html)); ok('evidence big is narrower', P.evidence.width(r.s) === 540);
// bookparts
r = run('bookparts', { title: 'Frogs', author: 'A. Reader', icon: 'frog' }); has('bookparts title', r, 'Frogs'); ok('bookparts no names at first', !/title page<\/b>/.test(r.html));
r = run('bookparts', { title: 'Frogs' }, [{ op: 'names', show: true }]); ok('bookparts names', /front cover<\/b>/.test(r.html) && /back cover<\/b>/.test(r.html));
r = run('storypage', { lines: ['Owls see well at night.'], icon: 'owl', bigpic: true }); ok('storypage big picture', /spic bp/.test(r.html));
r = run('storypage', { lines: ['This is pizza.', 'I like pizza best!'], icon: 'pizza' }, [{ op: 'light', words: [3, 4, 6] }]); ok('storypage light three words', (r.html.match(/wd lit/g) || []).length === 3);
r = run('storypage', { lines: ['I like pizza.'] }, [{ op: 'light', words: [0] }, { op: 'light', words: [] }]); ok('storypage light clears', !/wd lit/.test(r.html));
refuses('storypage light no word', () => run('storypage', { lines: ['I like pizza.'] }, [{ op: 'light', words: [9] }]));
// solidstack
r = run('solidstack', { parts: ['cylinder', 'cone'] }); ok('solidstack two parts', (r.html.match(/data-part="p/g) || []).length === 2);
r = run('solidstack', { parts: ['cylinder', 'cone'] }, [{ op: 'apart' }, { op: 'names' }]); has('solidstack names cone', r, 'cone'); has('solidstack names cylinder', r, 'cylinder'); ok('solidstack apart taller', P.solidstack.height(r.s) === 100 + 110 + 46 + 70);
r = run('solidstack', { parts: ['cube', 'cube'] }, [{ op: 'outline' }]); ok('solidstack outline', /data-part="outline"/.test(r.html));
refuses('solidstack cone only on top', () => run('solidstack', { parts: ['cone', 'cube'] }));
refuses('solidstack outline needs cubes', () => run('solidstack', { parts: ['cylinder', 'cone'] }, [{ op: 'outline' }]));
r = run('pie', { pies: [{ parts: 2, shaded: 1, sizes: [3, 1] }, { parts: 2, shaded: 1 }] }); ok('pie uneven slices draw', (r.html.match(/<path /g) || []).length === 4); refuses('pie sizes count', () => run('pie', { pies: [{ parts: 2, sizes: [3] }] })); refuses('pie split uneven', () => run('pie', { pies: [{ parts: 2, sizes: [3, 1] }] }, [{ op: 'split', pie: 0, times: 2 }]));
// unitline
r = run('unitline', { name: 'pencil', len: 6 }); ok('unitline even six', P.unitline.units(r.s).length === 6 && P.unitline.value(r.s) === 6);
r = run('unitline', { name: 'pencil', len: 6, lay: 'spaces' }); ok('unitline spaces fewer', P.unitline.units(r.s).length === 4);
r = run('unitline', { name: 'pencil', len: 6, lay: 'overlap' }); ok('unitline overlap more', P.unitline.units(r.s).length === 8);
r = run('unitline', { name: 'desk', len: 10, lay: 'mixed', big: 3 }); ok('unitline mixed 3 big 4 small', P.unitline.units(r.s).length === 7 && P.unitline.units(r.s).filter((q) => q[1] === 92).length === 3);
r = run('unitline', { name: 'book', len: 6, ticks: true }, [{ op: 'count' }]); ok('unitline ticks one more than units', (r.html.match(/<line /g) || []).length - 2 === 7); has('unitline counts', r, '6');
r = run('unitline', { name: 'book', len: 6, lay: 'spaces' }, [{ op: 'lay', how: 'even' }]); ok('unitline lay even fixes', P.unitline.units(r.s).length === 6);
refuses('unitline len range', () => run('unitline', { len: 20 }));
r = run('balance', { left: [4, 5], right: ['x', 3], x: 6, big: true, box: '?' }); ok('balance big box shows ?', />\?</.test(r.html) && /width="60"/.test(r.html));
r = run('balance', { left: [4, 5], right: ['x', 3], x: 6, big: true, box: '?' }, [{ op: 'reveal' }]); ok('balance big reveal', />6</.test(r.html));
r = run('polygon', { shapes: ['pentagon'], big: true }, [{ op: 'label', i: 0, text: 'pentagon' }]); ok('polygon big label', /font-size:22px/.test(r.html)); has('polygon big text', r, 'pentagon');
r = run('geoboard', { size: 6, big: true, bands: [{ pts: [[0, 0], [2, 0], [2, 2], [0, 2]], color: 'sun', name: 'a' }] }, [{ op: 'area', name: 'a' }]); has('geoboard big area', r, '4 square units'); ok('geoboard big width', P.geoboard.width(r.state || { n: 6, big: true, ar: { a: true } }) > 6 * 44 + 14 + 250);
r = run('unitline', { name: 'book', len: 8, lay: 'double' }, [{ op: 'count' }]); ok('unitline double has 4 units', (r.html.match(/data-part="u\d+"/g) || []).length === 4); r = run('unitline', { name: 'book', len: 8, lay: 'double' }, [{ op: 'lay', how: 'even' }]); ok('unitline double then even has 8', (r.html.match(/data-part="u\d+"/g) || []).length === 8); refuses('unitline double odd', () => run('unitline', { len: 7, lay: 'double' }));
r = run('dotplot', { min: 1, max: 5, counts: { 3: 2 }, big: true }); ok('dotplot big', /font-size:22px/.test(r.html) && /r="14"/.test(r.html));
r = run('graph', { bars: [{ label: 'Dogs', v: 4 }], max: 6, step: 1, big: true }); ok('graph big', /font-size:22px/.test(r.html));
