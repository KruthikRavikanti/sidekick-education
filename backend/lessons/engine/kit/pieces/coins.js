KIT.piece('coins', {
  spec: {"what": "A row of US coins and bills.", "use": "Naming coins, counting a collection, making an amount, making change. Dollars and cents together.", "params": {"coins": "list of p, n, d, q, h (half dollar) and bills 1, 5, 10, 20", "total": "true shows the total", "values": "false hides the amount written on each coin (to know coins by look)", "names": "true writes each coin's name under it"}, "ops": {"add": {"c": "p|n|d|q|h|1|5|10|20", "n": ""}, "take": {"c": "", "n": ""}, "total": {"show": ""}}, "taps": "coins (a tap picks a coin)", "parts": "total", "sample": {"params": {"coins": ["q", "d", "d", "n", "p", "p"]}, "ops": [{"op": "total"}, {"op": "add", "c": "q"}, {"op": "take", "c": "p", "n": 2}]}, "group": "Measurement", "version": 2},
  css: `.coinn{display:flex;flex-direction:column;align-items:center;gap:6px}.coinn small{font:600 16px Fredoka,sans-serif;color:var(--sand)}.coin.bill{border-radius:10px;width:96px;height:50px;background:var(--lime);outline:3px solid #8ea543;outline-offset:-7px;font-size:22px}.coin.k-h{width:76px;height:76px;font-size:20px}`,
  init(p) { let id = 0; (p.coins || []).forEach((c) => need(COIN[c], 'coins: use p, n, d, q, h, 1, 5, 10 or 20')); return { coins: (p.coins || []).map((c) => ({ id: id++, c, x: false })), total: !!p.total, nid: 100, vals: p.values !== false, names: !!p.names }; },
  width(s) { return Math.max(240, Math.min(620, s.coins.length * 74 + 40)); },
  draw(s) { const sum = s.coins.reduce((t, c) => t + COIN[c.c][0], 0); return '<div class="coins"><div class="coinrow">' + s.coins.map((c, i) => `<button class="coin ${COIN[c.c][0] >= 100 ? 'bill' : 'k-' + c.c}${c.x ? ' pick' : ''}" data-k="cn${c.id}" data-tap="coins:${i}" aria-label="A ${COIN[c.c][1]}">${s.vals === false ? '' : COIN[c.c][0] >= 100 ? '$' + COIN[c.c][0] / 100 : COIN[c.c][0] + '¢'}</button>`).map((b, i) => s.names ? `<span class="coinn">${b}<small>${esc(COIN[s.coins[i].c][1])}</small></span>` : b).join('') + '</div>' + (s.total ? `<div class="chips"><span data-part="total">${sum >= 100 ? '$' + (sum / 100).toFixed(2) : sum + '¢'}</span></div>` : '') + '</div>'; },
  ops: {
    add(s, a) { need(COIN[a.c], 'coins.add: use p, n, d, q, h, 1, 5, 10 or 20'); rng(a.n || 1).forEach(() => s.coins.push({ id: s.nid++, c: a.c, x: false })); },
    take(s, a) { let n = a.n || 1; for (let i = s.coins.length - 1; i >= 0 && n > 0; i--) if (s.coins[i].c === a.c) { s.coins.splice(i, 1); n--; } need(n === 0, 'coins.take: not enough of that coin'); },
    total(s, a) { s.total = a.show !== false; }
  },
  tap(s, g, i) { if (s.coins[i]) s.coins[i].x = !s.coins[i].x; },
  picked(s) { return s.coins.map((c, i) => c.x ? i : -1).filter((i) => i >= 0); }
});
