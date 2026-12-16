const { P, run, ok, has, refuses } = require('../test_math.js');
let r; const H = require('../test_math.js').H, HOLDS_ = (t, x) => H.HOLDS(t, x).ok;
// strategy
r = run('strategy', { a: 8, b: 5, how: 'maketen' }); ok('maketen 8+5', r.s.L.join('|') === '8 + 5|8 + 2 + 3|10 + 3|13', r.s.L);
r = run('strategy', { a: 28, b: 7, how: 'maketen' }); ok('maketen 28+7', r.s.L.join('|') === '28 + 7|28 + 2 + 5|30 + 5|35', r.s.L);
refuses('maketen on a ten', () => run('strategy', { a: 20, b: 5, how: 'maketen' })); refuses('maketen too small', () => run('strategy', { a: 8, b: 2, how: 'maketen' }));
r = run('strategy', { a: 6, b: 7, how: 'doubles' }); ok('near double', r.s.L.join('|') === '6 + 7|6 + 6 + 1|12 + 1|13', r.s.L);
r = run('strategy', { a: 9, b: 9, how: 'doubles' }); ok('double', r.s.L[r.s.L.length - 1] === '18');
r = run('strategy', { a: 47, b: 26, how: 'tens' }); ok('tens add', r.s.L.join('|') === '47 + 26|40 + 20 + 7 + 6|60 + 13|73', r.s.L);
r = run('strategy', { a: 73, b: 26, sign: '−', how: 'tens' }); ok('tens subtract', r.s.L.join('|') === '73 − 26|73 − 20 − 6|53 − 6|47', r.s.L);
r = run('strategy', { a: 45, b: 29, how: 'round' }); ok('round add', r.s.L.join('|') === '45 + 29|45 + 30 − 1|75 − 1|74', r.s.L);
r = run('strategy', { a: 63, b: 28, sign: '-', how: 'round' }); ok('round subtract', r.s.L.join('|') === '63 − 28|63 − 30 + 2|33 + 2|35', r.s.L);
r = run('strategy', { a: 52, b: 37, sign: '−', how: 'countup' }); ok('count up', r.s.L.join('|') === '52 − 37|37 + 3 = 40|40 + 12 = 52|3 + 12 = 15|15', r.s.L);
r = run('strategy', { a: 50, b: 30, sign: '−', how: 'countup' }); ok('count up from a ten', r.s.L.join('|') === '50 − 30|30 + 20 = 50|20', r.s.L);
r = run('strategy', { a: 12, b: 9, sign: '−', how: 'countup' }); ok('count up short', r.s.L.join('|') === '12 − 9|9 + 1 = 10|10 + 2 = 12|1 + 2 = 3|3', r.s.L);
// every strategy's last line is the true answer
[[8, 5, '+', 'maketen'], [6, 8, '+', 'doubles'], [58, 37, '+', 'tens'], [91, 47, '−', 'tens'], [136, 48, '+', 'round'], [200, 67, '−', 'round'], [403, 268, '−', 'countup']].forEach((c) => { r = run('strategy', { a: c[0], b: c[1], sign: c[2], how: c[3] }); ok('strategy ' + c.join(' '), +r.s.L[r.s.L.length - 1] === (c[2] === '+' ? c[0] + c[1] : c[0] - c[1]), r.s.L); });
// leftover
r = run('leftover', { total: 23, size: 4, things: 'eggs', groups: 'boxes' }); ok('23/4', r.s.q === 5 && r.s.r === 3);
ok('full', P.leftover.says(r.s, 'full') === '5 boxes are full'); ok('needed', P.leftover.says(r.s, 'needed') === '6 boxes hold them all'); ok('left', P.leftover.says(r.s, 'left') === '3 eggs are left over'); ok('share', P.leftover.says(r.s, 'share') === '5 3/4 each');
r = run('leftover', { total: 9, size: 8, things: 'children', groups: 'buses', thing: 'child', group: 'bus' }); ok('one bus', P.leftover.says(r.s, 'full') === '1 bus is full' && P.leftover.says(r.s, 'left') === '1 child is left over' && P.leftover.says(r.s, 'needed') === '2 buses hold them all', [P.leftover.says(r.s, 'full'), P.leftover.says(r.s, 'left')]);
r = run('leftover', { total: 12, size: 4 }); ok('no remainder', P.leftover.says(r.s, 'needed') === '3 groups hold them all' && P.leftover.says(r.s, 'share') === '3 each');
r = run('leftover', { total: 14, size: 4 }); ok('share reduces', P.leftover.says(r.s, 'share') === '3 1/2 each');
// divisible
const dv = (n, b) => P.divisible.why(n, b)[0];
[2, 3, 4, 5, 6, 9, 10].forEach((b) => { let good = true; for (let n = 1; n <= 3000; n += 7) if (dv(n, b) !== (n % b === 0)) good = false; ok('divisible by ' + b + ' agrees with dividing', good); });
ok('471 by 3 reason', P.divisible.why(471, 3)[1] === '4 + 7 + 1 = 12, and 12 is in the 3s'); ok('471 by 9 reason', P.divisible.why(471, 9)[1] === '4 + 7 + 1 = 12, and 12 is not in the 9s'); ok('316 by 4', P.divisible.why(316, 4)[1] === 'the last two digits make 16, and 16 is in the 4s');
// signs
[[-3, -2, '×', 6], [3, -2, '×', -6], [-4, 5, '×', -20], [0, -7, '×', 0], [-12, 3, '÷', -4], [-12, -4, '÷', 3], [12, -6, '÷', -2]].forEach((c) => { r = run('signs', { a: c[0], b: c[1], sign: c[2] }); ok('signs ' + c.join(' '), r.s.v === c[3], r.s.v); });
r = run('signs', { a: -3, b: -2 }, [{ op: 'pattern' }, { op: 'rule' }, { op: 'answer' }]); has('pattern has the fact', r, '(−3) × (−2) = 6'); has('pattern steps', r, '(−3) × 2 = −6'); has('rule', r, 'same signs give a positive');
r = run('signs', { a: 4, b: -5 }, [{ op: 'pattern' }, { op: 'rule' }]); has('different signs', r, 'different signs give a negative'); has('pattern reaches b', r, '4 × (−5) = −20');
refuses('uneven division', () => run('signs', { a: 7, b: 2, sign: '÷' })); refuses('divide by zero', () => run('signs', { a: 6, b: 0, sign: '÷' }));
// properties
r = run('properties', { kind: 'group', sign: '+', a: 7, b: 8, c: 2 }); ok('associative both 17', r.s.L[2] === 17 && r.s.R[2] === 17);
r = run('properties', { kind: 'spread', a: 6, b: 10, c: 4 }, [{ op: 'other' }, { op: 'work' }]); ok('distributive both 84', r.s.L[2] === 84 && r.s.R[2] === 84); has('spread shows products', r, '60 + 24');
r = run('properties', { kind: 'swap', sign: '×', a: 3, b: 4 }); ok('swap 12', r.s.L[2] === 12 && r.s.R[2] === 12 && r.s.R[0] === '4 × 3');
r = run('properties', { kind: 'same', sign: '×', a: 9 }); ok('identity', r.s.L[0] === '9 × 1' && r.s.R[2] === 9); r = run('properties', { kind: 'zero', a: 9 }); ok('zero', r.s.L[2] === 0);
[['swap', '+'], ['swap', '×'], ['group', '+'], ['group', '×'], ['spread', '×']].forEach((k) => { for (let a = 1; a < 6; a++) { r = run('properties', { kind: k[0], sign: k[1], a: a * 1.5, b: a + 2, c: 7 - a }); ok('property sides match ' + k.join(), Math.abs(r.s.L[2] - r.s.R[2]) < 1e-9); } });
// threeforms
const tf = (v) => { const q = P.threeforms.read(v); return P.threeforms.forms(q[0], q[1]); };
ok('3/4', JSON.stringify(tf('3/4')) === JSON.stringify({ fraction: '3/4', decimal: '0.75', percent: '75%', stops: true }), tf('3/4'));
ok('0.75', tf('0.75').fraction === '3/4'); ok('75%', tf('75%').fraction === '3/4' && tf('75%').decimal === '0.75'); ok('12.5%', tf('12.5%').fraction === '1/8' && tf('12.5%').decimal === '0.125');
ok('1/3', tf('1/3').decimal === '0.333…' && tf('1/3').percent === 'about 33.3%', tf('1/3')); ok('2/3', tf('2/3').decimal === '0.667…' && tf('2/3').percent === 'about 66.7%', tf('2/3'));
ok('0.5', tf('0.5').fraction === '1/2' && tf('0.5').percent === '50%'); ok('5%', tf('5%').fraction === '1/20' && tf('5%').decimal === '0.05'); ok('1', tf('1').percent === '100%' && tf('1').fraction === '1/1'); ok('0.375', tf('0.375').fraction === '3/8' && tf('0.375').percent === '37.5%');
refuses('over one', () => run('threeforms', { value: '5/4' })); refuses('hide all', () => run('threeforms', { value: '1/2', hide: ['fraction', 'decimal'] }, [{ op: 'hide', form: 'percent' }]));
// repeating
const rp = (n, d) => { const W = P.repeating.work(n, d); return W.whole + '.' + W.digs.slice(0, W.start < 0 ? W.digs.length : W.start).join('') + (W.start >= 0 ? '(' + W.digs.slice(W.start).join('') + ')' : ''); };
ok('1/3', rp(1, 3) === '0.(3)', rp(1, 3)); ok('5/6', rp(5, 6) === '0.8(3)', rp(5, 6)); ok('1/7', rp(1, 7) === '0.(142857)', rp(1, 7)); ok('3/8', rp(3, 8) === '0.375', rp(3, 8)); ok('7/12', rp(7, 12) === '0.58(3)', rp(7, 12)); ok('22/7', rp(22, 7) === '3.(142857)', rp(22, 7)); ok('1/11', rp(1, 11) === '0.(09)', rp(1, 11)); ok('5/4', rp(5, 4) === '1.25', rp(5, 4)); ok('1/6', rp(1, 6) === '0.1(6)', rp(1, 6));
for (let d = 2; d <= 40; d++) for (let n = 1; n < d; n += 3) { const W = P.repeating.work(n, d); let v = W.whole, digs = W.digs.slice(); if (W.start >= 0) for (let k = 0; k < 14; k++) digs = digs.concat(W.digs.slice(W.start)); digs.forEach((g, i) => { v += g / Math.pow(10, i + 1); }); if (Math.abs(v - n / d) > 1e-6) ok('repeating value ' + n + '/' + d, false, v); } ok('repeating digits match the true value for bottoms 2 to 40', true);
refuses('bar on a stopping decimal', () => run('repeating', { n: 1, d: 4 }, [{ op: 'bar' }])); refuses('too long', () => run('repeating', { n: 1, d: 97 }));
// percentchange
r = run('percentchange', { from: 40, to: 50 }); ok('40 to 50', r.s.ch === 10 && Math.abs(r.s.pc - 25) < 1e-9 && P.percentchange.pct(r.s) === '25%');
r = run('percentchange', { from: 80, to: 60 }, [{ op: 'change' }, { op: 'percent' }]); ok('80 to 60', r.s.ch === -20 && P.percentchange.pct(r.s) === '25%'); has('says less', r, '20 out of 80 is 25% less');
r = run('percentchange', { from: 30, to: 40 }); ok('about', P.percentchange.pct(r.s) === 'about 33.3%', P.percentchange.pct(r.s));
r = run('percentchange', { from: 60, percent: -15 }); ok('from percent', r.s.to === 51 && r.s.ch === -9); r = run('percentchange', { from: 20, percent: 150 }); ok('150% more', r.s.to === 50);
// absvalue
r = run('absvalue', { a: -5, b: 3 }, [{ op: 'distance', of: 'a' }, { op: 'distance', of: 'b' }, { op: 'compare' }]); has('abs -5', r, '|−5| = 5'); has('farther', r, '−5 is farther from zero'); has('greater', r, '3 is the greater number');
r = run('absvalue', { a: -4, b: 4 }, [{ op: 'compare' }]); has('same distance', r, '−4 and 4 are the same distance from zero'); has('greater 4', r, '4 is the greater number');
r = run('absvalue', { a: -2, b: -7 }, [{ op: 'compare' }]); has('-7 farther', r, '−7 is farther from zero'); has('-2 greater', r, '−2 is the greater number'); ok('indexOf', P.absvalue.indexOf(r.s, -7) === 3 && P.absvalue.indexOf(r.s, 0) === 10);
// exprparts
r = run('exprparts', { expr: '3x + y − 7' }); ok('terms', r.s.T.map((t) => t.c + '|' + t.v).join(' ') === '3|x 1|y -7|', r.s.T);
r = run('exprparts', { expr: '-x^2 + 4x - 0.5' }); ok('terms 2', r.s.T.map((t) => t.c + '|' + t.v).join(' ') === '-1|x² 4|x -0.5|', r.s.T); r = run('exprparts', { expr: '3x + y − 7' }, [{ op: 'count' }]); has('count', r, '3 terms');
// checksolution
r = run('checksolution', { sentence: '2x + 3 = 11' }, [{ op: 'try', x: 3 }, { op: 'try', x: 4 }]); has('x=3', r, '9 = 11'); has('x=4 true', r, '11 = 11'); ok('truth', HOLDS_('2x + 3 = 11', 4) && !HOLDS_('2x + 3 = 11', 3));
r = run('checksolution', { sentence: 'x + 4 > 9' }, [{ op: 'try', x: 5 }, { op: 'try', x: 6 }, { op: 'try', x: -2 }]); has('5 not > ', r, '9 &gt; 9 not true'); has('6 is', r, '10 &gt; 9 true'); ok('ineq', !HOLDS_('x + 4 > 9', 5) && HOLDS_('x + 4 > 9', 6) && HOLDS_('x + 4 ≥ 9', 5) && HOLDS_('3x ≤ 12', 4) && !HOLDS_('3x < 12', 4) && HOLDS_('x^2 = 9', -3) && HOLDS_('2(x + 1) = 8', 3));
ok('substitution text', P.checksolution.put('2x + 3', 4) === '2 × 4 + 3' && P.checksolution.put('x - 5', -2) === '(−2) − 5' && P.checksolution.put('3x', -2) === '3 × (−2)', P.checksolution.put('x - 5', -2));
// stepcheck
ok('holds', P.stepcheck.holds('47 − 20 = 27') && !P.stepcheck.holds('27 + 1 = 29') && P.stepcheck.holds('47 − 19 = 47 − 20 + 1') && P.stepcheck.holds('3 × 4 = 6 + 6 = 12') && !P.stepcheck.holds('3 × 4 = 6 + 6 = 13') && P.stepcheck.holds('1,000 ÷ 8 = 125') && P.stepcheck.holds('0.5 + 0.25 = 0.75') && P.stepcheck.holds('7 > 5') && !P.stepcheck.holds('3 > 5') && P.stepcheck.holds('2^3 = 8'));
r = run('stepcheck', { lines: ['47 − 19 = 47 − 20 + 1', '47 − 20 = 27', '27 + 1 = 29'] }); ok('first slip is line 2', P.stepcheck.first(r.s) === 2); r = run('stepcheck', { lines: ['47 − 19 = 47 − 20 + 1', '47 − 20 = 27', '27 + 1 = 29'] }, [{ op: 'all' }]); has('flag', r, 'look again');
r = run('stepcheck', { lines: ['6 × 7 = 42', '42 + 8 = 50'] }, [{ op: 'all' }]); ok('no slip', P.stepcheck.first(r.s) === -1 && r.text.indexOf('look again') < 0); refuses('not a sentence', () => run('stepcheck', { lines: ['hello', '2 + 2 = 4'] }));
r = run('checksolution', { sentence: 'x - 2 < 3' }, [{ op: 'try', x: 4 }]); ok('a < sign is escaped in the drawing', r.html.indexOf(' < ') < 0 && r.html.indexOf('&lt;') > 0);
// tape and wordproblem big
r = run('tape', { big: true, bars: [{ segs: [{ w: 35, t: '35 girls' }, { w: 27, t: '?' }], total: '62 kids' }] }, [{ op: 'seg', bar: 0, i: 1, t: '27' }]); ok('tape big is narrower', P.tape.width(r.s) === 470 && P.tape.width(run('tape', {}).s) === 560); has('tape big text', r, '27'); ok('tape big bars taller', r.html.indexOf('height="58"') > 0 && r.html.indexOf('kt dk b') > 0);
r = run('wordproblem', { big: true, text: 'Tia had 24 beads. She got 18 more. How many now?' }, [{ op: 'plan', steps: ['24 + 18 = 42'] }]); ok('wordproblem big', P.wordproblem.width(r.s) === 500 && r.html.indexOf('wpbg') > 0 && r.html.indexOf('wplg') > 0); ok('wordproblem plain kept', run('wordproblem', { text: 'Sam has 3.' }).html.indexOf('wpbg') < 0);
r = run('oddeven', { n: 13, big: true }, [{ op: 'pair' }, { op: 'verdict' }]); ok('oddeven big', P.oddeven.width(r.s) === 440 && r.html.indexOf('kt sun b') > 0 && r.text.indexOf('13 is odd') >= 0); ok('oddeven plain kept', P.oddeven.width(run('oddeven', { n: 13 }).s) === 304);
r = run('write', { lines: ['b[a]l', 'She runs [b].', '[c] raining.'] }, [{ op: 'fill', slot: 'a', value: 'oi' }, { op: 'fill', slot: 'b', value: 'quickly' }]); ok('write glued blanks', P.write.slots(r.s).join() === 'a,b,c' && r.text.replace(/\s+/g, '').indexOf('boil') >= 0 && r.text.indexOf('quickly') >= 0 && r.html.indexOf('wglue') > 0); ok('write plain blank kept', P.write.slots(run('write', { lines: ['He [a] fast.', '3 + ? = 5'] }).s).join() === 'a,q1_2');
r = run('pronouns', { big: true, rows: ['I', 'he', 'we', 'they'], cols: ['gets', 'self'] }, [{ op: 'light', row: 'he', col: 'self' }]); ok('pronouns big', P.pronouns.width(r.s) === 420 && r.text.indexOf('himself') >= 0 && r.html.indexOf('height="46"') > 0); ok('pronouns plain kept', P.pronouns.width(run('pronouns', {}).s) === 640);
r = run('write', { lines: ['He built it all by [a].'] }); const w0 = P.write.width(r.s); P.write.fill(r.s, 'a', 'himself'); ok('write grows with its fill', P.write.width(r.s) > w0);
r = run('collective', { group: 'flock', of: 'birds', n: 6, big: true }, [{ op: 'gather' }, { op: 'one' }]); ok('collective big', P.collective.width(r.s) === 440 && r.text.indexOf('one flock of birds') >= 0 && r.text.indexOf('a flock is one group') >= 0); ok('collective plain kept', P.collective.width(run('collective', {}).s) === 600);
r = run('collective', { group: 'school', of: 'fish', big: true }, [{ op: 'ask' }]); P.collective.fill(r.s, 'group', 'school'); ok('collective big fill', P.collective.draw(r.s).indexOf('school') > 0);
r = run('combine', { a: 'It rained.', b: 'We stayed in.', joiners: ['so', 'but'], big: true }, [{ op: 'join', with: 'so' }]); ok('combine big', P.combine.width(r.s) === 470 && r.html.indexOf('cbnbig') > 0 && r.text.indexOf('stayed in') >= 0); ok('combine plain kept', P.combine.width(run('combine', {}).s) === 640);
r = run('proofread', { text: 'we went to florida on thanksgiving.', big: true }, [{ op: 'fix', i: 0, kind: 'capital' }, { op: 'clean' }]); ok('proofread big', P.proofread.width(r.s) === 470 && r.html.indexOf('prdbig') > 0 && r.text.indexOf('We went to') >= 0); ok('proofread plain kept', P.proofread.width(run('proofread', {}).s) === 640);
r = run('shades', { words: ['toss', 'throw', 'hurl'], ends: ['a little', 'a lot'], big: true }); ok('shades big', r.html.indexOf('sdbig') > 0 && P.shades.width(r.s) > P.shades.width(run('shades', { words: ['toss', 'throw', 'hurl'] }).s) && r.html.indexOf('font-size:30px') > 0);
r = run('swapword', { text: 'It was a good movie.', spot: 3, options: ['funny', 'exciting'], big: true }, [{ op: 'pick', i: 2 }]); ok('swapword big', P.swapword.width(r.s) === 500 && r.html.indexOf('swpbig') > 0 && r.text.indexOf('exciting') >= 0); ok('swapword plain kept', P.swapword.width(run('swapword', { text: 'It was a good movie.', spot: 3, options: ['funny', 'exciting'] }).s) === 640);
r = run('howto', { title: 'How to Plant a Seed', steps: ['Fill a pot.', 'Push the seed in.'], big: true }, [{ op: 'tick', i: 0 }]); ok('howto big', P.howto.width(r.s) === 500 && r.html.indexOf('hwtbig') > 0); ok('howto plain kept', P.howto.width(run('howto', {}).s) === 620);
r = run('poem', { lines: ['Silly Sam sang songs.'], size: 'huge' }); ok('poem huge', r.html.indexOf('huge') > 0 && P.poem.width(r.s) > P.poem.width(run('poem', { lines: ['Silly Sam sang songs.'] }).s));
r = run('keyboard', {}, [{ op: 'press', keys: 'delete' }]); ok('keyboard delete key', r.html.indexOf('data-part="delete"') > 0 && r.s.on['\u232b'] === true && P.keyboard.indexOf(r.s, 'delete') === 32 && P.keyboard.indexOf(r.s, 'shift') === 31);

