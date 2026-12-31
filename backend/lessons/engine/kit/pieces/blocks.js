KIT.piece('blocks', {
  spec: {"what": "Base-ten blocks: hundreds flats, tens rods and ones.", "use": "Place value, regrouping in addition and subtraction, comparing numbers.", "params": {"hundreds": "0 to 4", "tens": "0 to 9", "ones": "0 to 19", "chips": "false hides the count labels"}, "ops": {"lift": {}, "trade": {"from": "tens (one ten becomes 10 ones) or hundreds"}, "join": {"to": "tens (10 ones become one ten) or hundreds"}, "take": {"what": "ones|tens|hundreds", "n": "how many to take away"}, "give": {"what": "", "n": ""}, "settle": {}}, "knobs": "trade a ten for ten ones, put that ten back; the value is how many ones there are. So the kid makes the trade: an adjust turn whose right is the ones after it", "taps": "ones, tens, hundreds (a tap takes one away, a second tap puts it back)", "parts": "count.ones, count.tens, count.hundreds", "sample": {"params": {"tens": 4, "ones": 7}, "ops": [{"op": "lift"}, {"op": "trade", "from": "tens"}, {"op": "settle"}, {"op": "take", "what": "ones", "n": 9}, {"op": "take", "what": "tens", "n": 1}]}, "group": "Place value", "version": 1},
  init(p) { let id = 0; const mk = (n) => rng(n).map(() => ({ id: id++, x: false })); return { H: mk(p.hundreds), T: mk(p.tens), O: mk(p.ones), nid: 500, chips: p.chips !== false }; },
  u(s) { return s.H.length ? 15 : 24; },
  width(s) { const u = this.u(s); return Math.max(300, s.H.length * (u * 10 + 12) + s.T.length * (u + 10) + Math.min(5, Math.max(1, s.O.length)) * 44 + (s.O.some((o) => o.f) ? 250 : 0) + 110); },
  draw(s) {
    const u = this.u(s), live = (L) => L.filter((v) => !v.x).length;
    const one = (o, i) => `<button class="one${o.x ? ' gone' : ''}" data-k="o${o.id}" data-tap="ones:${i}" aria-label="${o.x ? 'Put this one back' : 'Take this one away'}"><i style="width:${u + 2}px;height:${u + 2}px"></i></button>`;
    const fresh = s.O.map((o, i) => [o, i]).filter((v) => v[0].f), rest = s.O.map((o, i) => [o, i]).filter((v) => !v[0].f);
    let h = '<div class="bk"><div class="bkrow">';
    if (s.H.length) h += `<div class="bkg">${s.H.map((v, i) => `<button class="flat${v.x ? ' gone' : ''}" data-k="h${v.id}" data-tap="hundreds:${i}" style="width:${u * 10}px;height:${u * 10}px;background-size:${u}px ${u}px" aria-label="A hundred"></button>`).join('')}</div>`;
    if (s.T.length) h += `<div class="bkg">${s.T.map((v, i) => `<button class="rod${v.x ? ' gone' : ''}${v.lift ? ' lift' : ''}" data-k="t${v.id}" data-tap="tens:${i}" style="width:${u}px;height:${u * 10}px;background-size:${u}px ${u}px" aria-label="A ten"></button>`).join('')}</div>`;
    if (fresh.length) h += `<div class="ones fresh" data-k="fresh">${fresh.map((v) => one(v[0], v[1])).join('')}</div>`;
    if (rest.length) h += `<div class="ones" style="grid-template-columns:repeat(${Math.min(5, rest.length)},44px)">${rest.map((v) => one(v[0], v[1])).join('')}</div>`;
    h += '</div>';
    if (s.chips) h += `<div class="chips">${s.H.length ? `<span data-part="count.hundreds">${live(s.H)} ${live(s.H) === 1 ? 'hundred' : 'hundreds'}</span>` : ''}<span data-part="count.tens">${live(s.T)} ${live(s.T) === 1 ? 'ten' : 'tens'}</span><span data-part="count.ones">${live(s.O)} ${live(s.O) === 1 ? 'one' : 'ones'}</span></div>`;
    return h + '</div>';
  },
  ops: {
    lift(s) { const t = s.T.filter((v) => !v.x).pop(); need(t, 'blocks.lift: there is no ten'); t.lift = true; },
    trade(s, a) {
      if ((a.from || 'tens') === 'tens') { const t = s.T.filter((v) => !v.x).pop(); need(t, 'blocks.trade: there is no ten to trade'); s.T.splice(s.T.indexOf(t), 1); s.O = rng(10).map(() => ({ id: s.nid++, x: false, f: true })).concat(s.O); }
      else { const hd = s.H.filter((v) => !v.x).pop(); need(hd, 'blocks.trade: there is no hundred to trade'); s.H.splice(s.H.indexOf(hd), 1); rng(10).forEach(() => s.T.push({ id: s.nid++, x: false })); }
    },
    join(s, a) {
      if ((a.to || 'tens') === 'tens') { const L = s.O.filter((v) => !v.x); need(L.length >= 10, 'blocks.join: fewer than 10 ones'); L.slice(-10).forEach((v) => s.O.splice(s.O.indexOf(v), 1)); s.T.push({ id: s.nid++, x: false }); }
      else { const L = s.T.filter((v) => !v.x); need(L.length >= 10, 'blocks.join: fewer than 10 tens'); L.slice(-10).forEach((v) => s.T.splice(s.T.indexOf(v), 1)); s.H.push({ id: s.nid++, x: false }); }
    },
    take(s, a) { const L = s[BK[a.what || 'ones']]; let n = a.n; for (let i = L.length - 1; i >= 0 && n > 0; i--) if (!L[i].x) { L[i].x = true; n--; } need(n === 0, 'blocks.take: not enough ' + (a.what || 'ones')); },
    give(s, a) { const L = s[BK[a.what || 'ones']]; rng(a.n).forEach(() => L.push({ id: s.nid++, x: false })); },
    settle(s) { s.O.forEach((o) => { o.f = false; }); s.T.forEach((t) => { t.lift = false; }); }
  },
  knobs(s) { const P = PIECES.blocks; return [
    { t: 'Trade a ten', f() { if (s.T.some((v) => !v.x) && s.O.length < 20) P.ops.trade(s, { from: 'tens' }); } },
    { t: 'Put it back', f() { const L = s.O.filter((o) => o.f && !o.x); if (L.length < 10) return; L.slice(0, 10).forEach((v) => s.O.splice(s.O.indexOf(v), 1)); s.T.push({ id: s.nid++, x: false }); } }]; },
  value(s) { return s.O.filter((v) => !v.x).length; },
  tap(s, g, i) { const v = s[BK[g]][i]; if (v) v.x = !v.x; },
  picked(s, g) { return s[BK[g || 'ones']].map((v, i) => v.x ? i : -1).filter((i) => i >= 0); }
});
