KIT.piece('tiles', {
  spec: {"what": "A row of letter tiles or word tiles that can be swapped, added, split and reordered.", "use": "Phonics (change one sound, silent e, blends), syllables, prefixes and suffixes, spelling, building a sentence from words, putting steps in order.", "params": {"tiles": "list of strings", "kind": "letter | word"}, "ops": {"set": {"tiles": "the new row; tiles that stay glide to their new spot"}, "add": {"t": "", "i": "position", "style": ""}, "remove": {"i": ""}, "replace": {"i": "", "t": "", "style": ""}, "swap": {"i": "", "j": ""}, "gap": {"before": "list of positions to open a gap before"}, "style": {"tiles": "list of positions", "style": "sun | lime | orange | dim | none"}}, "parts": "t<index>", "sample": {"params": {"tiles": ["c", "a", "p"]}, "ops": [{"op": "style", "tiles": [1], "style": "sun"}, {"op": "add", "t": "e", "style": "lime"}, {"op": "replace", "i": 0, "t": "t"}, {"op": "gap", "before": [3]}]}, "group": "Words and sounds", "version": 1},
  init(p) { let id = 0; return { tiles: (p.tiles || []).map((t) => ({ id: id++, t: String(t), st: '' })), kind: p.kind || 'letter', gaps: [], nid: 100 }; },
  width(s) { return Math.max(220, Math.min(640, s.tiles.reduce((w, t) => w + (s.kind === 'letter' ? 88 : t.t.length * 24 + 56), 0) + s.gaps.length * 30 + 20)); },
  draw(s) { return `<div class="tiles ${s.kind}">` + s.tiles.map((t, i) => `<span class="tile ${t.st}" data-k="tl${t.id}" data-part="t${i}" style="${s.gaps.indexOf(i) >= 0 ? 'margin-left:34px' : ''}">${esc(t.t)}</span>`).join('') + '</div>'; },
  ops: {
    set(s, a) { const pool = s.tiles.slice(); s.tiles = a.tiles.map((t) => { const i = pool.findIndex((p) => p.t === String(t)); return i >= 0 ? pool.splice(i, 1)[0] : { id: s.nid++, t: String(t), st: '' }; }); s.gaps = []; },
    add(s, a) { const t = { id: s.nid++, t: String(a.t), st: a.style || '' }; if (a.i === undefined) s.tiles.push(t); else s.tiles.splice(a.i, 0, t); },
    remove(s, a) { need(s.tiles[a.i], 'tiles.remove: no tile ' + a.i); s.tiles.splice(a.i, 1); },
    replace(s, a) { need(s.tiles[a.i], 'tiles.replace: no tile ' + a.i); s.tiles[a.i] = { id: s.nid++, t: String(a.t), st: a.style || '' }; },
    swap(s, a) { need(s.tiles[a.i] && s.tiles[a.j], 'tiles.swap: no such tile'); const t = s.tiles[a.i]; s.tiles[a.i] = s.tiles[a.j]; s.tiles[a.j] = t; },
    gap(s, a) { s.gaps = a.before || []; },
    style(s, a) { (a.tiles || rng(s.tiles.length)).forEach((i) => { need(s.tiles[i], 'tiles.style: no tile ' + i); s.tiles[i].st = a.style === 'none' ? '' : a.style; }); }
  }
});