r = run('clock', { h: 4, m: 37 }); ok('clock: a mark for every minute', (r.html.match(/stroke-linecap="round"\/>/g) || []).length >= 62);

r = run('dotplot', { min: 0, max: 1, step: '1/4', counts: { '1/2': 2, '1/4': 1 }, lowest: true }); ok('dotplot lowest terms', P.dotplot.lab(r.s, 2) === '1/2' && P.dotplot.lab(r.s, 3) === '3/4'); ok('dotplot quarters kept', P.dotplot.lab(run('dotplot', { min: 0, max: 1, step: '1/4' }).s, 2) === '2/4');
r = run('cover', { w: 4, h: 2, tiles: [[0, 0], [0.5, 0], [2, 0], [3, 0], [0, 1]] }, [{ op: 'show', what: 'overlaps' }]); ok('cover overlaps', r.html.indexOf('data-part="overlaps"><rect') > 0 && !P.cover.perfect(r.s));
r = run('cover', { w: 4, h: 2, tiles: [[0, 0], [2, 0]] }, [{ op: 'show', what: 'gaps' }]); ok('cover gaps', r.html.indexOf('data-part="gaps"><rect') > 0);
r = run('cover', { w: 4, h: 2, tiles: [[0.5, 0]] }, [{ op: 'snap' }, { op: 'count' }]); ok('cover snap and count', r.s.tiles.length === 8 && P.cover.perfect(r.s) && r.text.indexOf('8 square units') >= 0);
r = run('cover', { w: 3, h: 2, tiles: [[0, 0], [0.5, 1]] }, [{ op: 'count' }]); ok('cover count says tiles when not a cover', r.text.indexOf('2 tiles') >= 0);
refuses('cover too wide', () => run('cover', { w: 9, h: 2 }));
r = run('graph', { bars: [{ label: 'A', v: 20 }, { label: 'B', v: 5 }], max: 30, step: 5, blocks: true }); ok('graph blocks', (r.html.match(/stroke="#054a29" stroke-width="3"/g) || []).length === 3); ok('graph plain has no blocks', (run('graph', { bars: [{ label: 'A', v: 20 }], max: 30, step: 5 }).html.match(/stroke="#054a29"/g) || []).length === 0);
r = run('write', { lines: ['1/2, 3/4, 1/4'] }); ok('write stacks a fraction before a comma', (r.html.match(/class="fr"/g) || []).length === 3 && r.text.indexOf(',') > 0);
r = run('perimeter', { kind: 'rect', w: 6, h: 4, unit: 'cm', big: true }, [{ op: 'all' }]); ok('perimeter big', r.html.indexOf('font-size:28px') > 0 && r.text.indexOf('6 + 4 + 6 + 4 = 20 cm') >= 0); ok('perimeter plain kept', run('perimeter', { kind: 'rect', w: 6, h: 4 }).html.indexOf('font-size:28px') < 0);
r = run('numberline', { min: 0, max: 2, step: '1/4', labels: 'wholes' }); ok('numberline wholes labels', (r.html.match(/class="nlt"/g) || []).length === 3 && r.text.indexOf(' 1 ') >= 0);
{ const n = (k) => P.symlines.sym(run('symlines', { kind: k }).s).length; ok('symlines counts', n('square') === 4 && n('rectangle') === 2 && n('parallelogram') === 0 && n('triangle') === 3 && n('hexagon') === 6 && n('isosceles') === 1 && n('rhombus') === 2 && n('kite') === 1 && n('trapezoid') === 1 && n('pentagon') === 5 && n('octagon') === 8); }
r = run('symlines', { kind: 'rectangle', lines: ['v', 'd1'] }, [{ op: 'fold', at: 'd1' }]); ok('symlines rectangle diagonal does not fit', r.text.indexOf('don') >= 0 && r.s.lines.length === 2);
r = run('symlines', { kind: 'square' }, [{ op: 'fold', at: 'd1' }]); ok('symlines square diagonal fits', r.text.indexOf('the halves match') >= 0);
r = run('symlines', { kind: 'square' }, [{ op: 'all' }]); ok('symlines all writes the count', r.text.indexOf('4 lines of symmetry') >= 0);
refuses('symlines bad kind', () => run('symlines', { kind: 'blob' }));
// linekinds
r = run('linekinds', { figures: ['point', 'segment', 'ray', 'line'] }, [{ op: 'name' }]); ok('linekinds names', r.text.indexOf('line segment') >= 0 && r.text.indexOf('ray') >= 0 && r.text.indexOf('point') >= 0);
r = run('linekinds', { figures: ['segment', 'ray'] }, [{ op: 'symbol' }]); ok('linekinds letters run on', r.text.indexOf('segment AB') >= 0 && r.text.indexOf('ray CD') >= 0);
r = run('linekinds', { figures: [{ kind: 'ray', ends: ['P', 'Q'] }] }, [{ op: 'symbol', i: 0 }]); ok('linekinds own letters', r.text.indexOf('ray PQ') >= 0);
{ const s = run('linekinds', { figures: ['point', 'segment', 'ray', 'line'] }).s; ok('linekinds letter counts', s.figs[0].ends.length === 1 && s.figs[1].ends.length === 2 && s.figs[3].ends.length === 2); }
refuses('linekinds bad kind', () => run('linekinds', { figures: ['circle'] }));
refuses('linekinds too many', () => run('linekinds', { figures: ['point', 'point', 'point', 'point', 'point'] }));
refuses('linekinds point needs one letter', () => run('linekinds', { figures: [{ kind: 'point', ends: ['A', 'B'] }] }));

