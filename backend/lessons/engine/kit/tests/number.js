const { P, run, ok, has, refuses } = require('../test_math.js');
// abacus
let r = run('abacus', { n: 247 }, [{ op: 'add', place: 'ones', n: 5 }]); ok('abacus 247+5 value', P.abacus.value(r.s) === 252, P.abacus.value(r.s)); ok('abacus 12 beads on ones', r.s.b[0] === 12);
r = run('abacus', { n: 247 }, [{ op: 'add', place: 'ones', n: 5 }, { op: 'trade', place: 'ones' }]); ok('abacus trade keeps value', P.abacus.value(r.s) === 252 && r.s.b[0] === 2 && r.s.b[1] === 5, r.s.b);
r = run('abacus', { n: 300 }, [{ op: 'untrade', place: 'hundreds' }, { op: 'untrade', place: 'tens' }]); ok('abacus untrade 300', P.abacus.value(r.s) === 300 && r.s.b.join() === '10,9,2', r.s.b);
refuses('abacus trade with 9 beads', () => run('abacus', { n: 9 }, [{ op: 'trade', place: 'ones' }]));
// numberwords
const W = (n) => P.numberwords.say(n);
[[0, 'zero'], [7, 'seven'], [13, 'thirteen'], [40, 'forty'], [48, 'forty-eight'], [100, 'one hundred'], [101, 'one hundred one'], [118, 'one hundred eighteen'], [990, 'nine hundred ninety'], [1000, 'one thousand'], [1001, 'one thousand one'], [40318, 'forty thousand three hundred eighteen'], [2506014, 'two million five hundred six thousand fourteen'], [1000000, 'one million'], [999999999, 'nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine'], [5000012, 'five million twelve']].forEach(([n, w]) => ok('words ' + n, W(n) === w, W(n)));
r = run('numberwords', { n: 5000012 }); has('numberwords digits pad', r, '000'); 
// scinote
const sci = (n) => { const r = run('scinote', { n }, [{ op: 'all' }]); return P.scinote.mant(r.s) + 'e' + r.s.e; };
[['45000', '4.5e4'], ['0.00032', '3.2e-4'], ['6.02', '6.02e0'], ['602000000', '6.02e8'], ['0.5', '5e-1'], ['123.45', '1.2345e2'], ['7', '7e0'], ['.004', '4e-3'], ['1000', '1e3']].forEach(([n, w]) => ok('scinote ' + n, sci(n) === w, sci(n)));
r = run('scinote', { n: '45000' }, [{ op: 'hop' }]); ok('scinote one hop', P.scinote.mant(r.s) === '4500' && r.s.e === 1, P.scinote.mant(r.s));
r = run('scinote', { n: '0.00032' }, [{ op: 'hop', n: 2 }]); ok('scinote small two hops', P.scinote.mant(r.s) === '0.032' && r.s.e === -2, P.scinote.mant(r.s));
refuses('scinote hop too far', () => run('scinote', { n: '450' }, [{ op: 'hop', n: 3 }]));
// groups
r = run('groups', { groups: 4, each: 3, sentence: 'all' }); has('groups add', r, '3 + 3 + 3 + 3 = 12'); has('groups times', r, '4 × 3 = 12'); has('groups words', r, '4 groups of 3');
// sieve
r = run('sieve', { to: 60 }, [{ op: 'multiples', of: 4 }, { op: 'multiples', of: 6, style: 'lime' }, { op: 'facts' }]); has('sieve common', r, 'In both lists: 12, 24, 36, 48, 60. Smallest: 12');
r = run('sieve', { to: 100 }, [{ op: 'primes' }]); ok('sieve 25 primes to 100', (r.html.match(/stroke="#fff9f0"/g) || []).length === 25, (r.html.match(/stroke="#fff9f0"/g) || []).length);
// commonfactors
r = run('commonfactors', { numbers: [12, 18] }, [{ op: 'shared' }, { op: 'best' }]); has('gcf 12 18', r, 'Greatest common factor: 6'); ok('factors of 12', P.commonfactors.rows(r.s)[0].join() === '1,2,3,4,6,12');
r = run('commonfactors', { numbers: [4, 6], kind: 'multiples' }, [{ op: 'best' }]); has('lcm 4 6', r, 'Least common multiple: 12');
r = run('commonfactors', { numbers: [24, 36, 60] }, [{ op: 'best' }]); has('gcf of three', r, 'Greatest common factor: 12');
r = run('commonfactors', { numbers: [3, 4, 6], kind: 'multiples' }, [{ op: 'best' }]); has('lcm of three', r, 'Least common multiple: 12');
refuses('commonfactors far lcm', () => run('commonfactors', { numbers: [7, 97], kind: 'multiples' }));
// factortree
r = run('factortree', { n: 36 }, [{ op: 'split', at: '', by: 4 }, { op: 'all' }, { op: 'write' }]); has('36 primes', r, '36 = 2 × 2 × 3 × 3 = 2² × 3²');
r = run('factortree', { n: 97 > 200 ? 1 : 30 }, [{ op: 'all' }, { op: 'write' }]); has('30 primes', r, '30 = 2 × 3 × 5');
r = run('factortree', { n: 128 }, [{ op: 'all' }, { op: 'write' }]); has('128 primes', r, '= 2⁷');
refuses('factortree bad factor', () => run('factortree', { n: 36 }, [{ op: 'split', at: '', by: 5 }]));
refuses('factortree write early', () => run('factortree', { n: 36 }, [{ op: 'split', at: '', by: 4 }, { op: 'write' }]));
// estimate
r = run('estimate', { a: 48, b: 21, sign: '×' }, [{ op: 'round' }, { op: 'work' }, { op: 'exact' }]); has('estimate product', r, '1,000'); has('estimate exact', r, '1,008'); has('estimate apart', r, 'are 8 apart');
r = run('estimate', { a: 4567, b: 1234, sign: '+', to: 100 }, [{ op: 'round' }, { op: 'work' }]); has('estimate to 100', r, '5,800');
r = run('estimate', { a: 350, b: 149, sign: '−', to: 100 }, [{ op: 'round' }, { op: 'work' }]); has('estimate half up', r, '300'); ok('350 rounds to 400', P.estimate.rnd(r.s, 350) === 400 && P.estimate.rnd(r.s, 149) === 100);
// oddeven
r = run('oddeven', { n: 9 }, [{ op: 'verdict' }]); has('9 odd', r, '9 is odd. 4 + 4 + 1 = 9'); r = run('oddeven', { n: 14 }, [{ op: 'verdict' }]); has('14 even', r, '14 is even. 7 + 7 = 14');
// mixed
r = run('mixed', { whole: 2, num: 3, den: 4, form: 'both' }, [{ op: 'count' }]); ok('mixed 2 3/4 = 11', r.s.N === 11); has('mixed work', r, '2 × 4 + 3 = 11');
r = run('mixed', { whole: 2, num: 3, den: 4, form: 'both' }, [{ op: 'add', n: 1 }]); ok('mixed to 3 wholes', r.s.N === 12); has('mixed 3 = 12/4', r, '3 = 12 4');
// fracscale
r = run('fracscale', { num: 2, den: 3 }, [{ op: 'times', k: 4 }]); ok('2/3 x4', r.s.ch[1].n === 8 && r.s.ch[1].d === 12);
r = run('fracscale', { num: 18, den: 24 }, [{ op: 'simplest' }]); ok('18/24 simplest', r.s.ch[1].n === 3 && r.s.ch[1].d === 4 && r.s.ch[1].how === '÷ 6', r.s.ch[1]);
refuses('fracscale divide not both', () => run('fracscale', { num: 4, den: 6 }, [{ op: 'divide', k: 4 }])); refuses('fracscale simplest already', () => run('fracscale', { num: 3, den: 4 }, [{ op: 'simplest' }]));
// fracadd
const FA = (a, b, sign) => run('fracadd', { a, b, sign }, [{ op: 'common' }, { op: 'convert' }, { op: 'work' }, { op: 'simplify' }]).text;
ok('1/2+1/3', /3 6 \+ 2 6/.test(FA('1/2', '1/3')) && /= 5 6/.test(FA('1/2', '1/3')), FA('1/2', '1/3'));
ok('3/4+2/3 = 1 5/12', /= 17 12 = 1 5 12/.test(FA('3/4', '2/3')), FA('3/4', '2/3'));
ok('5/6-1/2 = 1/3', /= 2 6 = 1 3/.test(FA('5/6', '1/2', '−')), FA('5/6', '1/2', '−'));
ok('1/4+1/4 = 1/2', /= 2 4 = 1 2/.test(FA('1/4', '1/4')), FA('1/4', '1/4'));
ok('1/2+1/2 = 1', /= 2 2 = 1 /.test(FA('1/2', '1/2')), FA('1/2', '1/2'));
refuses('fracadd negative', () => run('fracadd', { a: '1/4', b: '1/2', sign: '−' }));
// fracdivide
const FD = (a, b) => { const r = run('fracdivide', { a, b }); return r.s.q.join('/'); };
[['2', '1/4', '8/1'], ['3/4', '1/8', '6/1'], ['1 1/2', '1/4', '6/1'], ['1/2', '3', '1/6'], ['2', '2/3', '3/1'], ['3/4', '1/2', '3/2'], ['2/3', '3/4', '8/9']].forEach(([a, b, q]) => ok('fracdivide ' + a + ' / ' + b, FD(a, b) === q, FD(a, b)));
r = run('fracdivide', { a: '3/4', b: '1/2' }, [{ op: 'cut' }, { op: 'count' }, { op: 'write' }]); has('3/4 / 1/2 mixed', r, '= 1 1 2'); 
// fracset
r = run('fracset', { total: 12, num: 2, den: 3 }, [{ op: 'split' }, { op: 'shade' }, { op: 'write' }]); has('2/3 of 12', r, '2 × 4 = 8'); ok('fracset value', P.fracset.value(r.s) === 8);
refuses('fracset uneven', () => run('fracset', { total: 10, num: 1, den: 3 }));
// zoomline
r = run('zoomline', { from: 3, step: 1 }, [{ op: 'zoom', at: 6 }, { op: 'zoom', at: 6.4 }]); has('zoom labels', r, '6.47'); ok('zoom levels', r.s.lv[2].from === 6.4 && r.s.lv[2].step === 0.01, r.s.lv); ok('zoom indexOf', P.zoomline.indexOf(r.s, 6.43) === 3);
refuses('zoom not a tick', () => run('zoomline', { from: 3 }, [{ op: 'zoom', at: 6.5 }]));
// change
const CH = (price, paid) => { const s = P.change.init({ price, paid }); return s.seq.join() + ' =' + s.seq.reduce((a, b) => a + b, 0); };
ok('change 3.65 from 5', CH(3.65, 5) === '10,25,100 =135', CH(3.65, 5)); ok('change 0.37 from 1', CH(0.37, 1).endsWith('=63'), CH(0.37, 1)); ok('change 12.01 from 20', CH(12.01, 20).endsWith('=799'), CH(12.01, 20)); ok('change 4.99 from 10', CH(4.99, 10) === '1,500 =501', CH(4.99, 10));
r = run('change', { price: 3.65, paid: 5 }, [{ op: 'all' }, { op: 'total' }]); has('change total', r, 'Change: $1.35'); has('change running', r, '$3.75'); ok('change 12.01 from 20 count', P.change.init({ price: 12.01, paid: 20 }).seq.join() === '1,1,1,1,10,10,25,25,25,100,100,500');
// receipt
r = run('receipt', { items: [{ t: 'Pizza', price: 12.5 }, { t: 'Juice', price: 2.25, qty: 2 }] }, [{ op: 'subtotal' }, { op: 'discount', pct: 10 }, { op: 'tax', pct: 8 }, { op: 'tip', pct: 20 }, { op: 'total' }]);
has('receipt subtotal', r, '$17.00'); has('receipt discount', r, '− $1.70'); has('receipt tax', r, '+ $1.22'); has('receipt tip', r, '+ $3.06'); has('receipt total', r, '$19.58');
r = run('receipt', { items: [{ t: 'Shoes', price: 59.99 }], tax: 8.25 }, [{ op: 'total' }]); has('receipt 8.25% tax', r, '+ $4.95'); has('receipt total 2', r, '$64.94');
// countboard
r = run('countboard', { n: 8, icon: 'coin' }, [{ op: 'count', n: 3 }]); ok('countboard counts in order', r.s.order.join() === '0,1,2', r.s.order); has('countboard writes numbers', r, '1 2 3');
r = run('countboard', { n: 6 }, [{ op: 'count', n: 6 }, { op: 'arrange', layout: 'scatter' }]); ok('countboard arrange keeps every thing, takes marks', r.s.items.length === 6 && r.s.order.length === 0, r.s.order);
r = run('countboard', { n: 14, layout: 'circle', start: true }); has('countboard start flag', r, 'START'); ok('countboard circle places all', P.countboard.place(r.s).at.length === 14);
r = run('countboard', { n: 10, layout: 'scatter' }); ok('countboard scatter places all apart', (() => { const a = P.countboard.place(r.s).at; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (Math.abs(a[i][0] - a[j][0]) < 44 && Math.abs(a[i][1] - a[j][1]) < 44) return false; return true; })());
r = run('countboard', { n: 5 }); P.countboard.tap(r.s, 'items', 3); P.countboard.tap(r.s, 'items', 1); ok('countboard taps number in tap order', P.countboard.picked(r.s).join() === '1,3' && r.s.order.join() === '3,1', r.s.order); P.countboard.tap(r.s, 'items', 3); ok('countboard second tap unmarks', P.countboard.picked(r.s).join() === '1');
r = run('countboard', { n: 15 }, [{ op: 'count', n: 2 }, { op: 'take', n: 7 }, { op: 'total', show: true }]); has('countboard total', r, '8'); ok('countboard take', r.s.items.length === 8);
refuses('countboard more than 20', () => run('countboard', { n: 21 }));
refuses('countboard count past the end', () => run('countboard', { n: 3 }, [{ op: 'count', n: 4 }]));
r = run('countboard', { n: 9, layout: 'scatter' }, [{ op: 'count', n: 9 }]); ok('countboard scatter counts top to bottom', (() => { const at = P.countboard.place(r.s).at; const ys = r.s.order.map((k) => at[r.s.items.findIndex((it) => it.k === k)][1]); return ys.every((y, i) => i === 0 || Math.round(y / 40) >= Math.round(ys[i - 1] / 40)); })());
// matchrows
r = run('matchrows', { rows: [{ n: 5, icon: 'ball', wide: true, big: true, label: 'Row A' }, { n: 7, icon: 'ball', label: 'Row B' }] }, [{ op: 'pair' }, { op: 'extra' }]); ok('matchrows pairs five', r.s.pairs === 5 && (r.html.match(/<line /g) || []).length === 5); ok('matchrows rings two extra', (r.html.match(/mri mrx/g) || []).length === 2);
ok('matchrows wide row reaches further', P.matchrows.left(r.s, 0, 4) > P.matchrows.left(r.s, 1, 6));
r = run('matchrows', { rows: [{ n: 4 }, { n: 4 }] }, [{ op: 'pair', n: 2 }, { op: 'pair', n: 5 }, { op: 'extra' }, { op: 'count' }]); ok('matchrows same has no extra', r.s.pairs === 4 && (r.html.match(/mri mrx/g) || []).length === 0); has('matchrows counts', r, '4');
r = run('matchrows', { rows: [{ n: 3, wide: true }, { n: 6 }] }, [{ op: 'line' }]); ok('matchrows lined up stack', P.matchrows.left(r.s, 0, 2) === P.matchrows.left(r.s, 1, 2));
r = run('matchrows', { rows: [{ n: 3 }, { n: 6 }] }); P.matchrows.tap(r.s, 'r1', 4); P.matchrows.tap(r.s, 'r1', 3); ok('matchrows taps per row', P.matchrows.picked(r.s, 'r1').join() === '3,4' && P.matchrows.picked(r.s, 'r0').length === 0);
refuses('matchrows 13 in a row', () => run('matchrows', { rows: [{ n: 13 }, { n: 2 }] }));
r = run('pictures', { groups: [{ n: 1, icon: 'door' }], big: true }); ok('pictures big draws 84 px', r.html.indexOf('width="84"') >= 0 && P.pictures.width(r.s) > P.pictures.width(P.pictures.init({ groups: [{ n: 1, icon: 'door' }] })));
// pictures: one group big
r = run('pictures', { groups: [{ n: 3, icon: 'cat', big: true }, { n: 6, icon: 'dog' }], per: 3 }); ok('pictures one big group', /width:88px/.test(r.html) && r.s.groups[1].big === false);
// pictures as a picture graph
r = run('pictures', { groups: [{ n: 4, icon: 'apple', label: 'apples' }, { n: 2, icon: 'banana', label: 'bananas' }], per: 1, graph: true }); ok('pictures graph lines up from the bottom', /class="pics bot"/.test(r.html));
// write: empty blanks
r = run('write', { lines: ['Where is my hat [a]'], empty: true }); ok('write empty blank has no ?', !/data-slot="a">\?</.test(r.html));
r = run('write', { lines: ['3 + [a] = 5'] }); ok('write blank shows ? by default', /data-slot="a">\?</.test(r.html));
r = run('hundredchart', { from: 91, to: 120, big: true }); ok('hundredchart big', /class="hc big"/.test(r.html) && P.hundredchart.width(r.s) === 580);
// blockspair
r = run('blockspair', { left: 39, right: 51 }); ok('blockspair rods', (r.html.match(/height="13.5"/g) || []).length === 80); ok('blockspair ones', (r.html.match(/height="17"/g) || []).length === 10); has('blockspair numbers', r, '39');
r = run('blockspair', { left: 47, right: 74 }, [{ op: 'sign', to: '<' }]); ok('blockspair sign', /data-part="sign"/.test(r.html));
refuses('blockspair range', () => run('blockspair', { left: 120, right: 4 }));
