KIT.piece('radians', {
  spec: { what: 'A circle with an angle that opens from the right-hand side. The piece writes the angle in degrees and in radians as a multiple of π in lowest terms, and can lay one radius along the edge to show what one radian is.',
    use: 'What a radian is, changing between degrees and radians, arc length as the angle in radians times the radius, common angles such as π/6, π/4, π/2 and π.',
    params: { deg: 'the angle in degrees, a multiple of 15 from 0 to 360 (default 90)' },
    ops: { turn: 'deg: open the angle to this many degrees', one: 'show: lay one radius along the edge, which marks one radian', arc: 'show: write the arc length as so many radii' },
    knobs: 'open 15° more, close 15°; the value is the angle in radians, like π/2', parts: 'wedge, arc, one, degrees, radians, length',
    sample: { params: { deg: 90 }, ops: [{ op: 'one' }, { op: 'turn', deg: 180 }, { op: 'arc' }, { op: 'turn', deg: 60 }] }, group: 'Geometry' },
  init(p) { const s = { deg: p.deg === undefined ? 90 : +p.deg, one: false, arc: false }; PIECES.radians.ok(s.deg); return s; },
  ok(d) { need(Number.isInteger(d) && d >= 0 && d <= 360 && d % 15 === 0, 'radians: the angle is a multiple of 15 from 0 to 360'); },
  /* the angle as a multiple of π in lowest terms: 90 -> "π/2", 270 -> "3π/2", 360 -> "2π" */
  rad(deg) { if (deg === 0) return '0'; const q = RAT.red(deg, 180); return (q[0] === 1 ? '' : q[0]) + 'π' + (q[1] === 1 ? '' : '/' + q[1]); },
  at(a, r) { const t = a * Math.PI / 180; return [+(150 + r * Math.cos(t)).toFixed(1), +(135 - r * Math.sin(t)).toFixed(1)]; },
  sweep(a, r) { const P = PIECES.radians, e = P.at(a, r); return a >= 360 ? `M${150 + r} 135A${r} ${r} 0 1 0 ${150 - r} 135A${r} ${r} 0 1 0 ${150 + r} 135` : `M${150 + r} 135A${r} ${r} 0 ${a > 180 ? 1 : 0} 0 ${e[0]} ${e[1]}`; },
  width() { return 700; },
  draw(s) { const P = PIECES.radians, R = 100, e = P.at(s.deg, R); let h = `<circle cx="150" cy="135" r="${R}" fill="${C.soft}" stroke="${C.sand}" stroke-width="3"/>`;
    if (s.deg > 0) h += `<path data-part="wedge" data-k="wedge" d="${s.deg >= 360 ? P.sweep(360, R) : 'M150 135L' + (150 + R) + ' 135' + P.sweep(s.deg, R).replace(/^M[\d. ]+/, '') + 'Z'}" fill="${C.lime}" opacity=".3"/><path data-part="arc" data-k="arc" d="${P.sweep(s.deg, R)}" fill="none" stroke="${C.sun}" stroke-width="7" stroke-linecap="round"/>`;
    h += LN(150, 135, 150 + R, 135, C.sand, 4) + LN(150, 135, e[0], e[1], C.sand, 4) + `<circle cx="150" cy="135" r="5" fill="${C.sand}"/>` + TX(200, 128, 'r', 's');
    if (s.one) { const o = P.at(180 / Math.PI, R + 14); h += `<g data-part="one" data-k="one"><path d="${`M${150 + R + 14} 135A${R + 14} ${R + 14} 0 0 0 ${o[0]} ${o[1]}`}" fill="none" stroke="${C.orange}" stroke-width="6" stroke-linecap="round"/>${TX(P.at(28, R + 34)[0], P.at(28, R + 34)[1], 'r', 's or')}</g>`; }
    h += `<g data-part="degrees"><text x="310" y="52" class="kt b l">${s.deg}°</text></g><g data-part="radians"><text x="310" y="100" class="kt h l sun">${P.rad(s.deg)}</text><text x="310" y="136" class="kt l">radians, about ${(s.deg * Math.PI / 180).toFixed(2)}</text></g>`;
    if (s.one) h += `<text x="310" y="180" class="kt l or">1 radian: the arc is one radius long</text>`;
    if (s.arc) h += `<g data-part="length"><text x="310" y="222" class="kt l lm">arc length = ${P.rad(s.deg) === '0' ? '0' : P.rad(s.deg) + ' × r'}</text></g>`;
    return SVG(700, 270, h); },
  ops: { turn(s, a) { const d = +a.deg; PIECES.radians.ok(d); s.deg = d; }, one(s, a) { s.one = a.show !== false; }, arc(s, a) { s.arc = a.show !== false; } },
  knobs(s) { return [{ t: 'Open 15°', f() { if (s.deg < 360) s.deg += 15; } }, { t: 'Close 15°', f() { if (s.deg > 0) s.deg -= 15; } }]; },
  value(s) { return PIECES.radians.rad(s.deg); }
});
