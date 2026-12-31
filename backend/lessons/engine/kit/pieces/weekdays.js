// The seven days of the week in a row, with today lit up and, when asked, yesterday and tomorrow named under their
// days. For young children learning the order of days and the words yesterday, today and tomorrow.
KIT.piece('weekdays', {
  spec: { what: 'The seven days of the week in a row, Sunday to Saturday, with today lit up.', use: 'Days of the week in order, yesterday, today and tomorrow, the day before and the day after, for K to 1.', params: { today: '0 to 6: which day is today (0 is Sunday)', tags: 'true writes yesterday and tomorrow under their days', short: 'true writes short names (Sun, Mon)' }, ops: { today: 'd: make another day today', tags: 'show: write or take away the yesterday and tomorrow tags', clear: 'take off any tapped rings' }, taps: 'days (a tap rings one day, a second tap takes the ring off)', parts: 'd<0 to 6>, today', sample: { params: { today: 1, tags: false }, ops: [{ op: 'tags', show: true }, { op: 'today', d: 2 }] }, group: 'Measurement and data', version: 1 },
  NAMES: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  css: `.wkd{display:flex;gap:8px;justify-content:center;align-items:flex-start}.wkd .wd{display:flex;flex-direction:column;align-items:center;gap:8px}.wkd button{width:128px;height:96px;border-radius:18px;background:var(--forest-soft,#0b5c35);color:var(--cream);font:600 19px Fredoka,sans-serif;padding:0 4px}.wkd.sh button{width:90px;font-size:26px}.wkd button.td{background:var(--sun);color:var(--forest)}.wkd button.ring{outline:5px solid var(--sun);outline-offset:3px}.wkd button.td.ring{outline-color:var(--cream)}.wkd small{font:600 16px Fredoka,sans-serif;border-radius:10px;padding:3px 10px;min-height:22px}.wkd small.y{background:var(--lime);color:var(--forest)}.wkd small.t{background:var(--orange);color:var(--forest)}.wkd small.n{background:var(--cream);color:var(--forest)}`,
  init(p) { const t = p.today === undefined ? 1 : +p.today; need(t >= 0 && t <= 6, 'weekdays: today is 0 to 6'); return { today: t, tags: !!p.tags, short: !!p.short, x: {} }; },
  width(s) { return s.short ? 7 * 98 : 7 * 136; },
  draw(s) {
    const tag = (i) => { if (i === s.today) return '<small class="n" data-part="today">today</small>'; if (!s.tags) return '<small></small>'; if (i === s.today - 1) return '<small class="y">yesterday</small>'; if (i === s.today + 1) return '<small class="t">tomorrow</small>'; return '<small></small>'; };
    return `<div class="wkd${s.short ? ' sh' : ''}">` + this.NAMES.map((nm, i) => `<div class="wd" data-part="d${i}"><button class="${i === s.today ? 'td' : ''}${s.x[i] ? ' ring' : ''}" data-tap="days:${i}" aria-label="${nm}">${s.short ? nm.slice(0, 3) : nm}</button>${tag(i)}</div>`).join('') + '</div>';
  },
  ops: {
    today(s, a) { need(a.d >= 0 && a.d <= 6, 'weekdays.today: d is 0 to 6'); s.today = +a.d; },
    tags(s, a) { s.tags = a.show !== false; },
    clear(s) { s.x = {}; }
  },
  tap(s, g, i) { s.x[i] = !s.x[i]; },
  picked(s) { return Object.keys(s.x).filter((k) => s.x[k]).map(Number).sort((a, b) => a - b); }
});