// elapsed: hide keeps the end time a question until the last jump lands
{ let r = run('elapsed', { from: '2:30', to: '4:15', hide: true }, []);
  ok('elapsed hide: end is a ?', r.html.includes('>?<') && !r.html.includes('4:15'));
  r = run('elapsed', { from: '2:30', to: '4:15', hide: true }, [{ op: 'hop' }, { op: 'hop' }]);
  ok('elapsed hide: still hidden before the last jump', !r.html.includes('4:15'));
  r = run('elapsed', { from: '2:30', to: '4:15', hide: true }, [{ op: 'all' }]);
  ok('elapsed hide: shown after the last jump', r.html.includes('4:15'));
  r = run('elapsed', { from: '2:30', to: '4:15' }, []);
  ok('elapsed: end shown when not hidden', r.html.includes('4:15'));
  ok('elapsed: friendly jumps 30 min, 1 hr, 15 min', JSON.stringify(r.s.hops.map((h) => h.t)) === JSON.stringify(['+ 30 min', '+ 1 hr', '+ 15 min'])); }

// angle v2: two scales, reading the ray, labelled parts and the sum line
{ let r = run('angle', { deg: 60, protractor: 'two' }, []);
  ok('angle two scales: outside 180 and inside 0 sit at the right', r.text.includes('180') && r.text.includes(' 0 '));
  r = run('angle', { deg: 60, protractor: 'two' }, [{ op: 'read', pick: 'in' }]);
  ok('angle read: both numbers at the ray', r.html.includes('data-part="read"') && /\b60\b/.test(r.text) && /\b120\b/.test(r.text));
  r = run('angle', { deg: 75 }, [{ op: 'split', deg: 30, labels: true }, { op: 'sum' }]);
  ok('angle split labels: 30° and 45°', r.text.includes('30°') && r.text.includes('45°'));
  ok('angle sum: 30° + 45° = 75°', r.text.includes('30° + 45° = 75°'));
  r = run('angle', { deg: 75, label: 'deg' }, [{ op: 'sum' }]);
  ok('angle sum without a split', r.text.includes('75°'));
  refuses('angle read needs the protractor', () => run('angle', { deg: 60 }, [{ op: 'read' }]));
  refuses('angle read out needs two scales', () => run('angle', { deg: 60, protractor: true }, [{ op: 'read', pick: 'out' }]));
  r = run('angle', { deg: 60, protractor: true, label: 'deg' }, []);
  ok('angle one scale still works', r.text.includes('60°')); }

// anglecompare
{ let r = run('anglecompare', { angles: [{ deg: 40, len: 'long' }, { deg: 100, len: 'short' }] }, []);
  ok('anglecompare: names A and B', r.text.includes('A') && r.text.includes('B'));
  r = run('anglecompare', { angles: [{ deg: 40, len: 'long' }, { deg: 100, len: 'short' }] }, [{ op: 'stretch', i: 0, len: 'short' }]);
  ok('anglecompare: stretch keeps the opening', r.s.angs[0].d === 40 && r.s.angs[0].f === 0.42);
  r = run('anglecompare', { angles: [{ deg: 40, len: 'long' }, { deg: 100, len: 'short' }] }, [{ op: 'stack' }]);
  ok('anglecompare: stack draws both on one corner', r.s.stack && (r.html.match(/<circle/g) || []).length === 1);
  refuses('anglecompare: wide angle with long sides', () => run('anglecompare', { angles: [{ deg: 40 }, { deg: 140, len: 'long' }] }, []));
  refuses('anglecompare: needs two angles', () => run('anglecompare', { angles: [{ deg: 40 }] }, []));
  refuses('anglecompare: stretch too long for a wide angle', () => run('anglecompare', { angles: [{ deg: 40 }, { deg: 130, len: 'short' }] }, [{ op: 'stretch', i: 1, len: 'long' }])); }

// pie: wholes of different sizes
{ let r = run('pie', { pies: [{ parts: 2, shaded: 1, label: 'Jo', size: 0.5 }, { parts: 3, shaded: 1, label: 'Lee' }] }, []);
  ok('pie size: the small whole is smaller', r.s.pies[0].size === 0.5 && r.s.pies[1].size === 1);
  ok('pie size: both labels drawn', r.text.includes('Jo') && r.text.includes('Lee'));
  refuses('pie size: too small', () => run('pie', { pies: [{ parts: 2, size: 0.2 }] }, [])); }

// adjorder shows US spelling and takes either spelling in
{ let r = run('adjorder', { words: [{ w: 'red', kind: 'color' }, { w: 'small', kind: 'size' }], noun: 'bag', first: 'a' }, [{ op: 'kinds' }]);
  ok('adjorder: the label reads color', r.text.includes('color') && !r.text.includes('colour')); }

// big print for commas and dialogue
{ let r = run('commas', { job: 'joined', parts: ['I wanted to play', 'but', 'it was raining'], big: true }, []);
  ok('commas big', r.html.includes('cma big'));
  r = run('dialogue', { speaker: 'Jo', said: 'said', words: 'I love it', big: true }, []);
  ok('dialogue big', r.html.includes('dlg big'));
  r = run('dialogue', { speaker: 'Jo', said: 'said', words: 'I love it' }, []);
  ok('dialogue default stays small', !r.html.includes('dlg big')); }

// contextclue big print
{ const r = run('contextclue', { text: 'The arid desert gets almost no rain.', word: 'arid', clues: [[4, 6]], kind: 'hint', big: true }, [{ op: 'clue' }, { op: 'fill', value: 'very dry' }]);
  ok('contextclue big adds the big class', r.html.includes('ctxbig'));
  ok('contextclue big keeps the meaning', r.text.includes('very dry'));
  const p = run('contextclue', { text: 'The arid desert gets almost no rain.', word: 'arid', clues: [[4, 6]], kind: 'hint' }, []);
  ok('contextclue without big has no big class', !p.html.includes('ctxbig')); }

