KIT.piece('repeatfrac', {
  spec: { what: 'A repeating decimal turned into a fraction. Call the number x. Multiplying by 10, 100 or 1000 (one zero for each repeating digit) slides the decimal point past one block, so x and the bigger number have exactly the same tail. Subtracting makes the tails cancel, leaving a whole number of x\'s equal to a whole number. The piece lines the digits up so the matching tails show.', use: 'Writing a repeating decimal as a fraction, why every repeating decimal is rational, 0.333… = 1/3, 0.2727… = 27/99 = 3/11, the 9s and 99s pattern.', params: { block: 'the digits that repeat after the point, 1 to 4 digits, like "3" or "27" (the decimal is 0.272727…)', letter: 'the name for the number (default x)' }, ops: { times: 'show: write the number times 10, 100 or 1000, lined up under it', tails: 'show: shade the matching tails', subtract: 'show: subtract the rows so the tails cancel', solve: 'show: divide to write the number as a fraction', simplify: 'show: write the fraction in lowest terms (if it can be)' }, parts: 'x, times, subtract, solve, simplify', sample: { params: { block: '27' }, ops: [{ op: 'times' }, { op: 'tails' }, { op: 'subtract' }, { op: 'solve' }, { op: 'simplify' }] }, group: 'Number', version: 1 },
  init(p) {
    const b = String(p.block === undefined ? '3' : p.block); need(/^\d{1,4}$/.test(b) && /[1-9]/.test(b), 'repeatfrac: block is 1 to 4 digits, not all zeros'); need(!/^9+$/.test(b), 'repeatfrac: a block of all 9s is a whole number');
    const lt = String(p.letter || 'x'); need(/^[a-z]$/.test(lt), 'repeatfrac: letter is one small letter');
    return { b, lt, tm: false, tl: false, sb: false, sv: false, sm: false };
  },
  width() { return 560; },
  nums(s) { const k = s.b.length, num = parseInt(s.b, 10), den = Math.pow(10, k) - 1, g = (a, c) => c ? g(c, a % c) : a, d = g(num, den); return { k, mult: Math.pow(10, k), num, den, rn: num / d, rd: den / d }; },
  draw(s) {
    const N = this.nums(s), reps = N.k === 1 ? 6 : N.k === 2 ? 3 : 2, tail = s.b.repeat(reps), lt = s.lt;
    const row = (y, label, whole, frac, cls, part) => { let h = `<g data-part="${part}"><text x="176" y="${y}" class="kt r b ${cls}">${esc(label)}</text><text x="216" y="${y}" class="kt r b ${cls}">${esc(whole)}</text>`;
      if (frac) { h += `<text x="224" y="${y}" class="kt b ${cls}">.</text>`; if (s.tl) h += `<rect x="236" y="${y - 30}" width="${tail.length * 22 + 26}" height="40" rx="10" fill="${C.lime}" opacity="${s.sb ? 0.35 : 0.9}"/>`; tail.split('').forEach((d, i) => { h += TX(248 + i * 22, y, d, 'b' + (s.tl ? ' dk' : ' ' + cls)); }); h += TX(248 + tail.length * 22, y, '…', 'b' + (s.tl ? ' dk' : ' ' + cls)); if (s.sb) h += LN(236, y - 10, 262 + tail.length * 22, y - 10, C.orange, 4); }
      return h + '</g>'; };
    let h = row(60, lt + ' =', '0', true, '', 'x');
    if (s.tm) h += `<g data-part="times"><text x="62" y="104" class="kt r sun">× ${N.mult}</text>${ARROW(76, 70, 76, 122, C.sun, 3)}</g>` + row(130, N.mult + lt + ' =', String(N.num), true, '', 'timesrow');
    if (s.sb) { h += `<g data-part="subtract">${LN(80, 152, 480, 152, C.sand, 4)}${TX(100, 122, '−', 'b')}<text x="176" y="196" class="kt r b sun">${N.den + lt} =</text><text x="216" y="196" class="kt r b sun">${N.num}</text><text x="248" y="194" class="kt l s lm">the tails cancel</text></g>`; }
    if (s.sv) { const fr = N.num + '/' + N.den; h += `<g data-part="solve"><text x="176" y="250" class="kt r b sun">${lt} =</text><text x="196" y="250" class="kt l b sun">${esc(fr)}</text>`; if (s.sm && N.rd !== N.den) h += `<text x="${212 + fr.length * 17}" y="250" class="kt l b sun">= ${N.rn}/${N.rd}</text>`; h += '</g>'; }
    return SVG(560, s.sv ? 270 : s.sb ? 214 : s.tm ? 150 : 84, h);
  },
  ops: {
    times(s, a) { s.tm = a.show !== false; },
    tails(s, a) { s.tl = a.show !== false; },
    subtract(s, a) { s.sb = a.show !== false; if (s.sb) { s.tm = true; s.tl = true; } },
    solve(s, a) { s.sv = a.show !== false; if (s.sv) { s.tm = true; s.sb = true; s.tl = true; } },
    simplify(s, a) { s.sm = a.show !== false; if (s.sm) { s.tm = s.sb = s.tl = s.sv = true; } }
  }
});
