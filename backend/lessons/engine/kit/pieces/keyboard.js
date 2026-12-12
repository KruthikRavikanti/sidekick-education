KIT.piece('keyboard', {
  spec: { what: 'A computer keyboard with the letter keys, the home row and the space bar.', use: 'Finding letters on a keyboard, the home row, which hand types which key, typing a word key by key.', params: { press: 'letters that start lit up, like "cat"' }, ops: { press: 'keys: the letters to light up, like "cat" (use a space for the space bar)', home: 'show: colour the home row keys', hands: 'show: colour the left-hand keys and the right-hand keys', clear: '' }, taps: 'keys (in a tap turn use "value" with the letters)', parts: 'k<letter>, space', sample: { params: {}, ops: [{ op: 'home' }, { op: 'home', show: false }, { op: 'hands' }, { op: 'hands', show: false }, { op: 'press', keys: 'cat' }] }, group: 'Words and sounds', version: 1 },
  R: ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'],
  K() { return this.R.join('') + ' '; },
  init(p) { const s = { on: {}, home: false, hands: false, x: {} }; String(p.press || '').toLowerCase().split('').forEach((ch) => { if (this.K().indexOf(ch) >= 0) s.on[ch] = true; }); return s; },
  width() { return 540; },
  draw(s) { const K = this.K(); let h = '';
    this.R.forEach((row, r) => row.split('').forEach((ch, c) => { const i = K.indexOf(ch), x = 14 + r * 22 + c * 48, y = 10 + r * 50, left = r === 0 ? c < 5 : r === 1 ? c < 5 : c < 5, isHome = r === 1 && (c < 4 || (c > 5 && c < 10)), fill = s.x[i] ? C.orange : s.on[ch] ? C.cream : s.home && isHome ? C.lime : s.hands ? (left ? C.orange : C.sun) : C.soft, dark = s.x[i] || s.on[ch] || (s.home && isHome) || s.hands; h += `<g data-part="k${ch}" data-tap="keys:${i}"><rect x="${x}" y="${y}" width="44" height="44" rx="9" fill="${fill}"/>${TX(x + 22, y + 30, ch, dark ? 'dk' : '')}${ch === 'f' || ch === 'j' ? LN(x + 15, y + 38, x + 29, y + 38, dark ? C.forest : C.sand, 3) : ''}</g>`; }));
    h += `<g data-part="space" data-tap="keys:30"><rect x="140" y="160" width="250" height="40" rx="9" fill="${s.x[30] ? C.orange : s.on[' '] ? C.cream : C.soft}"/></g>`;
    return SVG(540, 208, h); },
  ops: { press(s, a) { const K = PIECES.keyboard.K(); s.on = {}; String(a.keys || '').toLowerCase().split('').forEach((ch) => { need(K.indexOf(ch) >= 0, 'keyboard.press: there is no ' + ch + ' key here'); s.on[ch] = true; }); }, home(s, a) { s.home = a.show !== false; }, hands(s, a) { s.hands = a.show !== false; }, clear(s) { s.on = {}; s.home = false; s.hands = false; s.x = {}; } },
  tap: PICK.tap, picked: PICK.picked, indexOf(s, v) { return this.K().indexOf(String(v).toLowerCase()); }
});