// figure big print
{ const r = run('figure', { text: 'Her smile was as bright as the sun.', says: 'Her smile shone like real sunlight', means: 'Her smile was big and happy', kind: 'simile', big: true }, [{ op: 'says' }, { op: 'means' }]);
  ok('figure big adds the big class', r.html.includes('figbig'));
  ok('figure big keeps both sides', r.text.includes('real sunlight') && r.text.includes('big and happy'));
  ok('figure without big has no big class', !run('figure', { text: 'Time flies.' }, []).html.includes('figbig')); }

// dictionary big print
{ const r = run('dictionary', { word: 'minute', meanings: ['MIN-it: 60 seconds', 'my-NOOT: very, very small'], big: true }, [{ op: 'color', meaning: 2 }]);
  ok('dictionary big adds the big class', r.html.includes('dybig'));
  ok('dictionary big keeps the meanings', r.text.includes('60 seconds') && r.text.includes('very, very small'));
  ok('dictionary without big has no big class', !run('dictionary', { word: 'bat', meanings: ['a stick'] }, []).html.includes('dybig')); }

// passage big print
{ const r = run('passage', { title: 'Rivers of ice', paragraphs: ['Glaciers are giant sheets of ice.', 'They carve deep valleys.'], big: true }, [{ op: 'highlight', match: 'They carve', style: 'hl' }]);
  ok('passage big adds the big class', r.html.includes('pabig'));
  ok('passage big keeps the words', r.text.includes('carve deep valleys'));
  ok('passage without big has no big class', !run('passage', { paragraphs: ['One. Two.'] }, []).html.includes('pabig')); }

// script big print
{ const r = run('script', { title: 'The cabin', lines: [{ who: 'MIA', t: 'Did you hear that?', note: 'whispering' }, { who: 'JAY', t: 'It is the wind.' }], big: true }, [{ op: 'highlight', line: 0, part: 'line' }]);
  ok('script big adds the big class', r.html.includes('scbig'));
  ok('script big keeps the lines', r.text.includes('Did you hear that?') && r.text.includes('whispering'));
  ok('script without big has no big class', !run('script', { lines: [{ who: 'A', t: 'Hi.' }] }, []).html.includes('scbig')); }

// argument: a lit evidence box must use the sun style (its own background rule came later and won)
{ const fs = require('fs'), src = fs.readFileSync(__dirname + '/../pieces/argument.js', 'utf8');
  ok('argument lit evidence box overrides the evidence background', src.includes('.argb.arge.argo'));
  const r = run('argument', { claim: 'Recycling helps', reasons: [{ t: 'less trash', ev: ['trash cut in half'] }] }, [{ op: 'color', slot: 'e0_0' }]);
  ok('argument color lights the evidence box', /arge[^"]*argo|argo[^"]*arge/.test(r.html)); }

// write: a long line widens the board (the player scales it to fit) instead of spilling past a 960 px cap
{ const r = run('write', { lines: ['Sharks have skeletons'] }, [{ op: 'line', text: 'Cartilage is the bendy stuff in your ears.' }]);
  ok('write grows past 960 for a long line', P.write.width(r.s) > 960);
  refuses('write refuses a line wider than the board', () => run('write', { lines: ['x'.repeat(80)] })); ok('write: 48 letters still fit', P.write.width(run('write', { lines: ['x'.repeat(47)] }).s) <= 1500); }

// coordgrid big print: axis numbers and labels at full size
{ const small = run('coordgrid', { xmax: 6, ymax: 6 }, [{ op: 'point', x: 3, y: 5, label: '(3, 5)' }]), big = run('coordgrid', { xmax: 6, ymax: 6, big: true }, [{ op: 'point', x: 3, y: 5, label: '(3, 5)' }]);
  ok('coordgrid small numbers are xs', small.html.includes('kt xs'));
  ok('coordgrid big drops the xs numbers', !/class="kt xs"[^>]*>3</.test(big.html) && big.html.includes('(3, 5)'));
  ok('coordgrid big keeps the width', P.coordgrid.width(big.s) === P.coordgrid.width(small.s)); }

// coordgrid: a point label near the right edge goes on the left of the point
{ const r = run('coordgrid', { xmax: 6, ymax: 6, big: true }, [{ op: 'point', x: 6, y: 3, label: '(6, 3)' }, { op: 'point', x: 1, y: 3, label: '(1, 3)' }]);
  ok('coordgrid edge label anchors right', /class="kt r"[^>]*>\(6, 3\)/.test(r.html));
  ok('coordgrid inner label anchors left', /class="kt l"[^>]*>\(1, 3\)/.test(r.html)); }

// solid: a small box gets bigger cubes (up to 64), a big one is unchanged
{ ok('solid unit cube draws big', P.solid.u(run('solid', { l: 1, w: 1, h: 1 }).s) === 64);
  ok('solid 5 by 4 by 6 still fits', P.solid.u(run('solid', { l: 5, w: 4, h: 6 }).s) < 40); }

// twobox: an L of two boxes, lift, shade, counts and total
{ const r = run('twobox', { a: [4, 3, 2], b: [2, 3, 2] }, [{ op: 'shade' }, { op: 'apart' }, { op: 'dims' }, { op: 'count' }]);
  ok('twobox value is both boxes', P.twobox.value(r.s) === 36);
  ok('twobox counts show 24 and 12', /24/.test(r.text) && /12/.test(r.text));
  ok('twobox dims show each box', r.text.indexOf('4 × 3 × 2') >= 0 && r.text.indexOf('2 × 3 × 2') >= 0);
  ok('twobox top box shaded lime', r.html.indexOf('#b7ce63') >= 0);
  const t = run('twobox', { a: [5, 2, 2], b: [3, 2, 2] }, [{ op: 'total' }]);
  ok('twobox total line', t.text.indexOf('20 + 12 = 32') >= 0);
  let bad = false; try { run('twobox', { a: [2, 2, 2], b: [3, 2, 2] }, []); } catch (e) { bad = true; }
  ok('twobox refuses a top box longer than the bottom', bad); }

// pvshift writes its number with commas
{ const r = run('pvshift', { n: '47' }, [{ op: 'times', by: 1000 }]);
  ok('pvshift shows 47,000 with a comma', r.text.indexOf('47,000') >= 0);
  const d = run('pvshift', { n: '45.6' }, [{ op: 'divide', by: 100 }]);
  ok('pvshift shows 0.456', d.text.indexOf('0.456') >= 0); }

// fracdivide takes up to 6 wholes and 24 pieces
{ const r = run('fracdivide', { a: '4', b: '1/5' }, [{ op: 'cut' }, { op: 'count' }, { op: 'write' }]);
  ok('fracdivide 4 ÷ 1/5 is 20', r.text.indexOf('20') >= 0 && r.html.split('data-k="pc').length - 1 === 20);
  const t = run('fracdivide', { a: '6', b: '1/3' }, [{ op: 'cut' }, { op: 'write' }]);
  ok('fracdivide 6 ÷ 1/3 is 18', t.html.split('data-k="pc').length - 1 === 18);
  let bad = false; try { run('fracdivide', { a: '6', b: '1/5' }, []); } catch (e) { bad = true; }
  ok('fracdivide refuses 30 pieces', bad); }

// simplify: square brackets work like parentheses
{ const r = run('simplify', { expr: '2 × [ 5 + ( 9 − 3 ) ]' }, [{ op: 'all' }]);
  ok('simplify brackets give 22', /22/.test(r.text)); }
{ const r = run('simplify', { expr: '{ 2 + [ 3 × ( 4 − 1 ) ] } ÷ 11' }, [{ op: 'all' }]);
  ok('simplify braces give 1', r.s.rows[r.s.rows.length - 1].join(' ') === '1', r.s.rows.map((x) => x.join(' ')));
  ok('simplify brackets go in order', r.s.rows[1].join(' ') === '{ 2 + [ 3 × 3 ] } ÷ 11', r.s.rows[1].join(' '));
  refuses('simplify refuses mixed brackets', () => run('simplify', { expr: '( 2 + 3 ] × 4' }, [{ op: 'all' }])); }
{ const r = run('simplify', { expr: '( 4 + 6 ) × 3' }, [{ op: 'all' }]);
  ok('simplify round brackets still work', r.s.rows.map((x) => x.join(' ')).join('|') === '( 4 + 6 ) × 3|10 × 3|30', r.s.rows.map((x) => x.join(' '))); }

// coordgrid ystep: y counts by a bigger step than x
{ const r = run('coordgrid', { xmin: 0, xmax: 9, ymin: 0, ymax: 18, step: 1, ystep: 2 }, [{ op: 'point', x: 6, y: 12, name: 'p' }]);
  const g = P.coordgrid.geo(r.s);
  ok('coordgrid ystep makes 9 by 9 cells', g.nx === 9 && g.ny === 9, [g.nx, g.ny]);
  ok('coordgrid ystep puts (6, 12) in the right spot', Math.abs(g.X(6) - (40 + 6 * g.u)) < 0.2 && Math.abs(g.Y(12) - (12 + 3 * g.u)) < 0.2);
  ok('coordgrid ystep labels 18', /18/.test(r.text));
  const t = run('coordgrid', { xmax: 4, ymax: 4 }, []);
  ok('coordgrid without ystep is unchanged', P.coordgrid.geo(t.s).ny === 4); }

