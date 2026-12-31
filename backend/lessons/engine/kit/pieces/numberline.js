KIT.piece('numberline', {
  spec: {"what": "A number line with ticks, dots and hops.", "use": "Counting on and back, rounding, comparing, fractions and decimals on a line, elapsed time, negative numbers. Inequalities and intervals with open and closed ends.", "params": {"min": "", "max": "", "step": "distance between ticks; may be a fraction like '1/4'", "den": "label ticks as fractions with this denominator", "labels": "auto | all | ends | wholes (only the whole numbers, for fractions past 1)"}, "ops": {"point": {"v": "value", "label": "", "k": "name, so the same dot can be moved later", "color": "orange|lime"}, "hop": {"from": "", "to": "", "label": ""}, "clear": {"what": "hops | points"}, "ray": {"from": "where it starts", "dir": "left | right (leave out when \"to\" is given)", "to": "where a stretch ends", "open": "true draws hollow dots (the end is not included)"}}, "taps": "ticks (in a tap turn use \"value\" to name the right tick)", "parts": "point.<k>", "sample": {"params": {"min": 0, "max": 2, "step": "1/4", "den": 4}, "ops": [{"op": "point", "v": "3/4", "label": "start"}, {"op": "hop", "from": "3/4", "to": "1", "label": "+ 1/4"}, {"op": "hop", "from": "1", "to": "3/2", "label": "+ 2/4"}, {"op": "point", "v": "3/2", "k": "end", "color": "lime"}, {"op": "ray", "from": "1/2", "dir": "right", "open": true}]}, "group": "Counting and number", "version": 2},
  init(p) { const min = num(p.min || 0), max = num(p.max), step = num(p.step || 1); need(max > min && step > 0 && (max - min) / step <= 60, 'numberline: bad range'); return { min, max, step, den: p.den || 0, labels: p.labels || 'auto', points: [], hops: [], rays: [], sel: null }; },
  width() { return 660; },
  n(s) { return Math.round((s.max - s.min) / s.step); },
  x(s, v) { return 40 + (num(v) - s.min) / (s.max - s.min) * 580; },
  lab(s, v) { if (s.den) { const k = Math.round(v * s.den); return k % s.den === 0 ? String(k / s.den) : k + '/' + s.den; } return String(Math.round(v * 1000) / 1000); },
  indexOf(s, v) { return Math.round((num(v) - s.min) / s.step); },
  draw(s) {
    const n = this.n(s), every = s.labels === 'all' ? 1 : s.labels === 'ends' ? n : n <= 12 ? 1 : n <= 24 ? 2 : 5;
    let h = `<svg viewBox="0 0 660 190" width="660" height="190"><line x1="30" y1="120" x2="630" y2="120" stroke="${'#f3ecdb'}" stroke-width="5" stroke-linecap="round"/>`;
    rng(n + 1).forEach((i) => {
      const v = s.min + i * s.step, x = this.x(s, v), big = s.labels === 'wholes' ? Math.abs(v - Math.round(v)) < 1e-9 : i % every === 0;
      h += `<line x1="${x}" y1="${big ? 104 : 110}" x2="${x}" y2="${big ? 136 : 130}" stroke="#f3ecdb" stroke-width="4" stroke-linecap="round"/>`;
      if (big) { const t = this.lab(s, v), m = t.match(/^(-?)(\d+)\/(\d+)$/); h += m ? (m[1] ? `<text class="nlt" x="${x - 14}" y="170" text-anchor="end">−</text>` : '') + `<text class="nlt" x="${x}" y="158" text-anchor="middle">${m[2]}</text><line x1="${x - 10}" y1="163" x2="${x + 10}" y2="163" stroke="#f3ecdb" stroke-width="2.5"/><text class="nlt" x="${x}" y="184" text-anchor="middle">${m[3]}</text>` : `<text class="nlt" x="${x}" y="164" text-anchor="middle">${esc(t.replace(/^-/, '−'))}</text>`; }
      h += `<rect class="nlhit${s.sel === i ? ' on' : ''}" data-tap="ticks:${i}" x="${x - Math.max(9, 290 / n)}" y="88" width="${Math.max(18, 580 / n)}" height="64" rx="10"/>`;
      if (s.sel === i) h += `<circle data-k="sel" cx="${x}" cy="120" r="11" fill="#ffd45c"/>`;
    });
    s.hops.forEach((hp) => { const a = this.x(s, hp.from), b = this.x(s, hp.to), top = 112 - Math.min(70, 22 + Math.abs(b - a) * 0.32); h += `<path class="hop" data-k="hop${hp.k}" pathLength="1" d="M${a} 112 Q${(a + b) / 2} ${top - 30} ${b} 112" fill="none" stroke="#b7ce63" stroke-width="5" stroke-linecap="round"/>${hp.label ? `<text class="nll" data-k="hl${hp.k}" x="${(a + b) / 2}" y="${Math.max(18, top - 8)}" text-anchor="middle">${esc(hp.label)}</text>` : ''}`; });
    s.rays.forEach((r, i) => { const a = this.x(s, r.from), b = r.to !== undefined ? this.x(s, r.to) : r.dir === 'left' ? 26 : 634, dot = (x) => `<circle cx="${x}" cy="120" r="11" fill="${r.open ? '#054a29' : '#ffd45c'}" stroke="#ffd45c" stroke-width="5"/>`; h += `<g data-k="ray${i}"><line x1="${a}" y1="120" x2="${b}" y2="120" stroke="#ffd45c" stroke-width="9" stroke-linecap="round"/>${r.to === undefined ? `<path d="M${b} 120 l${r.dir === 'left' ? 14 : -14} -11 v22Z" fill="#ffd45c"/>` : dot(b)}${dot(a)}</g>`; });
    s.points.forEach((pt) => { const x = this.x(s, pt.v); h += `<g data-k="pt${pt.k}" data-part="point.${pt.k}"><circle cx="${x}" cy="120" r="12" fill="${pt.color === 'lime' ? '#b7ce63' : '#f79256'}"/>${pt.label ? `<text class="nll" x="${x}" y="92" text-anchor="middle">${esc(pt.label)}</text>` : ''}</g>`; });
    return h + '</svg>';
  },
  ops: {
    point(s, a) { const v = num(a.v); need(v >= s.min - 1e-9 && v <= s.max + 1e-9, 'numberline.point: ' + a.v + ' is off the line'); let k = a.k || 'p', old = s.points.find((p) => p.k === k); if (!a.k && old && Math.abs(old.v - v) > 1e-9) { let i = 2; while (s.points.some((p) => p.k === 'p' + i)) i++; k = 'p' + i; old = null; } /* a dot with no name is a new dot */ if (old) Object.assign(old, { v, label: a.label === undefined ? old.label : a.label, color: a.color || old.color }); else s.points.push({ k, v, label: a.label || '', color: a.color }); },
    hop(s, a) { const f = num(a.from), t = num(a.to); need(Math.min(f, t) >= s.min - 1e-9 && Math.max(f, t) <= s.max + 1e-9, 'numberline.hop: off the line'); s.hops.push({ k: s.hops.length, from: f, to: t, label: a.label || '' }); },
    ray(s, a) { const f = num(a.from); need(f >= s.min - 1e-9 && f <= s.max + 1e-9 && (a.to !== undefined || a.dir === 'left' || a.dir === 'right'), 'numberline.ray: start it on the line and give dir or to'); need(s.rays.length < 3, 'numberline.ray: at most 3'); s.rays.push({ from: f, to: a.to === undefined ? undefined : num(a.to), dir: a.dir, open: !!a.open }); },
    clear(s, a) { if (!a.what) s.rays = []; if (!a.what || a.what === 'hops') s.hops = []; if (!a.what || a.what === 'points') s.points = []; s.sel = null; }
  },
  tap(s, g, i) { s.sel = s.sel === i ? null : i; },
  picked(s) { return s.sel === null ? [] : [s.sel]; }
});
