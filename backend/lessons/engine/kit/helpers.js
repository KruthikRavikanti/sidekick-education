/* Board pieces. Each piece: init(params) -> state, width(state), draw(state) -> html, ops{name(state, args)},
   and for kid taps: tap(state, group, index), picked(state, group), optional indexOf(state, value), fill(state, slot, value).
   Elements carry data-k (a stable key, used for motion), data-tap="group:index", data-slot, data-part. */
const rng = (n) => Array.from({ length: Math.max(0, n | 0) }, (_, i) => i);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const need = (ok, msg) => { if (!ok) throw new Error(msg); };
const num = (v) => { if (typeof v === 'number') return v; const m = String(v).match(/^\s*(-?\d+)\s*\/\s*(\d+)\s*$/); return m ? (+m[1]) / (+m[2]) : parseFloat(v); };
const frac = (t) => { const m = String(t).match(/^([(−-]{0,2})(\d+)\/(\d+)([,.;:!?)]*)$/); return m ? `${esc(m[1])}<span class="fr"><b>${m[2]}</b><b>${m[3]}</b></span>${esc(m[4])}` : esc(t); };   // a mark after it, like 1/2, stays outside
const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands'];
const PIECES = {};
const BK = { ones: 'O', tens: 'T', hundreds: 'H' };
/* Splits text into sentences. A period after Mr, Mrs, Ms, Dr, St, Mt, Jr, Sr or vs does not end a sentence, and neither does one inside a number (3.5). A closing quote stays with its sentence, and a quote followed by a small letter ("Stop!" she said.) stays whole. */
const SENTS = (text) => { const s = String(text || ''), out = [], re = /[.!?]+["'\u201d\u2019)]?(?=\s|$)/g; let start = 0, m; while ((m = re.exec(s))) { const end = m.index + m[0].length, word = (s.slice(start, end).match(/(\S+)$/) || [''])[0]; if (/^["'(]?(Mr|Mrs|Ms|Dr|St|Mt|Jr|Sr|vs)\.$/.test(word) || /^\s+[a-z]/.test(s.slice(end))) continue; out.push(s.slice(start, end)); start = end; } if (start < s.length) out.push(s.slice(start)); return out.map((x) => x.trim()).filter(Boolean); };
const TOK = (line) => String(line).split(/\s+/).filter(Boolean);
const slotOf = (t, i, li) => { const m = t.match(/^\[(\w*)\]$/); return m ? (m[1] || 'q' + li + '_' + i) : t === '?' ? 'q' + li + '_' + i : null; };
const bare = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const COIN = { p: [1, 'penny'], n: [5, 'nickel'], d: [10, 'dime'], q: [25, 'quarter'], h: [50, 'half dollar'], 1: [100, 'one-dollar bill'], 5: [500, 'five-dollar bill'], 10: [1000, 'ten-dollar bill'], 20: [2000, 'twenty-dollar bill'] };
/* Deep freeze: once something is frozen, an attempt to change it stops with an error (the kit runs in strict mode). */
const ICE = (o, seen) => { const done = seen || new Set(); if (o === null || (typeof o !== 'object' && typeof o !== 'function') || done.has(o)) return o; done.add(o); Object.getOwnPropertyNames(o).forEach((k) => { let v; try { v = o[k]; } catch (e) { return; } ICE(v, done); }); return Object.freeze(o); };
/* The kit registry. A piece is one file: KIT.piece(name, { spec, css, init, width, draw, ops, ... }).
   A piece is frozen the moment it is registered and its name cannot be taken twice, so no later file can change it. */
const KIT = { specs: {}, css: [], styles: {}, piece(name, def) { if (Object.prototype.hasOwnProperty.call(PIECES, name)) throw new Error('two pieces are called "' + name + '": a piece file may only add the one piece it is named after'); const spec = def.spec || {}; if (def.css) { KIT.css.push(String(def.css)); KIT.styles[name] = String(def.css); } delete def.spec; delete def.css; Object.defineProperty(KIT.specs, name, { value: ICE(spec), enumerable: true }); Object.defineProperty(PIECES, name, { value: ICE(def), enumerable: true }); } };
/* A fresh id for things a drawing must name, like a clip path: UID('cg') -> "cg1", "cg2", ... */
let UIDN = 0;
const UID = (prefix) => String(prefix) + (++UIDN);
const C = { sun: '#ffd45c', orange: '#f79256', forest: '#054a29', soft: '#0b5c35', lime: '#b7ce63', cream: '#fff9f0', sand: '#f3ecdb', tint: '#fde3d3' };
const COL = (c) => C[c] || C.orange;
const SVG = (w, h, body, cls) => `<svg class="${cls || ''}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const TX = (x, y, t, cls, more) => `<text x="${x}" y="${y}" text-anchor="middle" class="kt ${cls || ''}" ${more || ''}>${esc(t)}</text>`;
const PT = (cx, cy, r, deg) => [+(cx + r * Math.sin(deg * Math.PI / 180)).toFixed(1), +(cy - r * Math.cos(deg * Math.PI / 180)).toFixed(1)];
const LN = (x1, y1, x2, y2, col, w, more) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col || C.sand}" stroke-width="${w || 3}" stroke-linecap="round" ${more || ''}/>`;
const fnum = (v) => Number.isInteger(+v) ? String(+v) : String(+(+v).toFixed(2));
const fnum4 = (v) => String(Number((+v).toPrecision(12)));   // a number with no rounding to two places
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/* A number the kid will see. Outside what the piece can draw it is refused, never swapped for the nearest one that fits: 48 cookies must not turn into 36. (lim is for the layout.) */
const fits = (v, a, b, what) => { need(v >= a && v <= b, `${what} can be ${a} to ${b} here, and ${v} does not fit: use another piece, or show a smaller part of the problem`); return v; };
const list = (v) => v === undefined || v === null ? [] : [].concat(v);
const CARD = (c) => `<span class="scard" data-k="cd${esc(c)}">${/^icon:/.test(c) ? ICO(String(c).slice(5), 34) : frac(c)}</span>`;   // a card can be a picture: "icon:apple"
/* A picture placed inside an SVG drawing, a label that may be a picture ("icon:apple"), and the usual pick-by-tapping behaviour. */
const ICOAT = (name, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 40 40">${ICONS[name] || ICONS.block}</svg>`;
const LAB = (t, size) => /^icon:/.test(t) ? ICO(String(t).slice(5), size || 34) : frac(t);
const PICK = { tap(s, g, i) { s.x[i] = !s.x[i]; }, picked(s) { return Object.keys(s.x).filter((k) => s.x[k]).map(Number).sort((a, b) => a - b); } };
/* Whole-number and fraction arithmetic the pieces share, so every piece that works something out does it the same way. */
const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
const lcm = (a, b) => Math.abs(a) / gcd(a, b) * Math.abs(b);
const isPrime = (n) => { if (n < 2 || n % 1) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const commas = (v) => { const p = String(v).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); };
const money = (cents) => (cents < 0 ? '−' : '') + '$' + commas((Math.abs(cents) / 100).toFixed(2));
const cents = (v) => Math.round(parseFloat(String(v).replace(/[$,]/g, '')) * 100);
const RAT = {
  red(n, d) { need(d !== 0, 'a fraction cannot have 0 underneath'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; },
  parse(t) { const s = String(t).trim(); let m; if ((m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/))) return [+m[1] * +m[3] + +m[2], +m[3]]; if ((m = s.match(/^(-?\d+)\/(\d+)$/))) { need(+m[2] !== 0, 'a fraction cannot have 0 underneath'); return [+m[1], +m[2]]; } need(/^-?\d+$/.test(s), 'not a whole number or a fraction: ' + t); return [+s, 1]; },
  text(n, d, mixed) { if (d === 1) return String(n); if (mixed && n > d) return Math.floor(n / d) + ' ' + (n % d) + '/' + d; return n + '/' + d; },
  html(n, d, mixed) { if (d === 1) return String(n); if (mixed && n > d) return Math.floor(n / d) + ' ' + frac((n % d) + '/' + d); return frac(n + '/' + d); }
};
/* Exact fraction arithmetic on [top, bottom] pairs, a fraction read from a number or text, and the equation of a line written from an exact slope and intercept. */
Object.assign(RAT, { add: (a, b) => RAT.red(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), sub: (a, b) => RAT.red(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), mul: (a, b) => RAT.red(a[0] * b[0], a[1] * b[1]), div: (a, b) => { need(b[0] !== 0, 'cannot divide by zero'); return RAT.red(a[0] * b[1], a[1] * b[0]); },
  of: (v) => { if (Array.isArray(v)) return RAT.red(v[0], v[1]); const t = String(v).trim().replace(/−/g, '-'); let m; if ((m = t.match(/^(-?\d+)\s*\/\s*(\d+)$/))) return RAT.red(+m[1], +m[2]); need(/^-?\d*\.?\d+$/.test(t), 'not a number or a fraction: ' + v); const dp = (t.split('.')[1] || '').length; return RAT.red(Math.round(+t * Math.pow(10, dp)), Math.pow(10, dp)); },
  str: (q) => (q[0] < 0 ? '−' : '') + Math.abs(q[0]) + (q[1] === 1 ? '' : '/' + q[1]), val: (q) => q[0] / q[1] });
const LINEEQ = (m, b) => { const ms = m[0] === 0 ? '' : (m[1] === 1 ? (m[0] === 1 ? '' : m[0] === -1 ? '−' : neg(m[0])) : (m[0] < 0 ? '−' : '') + '(' + Math.abs(m[0]) + '/' + m[1] + ')') + 'x', bs = b[0] === 0 ? '' : RAT.str([Math.abs(b[0]), b[1]]); if (!ms) return 'y = ' + (b[0] < 0 ? '−' : '') + (bs || '0'); return 'y = ' + ms + (bs ? (b[0] < 0 ? ' − ' : ' + ') + bs : ''); };
/* The biggest square number that divides n, for writing a root in its simplest form: ROOT(72) -> [6, 2], meaning 6√2. */
const ROOT = (n) => { if (n === 0) return [0, 1]; let k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { k *= i; n /= i * i; } return [k, n]; };
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map((c) => SUPS[+c]).join('');
/* Turns runs of raised characters (², ⁻³) in drawn text into a real raised number, so a raised minus sign draws in the board's own font. */
const SUPIFY = (h) => String(h).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '<sup class="ksup">' + m.split('').map((c) => (c === '⁻' ? '−' : SUPS.indexOf(c))).join('') + '</sup>');
/* A base with a raised power, as SVG text. */
const POW = (x, y, base, exp, cls) => `<text x="${x}" y="${y}" text-anchor="middle" class="kt ${cls || ''}">${esc(base)}<tspan dy="-0.5em" font-size="62%">${esc(exp)}</tspan></text>`;
/* Algebra text: one term, a sum of terms with proper minus signs, and SVG text that can raise a power or lower a base number. */
const neg = (t) => String(t).replace(/^-/, '−');
const TERM = (c, v) => v ? (c === 1 ? v : c === -1 ? '−' + v : neg(fnum4(c)) + v) : neg(fnum4(c));
const POLY = (terms) => { const L = terms.filter((t) => t[0] !== 0); if (!L.length) return '0'; return L.map((t, i) => { const txt = TERM(Math.abs(t[0]), t[1]); return i ? (t[0] < 0 ? ' − ' : ' + ') + txt : (t[0] < 0 ? '−' : '') + txt; }).join(''); };
const RICH = (x, y, segs, cls, more) => `<text x="${x}" y="${y}" text-anchor="middle" class="kt ${cls || ''}" ${more || ''}>` + segs.map((g) => Array.isArray(g) ? (g[2] === 'sub' ? `${esc(g[0])}<tspan dy="0.3em" font-size="62%">${esc(g[1])}</tspan><tspan dy="-0.186em" font-size="100%">​</tspan>` : `${esc(g[0])}<tspan dy="-0.5em" font-size="62%">${esc(g[1])}</tspan><tspan dy="0.31em" font-size="100%">​</tspan>`) : esc(g)).join('') + '</text>';
/* One written term, like "3x", "-x" or "x^2", read into a number and its letters. */
const ATERM = (t) => { const m = String(t).replace(/\s+/g, '').replace(/−/g, '-').match(/^([+-]?\d*\.?\d*)([a-zA-Z][a-zA-Z0-9^²³]*)?$/); need(m && (m[1].replace(/[+-]/, '') !== '' || m[2]), 'not a term: ' + t); const c = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : parseFloat(m[1]); need(isFinite(c), 'not a term: ' + t); return { c, v: (m[2] || '').replace(/\^2/g, '²').replace(/\^3/g, '³') }; };
/* A small coordinate grid (u pixels for one unit) and a curve drawn on it. The curve is clipped to the grid. */
const AXES = (ox, oy, u, xmin, xmax, ymin, ymax, every) => { const X = (v) => +(ox + (v - xmin) * u).toFixed(1), Y = (v) => +(oy + (ymax - v) * u).toFixed(1); let h = `<rect x="${ox}" y="${oy}" width="${(xmax - xmin) * u}" height="${(ymax - ymin) * u}" rx="6" fill="${C.soft}"/>`;
  for (let v = xmin; v <= xmax; v++) if (v) h += LN(X(v), Y(ymin), X(v), Y(ymax), '#1b7044', 1); for (let v = ymin; v <= ymax; v++) if (v) h += LN(X(xmin), Y(v), X(xmax), Y(v), '#1b7044', 1);
  if (xmin <= 0 && xmax >= 0) h += LN(X(0), Y(ymin), X(0), Y(ymax), C.sand, 3); if (ymin <= 0 && ymax >= 0) h += LN(X(xmin), Y(0), X(xmax), Y(0), C.sand, 3);
  if (every) { const y0 = lim(Y(0) + 17, oy + 16, oy + (ymax - ymin) * u - 4), x0 = lim(X(0) - 7, ox + 16, ox + (xmax - xmin) * u - 2); for (let v = Math.ceil(xmin / every) * every; v <= xmax; v += every) if (v && v !== xmin && v !== xmax) h += TX(X(v), y0, neg(v), 's'); for (let v = Math.ceil(ymin / every) * every; v <= ymax; v += every) if (v && v !== ymin && v !== ymax) h += `<text x="${x0}" y="${Y(v) + 5}" class="kt s r">${neg(v)}</text>`; }
  return { h, X, Y }; };
const PLOT = (ox, oy, u, xmin, xmax, ymin, ymax, f, col, more) => { let d = '', pen = false; for (let i = 0; i <= 260; i++) { const x = xmin + (xmax - xmin) * i / 260, y = f(x); if (!isFinite(y) || Math.abs(y) > 1e4) { pen = false; continue; } d += (pen ? 'L' : 'M') + ((x - xmin) * u).toFixed(1) + ' ' + ((ymax - y) * u).toFixed(1); pen = true; } return `<svg x="${ox}" y="${oy}" width="${(xmax - xmin) * u}" height="${(ymax - ymin) * u}"><path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" ${more || ''}/></svg>`; };
/* An arrow from one point to another. */
const ARROW = (x1, y1, x2, y2, col, w) => { const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * 12, by = y2 - uy * 12; return LN(x1, y1, bx.toFixed(1), by.toFixed(1), col, w || 4) + `<polygon points="${x2},${y2} ${(bx - uy * 7).toFixed(1)},${(by + ux * 7).toFixed(1)} ${(bx + uy * 7).toFixed(1)},${(by - ux * 7).toFixed(1)}" fill="${col}"/>`; };
/* Anything with boxes that cards are sorted into shares this, so the "sort" kid turn works on all of them. */
const SORT = {
  state(labels, cards) { return { bins: labels.map((l) => ({ label: String(l), cards: [] })), pool: (cards || []).map(String) }; },
  drop(s, a) { const i = s.pool.indexOf(String(a.card)); need(i >= 0, 'drop: no card "' + a.card + '" is waiting'); need(s.bins[a.bin], 'drop: no box number ' + a.bin); s.pool.splice(i, 1); s.bins[a.bin].cards.push(String(a.card)); },
  pool(s) { return '<div class="pool">' + s.pool.map(CARD).join('') + '</div>'; }
};
/* Organizers: boxes in a row that cards drop into. */
const ORG = (dflt, arrows) => ({
  init(p) { const b = p.boxes || dflt; need(b.length >= 2 && b.length <= 5, 'organizer: 2 to 5 boxes'); const s = SORT.state(b, p.cards); s.arrows = arrows && p.arrows !== false; s.st = {}; s.big = !!p.big; return s; },
  width(s) { return s && s.big && s.bins.length <= 2 ? 480 : 620; },
  draw(s) { return '<div class="sm' + (s.big ? ' smbig' : '') + (s.big && s.bins.length <= 2 ? ' smb2' : '') + '">' + SORT.pool(s) + '<div class="smr">' + s.bins.map((b, i) => (i && s.arrows ? '<span class="sma">→</span>' : '') + `<div class="smb ${s.st[i] || ''}" data-part="bin${i}"><b>${esc(b.label)}</b>${b.cards.map(CARD).join('')}</div>`).join('') + '</div></div>'; },
  ops: { drop(s, a) { SORT.drop(s, a); }, write(s, a) { need(s.bins[a.bin], 'write: no such box'); s.bins[a.bin].cards.push(String(a.text)); }, color(s, a) { need(s.bins[a.bin], 'color: no such box'); if (a.style === 'none') delete s.st[a.bin]; else s.st[a.bin] = 'sun'; } }
});
/* The organizer look, shared by every piece built on ORG (storymap, tchart), so a lesson that uses only one of them still gets it. */
KIT.css.push(`.sm{width:620px;display:flex;flex-direction:column;gap:10px}.sm .scard{font-size:17px;padding:5px 10px;line-height:1.15}.smr{display:flex;align-items:stretch;gap:4px}.smb{flex:1;min-height:150px;background:var(--forest2);border-radius:18px;padding:10px 8px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}.smb.sun{outline:4px solid var(--sun);outline-offset:-4px}.smb>b{font:600 19px Fredoka,sans-serif;color:var(--sun)}.sma{align-self:center;color:var(--lime);font:600 26px Fredoka,sans-serif}.smbig.smb2{width:480px}.smbig .scard{font-size:26px;padding:6px 12px}.smbig .smb>b{font-size:25px}.smbig .smb{min-height:120px}`);
/* Fill-in forms: labelled boxes with blanks, and an optional sentence the piece builds from what is in them. */
const CAP = (t) => { const x = String(t).trim(); return x.charAt(0).toUpperCase() + x.slice(1); };
const LOW1 = (t) => { const x = String(t).trim(); return /^I(\b|')/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1); };
const ENDED = (t) => { const x = String(t).trim(); return /[.!?]$/.test(x) ? x : x + '.'; };
const FORM = (fields, cols, compose, wide) => ({
  init(p) { const v = {}; fields.forEach((f) => { v[f.k] = p[f.k] === undefined ? '?' : String(p[f.k]); }); const lb = {}; if (p.labels && typeof p.labels === 'object') fields.forEach((f) => { if (p.labels[f.k] !== undefined) { need(String(p.labels[f.k]).length <= 24, 'labels: keep each box title to 24 letters'); lb[f.k] = String(p.labels[f.k]); } }); return { v, st: {}, out: false, x: {}, big: !!p.big, lb }; },
  width(s) { return s && s.big ? Math.min(wide || 640, 600) : wide || 640; },
  draw(s) { return `<div class="frm${s.big ? ' frmbig' : ''}" style="width:${s.big ? Math.min(wide || 640, 600) : wide || 640}px"><div class="frmg" style="grid-template-columns:repeat(${cols},1fr)">` + fields.map((f, i) => { const q = s.v[f.k] === '?'; return `<button class="frmb${s.st[f.k] ? ' frmo' : ''}${q ? ' frmq' : ''}${s.x[i] ? ' kpick' : ''}" data-part="${f.k}" data-k="${f.k}${q ? 'q' : ''}" data-tap="boxes:${i}" ${q ? `data-slot="${f.k}"` : ''}><b>${esc((s.lb && s.lb[f.k]) || f.label)}</b><span>${q ? '?' : esc(s.v[f.k])}</span></button>`; }).join('') + '</div>' + (compose && s.out ? `<div class="frms" data-part="sentence" data-k="sentence">${esc(compose(s.v))}</div>` : '') + '</div>'; },
  ops: Object.assign({ fill(s, a) { need(a.slot in s.v, 'fill: no box called ' + a.slot); s.v[a.slot] = String(a.value); }, empty(s, a) { need(a.slot in s.v, 'empty: no box called ' + a.slot); s.v[a.slot] = '?'; s.out = false; }, color(s, a) { need(a.slot in s.v, 'color: no box called ' + a.slot); if (a.style === 'none') delete s.st[a.slot]; else s.st[a.slot] = 'sun'; } },
    compose ? { join(s, a) { need(a.show === false || Object.keys(s.v).some((k) => s.v[k] !== '?' && s.v[k] !== ''), 'join: fill in a box first'); s.out = a.show !== false; } } : {}),
  fill(s, slot, v) { need(slot in s.v, 'fill: no box called ' + slot); s.v[slot] = String(v); },
  tap: PICK.tap, picked: PICK.picked
});
/* Pages whose parts can be named and lit up: a letter, a web page, a news story. */
const NAMED = (parts, labels) => ({
  ops: { name(s, a) { if (a.part === undefined) parts.forEach((k) => { s.nm[k] = a.show !== false; }); else { need(parts.indexOf(a.part) >= 0, 'name: the parts are ' + parts.join(', ')); s.nm[a.part] = a.show !== false; } },
    color(s, a) { need(parts.indexOf(a.part) >= 0, 'color: the parts are ' + parts.join(', ')); if (a.style === 'none') delete s.st[a.part]; else s.st[a.part] = 'sun'; }, clear(s) { s.nm = {}; s.st = {}; s.x = {}; } },
  at(s, k, more) { const i = parts.indexOf(k); return `data-part="${k}" data-tap="parts:${i}" class="kprt${s.st[k] ? ' khot' : ''}${s.nm[k] ? ' kprn' : ''}${s.x[i] ? ' kpick' : ''}${more ? ' ' + more : ''}"`; },
  tag(s, k) { return s.nm[k] ? `<span class="ktag">${labels[k]}</span>` : ''; }
});
/* The kit's own calculator: reads a rule such as "2x + 1" or "sqrt(x) / 3" and returns a function of x. It only does arithmetic; it never runs text as code. */
const CALC = (rule) => { const src = String(rule).replace(/\s+/g, ''), F = { sqrt: Math.sqrt, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log, exp: Math.exp }; let i = 0;
  const eat = (c) => { if (src[i] === c) { i++; return true; } return false; };
  function expr() { let a = term(); for (;;) { if (eat('+')) { const b = term(), p = a; a = (x) => p(x) + b(x); } else if (eat('-')) { const b = term(), p = a; a = (x) => p(x) - b(x); } else return a; } }
  function term() { let a = unary(); for (;;) { if (eat('*')) { const b = unary(), p = a; a = (x) => p(x) * b(x); } else if (eat('/')) { const b = unary(), p = a; a = (x) => p(x) / b(x); } else if (i < src.length && /[0-9.a-z(]/.test(src[i])) { const b = power(), p = a; a = (x) => p(x) * b(x); } else return a; } }
  function unary() { if (eat('-')) { const a = unary(); return (x) => -a(x); } return power(); }
  function power() { const a = atom(); if (eat('^')) { const b = unary(); return (x) => Math.pow(a(x), b(x)); } return a; }
  function atom() { if (eat('(')) { const a = expr(); need(eat(')'), 'formula: a ) is missing'); return a; } const m = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i)); if (m) { i += m[0].length; const v = +m[0]; return () => v; } if (eat('x')) return (x) => x; const f = /^(sqrt|abs|sin|cos|tan|log|exp|pi)/.exec(src.slice(i)); need(f, 'formula: cannot read "' + src.slice(i, i + 6) + '"'); i += f[0].length; if (f[0] === 'pi') return () => Math.PI; need(eat('('), 'formula: ' + f[0] + ' needs a ('); const a = expr(); need(eat(')'), 'formula: a ) is missing'); return (x) => F[f[0]](a(x)); }
  const out = expr(); need(i === src.length, 'formula: cannot read "' + src.slice(i, i + 6) + '"'); return out; };
/* A number sentence read and tested: "47 − 19 = 28", "3 × 4 > 10", "2x + 1 = 7" with a value for x. Uses the kit's own calculator. */
const MATHTXT = (t) => String(t).replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/,(?=\d{3})/g, '');
const VALUE = (t, x) => { const v = CALC(MATHTXT(t))(x === undefined ? 0 : x); need(isFinite(v), 'cannot work out "' + t + '"'); return +v.toPrecision(12); };
const HOLDS = (text, x) => { const m = String(text).match(/^(.*?)(≤|≥|≠|<=|>=|!=|=|<|>)(.*)$/); need(m && m[1].trim() && m[3].trim(), 'not a number sentence: ' + text); const sign = { '<=': '≤', '>=': '≥', '!=': '≠' }[m[2]] || m[2], lv = VALUE(m[1], x), rv = VALUE(m[3], x), d = lv - rv, eq = Math.abs(d) < 1e-9;
  return { left: m[1].trim(), right: m[3].trim(), sign, lv, rv, ok: sign === '=' ? eq : sign === '≠' ? !eq : sign === '<' ? d < 0 && !eq : sign === '>' ? d > 0 && !eq : sign === '≤' ? d < 0 || eq : d > 0 || eq }; };
/* A sentence as words a kid can tap. Words can be lit in a colour, given a small label, or crossed out. */
const WORDS = {
  state(text, max) { const w = String(text || '').trim().split(/\s+/).filter(Boolean); need(w.length >= 1 && w.length <= (max || 24), 'the sentence needs 1 to ' + (max || 24) + ' words'); return { w, hl: {}, tg: {}, cut: {}, x: {} }; },
  idx(s, a, name) { if (a.word !== undefined) { const L = rng(s.w.length).filter((i) => bare(s.w[i]) === bare(String(a.word))); need(L.length, name + ': the sentence has no word "' + a.word + '"'); return L; }
    const f = a.from === undefined ? a.i : a.from, t = a.to === undefined ? f : a.to; need(Number.isInteger(f) && Number.isInteger(t) && f >= 0 && t < s.w.length && f <= t, name + ': word numbers run from 0 to ' + (s.w.length - 1)); return rng(t - f + 1).map((k) => f + k); },
  html(s, cls) { let up = false, any = false; const cells = s.w.map((t, i) => { const raise = !!s.tg[i] && !!s.tg[i - 1] && !up; up = raise; any = any || raise; return `<button class="kw${s.hl[i] ? ' kwh' + s.hl[i] : ''}${s.cut[i] ? ' kwx' : ''}${raise ? ' kwup' : ''}${s.x[i] ? ' kpick' : ''}" data-part="w${i}" data-tap="words:${i}">${esc(t)}${s.tg[i] ? `<span class="ktag">${esc(s.tg[i])}</span>` : ''}</button>`; }); return `<div class="kws${any ? ' kwtall' : ''}${cls ? ' ' + cls : ''}">` + cells.join('') + '</div>'; },   // labels on neighbouring words sit at two heights so they do not collide
  set(s, L, style) { L.forEach((i) => { if (style === 'none') delete s.hl[i]; else s.hl[i] = { sun: 's', orange: 'o', lime: 'l' }[style || 'sun'] || 's'; }); },
  ops: { light(s, a) { WORDS.set(s, WORDS.idx(s, a, 'light'), a.style); }, tag(s, a) { const L = WORDS.idx(s, a, 'tag'); if (a.text === undefined || a.text === '') L.forEach((i) => { delete s.tg[i]; }); else s.tg[L[0]] = String(a.text); }, plain(s) { s.hl = {}; s.tg = {}; s.cut = {}; s.x = {}; } },
  tap: PICK.tap, picked: PICK.picked
};
/* "a" or "an" for the word that follows. The first sound decides, not the first letter: an hour, a unicorn, a one-way street. */
const AAN = (word) => { const w = String(word).trim().toLowerCase(); if (/^(hour|honest|honor|honour|heir|herb)/.test(w)) return 'an'; if (/^(uni(?![nmd])|use|usu|uten|ukul|utop|euro|eu|one(?![a-z])|once)/.test(w)) return 'a'; return /^[aeiou]/.test(w) ? 'an' : 'a'; };
/* A list written out with its commas: "a and b", "a, b, and c". */
const SERIES = (L, joiner, oxford) => L.length <= 1 ? (L[0] || '') : L.length === 2 ? L[0] + ' ' + joiner + ' ' + L[1] : L.slice(0, -1).join(', ') + (oxford === false ? ' ' : ', ') + joiner + ' ' + L[L.length - 1];
/* "Kinds of" pieces: a box for each kind with its name, a small sign and a line that says what it is. Cards are sorted into the kinds. */
const KBW = (n) => n <= 2 ? 210 : n === 3 ? 180 : n === 4 ? 152 : 128;   // how wide each box is, by how many boxes there are
const KINDS = (name, defs, opt) => ({
  init(p) { const all = Object.keys(defs), o = opt || {}, L = list(p.kinds).length ? list(p.kinds).map(String) : (o.dflt || all); need(L.length >= 2 && L.length <= 5 && L.every((k) => defs[k]) && new Set(L).size === L.length, name + ': pick 2 to 5 kinds from ' + all.join(', ')); const s = SORT.state(L, p.cards); need(s.pool.length <= 6, name + ': at most 6 cards'); s.st = {}; s.x = {}; s.tip = p.tips !== false; return s; },
  width(s) { return Math.max(420, s.bins.length * KBW(s.bins.length)); },
  draw(s) { const w = KBW(s.bins.length) - 8; return '<div class="knd">' + SORT.pool(s) + '<div class="kndr">' + s.bins.map((b, i) => { const d = defs[b.label]; return `<button class="kndb${s.st[i] ? ' kndo' : ''}${s.x[i] ? ' kpick' : ''}" style="width:${w}px" data-part="bin${i}" data-tap="bins:${i}">${d.sign ? `<i>${esc(d.sign)}</i>` : ''}<b>${esc(b.label)}</b>${s.tip ? `<small data-k="tip${i}">${esc(d.tip)}</small>` : ''}${b.cards.map(CARD).join('')}</button>`; }).join('') + '</div></div>'; },
  ops: { drop(s, a) { SORT.drop(s, a); }, write(s, a) { need(s.bins[a.bin], name + '.write: no such box'); need(s.bins[a.bin].cards.length < 3, name + '.write: three cards in a box at most'); s.bins[a.bin].cards.push(String(a.text)); }, color(s, a) { need(s.bins[a.bin], name + '.color: no such box'); if (a.style === 'none') delete s.st[a.bin]; else s.st[a.bin] = 'sun'; }, tips(s, a) { s.tip = a.show !== false; } },
  tap: PICK.tap, picked: PICK.picked
});
const KSPEC = (what, use, defs, group, sample) => ({ what, use, params: { kinds: 'which boxes to show, 2 to 5 of: ' + Object.keys(defs).join(', ') + ' (default ' + (sample.dflt || 'all of them') + ')', cards: 'up to 6 short cards waiting to be sorted', tips: 'false hides the line under each name' }, ops: { drop: 'card, bin: send a waiting card to a box (bins count from 0)', write: 'bin, text: write straight into a box', color: 'bin, style: sun | none', tips: 'show: the line that says what each kind is' }, taps: 'bins', parts: 'bin<index>', sample: { params: sample.params, ops: sample.ops }, group, version: 1 });
KIT.css.push(`.kt{font:600 20px Fredoka,sans-serif;fill:#f3ecdb}.kt.s{font-size:15px}.kt.xs{font-size:12px}.kt.b{font-size:28px}.kt.h{font-size:40px}.kt.sun{fill:#ffd45c}.kt.dk{fill:#054a29}.kt.or{fill:#f79256}.kt.lm{fill:#b7ce63}.kt.l{text-anchor:start}.kt.r{text-anchor:end}
.kb{background:var(--forest2);border-radius:20px;padding:12px 14px}.kl{font:600 20px Fredoka,sans-serif;color:var(--sun)}.kv{font:600 26px Fredoka,sans-serif;color:var(--sand)}.krow{display:flex;gap:12px;align-items:center;justify-content:center}.kcol{display:flex;flex-direction:column;gap:10px;align-items:center}
.kslot{display:inline-grid;place-items:center;min-width:54px;min-height:48px;border-radius:12px;outline:3px dashed var(--sun);outline-offset:-3px;color:var(--sun);font:600 26px Fredoka,sans-serif;padding:0 8px}.kslot.f{outline:none;background:var(--sun);color:var(--forest)}
.kpick{outline:4px solid var(--orange);outline-offset:2px}
.pool{align-items:center}
.frm{display:flex;flex-direction:column;gap:12px;align-items:stretch}.frmg{display:grid;gap:8px}.frmb{display:flex;flex-direction:column;gap:4px;align-items:center;min-height:84px;border-radius:16px;padding:8px 10px;background:var(--forest2);color:var(--sand);text-align:center}.frmb b{font:600 16px Fredoka,sans-serif;color:var(--sun)}.frmb span{font:700 18px/1.2 Nunito,sans-serif}.frmb.frmq{outline:3px dashed var(--sun);outline-offset:-3px}.frmb.frmq span{font:600 26px Fredoka,sans-serif;color:var(--sun)}.frmb.frmo{background:var(--sun);color:var(--forest)}.frmb.frmo b,.frmb.frmo span{color:var(--forest)}.frms{font:600 22px/1.3 Fredoka,sans-serif;color:var(--cream);text-align:center}.frmbig .frmb{min-height:100px;padding:10px 10px}.frmbig .frmb b{font-size:20px;line-height:1.1}.frmbig .frmb span{font:600 25px/1.15 Fredoka,sans-serif}.frmbig .frmb.frmq span{font-size:32px}.frmbig .frms{font-size:27px}
.kws{display:flex;flex-wrap:wrap;gap:22px 8px;justify-content:center;padding-top:20px;max-width:640px}.kw{position:relative;background:none;padding:0 4px;border-radius:8px;font:600 26px/1.25 Fredoka,sans-serif;color:var(--cream)}.kw.kwhs{background:var(--sun);color:var(--forest)}.kw.kwho{background:var(--orange);color:var(--forest)}.kw.kwhl{background:var(--lime);color:var(--forest)}.kw.kwx{text-decoration:line-through;opacity:.6}.kw>.ktag{position:absolute;left:50%;top:-20px;transform:translateX(-50%)}.kw.kwup>.ktag{top:-40px}.kws.kwtall{padding-top:40px;row-gap:42px}
.knd{display:flex;flex-direction:column;gap:12px;align-items:center}.knd .pool{max-width:640px;gap:8px}.knd .pool .scard{font:700 17px/1.2 Nunito,sans-serif;padding:6px 12px;border-radius:12px}.kndr{display:flex;gap:8px;align-items:stretch}.kndb{display:flex;flex-direction:column;gap:4px;align-items:center;min-height:150px;border-radius:16px;padding:8px 6px;background:var(--forest2);color:var(--sand);text-align:center}.kndb>i{font:600 26px/1 Fredoka,sans-serif;font-style:normal;color:var(--orange)}.kndb>b{font:600 18px/1.1 Fredoka,sans-serif;color:var(--sun)}.kndb>small{font:700 14px/1.2 Nunito,sans-serif;color:var(--sand)}.kndb .scard{font:700 15px/1.15 Nunito,sans-serif;padding:4px 8px;text-align:center;border-radius:10px}.kndb.kndo{outline:5px solid var(--sun);outline-offset:-5px}
.knote{font:600 17px/1.25 Fredoka,sans-serif;color:var(--lime);text-align:center}.kline{font:600 26px/1.3 Fredoka,sans-serif;color:var(--cream);text-align:center}.kline em{font-style:normal;color:var(--sun)}.kstack{display:flex;flex-direction:column;gap:14px;align-items:center}
.ktag{font:600 15px Fredoka,sans-serif;background:var(--orange);color:var(--forest);border-radius:8px;padding:1px 8px;white-space:nowrap}.kpage{background:var(--cream);color:var(--forest);border-radius:14px;padding:12px 16px;font:700 16px/1.3 Nunito,sans-serif}.khot{background:var(--sun);border-radius:6px}.kprt{position:relative;display:block;border-radius:6px;background:none;color:inherit;font:inherit;text-align:inherit;padding:0 3px}.kprt.khot{background:var(--sun)}.kprt.kprn{margin-top:22px}.kprt>.ktag{position:absolute;left:0;top:-21px;z-index:2}`);