// sharedoc: a shared page with a comment, edits, a reply and resolve
{ const base = { title: 'My Beach Day', lines: ['We got to the beach early.', 'The sand was hot.'], comment: { who: 'Sam', t: 'What did it smell like?', line: 0 } };
  const r = run('sharedoc', base, []);
  ok('sharedoc shows the comment and who wrote it', r.text.indexOf('What did it smell like?') >= 0 && r.text.indexOf('Sam') >= 0);
  ok('sharedoc tints the commented line', /shsdl shcm" data-part="l0"/.test(r.html));
  const e = run('sharedoc', base, [{ op: 'edit', i: 0, text: 'We got there early, and the air smelled salty.' }, { op: 'reply', text: 'Thanks! I added the salty air.' }, { op: 'resolve' }]);
  ok('sharedoc edit marks the changed line', /shsdl shch" data-part="l0"/.test(e.html) && e.text.indexOf('smelled salty') >= 0);
  ok('sharedoc reply and resolve show', e.text.indexOf('I added the salty air') >= 0 && e.text.indexOf('Resolved') >= 0 && /shdone/.test(e.html));
  const a = run('sharedoc', Object.assign({}, base, { comment: { who: 'Sam', t: 'Add more?', line: 1 } }), [{ op: 'add', text: 'A gull swooped low.', i: 0 }]);
  ok('sharedoc add keeps the comment on its line', a.s.cm.line === 2 && a.s.L[0].ch === true);
  refuses('sharedoc refuses a reply with no comment', () => run('sharedoc', { lines: ['One.', 'Two.'] }, [{ op: 'reply', text: 'Hi' }]));
  refuses('sharedoc refuses a comment on a missing line', () => run('sharedoc', { lines: ['One.', 'Two.'], comment: { t: 'Hm', line: 4 } }, []));
  refuses('sharedoc refuses one line', () => run('sharedoc', { lines: ['One.'] }, [])); }

// exponents print as raised numbers, not carets
{ const r = run('simplify', { expr: '2 + 3 ^ 2 × 4' }, [{ op: 'all' }]);
  ok('simplify 2 + 3^2 × 4 is 38', r.s.rows[r.s.rows.length - 1].join(' ') === '38');
  const f = run('simplify', { expr: '2 + 3 ^ 2 × 4' }, []);
  ok('simplify shows no caret', f.html.indexOf('^') < 0 && /sfpw[^>]*>2</.test(f.html));
  const g = run('formula', { formula: 'A = s ^ 2', values: { s: 6 } }, [{ op: 'sub' }]);
  ok('formula shows no caret', g.html.indexOf('^') < 0 && /fmpw[^>]*>2</.test(g.html)); }

// powers with a fraction base
{ const r = run('powers', { base: '1/2', exp: 3 }, [{ op: 'open' }, { op: 'value' }]);
  ok('powers (1/2)^3 is 1/8', P.powers.vtext(r.s) === '1/8' && Math.abs(P.powers.value(r.s) - 0.125) < 1e-12);
  ok('powers fraction base draws stacked fractions', (r.html.match(/class="fr"/g) || []).length === 5, r.html);
  const t = run('powers', { base: '2/3', exp: 2 }, [{ op: 'value' }]);
  ok('powers (2/3)^2 is 4/9', P.powers.vtext(t.s) === '4/9');
  ok('powers whole base still works', P.powers.value(run('powers', { base: 3, exp: 4 }, []).s) === 81);
  refuses('powers refuses (1/12)^6', () => run('powers', { base: '1/12', exp: 6 }, []));
  refuses('powers refuses a word base', () => run('powers', { base: 'x', exp: 2 }, [])); }

// wordmath: words to math, with the order flip shown
{ const less = { chunks: [{ t: '5', m: '5', at: 2 }, { t: 'less than', m: '−', at: 1 }, { t: 'y', m: 'y', at: 0 }] };
  const r = run('wordmath', less, [{ op: 'all' }, { op: 'write' }]);
  ok('wordmath 5 less than y is y − 5', P.wordmath.expr(r.s) === 'y − 5' && r.text.indexOf('y − 5') >= 0, P.wordmath.expr(r.s));
  const g = P.wordmath.lay(r.s);
  ok('wordmath lines cross for less than', g.tx[0] < g.tx[2] && g.mx[0].x > g.mx[2].x);
  const b = run('wordmath', less, [{ op: 'link', i: 2 }]);
  ok('wordmath hides math that is not joined', (b.html.match(/wmq/g) || []).length === 2);
  const k = run('wordmath', { chunks: [{ t: 'the product of 4 and n', m: '4n' }, { t: 'plus', m: '+' }, { t: '7', m: '7' }] }, [{ op: 'write' }]);
  ok('wordmath keeps order when at is left out', P.wordmath.expr(k.s) === '4n + 7');
  refuses('wordmath refuses a repeated place', () => run('wordmath', { chunks: [{ t: 'a', m: 'a', at: 0 }, { t: 'b', m: 'b', at: 0 }] }, []));
  refuses('wordmath refuses one chunk', () => run('wordmath', { chunks: [{ t: 'a', m: 'a' }] }, [])); }

// cubenet: folding a net like a rolling cube
{ const cross = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], row = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]];
  const a = run('cubenet', { squares: cross }, [{ op: 'fold' }]);
  ok('cubenet cross folds into a cube', P.cubenet.folds(a.s));
  ok('cubenet cross gives six different faces', new Set(Object.values(P.cubenet.roll(a.s).face)).size === 6);
  const b = run('cubenet', { squares: row }, [{ op: 'verdict' }]);
  ok('cubenet six in a row does not fold', !P.cubenet.folds(b.s) && /won.t fold/.test(b.text));
  ok('cubenet six in a row repeats bottom and right', JSON.stringify(row.map((q, i) => P.cubenet.roll(b.s).face[i])) === JSON.stringify(['bottom', 'right', 'top', 'left', 'bottom', 'right']), row.map((q, i) => P.cubenet.roll(b.s).face[i]));
  ok('cubenet 2 by 3 block does not fold', !P.cubenet.folds(run('cubenet', { squares: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] }, []).s));
  ok('cubenet stairs net folds', P.cubenet.folds(run('cubenet', { squares: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]] }, []).s));
  ok('cubenet 1-4-1 with offset folds', P.cubenet.folds(run('cubenet', { squares: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]] }, []).s));
  ok('cubenet fold n names only that many', (run('cubenet', { squares: cross }, [{ op: 'fold', n: 2 }]).html.match(/class="kt s dk"/g) || []).length === 2);
  refuses('cubenet refuses squares that do not touch', () => run('cubenet', { squares: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 2]] }, []));
  refuses('cubenet refuses five squares', () => run('cubenet', { squares: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]] }, [])); }

// doubleline: uneven numbers sit at their true places
{
  const r = run('doubleline', { top: { label: 'percent', values: ['0%', '10%', '30%', '100%'] }, bottom: { label: 'amount', values: [0, '?', 15, '?'] } }, []);
  const xs = [...r.html.matchAll(/data-part="tick\d+"><line x1="([\d.]+)"/g)].map((m) => +m[1]);
  ok('doubleline: 30% sits 30% of the way along', xs.length === 4 && Math.abs(xs[2] - (120 + 0.3 * 450)) < 0.5 && Math.abs(xs[1] - 165) < 0.5);
  const e = run('doubleline', { top: { label: 'a', values: [0, 1, 2, 3] }, bottom: { label: 'b', values: [0, 4, 8, 12] } }, []);
  const ex = [...e.html.matchAll(/data-part="tick\d+"><line x1="([\d.]+)"/g)].map((m) => +m[1]);
  ok('doubleline: even values stay evenly spaced', Math.abs(ex[1] - 270) < 0.5);
  const q = run('doubleline', { top: { label: 'a', values: ['?', 1, '?'] }, bottom: { label: 'b', values: [0, '?', 9] } }, []);
  ok('doubleline: blanks on both lines keep even spacing', q.html.includes('data-part="tick1"'));
  refuses('doubleline: refuses values that go down', () => run('doubleline', { top: { label: 'a', values: [0, 5, 3] }, bottom: { label: 'b', values: [0, 1, 2] } }, []));
  refuses('doubleline: refuses marks too close to read', () => run('doubleline', { top: { label: 'a', values: [0, 1, 2, 100] }, bottom: { label: 'b', values: [0, '?', '?', '?'] } }, []));
}

// histogram: point with also keeps both bars lit
{
  const r = run('histogram', { start: 0, size: 10, counts: [4, 6, 5, 3], max: 8, step: 2 }, [{ op: 'point', i: 2 }, { op: 'point', i: 3, also: true }]);
  ok('histogram: two bars lit', (r.html.match(/fill="#ffd45c"/g) || []).length === 2);
  const q = run('histogram', { start: 0, size: 10, counts: [4, 6, 5, 3], max: 8, step: 2 }, [{ op: 'point', i: 2 }, { op: 'point', i: 3 }]);
  ok('histogram: point alone moves the light', (q.html.match(/fill="#ffd45c"/g) || []).length === 1);
}

// aside: commas, parentheses and dashes round extra information
{
  const txt = (r) => r.text.replace(/\s+([,.)])/g, '$1').replace(/\(\s+/g, '(').trim();
  const a = run('aside', { before: 'My brother', aside: 'who is ten', after: 'loves chess' }, [{ op: 'punct', kind: 'comma' }]);
  ok('aside: commas on both sides', txt(a).includes('My brother, who is ten, loves chess.'));
  const b = run('aside', { before: 'I met Ana', aside: 'my cousin', after: '' }, [{ op: 'punct', kind: 'comma' }, { op: 'rule' }]);
  ok('aside: at the end, one comma then the stop', txt(b).includes('I met Ana, my cousin.') && b.text.includes('comma before it'));
  const c = run('aside', { before: 'The trip', aside: 'all three days', after: 'was fun' }, [{ op: 'punct', kind: 'paren' }]);
  ok('aside: parentheses', txt(c).includes('The trip (all three days) was fun.'));
  const d = run('aside', { before: 'The prize', aside: 'a gold cup', after: 'was mine' }, [{ op: 'punct', kind: 'dash' }]);
  ok('aside: dashes hug the words', d.html.includes('The prize</span><span class="asdmk" data-part="marks">—</span>'));
  const e = run('aside', { before: 'My brother', aside: 'who is ten', after: 'loves chess' }, [{ op: 'lift' }]);
  ok('aside: lift reads the sentence without the extra part', e.html.includes('Still a whole sentence') && e.html.includes('asdupx'));
  refuses('aside: refuses a missing extra part', () => run('aside', { before: 'My brother', aside: '', after: 'loves chess' }));
  refuses('aside: refuses an unknown mark', () => run('aside', { before: 'A', aside: 'B', after: 'C' }, [{ op: 'punct', kind: 'colon' }]));
}

// write: refuses a line too long for the board
refuses('write: refuses a line that runs off the board', () => run('write', { lines: ['The experiment was conducted carefully, and it was super awesome.'] }));
refuses('write: refuses an added line that runs off the board', () => run('write', { lines: ['ok'] }, [{ op: 'line', text: 'The experiment was conducted carefully, and it was super awesome.' }]));
ok('write: a long line is fine at small size', run('write', { lines: ['The experiment was conducted carefully, and it was great.'], size: 'small' }).html.length > 0);

// liketerms: fraction coefficients add exactly
{
  const r = run('liketerms', { terms: ['1/2a', '3', '3/2a'] }, [{ op: 'sort' }, { op: 'combine' }]);
  ok('liketerms: 1/2a + 3/2a = 2a', r.s.T.length === 2 && r.s.T[0].c === 2 && r.s.T[0].v === 'a' && r.s.T[1].c === 3, r.s.T);
  const q = run('liketerms', { terms: ['1/3x', '1/3x', '1/3x', '1'] }, [{ op: 'sort' }, { op: 'combine' }]);
  ok('liketerms: thirds add to exactly 1x', q.s.T[0].c === 1 && q.text.includes('x'), q.s.T);
  const h = run('liketerms', { terms: ['3/4x', '-1/4x'] }, [{ op: 'sort' }, { op: 'combine' }]);
  ok('liketerms: 3/4x - 1/4x shows 1/2 stacked', h.html.includes('<span class="fr"><b>1</b><b>2</b></span>x'));
  const w = run('liketerms', { terms: ['3x', '5', '-x', '2'] }, [{ op: 'sort' }, { op: 'combine' }]);
  ok('liketerms: whole numbers unchanged', w.text.includes('2x') && w.text.includes('7'));
  refuses('liketerms: refuses a zero bottom', () => run('liketerms', { terms: ['1/0x', '2'] }));
}

