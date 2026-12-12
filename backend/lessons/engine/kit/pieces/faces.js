KIT.piece('faces', {
  spec: { what: 'A row of faces showing feelings: happy, sad, mad, scared, surprised, proud, worried, calm, tired and excited.', use: 'How a character feels and how that changes, feeling words, matching a feeling to what happened in the story.', params: { faces: 'list of 2 to 6 feelings from: happy, sad, mad, scared, surprised, proud, worried, calm, tired, excited', names: 'false hides the words under the faces' }, ops: { color: 'name, style: sun | none', names: 'show' }, taps: 'faces (in a tap turn use "value" with the feeling)', parts: 'the feeling names', sample: { params: { faces: ['happy', 'sad', 'mad', 'scared', 'surprised', 'proud'] }, ops: [{ op: 'color', name: 'scared' }, { op: 'names', show: false }, { op: 'names' }] }, group: 'Sentences and reading', version: 2 },
  F: {
    happy: '<circle cx="-12" cy="-8" r="4"/><circle cx="12" cy="-8" r="4"/><path d="M-15 8 Q0 24 15 8" fill="none" stroke-width="4"/>',
    sad: '<circle cx="-12" cy="-6" r="4"/><circle cx="12" cy="-6" r="4"/><path d="M-13 18 Q0 6 13 18" fill="none" stroke-width="4"/><path d="M-22 -17 L-8 -21 M22 -17 L8 -21" stroke-width="3" fill="none"/>',
    mad: '<circle cx="-12" cy="-4" r="4"/><circle cx="12" cy="-4" r="4"/><path d="M-22 -18 L-6 -11 M22 -18 L6 -11" stroke-width="4" fill="none"/><path d="M-12 16 Q0 9 12 16" fill="none" stroke-width="4"/>',
    scared: '<circle cx="-12" cy="-8" r="7" fill="#fff9f0" stroke-width="3"/><circle cx="12" cy="-8" r="7" fill="#fff9f0" stroke-width="3"/><circle cx="-12" cy="-8" r="2.5"/><circle cx="12" cy="-8" r="2.5"/><path d="M-12 16 q4 -6 8 0 q4 6 8 0 q4 -6 8 0" fill="none" stroke-width="3.5"/>',
    surprised: '<circle cx="-12" cy="-8" r="5"/><circle cx="12" cy="-8" r="5"/><ellipse cx="0" cy="14" rx="7" ry="9"/><path d="M-20 -22 Q-12 -27 -5 -22 M20 -22 Q12 -27 5 -22" stroke-width="3" fill="none"/>',
    proud: '<path d="M-18 -8 Q-12 -15 -6 -8 M6 -8 Q12 -15 18 -8" fill="none" stroke-width="4"/><path d="M-16 6 Q0 26 16 6Z"/>',
    worried: '<circle cx="-12" cy="-5" r="4"/><circle cx="12" cy="-5" r="4"/><path d="M-21 -15 L-7 -20 M21 -15 L7 -20" stroke-width="3" fill="none"/><path d="M-10 15 H10" stroke-width="4" fill="none"/>',
    calm: '<path d="M-18 -7 H-6 M6 -7 H18" stroke-width="4" fill="none"/><path d="M-10 10 Q0 17 10 10" fill="none" stroke-width="4"/>',
    tired: '<path d="M-19 -7 Q-12 -1 -5 -7 M5 -7 Q12 -1 19 -7" fill="none" stroke-width="4"/><ellipse cx="0" cy="14" rx="6" ry="5"/>',
    excited: '<circle cx="-12" cy="-9" r="5"/><circle cx="12" cy="-9" r="5"/><path d="M-22 -23 L-9 -20 M22 -23 L9 -20" stroke-width="3" fill="none"/><path d="M-17 4 Q0 30 17 4Z"/>'
  },
  init(p) { const f = (p.faces || ['happy', 'sad', 'mad']).map(String); need(f.length >= 2 && f.length <= 6 && f.every((n) => this.F[n]), 'faces: 2 to 6 feelings from happy, sad, mad, scared, surprised, proud, worried, calm, tired, excited'); return { f, names: p.names !== false, st: {}, x: {} }; },
  width(s) { return s.f.length * 96 + 10; },
  draw(s) { let h = ''; s.f.forEach((n, i) => { const cx = 53 + i * 96; h += `<g data-part="${n}" data-tap="faces:${i}"><circle cx="${cx}" cy="48" r="40" fill="${s.x[i] ? C.orange : s.st[n] ? C.sun : C.cream}"/><g transform="translate(${cx} 48)" fill="${C.forest}" stroke="${C.forest}" stroke-width="0" stroke-linecap="round">${this.F[n]}</g>${s.names ? TX(cx, 116, n, 's' + (s.st[n] ? ' sun' : '')) : ''}</g>`; }); return SVG(this.width(s), s.names ? 126 : 96, h); },
  ops: { color(s, a) { need(s.f.indexOf(String(a.name)) >= 0, 'faces.color: no face called ' + a.name); if (a.style === 'none') delete s.st[a.name]; else s.st[a.name] = 'sun'; }, names(s, a) { s.names = a.show !== false; } },
  tap: PICK.tap, picked: PICK.picked, indexOf(s, v) { return s.f.indexOf(String(v)); }
});