// percentbar: dollars keep two decimals
{
  const r = run('percentbar', { whole: 12, pct: 10, marks: 10, unit: '$' }, [{ op: 'label' }]);
  ok('percentbar: $1.20, not $1.2', r.text.includes('$1.20') && !/\$1\.2(?!0)/.test(r.text), r.text.slice(0, 200));
  const w = run('percentbar', { whole: 80, pct: 25, unit: '$' }, [{ op: 'label' }]);
  ok('percentbar: whole dollars stay whole', w.text.includes('$20') && !w.text.includes('$20.00'));
}

// equation: a step can flip the inequality sign
{
  const r = run('equation', { left: '−2x + 3', right: '11', sign: '>' }, [{ op: 'both', text: '− 3' }, { op: 'step', left: '−2x', right: '8' }, { op: 'both', text: '÷ (−2)' }, { op: 'step', left: 'x', right: '−4', sign: '<' }]);
  ok('equation: the flipped sign shows on its line', r.html.includes('<span class="s hl">&lt;</span>') || r.html.includes('<span class="s hl"><</span>'), r.html.slice(0, 400));
  refuses('equation: refuses an odd sign', () => run('equation', { left: 'x', right: '1' }, [{ op: 'step', left: 'x', right: '1', sign: '!' }]));
}

// trianglecheck: two short sticks must add to more than the long one
{
  const n = run('trianglecheck', { sides: [3, 4, 9] }, [{ op: 'swing' }, { op: 'sum' }]);
  ok('trianglecheck: 3, 4, 9 cannot reach', n.text.includes("can't reach") && n.text.includes('3 + 4 = 7, less than 9: no triangle'), n.text);
  const y = run('trianglecheck', { sides: [10, 5, 6] }, [{ op: 'swing' }, { op: 'sum' }]);
  ok('trianglecheck: 5, 6, 10 make a triangle', y.text.includes('5 + 6 = 11, more than 10: a triangle'), y.text);
  const f = run('trianglecheck', { sides: [2, 3, 5] }, [{ op: 'swing' }, { op: 'sum' }]);
  ok('trianglecheck: 2, 3, 5 lie flat', f.text.includes('lying flat') && f.text.includes('the same as 5'), f.text);
  const r = run('trianglecheck', { sides: [3, 4, 5] }, [{ op: 'swing' }]);
  const pts = [...r.html.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  const len = (q) => Math.hypot(q[2] - q[0], q[3] - q[1]);
  ok('trianglecheck: 3, 4, 5 sides drawn to length', pts.length >= 3 && Math.abs(len(pts[1]) / len(pts[0]) - 3 / 5) < 0.01 && Math.abs(len(pts[2]) / len(pts[0]) - 4 / 5) < 0.01, pts);
  refuses('trianglecheck: refuses two sides', () => run('trianglecheck', { sides: [3, 4] }));
}

// anglepair: names in place of sizes
{
  const r = run('anglepair', { kind: 'cross', known: 75, names: { missing: '3x' } });
  ok('anglepair: the missing angle can be named 3x', r.text.includes('3x') && r.text.includes('75°'), r.text);
  const q = run('anglepair', { kind: 'straight', known: 100, names: { known: '2x', missing: 'x + 30' } });
  ok('anglepair: both angles named, no sizes shown', q.text.includes('2x') && q.text.includes('x + 30') && !q.text.includes('100°'), q.text);
  refuses('anglepair: refuses a long name', () => run('anglepair', { kind: 'cross', known: 75, names: { missing: 'a very long name' } }));
}

// circlemeasure: radius and diameter together
{
  const r = run('circlemeasure', { d: 10 }, [{ op: 'diameter', radius: true }, { op: 'unroll' }, { op: 'write', what: 'around' }]);
  ok('circlemeasure: d = 10 and r = 5 both show', r.text.includes('d = 10') && r.text.includes('r = 5'), r.text);
  ok('circlemeasure: around is 3.14 × 10 = 31.4', r.text.includes('3.14 × 10 = 31.4'), r.text);
  const q = run('circlemeasure', { r: 3 }, [{ op: 'diameter' }]);
  ok('circlemeasure: diameter alone hides the radius', q.text.includes('d = 6') && !q.text.includes('r = 3'), q.text);
}

// circlewedges: wedges laid out in a row
{
  const r = run('circlewedges', { n: 8 }, [{ op: 'arrange' }, { op: 'label' }, { op: 'area' }]);
  ok('circlewedges: 8 wedges in the row', (r.html.match(/<path d="M/g) || []).length === 8, (r.html.match(/<path d="M/g) || []).length);
  ok('circlewedges: half the edge and area written', r.text.includes('half the edge = π × r') && r.text.includes('area = π × r × r'), r.text);
  const v = run('circlewedges', { n: 16, value: 5 }, [{ op: 'area' }]);
  ok('circlewedges: 3.14 × 5 × 5 = 78.5', v.text.includes('3.14 × 5 × 5 = 78.5') && (v.html.match(/<path d="M/g) || []).length === 16, v.text);
  refuses('circlewedges: refuses 10 wedges', () => run('circlewedges', { n: 10 }));
  refuses('circlewedges: more refuses 9', () => run('circlewedges', {}, [{ op: 'more', n: 9 }]));
}

// compositearea: add the parts, take away a hole
{
  const r = run('compositearea', { parts: [{ kind: 'tri', x: 0, y: 0, w: 6, h: 3, hl: '3' }, { kind: 'rect', x: 0, y: 3, w: 6, h: 4, wl: '6', hl: '4' }] }, [{ op: 'apart' }, { op: 'box' }, { op: 'areas' }, { op: 'total' }]);
  ok('compositearea: house is 9 + 24 = 33', r.text.includes('½ × 6 × 3 = 9') && r.text.includes('6 × 4 = 24') && r.text.includes('9 + 24 = 33'), r.text);
  const h = run('compositearea', { parts: [{ kind: 'rect', x: 0, y: 0, w: 10, h: 10 }, { kind: 'hole', x: 3, y: 3, w: 4, h: 5 }] }, [{ op: 'areas' }, { op: 'total' }]);
  ok('compositearea: 100 − 20 = 80', h.text.includes('100 − 20 = 80') && h.text.includes('4 × 5 = 20'), h.text);
  const o = run('compositearea', { parts: [{ kind: 'tri', x: 0, y: 0, w: 5, h: 3 }] }, [{ op: 'areas' }, { op: 'total' }]);
  ok('compositearea: half of 15 is 7.5', o.text.includes('= 7.5'), o.text);
  refuses('compositearea: refuses only a hole', () => run('compositearea', { parts: [{ kind: 'hole', x: 0, y: 0, w: 2, h: 2 }] }));
  refuses('compositearea: refuses an apex past the base', () => run('compositearea', { parts: [{ kind: 'tri', x: 0, y: 0, w: 4, h: 2, apex: 6 }] }));
}

// prismbase: base area times length
{
  const r = run('prismbase', { base: 'tri', B: 12, len: 10, unit: 'cm' }, [{ op: 'base' }, { op: 'layers' }, { op: 'write', what: 'answer' }]);
  ok('prismbase: V = 12 × 10 = 120 cubic cm', r.text.includes('V = 12 × 10') && r.text.includes('V = 120 cubic cm') && r.text.includes('12 sq cm'), r.text);
  ok('prismbase: 9 layer lines on one visible side of a triangle prism', (r.html.match(/<line /g) || []).length === 9, (r.html.match(/<line /g) || []).length);
  const q = run('prismbase', { base: 'rect', B: 15, len: 4, lname: 'height' }, [{ op: 'side' }, { op: 'write', what: 'answer' }]);
  ok('prismbase: rect, V = base × height = 60', q.text.includes('V = base × height') && q.text.includes('V = 60 cubic units') && q.text.includes('side face'), q.text);
  refuses('prismbase: refuses a length of 0', () => run('prismbase', { base: 'tri', B: 5, len: 0 }));
}

// percentchange: names for the bars and a word for the percent
{
  const r = run('percentchange', { from: 40, to: 50, names: ['actual', 'guess'], word: 'error' }, [{ op: 'change' }, { op: 'percent' }]);
  ok('percentchange: actual and guess, 25% error', r.text.includes('actual') && r.text.includes('guess') && r.text.includes('25% error') && !r.text.includes('was'), r.text);
  const d = run('percentchange', { from: 80, to: 60 }, [{ op: 'percent' }]);
  ok('percentchange: default words unchanged', d.text.includes('was') && d.text.includes('25% less'), d.text);
  refuses('percentchange: refuses three names', () => run('percentchange', { from: 4, to: 5, names: ['a', 'b', 'c'] }));
}

// twodots: two groups compared by center and spread
{
  const T1 = { a: { label: 'Team A', data: [170, 174, 176, 180, 180, 184, 186, 190] }, b: { label: 'Team B', data: [180, 184, 186, 190, 190, 194, 196, 200] }, min: 165, max: 205, step: 5 };
  const r = run('twodots', T1, [{ op: 'mean' }, { op: 'mad' }, { op: 'gap' }, { op: 'overlap' }]);
  ok('twodots: means 180 and 190, MAD 5, 2 MADs apart', r.text.includes('mean 180') && r.text.includes('mean 190') && r.text.includes('MAD 5') && r.text.includes('10 apart = 2 MADs') && r.text.includes('overlap'), r.text);
  const q = run('twodots', { a: { label: 'A', data: [76, 78, 80, 81, 83, 84, 86, 88] }, b: { label: 'B', data: [58, 62, 68, 72, 78, 82, 88, 92] }, min: 55, max: 95, step: 5 }, [{ op: 'median' }, { op: 'iqr' }]);
  ok('twodots: medians 82 and 75, IQR 6 and 20', q.text.includes('median 82') && q.text.includes('median 75') && q.text.includes('IQR 6') && q.text.includes('IQR 20'), q.text);
  const n = run('twodots', { a: { label: 'A', data: [1, 2, 3] }, b: { label: 'B', data: [7, 8, 9] }, min: 0, max: 10, step: 1 }, [{ op: 'overlap' }, { op: 'range' }]);
  ok('twodots: no overlap, ranges 2', n.text.includes('no overlap') && n.text.includes('range 2'), n.text);
  refuses('twodots: refuses data off the scale', () => run('twodots', { a: { data: [1, 2, 30] }, b: { data: [1, 2, 3] }, min: 0, max: 10, step: 1 }));
}

// commas: two describing words in a row
{
  const r = run('commas', { job: 'adjectives', before: 'It was a', parts: ['fascinating', 'enjoyable'], after: 'movie' }, [{ op: 'place' }, { op: 'test' }, { op: 'rule' }]);
  ok('commas: a fascinating, enjoyable movie', r.text.includes('It was a fascinating , enjoyable movie.') || r.text.includes('It was a fascinating, enjoyable movie.'), r.text);
  ok('commas: and sounds right', r.text.includes('fascinating and enjoyable movie, sounds right') && r.text.includes('a comma goes between them'), r.text);
  const n = run('commas', { job: 'adjectives', before: 'He wore an', parts: ['old', 'green'], after: 'shirt', coordinate: false }, [{ op: 'place' }, { op: 'test' }, { op: 'rule' }]);
  ok('commas: an old green shirt, no comma', n.text.includes('He wore an old green shirt.') && !n.html.includes('<i>,</i>') && n.text.includes('sounds odd') && n.text.includes('so no comma'), n.text);
  refuses('commas: test only for adjectives', () => run('commas', { job: 'list', parts: ['a', 'b', 'c'] }, [{ op: 'test' }]));
}
// twoversions labels: custom box titles
r = run('twoversions', { text: '?', other: '?', both: 'the same words', labels: { text: 'Reading it', other: 'Hearing it' } }, [{ op: 'fill', slot: 'other', value: 'a louder voice' }]); ok('twoversions labels', r.html.includes('Reading it') && r.html.includes('Hearing it') && r.html.includes('In both') && !r.html.includes('Only in the other'));
refuses('twoversions long label', () => run('twoversions', { text: '?', labels: { text: 'A box title that is far too long to fit' } }));
// sentence splitting keeps titles and decimals inside a sentence
r = run('passage', { paragraphs: ['Mr. Ortiz and Mrs. Lin met. The fence was 3.5 feet tall. "Stop!" she said. It ended'] }); ok('passage titles', r.s.S.length === 4 && r.s.S[0].t === 'Mr. Ortiz and Mrs. Lin met.' && r.s.S[1].t === 'The fence was 3.5 feet tall.' && r.s.S[2].t === '"Stop!" she said.' && r.s.S[3].t === 'It ended', r.s.S.map((x) => x.t));
r = run('twotexts', { left: { title: 'A', text: 'Dr. Lee came. He left.' }, right: { title: 'B', text: 'It rained.' } }); ok('twotexts titles', r.s.S.length === 3 && r.s.S[0].t === 'Dr. Lee came.', r.s.S.map((x) => x.t));
r = run('paraphrase', { source: 'Bats use echoes to locate insects, even in complete darkness.', mine: 'Even when it is pitch black, a bat can track down a bug by listening to bouncing sound.' }, [{ op: 'count' }]); has('paraphrase one word', r, '1 of my 8 key words is also in the text.');
r = run('bins', { bins: ['relevant', 'not relevant'], cards: ['Echoes bounce off the bugs.', 'Bats sleep.'], big: true }); ok('bins long cards widen', r.s.long === true && P.bins.width(r.s) === 620 && r.html.includes('bnlong'));
r = run('bins', { bins: ['odd', 'even'], cards: ['3', '4'], big: true }); ok('bins short cards stay narrow', r.s.long === false && P.bins.width(r.s) === 460);
// powerrule: product and quotient rules
r = run('powerrule', { base: 3, a: 2, b: 4 }, [{ op: 'open' }, { op: 'rule' }, { op: 'result' }, { op: 'value' }]); ok('powerrule times', P.powerrule.res(r.s) === 6 && r.text.includes('2 + 4 = 6') && r.text.includes('= 729') && (r.html.match(/class="prt/g) || []).length === 6);
r = run('powerrule', { base: 5, a: 7, b: 3, kind: 'divide' }, [{ op: 'open' }, { op: 'cancel' }, { op: 'result' }, { op: 'value' }]); ok('powerrule divide', P.powerrule.res(r.s) === 4 && r.text.includes('= 625') && (r.html.match(/prc"/g) || []).length === 6);
r = run('powerrule', { base: 2, a: 2, b: 5, kind: 'divide' }, [{ op: 'rule' }, { op: 'value' }]); ok('powerrule negative', P.powerrule.res(r.s) === -3 && r.text.includes('2 − 5 = −3') && P.powerrule.value(r.s) === '1/8');
refuses('powerrule cancel when multiplying', () => run('powerrule', { base: 2, a: 1, b: 1 }, [{ op: 'open' }, { op: 'cancel' }]));
refuses('powerrule letter value', () => run('powerrule', { base: 'x', a: 1, b: 1 }, [{ op: 'value' }]));
// powerladder: zero and negative exponents
r = run('powerladder', { base: 3, top: 3, bottom: -2 }); ok('powerladder values', P.powerladder.val(r.s, 0) === '1' && P.powerladder.val(r.s, -2) === '1/9' && P.powerladder.val(r.s, 3) === '27');
r = run('powerladder', { base: 10, top: 2, bottom: -3, shown: 2 }, [{ op: 'down', n: 2 }]); ok('powerladder shown', r.s.shown === 4 && P.powerladder.val(r.s, -3) === '1/1000');
refuses('powerladder too far', () => run('powerladder', { base: 10, top: 3, bottom: -5 }));
// powers: a negative base gets brackets
r = run('powers', { base: -3, exp: 3, open: true, value: true }); has('powers negative base', r, '(−3) × (−3) × (−3) = −27');
// transversal: angles from one acute angle
r = run('transversal', { deg: 70, known: 3 }, [{ op: 'pair', kind: 'alternate', n: 3 }, { op: 'size', n: 6 }]); ok('transversal alternate', P.transversal.size(r.s, 3) === 110 && P.transversal.size(r.s, 6) === 110 && r.text.includes('alternate interior angles are equal') && r.text.includes('110°'));
r = run('transversal', { deg: 70 }, [{ op: 'pair', kind: 'sameside', n: 4 }]); ok('transversal same side', r.text.includes('same-side interior angles add to 180°') && P.transversal.size(r.s, 4) + P.transversal.size(r.s, 6) === 180);
r = run('transversal', { deg: 65 }, [{ op: 'pair', kind: 'corresponding', n: 2 }]); ok('transversal corresponding', r.s.pair.ns.join() === '2,6' && P.transversal.size(r.s, 2) === 115);
refuses('transversal no partner', () => run('transversal', { deg: 70 }, [{ op: 'pair', kind: 'alternate', n: 1 }]));
// pythproof: the picture proof
r = run('pythproof', { a: 3, b: 4 }, [{ op: 'light', which: 'c' }, { op: 'show', which: 'both' }, { op: 'light', which: 'a', style: 'lime' }, { op: 'light', which: 'b', style: 'lime' }, { op: 'same' }, { op: 'equal' }]); ok('pythproof numbers', r.text.includes('9 + 16 = 25') && r.text.includes('same big square') && (r.html.match(/<polygon/g) || []).length === 11);
r = run('pythproof', { a: 5, b: 12, letters: true, show: 'split' }, [{ op: 'light', which: 'all' }, { op: 'equal' }]); ok('pythproof letters', r.text.includes('a² + b² = c²') && !r.html.includes('data-part="tilt"'));
r = run('pythproof', { a: 6, b: 8 }, [{ op: 'ask', which: 'c' }]); ok('pythproof ask', r.text.includes('?') && !r.text.includes('100'));
refuses('pythproof lopsided', () => run('pythproof', { a: 1, b: 12 }));
// boxdiagonal: two right triangles inside a box
r = run('boxdiagonal', { l: 4, w: 3, h: 12, unit: 'in' }, [{ op: 'floor' }, { op: 'work', what: 'space' }, { op: 'space' }]); ok('boxdiagonal 3 4 12', r.text.includes('4² + 3² = 25') && r.text.includes('floor diagonal = √25 = 5') && r.text.includes('5² + 12² = 169') && r.text.includes('long diagonal = √169 = 13 in'));
r = run('boxdiagonal', { l: 2, w: 2, h: 1 }, [{ op: 'work', what: 'space' }]); ok('boxdiagonal not whole', r.text.includes('√8 ≈ 2.83') && r.text.includes('(√8)² + 1² = 9') && r.text.includes('√9 = 3'));
refuses('boxdiagonal size', () => run('boxdiagonal', { l: 0, w: 3, h: 4 }));
// repeatfrac: repeating decimal to fraction
r = run('repeatfrac', { block: '27' }, [{ op: 'simplify' }]); ok('repeatfrac 27', r.text.includes('100x =') && r.text.includes('99x =') && r.text.includes('27/99') && r.text.includes('= 3/11') && r.text.includes('the tails cancel'));
r = run('repeatfrac', { block: '3' }, [{ op: 'times' }]); ok('repeatfrac 3', r.text.includes('× 10') && r.text.includes('10x =') && !r.text.includes('9x'));
r = run('repeatfrac', { block: '05' }, [{ op: 'solve' }, { op: 'simplify' }]); ok('repeatfrac 05', r.text.includes('5/99') && !r.text.includes('= 5/99 ='));
refuses('repeatfrac all nines', () => run('repeatfrac', { block: '9' }));
refuses('repeatfrac too long', () => run('repeatfrac', { block: '12345' }));
// verbals and moods
r = run('verbals', { text: 'Swimming is fun.', verbal: 'Swimming', kind: 'gerund', verb: 'swim', swap: 'Soccer' }, [{ op: 'find' }, { op: 'test' }, { op: 'name' }]); ok('verbals gerund', r.text.includes('comes from the verb swim') && r.text.includes('Soccer is fun.') && r.text.includes('gerund') && r.text.includes('works as a noun'));
r = run('verbals', { text: 'The barking dog woke the baby.', verbal: 'barking', kind: 'participle', verb: 'bark', noun: 'dog', swap: 'loud' }, [{ op: 'name' }]); ok('verbals participle', r.text.includes('it describes dog') && r.html.includes('vbn vbon'));
refuses('verbals infinitive without to', () => run('verbals', { text: 'I love reading.', verbal: 'reading', kind: 'infinitive' }));
refuses('verbals missing', () => run('verbals', { text: 'I love to read.', verbal: 'to swim', kind: 'infinitive' }));
r = run('moods', { kinds: ['indicative', 'imperative', 'subjunctive'], cards: ['Close the door.'] }, [{ op: 'drop', card: 'Close the door.', bin: 1 }]); ok('moods sort', r.text.includes('gives a command') && r.text.includes('Close the door.'));
// diffsquares: a² − b² as a picture
r = run('diffsquares', { a: 6, b: 2, la: 'a', lb: 'b' }, [{ op: 'move' }, { op: 'write' }]); ok('diffsquares letters', r.text.includes('a² − b² = (a + b)(a − b)') && r.html.includes('data-part="rect"'));
r = run('diffsquares', { a: 6, b: 4, la: '3a', lb: '4' }, [{ op: 'write' }]); ok('diffsquares 9a² − 16', r.text.includes('(3a)² − 4² = (3a + 4)(3a − 4)'));
r = run('diffsquares', { a: 6, b: 2, la: 'x²', lb: 'y²' }, [{ op: 'write' }]); ok('diffsquares x⁴', r.text.includes('(x²)² − (y²)² = (x² + y²)(x² − y²)'));
refuses('diffsquares b too big', () => run('diffsquares', { a: 4, b: 4 }));
// coordgrid graph breaks at an asymptote instead of joining the two branches
r = run('coordgrid', { xmin: -4, xmax: 8, ymin: -4, ymax: 4 }, [{ op: 'graph', rule: '1/(x-2)' }]); ok('graph splits at x = 2', (r.html.match(/<polyline/g) || []).length === 2 && r.html.includes('<g data-part="g0">'));
r = run('coordgrid', { xmin: -4, xmax: 4, ymin: -4, ymax: 4 }, [{ op: 'graph', rule: 'x^2' }]); ok('smooth graph stays one line', (r.html.match(/<polyline data-part="g0"/g) || []).length === 1);
// twoway: one decimal place when asked
r = run('twoway', { rows: ['Boys', 'Girls'], cols: ['Sports', 'No sports'], counts: [[25, 15], [30, 30]], places: 1 }, [{ op: 'share', of: 'row' }]); ok('twoway 62.5%', r.text.includes('62.5%') && r.text.includes('37.5%'));
r = run('twoway', { rows: ['Boys', 'Girls'], cols: ['Sports', 'No sports'], counts: [[25, 15], [30, 30]] }, [{ op: 'share', of: 'row' }]); ok('twoway whole percents by default', r.text.includes('63%'));
// figure and figuretypes: euphemism and oxymoron
r = run('figure', { text: 'He passed away.', says: 'He walked past and went away', means: 'He died', kind: 'euphemism' }, [{ op: 'says' }, { op: 'means' }, { op: 'kind' }]); ok('figure euphemism', r.text.includes('euphemism'));
r = run('figuretypes', { kinds: ['euphemism', 'oxymoron'], cards: ['deafening silence'] }, [{ op: 'drop', card: 'deafening silence', bin: 1 }, { op: 'tips' }]); ok('figuretypes oxymoron', r.text.includes('two opposite words side by side'));
// proofread: mark puts a colon straight after a word
r = run('proofread', { text: 'Bring three things a pen, paper, and water.' }, [{ op: 'fix', i: 2, kind: 'mark', with: ':' }, { op: 'clean' }]); ok('proofread colon', r.text.includes('things:') && r.text.includes('add :'));
// fallacies: sort a claim into its flaw
r = run('fallacies', { kinds: ['bandwagon', 'hasty generalization'], cards: ['Everyone believes it, so it is true'] }, [{ op: 'drop', card: 'Everyone believes it, so it is true', bin: 0 }, { op: 'tips' }]); ok('fallacies bandwagon', r.text.includes('bandwagon') && r.text.includes('true because lots of people believe it'));
refuses('fallacies unknown kind', () => run('fallacies', { kinds: ['red herring', 'bandwagon'] }));
// tricenters: circumcenter is the same distance from every corner, incenter from every side
r = run('tricenters', { kind: 'circum', pts: [[2, 1], [9, 1], [5, 6]] }, [{ op: 'center' }, { op: 'circle' }, { op: 'check' }]); { const g = P.tricenters.geo([[2, 1], [9, 1], [5, 6]], 'circum'); const d = (q) => Math.hypot(q[0] - g.O[0], q[1] - g.O[1]); ok('circumcenter equal to corners', Math.abs(d([2, 1]) - d([9, 1])) < 1e-9 && Math.abs(d([2, 1]) - d([5, 6])) < 1e-9 && Math.abs(g.O[0] - 5.5) < 1e-9 && Math.abs(g.O[1] - 2.3) < 1e-9); }
r = run('tricenters', { kind: 'in' }, [{ op: 'center' }, { op: 'circle' }]); { const g = P.tricenters.geo([[2, 1], [9, 1], [5, 6]], 'in'); ok('incenter radius = distance to base', Math.abs(g.R - (g.O[1] - 1)) < 1e-9 && r.text.includes('incenter')); }
refuses('tricenters sliver', () => run('tricenters', { pts: [[0, 0], [12, 0], [6, 0.2]] }));
// construct: copy an angle in four steps
r = run('construct', { kind: 'copyangle' }, [{ op: 'all' }]); ok('copyangle steps', r.s.step === 4 && r.html.includes('copy it here'));
// revolve: the solid each flat shape sweeps out
['rectangle', 'triangle', 'half circle'].forEach((sh, i) => { r = run('revolve', { shape: sh, w: 2 }, [{ op: 'name' }]); ok('revolve ' + sh, r.text.includes(['cylinder', 'cone', 'sphere'][i])); });
refuses('revolve big half circle', () => run('revolve', { shape: 'half circle', w: 4 }));
// anglepair: numbered crossing angles for proofs
r = run('anglepair', { kind: 'cross', known: 70, nums: true }, []); ok('anglepair nums', ['1', '2', '3', '4'].every((n) => r.text.includes(n)));
refuses('anglepair nums only cross', () => run('anglepair', { kind: 'straight', known: 70, nums: true }));
// trigratio: exact legs
r = run('trigratio', { legs: [3, 4], label: 'x' }, [{ op: 'lengths' }, { op: 'ratio', which: 'sin' }]); ok('trig legs sin', r.text.includes('3 ÷ 5 = 0.6') && r.text.includes('sin x'));
r = run('trigratio', { legs: [3, 4] }, [{ op: 'ratio', which: 'tan' }]); ok('trig legs tan', r.text.includes('3 ÷ 4 = 0.75'));
r = run('trigratio', { legs: [5, 5] }, [{ op: 'ratio', which: 'tan' }]); ok('trig legs 45', r.text.includes('45°') && r.text.includes('5 ÷ 5 = 1'));
r = run('trigratio', { angle: 30, hyp: 10 }, [{ op: 'ratio', which: 'sin' }]); ok('trig angle sin', r.text.includes('5 ÷ 10'));
refuses('trig legs flat', () => run('trigratio', { legs: [1, 20] }));
// sidesplit: parallel cut and proportion
r = run('sidesplit', { left: [3, 6], right: [4, 'x'] }, [{ op: 'cut' }, { op: 'ratio' }]); ok('sidesplit ratio', r.text.includes('3/6 = 4/x'));
refuses('sidesplit mismatch', () => run('sidesplit', { left: [3, 6], right: [4, 5] }));
// shadows: two items to scale, rays and matching sides
r = run('shadows', { items: [{ kind: 'person', h: 6, s: 4 }, { kind: 'tree', h: 30, s: 20, ht: '?' }] }, [{ op: 'rays' }, { op: 'match', which: 'height' }]); ok('shadows two', r.text.includes('?') && r.text.includes('20') && r.html.includes('ray1'));
r = run('shadows', { items: [{ kind: 'tree', h: 50, s: 50, ht: '?' }], angle: '45°' }, [{ op: 'angle' }]); ok('shadows angle', r.text.includes('45°'));
refuses('shadows three', () => run('shadows', { items: [{ h: 1, s: 1 }, { h: 1, s: 1 }, { h: 1, s: 1 }] }));
// altitude: three similar right triangles
r = run('altitude', {}, [{ op: 'pull' }, { op: 'angles' }]); ok('altitude pull', r.text.includes('same shape, three sizes') && r.html.includes('data-part="whole"'));
// similar: angle labels at the corners
r = run('similar', { sides: [9.4, 7.66, 8.66], k: 1.5, angles: { small: ['50°', '60°', '?'], big: ['50°', '?', '70°'] } }, [{ op: 'angle', which: 'small', i: 2, text: '70°' }]); ok('similar angles', r.text.includes('70°') && r.text.includes('60°') && (r.text.match(/\?/g) || []).length === 1);
refuses('similar angles rect', () => run('similar', { shape: 'rectangle', sides: [2, 3], k: 2, angles: { small: ['a', 'b', 'c'] } }));
// figuretypes and figure: paradox
r = run('figuretypes', { kinds: ['hyperbole', 'paradox'], cards: ['less is more'] }, [{ op: 'drop', card: 'less is more', bin: 1 }]); ok('paradox box', r.text.includes('paradox') && r.text.includes('less is more'));
r = run('figure', { text: 'less is more', says: 'less equals more', means: 'simple is often better', kind: 'paradox' }, [{ op: 'kind' }]); ok('paradox figure', r.text.includes('paradox'));
// proofread: join with a hyphen
r = run('proofread', { text: 'She is a well known author.' }, [{ op: 'fix', i: 3, kind: 'join' }, { op: 'clean' }]); ok('proofread join', r.text.includes('She is a well-known author.'));
r = run('proofread', { text: 'a ten year old boy' }, [{ op: 'fix', i: 1, kind: 'join' }, { op: 'fix', i: 2, kind: 'join' }, { op: 'clean' }]); ok('proofread join chain', r.text.includes('a ten-year-old boy'));
refuses('proofread join last', () => run('proofread', { text: 'a well known' }, [{ op: 'fix', i: 2, kind: 'join' }]));

// complexplane: turning a number already called iz labels the new point i²z
r = run('complexplane', { z: [{ name: 'z', re: 3, im: 0 }] }, [{ op: 'point', name: 'iz', re: 0, im: 3 }, { op: 'turn', of: 'iz' }]); ok('complex i squared', r.text.includes('i²z') && r.text.includes('i × iz = −3: a quarter turn'));
// circle: a point outside and its two tangents
r = run('circle', {}, [{ op: 'outside', far: 2, label: 'P', touch: 'T' }]); ok('circle outside', r.html.includes('data-part="outside"') && r.text.includes('P') && (r.text.match(/T/g) || []).length === 2 && P.circle.width(r.s) > 330);
refuses('circle outside too close', () => run('circle', {}, [{ op: 'outside', far: 1 }]));
r = run('circle', {}, [{ op: 'outside' }, { op: 'clear' }]); ok('circle outside clears', !r.html.includes('outside') && P.circle.width(r.s) === 330);
// determinant: down, up, subtract, inverse
r = run('determinant', { a: [[2, 3], [1, 4]], name: 'A' }, [{ op: 'inverse' }]); ok('det inverse', r.text.includes('down: 2 × 4 = 8') && r.text.includes('up: 3 × 1 = 3') && r.text.includes('det = 8 − 3 = 5') && r.text.includes('5 is not 0: it has an inverse') && P.determinant.value(r.s) === 5);
r = run('determinant', { a: [[2, 4], [1, 2]] }, [{ op: 'result' }, { op: 'inverse' }]); ok('det zero', r.text.includes('det = 4 − 4 = 0') && r.text.includes('no inverse'));
r = run('determinant', { a: [[1, -2], [3, 4]] }, [{ op: 'result' }]); ok('det negative entry', r.text.includes('up: (−2) × 3 = −6') && r.text.includes('det = 4 − (−6) = 10'));
refuses('det not square', () => run('determinant', { a: [[1, 2, 3], [4, 5, 6]] }));
// vector: the list of lines starts clear of a long arrow label
r = run('vector', { vectors: [{ name: 'boat', x: 4, y: 0 }, { name: 'current', x: 0, y: 3 }] }, [{ op: 'tail' }, { op: 'sum' }]); ok('vector list clear of labels', +(/<text x="([\d.]+)"[^>]*class="kt l /.exec(r.html) || [0, 0])[1] > 280);
